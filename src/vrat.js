/* Vrats (fasts and observances): what each is, when, how it is kept, what to recite, the katha and its source.
   Read by pages/vrat.mjs (the /vrat/ pages) and, through the page data, by assets/vrat.js (dates).
   Rules for every entry:
   - Every claim names its text and chapter.verse, or is marked popular practice / regional tradition.
   - Kathas are short retellings in our own words from the text we read (URL in `url`), not translations.
   - Folk kathas that are not in the Puranas are named as such and not retold.
   calc (for dates in the browser): { ekadashi:true } | { ts:[tithi 1..30], rule } | { fest:[FEST ids] } | { mas (0 = Chaitra), p, t, rule }
   | { ekName } | { weekday:0..6 }. Rules are those of assets/panchang.js; each was checked against Drik Panchang, New Delhi, 2026-27. */
(function () {
  const T = (en, hi) => ({ en, hi });
  const WS = "https://sa.wikisource.org/wiki/";
  const PADMA = (n) => WS + "पद्मपुराणम्/खण्डः_६_(उत्तरखण्डः)/अध्यायः_" + String(n).padStart(3, "0").replace(/\d/g, (d) => "०१२३४५६७८९"[d]);
  const SKANDA_BK = (n) => WS + "स्कन्दपुराणम्/खण्डः_३_(ब्रह्मखण्डः)/ब्रह्मोत्तर_खण्डः/अध्यायः_" + String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[d]);
  const SHIVA_KR = (n) => WS + "शिवपुराणम्/संहिता_४_(कोटिरुद्रसंहिता)/अध्यायः_" + String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[d]);
  const DBP3 = (n) => WS + "देवीभागवतपुराणम्/स्कन्धः_०३/अध्यायः_" + String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[d]);
  const DRIK = "https://www.drikpanchang.com/";

  /* ---------- the 26 Ekadashis, in the order of the Padma Purana, Uttara Khanda 38-63 ----------
     masa: 0 = Chaitra ... 11 = Phalguna; p: S (Shukla) / K (Krishna, named by the purnimanta month); adhika: the leap month */
  const EKADASHI = [
    { id: "utpanna", masa: 8, p: "K", ch: 38, t: T("Utpanna", "उत्पन्ना"),
      d: T("A maiden born from Vishnu’s body burns the demon Mura to ash; she is Ekadashi, and Vishnu grants her boons.", "विष्णु के शरीर से प्रकट कन्या मुर दानव को भस्म करती है; वही एकादशी है, जिसे विष्णु वर देते हैं।"),
      note: T("The chapter tells the birth of Ekadashi; chapter 39 calls this day ‘Utpatti’.", "यह अध्याय एकादशी की उत्पत्ति बताता है; अध्याय ३९ इस दिन को ‘उत्पत्ति’ कहता है।") },
    { id: "mokshada", masa: 8, p: "S", ch: 39, t: T("Mokshada", "मोक्षदा"), fest: ["gita-jayanti", "vaikuntha-ekadashi"],
      d: T("King Vaikhanasa gives the merit of this fast to his father and frees him from hell.", "राजा वैखानस इस व्रत का पुण्य अपने पिता को देकर उन्हें नरक से छुड़ाते हैं।") },
    { id: "saphala", masa: 9, p: "K", ch: 40, t: T("Saphala", "सफला"),
      d: T("The exiled prince Lumpaka fasts without meaning to, offers fruit under a pipal tree, and regains his kingdom.", "निर्वासित राजकुमार लुम्पक अनजाने में उपवास करके पीपल के नीचे फल अर्पित करता है और राज्य फिर पाता है।") },
    { id: "pausha-putrada", masa: 9, p: "S", ch: 41, t: T("Pausha Putrada", "पौष पुत्रदा"),
      d: T("The Vishvedevas tell childless King Suketuman to keep this fast, and a son is born to him.", "विश्वेदेव निःसन्तान राजा सुकेतुमान को यह व्रत बताते हैं और उन्हें पुत्र होता है।") },
    { id: "shattila", masa: 10, p: "K", ch: 42, t: T("Shattila", "षट्तिला"),
      d: T("Sesame used six ways; a Brahmin woman who never gave food finds her empty house in heaven filled.", "तिल का छह प्रकार से उपयोग; अन्नदान न करनेवाली ब्राह्मणी का स्वर्ग का सूना घर भर जाता है।") },
    { id: "jaya", masa: 10, p: "S", ch: 43, t: T("Jaya", "जया"),
      d: T("Two gandharvas cursed to be pishachas are freed by a fast and vigil they kept without meaning to.", "पिशाच होने का शाप पाए दो गन्धर्व अनजाने में किए उपवास और जागरण से मुक्त होते हैं।") },
    { id: "vijaya", masa: 11, p: "K", ch: 44, t: T("Vijaya", "विजया"),
      d: T("The sage Bakadalbhya teaches Rama the kalasha rite of Vijaya before he crosses the sea to Lanka.", "ऋषि बकदाल्भ्य लंका जाने से पहले श्रीराम को विजया का कलश-विधान बताते हैं।") },
    { id: "amalaki", masa: 11, p: "S", ch: 45, t: T("Amalaki", "आमलकी"),
      d: T("Vishnu is worshipped as Parashurama under the amalaki tree, in which all the gods dwell.", "आँवले के वृक्ष के नीचे, जिसमें सब देवता बसते हैं, परशुराम रूप में विष्णु की पूजा।") },
    { id: "papamochani", masa: 0, p: "K", ch: 46, t: T("Papamochani", "पापमोचनी"),
      d: T("It frees the apsara Manjughosha from a curse and the sage Medhavi from his sin.", "अप्सरा मंजुघोषा को शाप से और ऋषि मेधावी को पाप से मुक्ति।") },
    { id: "kamada", masa: 0, p: "S", ch: 47, t: T("Kamada", "कामदा"),
      d: T("Lalita gives the merit of her fast to her husband and frees him from a rakshasa’s form.", "ललिता अपने व्रत का पुण्य पति को देकर उसे राक्षस-योनि से छुड़ाती है।") },
    { id: "varuthini", masa: 1, p: "K", ch: 48, t: T("Varuthini", "वरूथिनी"),
      d: T("No story; the chapter lists what to avoid on Dashami, Ekadashi and Dvadashi.", "कथा नहीं; अध्याय में दशमी, एकादशी और द्वादशी के वर्जित कर्म गिनाए गए हैं।") },
    { id: "mohini", masa: 1, p: "S", ch: 49, t: T("Mohini", "मोहिनी"),
      d: T("The sage Kaundinya teaches the fast to Dhrishtabuddhi, a merchant’s son lost in sin, who reaches Vishnu’s world.", "ऋषि कौण्डिन्य पापी वैश्यपुत्र धृष्टबुद्धि को यह व्रत बताते हैं और वह विष्णुलोक पाता है।") },
    { id: "apara", masa: 2, p: "K", ch: 50, t: T("Apara", "अपरा"),
      d: T("No story; worship Trivikrama. The text says it cleanses even fraud and cowardice.", "कथा नहीं; त्रिविक्रम की पूजा। ग्रन्थ के अनुसार यह छल और कायरता तक के पाप धोती है।") },
    { id: "nirjala", masa: 2, p: "S", ch: 51, t: T("Nirjala", "निर्जला"), vrat: "nirjala-ekadashi",
      d: T("Bhima cannot fast every fortnight; Vyasa gives him one waterless fast that counts for all.", "भीम हर पक्ष में उपवास नहीं कर पाते; व्यासजी उन्हें एक निर्जल व्रत बताते हैं जो सबके बराबर है।") },
    { id: "yogini", masa: 3, p: "K", ch: 52, t: T("Yogini", "योगिनी"),
      d: T("Kubera’s flower-bearer Hemamali, cursed with leprosy, is cured by this fast on Markandeya’s advice.", "कुबेर का माली हेममाली, कुष्ठ का शाप पाकर, मार्कण्डेय के कहने पर इस व्रत से ठीक होता है।") },
    { id: "devshayani", masa: 3, p: "S", ch: 53, t: T("Devshayani", "देवशयनी"), alt: T("Ashadhi in Maharashtra", "महाराष्ट्र में आषाढ़ी"),
      d: T("After taking Bali’s land as Vamana, Vishnu sleeps on Shesha until Kartika; the Chaturmasya restraints begin.", "वामन रूप में बलि की भूमि लेकर विष्णु कार्तिक तक शेषशय्या पर सोते हैं; चातुर्मास्य के नियम आरम्भ।") },
    { id: "kamika", masa: 4, p: "K", ch: 54, t: T("Kamika", "कामिका"),
      d: T("No story; worship Shridhara with tulasi and a lamp of ghee or sesame oil.", "कथा नहीं; तुलसी और घी या तिल के तेल के दीपक से श्रीधर की पूजा।") },
    { id: "shravana-putrada", masa: 4, p: "S", ch: 55, t: T("Shravana Putrada", "श्रावण पुत्रदा"),
      d: T("King Mahijit’s subjects keep the fast for him and a son is born; the pavitra thread is offered on Dvadashi.", "राजा महीजित की प्रजा उनके लिए व्रत रखती है और पुत्र होता है; द्वादशी को पवित्रारोपण।") },
    { id: "aja", masa: 5, p: "K", ch: 56, t: T("Aja", "अजा"),
      d: T("Harishchandra, a servant at the cremation ground, keeps it on Gautama’s advice and regains all he had lost.", "श्मशान में दास बने हरिश्चन्द्र गौतम ऋषि के कहने पर यह व्रत करके सब कुछ फिर पाते हैं।") },
    { id: "padma", masa: 5, p: "S", ch: 57, t: T("Padma", "पद्मा"), alt: T("Parivartini, Parsva", "परिवर्तिनी, पार्श्व"),
      d: T("King Mandhata refuses to kill an innocent ascetic, keeps this fast instead, and the drought ends.", "राजा मान्धाता निर्दोष तपस्वी को मारने से मना करते हैं, यह व्रत रखते हैं और अकाल मिटता है।"),
      note: T("The text calls it Padma; calendars also call it Parivartini or Parsva.", "ग्रन्थ इसे पद्मा कहता है; पंचांगों में इसे परिवर्तिनी या पार्श्व एकादशी भी कहते हैं।") },
    { id: "indira", masa: 6, p: "K", ch: 58, t: T("Indira", "इन्दिरा"),
      d: T("King Indrasena keeps it with a shraddha and frees his father from Yama’s realm.", "राजा इन्द्रसेन श्राद्ध सहित यह व्रत करके पिता को यमलोक से छुड़ाते हैं।") },
    { id: "papankusha", masa: 6, p: "S", ch: 59, t: T("Papankusha", "पापांकुशा"),
      d: T("No story; worship Padmanabha. The chapter also warns Vaishnavas and Shaivas not to revile each other’s god.", "कथा नहीं; पद्मनाभ की पूजा। अध्याय वैष्णवों और शैवों को एक-दूसरे के देवता की निन्दा से रोकता है।") },
    { id: "rama", masa: 7, p: "K", ch: 60, t: T("Rama", "रमा"),
      d: T("Shobhana dies keeping it without faith; his wife Chandrabhaga’s merit makes his heavenly city stable.", "शोभन बिना श्रद्धा व्रत करके मरता है; पत्नी चन्द्रभागा के पुण्य से उसका दिव्य नगर स्थिर होता है।") },
    { id: "prabodhini", masa: 7, p: "S", ch: 61, t: T("Prabodhini", "प्रबोधिनी"), alt: T("Dev Uthani", "देवउठनी"), fest: ["dev-uthani"],
      d: T("Vishnu wakes. Fast, keep the night vigil, offer arghya from a conch and tulasi.", "विष्णु जागते हैं। उपवास, रात्रि-जागरण, शंख से अर्घ्य और तुलसी अर्पण।") },
    { id: "parama", adhika: true, p: "K", ch: 62, t: T("Parama", "परमा"), alt: T("Kamala in the Padma Purana", "पद्म पुराण में कमला"),
      d: T("Jayasharma, cast out by his father, keeps it at Prayaga; Lakshmi appears and makes him prosperous.", "पिता द्वारा निकाला गया जयशर्मा प्रयाग में यह व्रत करता है; लक्ष्मी प्रकट होकर उसे समृद्ध करती हैं।"),
      note: T("Kept only in an adhika (leap) month. Calendars call it Parama; the Padma Purana calls it Kamala.", "केवल अधिक मास में। पंचांग इसे परमा कहते हैं; पद्म पुराण में इसका नाम कमला है।") },
    { id: "padmini", adhika: true, p: "S", ch: 63, t: T("Padmini", "पद्मिनी"), alt: T("Kamada in the Padma Purana", "पद्म पुराण में कामदा"),
      d: T("No story; general rules: one meal on Dashami, a waterless fast, and lists of things to avoid.", "कथा नहीं; सामान्य नियम: दशमी को एक भोजन, निर्जल उपवास, और वर्जित कर्मों की सूचियाँ।"),
      note: T("Kept only in an adhika (leap) month. Calendars call it Padmini; the Padma Purana calls it Kamada.", "केवल अधिक मास में। पंचांग इसे पद्मिनी कहते हैं; पद्म पुराण में इसका नाम कामदा है।") }
  ];
  EKADASHI.forEach((e) => { e.url = PADMA(e.ch); });

  const VRATS = [
    /* ================= every month ================= */
    {
      id: "ekadashi", group: "monthly", god: "vishnu", page: true, calc: { ekadashi: true },
      t: T("Ekadashi", "एकादशी"),
      short: T("The eleventh tithi of each fortnight, a fast for Vishnu.", "हर पक्ष की ग्यारहवीं तिथि, भगवान विष्णु का व्रत।"),
      when: T("Shukla and Krishna Ekadashi, twice a month. Householders keep the day on which Ekadashi holds at sunrise; Vaishnavas sometimes keep the next day (see below).", "शुक्ल और कृष्ण पक्ष की एकादशी, महीने में दो बार। गृहस्थ उस दिन व्रत रखते हैं जिस दिन सूर्योदय के समय एकादशी हो; वैष्णव कभी-कभी अगले दिन रखते हैं (नीचे देखें)।"),
      about: [
        T("Ekadashi is the most widely kept Hindu fast. The Padma Purana devotes twenty-six chapters of its Uttara Khanda (38–63) to it, one for the Ekadashi of each fortnight of the year and two for the leap month, each with its own story and fruit. It says the Ekadashi of both fortnights is equal, and that no one who keeps vows should treat them differently (38.108–109).",
          "एकादशी सबसे अधिक रखा जानेवाला हिन्दू व्रत है। पद्म पुराण के उत्तर खण्ड के छब्बीस अध्याय (३८–६३) इसी पर हैं: वर्ष के हर पक्ष की एकादशी का एक, और अधिक मास की दो, हर एक की अपनी कथा और फल। ग्रन्थ कहता है कि दोनों पक्षों की एकादशी समान है, और कोई व्रती उनमें भेद न करे (३८.१०८–१०९)।"),
        T("The text allows lighter forms for those who cannot fast: one meal at night (nakta) gives half the merit and a single meal a quarter (38.45). It repeats that both fortnights are alike (38.34; 60.52), though one chapter tells householders to keep only the Krishna Ekadashis that fall between Devshayani and Prabodhini (53.36). Many families keep only some Ekadashis; that is family custom.",
          "जो पूरा उपवास न कर सकें उनके लिए ग्रन्थ हल्के रूप भी देता है: रात में एक बार भोजन (नक्त) से आधा और एक समय भोजन (एकभक्त) से चौथाई पुण्य (३८.४५)। ग्रन्थ बार-बार दोनों पक्षों को समान कहता है (३८.३४; ६०.५२), यद्यपि एक अध्याय गृहस्थों से केवल देवशयनी और प्रबोधिनी के बीच की कृष्ण एकादशियाँ रखने को कहता है (५३.३६)। अनेक परिवार कुछ ही एकादशियाँ रखते हैं; यह कुल की रीति है।")
      ],
      who: T("Anyone may keep it. If you are ill, pregnant, elderly or on regular medicine, keep a lighter form (fruit and milk, or one meal) and ask your doctor.", "कोई भी रख सकता है। बीमार, गर्भवती, वृद्ध या नियमित दवा लेनेवाले हल्का रूप रखें (फल-दूध, या एक समय भोजन) और डॉक्टर से पूछ लें।"),
      steps: [
        { t: T("Dashami, the day before", "दशमी, एक दिन पहले"), d: T("Eat one meal, before night (38.20). The Padma Purana lists what to avoid that day: a bell-metal plate, meat, masoor dal, chickpeas, kodo millet, leafy greens, honey, food from another’s house, a second meal, and sex (48.18–19).", "एक ही बार भोजन करें, रात से पहले (३८.२०)। पद्म पुराण उस दिन ये वर्जित बताता है: काँसे का पात्र, मांस, मसूर, चना, कोदो, साग, मधु, पराया अन्न, दूसरी बार भोजन और मैथुन (४८.१८–१९)।") },
        { t: T("Sankalp at dawn", "प्रातः संकल्प"), d: T("After bathing, take the vow at dawn (38.23) before an image of Vishnu, with water in your palm. A sankalp from the Padma Purana is given below (58.24).", "स्नान के बाद प्रातःकाल विष्णु की प्रतिमा के सामने हथेली में जल लेकर संकल्प करें (३८.२३)। पद्म पुराण का संकल्प-मन्त्र नीचे दिया है (५८.२४)।") },
        { t: T("Puja", "पूजा"), d: T("Worship Vishnu (Keshava) with flowers, tulasi, incense, a lamp and food offerings (38.31; 39.9–10). Each named Ekadashi adds its own form of Vishnu or rite; see the table.", "विष्णु (केशव) की फूल, तुलसी, धूप, दीप और नैवेद्य से पूजा करें (३८.३१; ३९.९–१०)। हर नामित एकादशी में विष्णु का अपना रूप या विधि है; तालिका देखें।") },
        { t: T("Through the day", "दिन भर"), d: T("Do not eat (37.60). Give up anger and greed, sleep in the day, and sex; spend the time on the scriptures (38.28–32). The text also forbids gambling, betel, slander, theft, violence and lies on Ekadashi (48.20–21).", "भोजन न करें (३७.६०)। क्रोध, लोभ, दिन में सोना और मैथुन छोड़ें; समय धर्म-ग्रन्थों में लगाएँ (३८.२८–३२)। ग्रन्थ एकादशी को जुआ, पान, निन्दा, चोरी, हिंसा और झूठ भी वर्जित करता है (४८.२०–२१)।") },
        { t: T("Night vigil (jagarana)", "रात्रि जागरण"), d: T("Stay awake before Vishnu with other devotees: kirtan, reading from the Puranas, an arati in every watch of the night (37.7, 37.18, 37.30–31). The text says that sleeping that night loses the fast (37.11).", "भक्तों के साथ विष्णु के सामने जागें: कीर्तन, पुराण-पाठ, और रात के हर प्रहर में आरती (३७.७, ३७.१८, ३७.३०–३१)। ग्रन्थ के अनुसार उस रात सो जाने से व्रत का फल चला जाता है (३७.११)।") },
        { t: T("Parana on Dvadashi", "द्वादशी को पारण"), d: T("Next morning bathe, worship Vishnu, offer the fast to him with the prayer below (37.80–81), give what you can to others, and then eat (37.78). The dates list gives the time window for your place.", "अगले दिन स्नान करके विष्णु की पूजा करें, नीचे दी प्रार्थना से व्रत उन्हें अर्पित करें (३७.८०–८१), यथाशक्ति दान दें, फिर भोजन करें (३७.७८)। आपके स्थान के लिए समय तिथि-सूची में दिया है।") }
      ],
      food: T("The texts ask for a complete fast (nirahara), and above all no grain: the Hari Bhakti Vilasa quotes the Narada Purana, ‘all sins equal to killing a Brahmin take refuge in food on Hari’s day’ (12.19). For those who cannot fast, the Dharmasindhu allows a graded list of substitutes, from one night meal down to fruit, milk or water alone (Pariccheda 1). Most people today keep a phalahar fast: no grains or pulses, but fruit, milk, curd, nuts, and foods such as sabudana, kuttu, singhara and potato; rock salt instead of common salt. This is popular practice and differs by family.", "ग्रन्थ पूर्ण उपवास (निराहार) कहते हैं, और सबसे बढ़कर अन्न का त्याग: हरिभक्तिविलास नारद पुराण का वचन उद्धृत करता है, ‘हरि के दिन ब्रह्महत्या के समान सब पाप अन्न में आ बसते हैं’ (१२.१९)। जो उपवास न कर सकें, उनके लिए धर्मसिन्धु क्रम से विकल्प देता है, रात में एक भोजन से लेकर केवल फल, दूध या जल तक (परिच्छेद १)। आज अधिकतर लोग फलाहार रखते हैं: अन्न और दाल नहीं, पर फल, दूध, दही, मेवे, और साबूदाना, कुट्टू, सिंघाड़ा, आलू जैसे पदार्थ; साधारण नमक के स्थान पर सेंधा नमक। यह लोक-प्रचलित परम्परा है और परिवार के अनुसार भिन्न है।"),
      parana: T("On Dvadashi, after sunrise, while Dvadashi lasts (Padma Purana 37.78; Hari Bhakti Vilasa 13.241). Not during Hari-vasara, the first quarter of Dvadashi (Hari Bhakti Vilasa 13.258, quoting the Vishnudharmottara; Dharmasindhu 1). When Dvadashi is long, the preferred time is the first three muhurtas of the morning, about the first fifth of the daylight; if Hari-vasara lasts beyond them, the Dharmasindhu records the view that the parana is then taken in the afternoon, not at midday (Pariccheda 1). If Dvadashi is very short, the Padma Purana allows the parana even at night (37.82–83), and the Dharmasindhu allows breaking the fast with water alone in a difficulty. The dates list gives this window for your place.", "द्वादशी को सूर्योदय के बाद, द्वादशी रहते (पद्म पुराण ३७.७८; हरिभक्तिविलास १३.२४१)। हरिवासर, यानी द्वादशी के पहले चौथाई भाग, में नहीं (हरिभक्तिविलास १३.२५८, विष्णुधर्मोत्तर से; धर्मसिन्धु १)। द्वादशी लम्बी हो तो प्रातःकाल के पहले तीन मुहूर्त, लगभग दिन का पहला पाँचवाँ भाग, उत्तम है; यदि हरिवासर उनके बाद तक रहे, तो धर्मसिन्धु यह मत बताता है कि पारण मध्याह्न में नहीं, अपराह्न में हो (परिच्छेद १)। द्वादशी बहुत छोटी हो तो पद्म पुराण रात में भी पारण की अनुमति देता है (३७.८२–८३), और कठिनाई में धर्मसिन्धु केवल जल से पारण की अनुमति देता है। आपके स्थान के लिए यह समय तिथि-सूची में है।"),
      sa: [
        { t: T("Sankalp", "संकल्प"), sa: "अद्य स्थित्वा निराहारः सर्वभोगविवर्जितः ।\nश्वो भोक्ष्ये पुण्डरीकाक्ष शरणं मे भवाच्युत ॥",
          m: T("Today I stay without food, giving up all enjoyments; tomorrow I shall eat, O lotus-eyed one. Be my refuge, Achyuta.", "आज मैं सब भोग छोड़कर निराहार रहूँगा; हे कमलनयन, कल भोजन करूँगा। हे अच्युत, आप मेरी शरण हों।"),
          src: T("Padma Purana, Uttara Khanda 58.24", "पद्म पुराण, उत्तर खण्ड ५८.२४"), url: PADMA(58) },
        { t: T("At the parana", "पारण के समय"), sa: "अज्ञानतिमिरान्धस्य व्रतेनानेन केशव ।\nप्रसीद सुमुखो भूत्वा ज्ञानदृष्टिप्रदो भव ॥",
          m: T("O Keshava, be pleased by this vow. Turn your kind face to me, blinded by the darkness of ignorance, and give me the sight of knowledge.", "हे केशव, इस व्रत से प्रसन्न हों। अज्ञान के अन्धकार से अन्धे मुझ पर कृपादृष्टि करें और ज्ञान की दृष्टि दें।"),
          src: T("Padma Purana, Uttara Khanda 37.80–81", "पद्म पुराण, उत्तर खण्ड ३७.८०–८१"), url: PADMA(37) }
      ],
      recite: ["vishnu-sahasranama", "om-jai-jagdish-hare", "achyutashtakam", "vishnu-om-namo-bhagavate-vasudevaya", "vishnu-shantakaram", "purusha-suktam", "krishna-hare-krishna", "gita-chapter-12"],
      katha: {
        t: T("How Ekadashi was born", "एकादशी की उत्पत्ति"),
        p: [
          T("In the Krita age a demon named Mura, son of Talajangha, ruled from the city of Chandravati. He defeated Indra and the gods, set up his own Indra, Agni, Moon, Sun, Wind and Varuna, and left the gods wandering the earth (38.50–70). On Shiva’s advice they went to Vishnu, who lay asleep on the waters. Vishnu went to war and destroyed Mura’s armies with his arrows and discus, but Mura fought on alone, and the two wrestled for a thousand divine years (76–79).",
            "सत्ययुग में तालजंघ का पुत्र मुर नाम का दानव चन्द्रावती नगरी से राज करता था। उसने इन्द्र और देवताओं को हराकर अपने ही इन्द्र, अग्नि, चन्द्र, सूर्य, वायु और वरुण बैठा दिए, और देवता पृथ्वी पर भटकने लगे (३८.५०–७०)। शिवजी के कहने पर वे जल में सोए विष्णु के पास गए। विष्णु ने बाणों और चक्र से मुर की सेना नष्ट कर दी, पर मुर अकेला लड़ता रहा और दोनों में हज़ार दिव्य वर्षों तक मल्लयुद्ध हुआ (७६–७९)।"),
          T("Wearied, Vishnu went to Badarikashrama and lay down to sleep in a cave named Simhavati, twelve yojanas long, with a single door (80–82). Mura followed and saw him asleep. As he made ready to kill him, a maiden came out of Vishnu’s body, born of a portion of his radiance and bearing divine weapons. She challenged Mura and burned him to ashes with a single sound, ‘hum’ (85–88).",
            "थककर विष्णु बदरिकाश्रम गए और बारह योजन लम्बी, एक ही द्वार वाली सिंहावती नाम की गुफा में सो गए (८०–८२)। मुर पीछे-पीछे पहुँचा और उन्हें सोता देखकर मारने को उद्यत हुआ। तभी विष्णु के शरीर से, उनके तेज के अंश से जन्मी, दिव्य अस्त्र धारण किए एक कन्या प्रकट हुई। उसने मुर को ललकारा और केवल ‘हुं’ की ध्वनि से उसे भस्म कर दिया (८५–८८)।"),
          T("Vishnu woke and asked who had killed the demon. ‘I did, by your grace,’ she said (93). He offered her a boon. She asked to be first among holy days, to remove obstacles, and to give success to all who fast on her day, whether they keep a full fast, eat once at night, or eat a single meal (98–101). Vishnu granted it and said, ‘I regard you as my own power’ (104). Of the tithis dear to him he named Ekadashi above all, and said that the bright and dark Ekadashis are equal (105–108).",
            "विष्णु जागे और पूछा कि दानव को किसने मारा। कन्या बोली, ‘मैंने, आपकी कृपा से’ (९३)। विष्णु ने वर माँगने को कहा। उसने माँगा कि वह सब पुण्य-तिथियों में प्रधान हो, विघ्न हरे, और जो उसके दिन उपवास करें, चाहे पूरा उपवास, रात में एक बार भोजन या एक समय भोजन, उन्हें सिद्धि दे (९८–१०१)। विष्णु ने वर दिया और कहा, ‘मैं तुम्हें अपनी शक्ति मानता हूँ’ (१०४)। अपनी प्रिय तिथियों में उन्होंने एकादशी को सर्वोपरि बताया, और कहा कि शुक्ल और कृष्ण एकादशी में कोई भेद नहीं (१०५–१०८)।")
        ],
        src: T("Padma Purana, Uttara Khanda 38 (Sanskrit Wikisource numbering). The text names the maiden only in the speaker labels, ‘Ekadashi said’; it does not explain the name.", "पद्म पुराण, उत्तर खण्ड ३८ (संस्कृत विकिस्रोत की संख्या)। ग्रन्थ कन्या का नाम केवल वक्ता-संकेत ‘एकादश्युवाच’ में देता है; नाम का कारण नहीं बताता।"),
        url: PADMA(38)
      },
      notes: [
        T("Smarta and Vaishnava days. The Dharmasindhu counts two kinds of ‘touch’ by Dashami: at sunrise, which Smartas reject, and at arunodaya, the four ghatikas (96 minutes) before sunrise, which Vaishnavas reject (Pariccheda 1). So Smarta householders keep the day on which Ekadashi holds at sunrise. When Ekadashi and Dvadashi both last past the next sunrise, they keep the second day; when only Ekadashi does, householders keep the first day and ascetics the second (Dharmasindhu 1; the Padma Purana says the same, 62.31–32). When the following day has no Dvadashi at all, leaving none for the parana, the Nirnaya Sindhu has the fast kept on the day before, even though Dashami touches it. Vaishnavas, following the Hari Bhakti Vilasa, leave an Ekadashi touched by Dashami at arunodaya and fast on Dvadashi (12.319, 12.342); they also move the fast to Dvadashi in a few other cases, the Mahadvadashis (12.391–392). In those months the two dates differ by a day; both are shown in the list above. For the Mahadvadashis, follow your Vaishnava calendar.",
          "स्मार्त और वैष्णव तिथि। धर्मसिन्धु दशमी के दो प्रकार के ‘वेध’ गिनाता है: सूर्योदय पर, जिसे स्मार्त छोड़ते हैं, और अरुणोदय पर, यानी सूर्योदय से पहले की चार घड़ी (९६ मिनट), जिसे वैष्णव छोड़ते हैं (परिच्छेद १)। इसलिए स्मार्त गृहस्थ उस दिन व्रत रखते हैं जिस दिन सूर्योदय पर एकादशी हो। एकादशी और द्वादशी दोनों अगले सूर्योदय तक रहें तो दूसरा दिन; केवल एकादशी रहे तो गृहस्थ पहला और संन्यासी दूसरा दिन रखते हैं (धर्मसिन्धु १; पद्म पुराण भी यही कहता है, ६२.३१–३२)। यदि अगले दिन बिल्कुल द्वादशी न हो और पारण के लिए द्वादशी न बचे, तो निर्णयसिन्धु दशमी-विद्धा होने पर भी पहले दिन व्रत रखने को कहता है। वैष्णव हरिभक्तिविलास के अनुसार अरुणोदय में दशमी से विद्ध एकादशी छोड़कर द्वादशी को व्रत रखते हैं (१२.३१९, १२.३४२); कुछ और स्थितियों में, जिन्हें महाद्वादशी कहते हैं, वे व्रत द्वादशी को करते हैं (१२.३९१–३९२)। ऐसे महीनों में दोनों तिथियाँ एक दिन अलग होती हैं; ऊपर की सूची में दोनों दी गई हैं। महाद्वादशी के लिए अपने वैष्णव पंचांग को देखें।"),

        T("In Maharashtra, Ashadhi (Devshayani) and Kartiki (Prabodhini) Ekadashi are the great days of the Pandharpur pilgrimage to Vitthala (regional tradition). In South India the Shukla Ekadashi that falls while the Sun is in Dhanu is kept as Vaikuntha Ekadashi (see the festival calendar).",
          "महाराष्ट्र में आषाढ़ी (देवशयनी) और कार्तिकी (प्रबोधिनी) एकादशी पंढरपुर में विठ्ठल की यात्रा के बड़े दिन हैं (क्षेत्रीय परम्परा)। दक्षिण भारत में सूर्य के धनु राशि में रहते पड़नेवाली शुक्ल एकादशी वैकुण्ठ एकादशी के रूप में मनाई जाती है (पर्व कैलेण्डर देखें)।")
      ],
      sources: [
        Object.assign(T("Padma Purana, Uttara Khanda 36–63 (Sanskrit Wikisource), read for every chapter cited here", "पद्म पुराण, उत्तर खण्ड ३६–६३ (संस्कृत विकिस्रोत), यहाँ उद्धृत हर अध्याय पढ़ा गया"), { url: PADMA(38) }),
        Object.assign(T("Hari Bhakti Vilasa of Gopala Bhatta, vilasas 12–13 (Sanskrit with Hindi, ed. Haridas Shastri, vol. 2)", "गोपाल भट्ट का हरिभक्तिविलास, विलास १२–१३ (संस्कृत, हिन्दी सहित, सं. हरिदास शास्त्री, भाग २)"), { url: "https://archive.org/details/hbv_vol2" }),
        Object.assign(T("Dharmasindhu, Pariccheda 1 (Nirnaya Sagar Press, 1888); Nirnaya Sindhu, Pariccheda 1", "धर्मसिन्धु, परिच्छेद १ (निर्णयसागर प्रेस, १८८८); निर्णयसिन्धु, परिच्छेद १"), { url: "https://archive.org/details/dharmasindhubykashinathupadhyaya1888nirnaysagarpress_498_a" }),
        Object.assign(T("Dates: the rules above, checked against Drik Panchang’s Smarta and Vaishnava Ekadashi lists for New Delhi, 2026 and 2027 (all 49 dates agree)", "तिथियाँ: ऊपर के नियम, दृक् पंचांग की नई दिल्ली की २०२६ और २०२७ की स्मार्त और वैष्णव एकादशी सूचियों से मिलाए गए (सभी ४९ तिथियाँ मेल खाती हैं)"), { url: DRIK + "vrats/ekadashidates.html" })
      ],
      names: EKADASHI,
      kw: "ekadashi ekadasi gyaras kab hai ekadashi vrat katha niyam parana time vaishnava smarta nirjala devshayani prabodhini dev uthani mokshada utpanna saphala putrada shattila jaya vijaya amalaki papmochani kamada varuthini mohini apara yogini kamika aja parivartini indira papankusha rama padmini parama एकादशी एकादशी व्रत कथा ग्यारस पारण एकादशी कब है निर्जला देवशयनी देवउठनी मोक्षदा उत्पन्ना पुत्रदा षट्तिला आमलकी पापमोचनी कामदा मोहिनी अपरा योगिनी कामिका अजा इन्दिरा पापांकुशा रमा"
    },
    {
      id: "pradosh", group: "monthly", god: "shiva", page: true, calc: { ts: [13, 28], rule: "pradosh" },
      t: T("Pradosh", "प्रदोष"),
      short: T("The thirteenth tithi of each fortnight, when Shiva is worshipped at dusk.", "हर पक्ष की त्रयोदशी, जब सन्ध्या के समय शिव की पूजा होती है।"),
      when: T("Trayodashi of both fortnights. The vrat is kept on the day Trayodashi holds in the evening twilight after sunset (pradosh kaal), which the Dharmasindhu and Nirnaya Sindhu define as the three muhurtas after sunset, about two and a half hours. It is called Soma pradosh on a Monday, Bhauma pradosh on a Tuesday and Shani pradosh on a Saturday.", "दोनों पक्षों की त्रयोदशी। व्रत उस दिन रखा जाता है जिस दिन सूर्यास्त के बाद की सन्ध्या (प्रदोष काल) में त्रयोदशी हो, जिसे धर्मसिन्धु और निर्णयसिन्धु सूर्यास्त के बाद के तीन मुहूर्त, लगभग ढाई घण्टे, बताते हैं। सोमवार को पड़े तो सोम प्रदोष, मंगलवार को भौम प्रदोष और शनिवार को शनि प्रदोष कहलाता है।"),
      about: [
        T("‘The evening of Trayodashi is called pradosha; then Mahadeva alone is to be worshipped by those who seek results’ (Skanda Purana, Brahmottara Khanda 6.5). The same chapter says that at pradosha Shiva dances on Kailasa while the gods play for him, Sarasvati on the vina, Indra on the flute, Vishnu on the mridanga (6.76–78).",
          "‘त्रयोदशी तिथि की सन्ध्या को प्रदोष कहते हैं; फल चाहनेवालों को तब केवल महादेव की पूजा करनी चाहिए’ (स्कन्द पुराण, ब्रह्मोत्तर खण्ड ६.५)। उसी अध्याय में है कि प्रदोष में शिव कैलास पर नृत्य करते हैं और देवता वाद्य बजाते हैं: सरस्वती वीणा, इन्द्र बाँसुरी, विष्णु मृदंग (६.७६–७८)।"),
        T("The text says this worship removes poverty, debt and illness (6.9–14) and brings wealth and family in this life (6.75). It is open to all: ‘If one is poor and cannot do more, let him worship as far as he can; Gaurisha is pleased with a single flower given with devotion’ (7.56).",
          "ग्रन्थ के अनुसार यह पूजा दरिद्रता, ऋण और रोग दूर करती है (६.९–१४) और इसी जीवन में धन और परिवार देती है (६.७५)। यह सबके लिए है: ‘जो निर्धन हो और अधिक न कर सके, वह यथाशक्ति पूजे; भक्ति से दिए एक फूल से भी गौरीश प्रसन्न होते हैं’ (७.५६)।")
      ],
      who: T("Anyone, in both fortnights (7.2). Many keep only the Shukla or only the Krishna pradosh, or only those on a Monday or Saturday (popular practice).", "कोई भी, दोनों पक्षों में (७.२)। अनेक लोग केवल शुक्ल या केवल कृष्ण पक्ष का प्रदोष, या केवल सोमवार-शनिवार वाला प्रदोष रखते हैं (लोक-प्रचलित परम्परा)।"),
      steps: [
        { t: T("Fast through the day", "दिन भर उपवास"), d: T("Keep the day without food (7.2). Fruit and milk in the day is common popular practice.", "दिन में भोजन न करें (७.२)। दिन में फल-दूध लेना लोक-प्रचलित है।") },
        { t: T("Bathe before sunset", "सूर्यास्त से पहले स्नान"), d: T("Bathe about three ghatikas (72 minutes) before sunset, put on white clothes and keep silence (7.2–3).", "सूर्यास्त से लगभग तीन घड़ी (७२ मिनट) पहले स्नान करें, श्वेत वस्त्र पहनें और मौन रखें (७.२–३)।") },
        { t: T("Prepare the place", "स्थान तैयार करें"), d: T("Clean the ground before the image or linga with fresh water, and decorate it; the text describes a canopy and a lotus drawn in five colours (7.4–6).", "प्रतिमा या शिवलिंग के सामने की भूमि स्वच्छ जल से शुद्ध करें और सजाएँ; ग्रन्थ में मण्डप और पाँच रंगों से बने कमल का वर्णन है (७.४–६)।") },
        { t: T("Ganesha, guru, and meditation", "गणेश, गुरु और ध्यान"), d: T("Bow to your guru and to Ganesha (7.9). Meditate on Shiva, three-eyed, moon-crested, blue-throated, with Parvati at his left (7.12–22).", "गुरु और गणेश को प्रणाम करें (७.९)। त्रिनेत्र, चन्द्रशेखर, नीलकण्ठ शिव का, बाईं ओर पार्वती सहित, ध्यान करें (७.१२–२२)।") },
        { t: T("Sankalp and abhisheka", "संकल्प और अभिषेक"), d: T("Take the sankalp, praying for freedom from debt, sin, misfortune and poverty (7.27). Bathe the linga with water and panchamrita (7.45).", "ऋण, पाप, दुर्भाग्य और दरिद्रता से मुक्ति की प्रार्थना के साथ संकल्प करें (७.२७)। शिवलिंग का जल और पंचामृत से अभिषेक करें (७.४५)।") },
        { t: T("Offerings", "अर्पण"), d: T("Offer bilva leaves and whatever flowers are at hand (7.49–51), food offerings such as kheer and sweets (7.52), betel, and the arati (7.54).", "बेलपत्र और जो फूल मिलें (७.४९–५१), खीर, मिठाई जैसा नैवेद्य (७.५२), ताम्बूल और आरती (७.५४) अर्पित करें।") },
        { t: T("Praise and pradakshina", "स्तुति और प्रदक्षिणा"), d: T("Recite hymns, prostrate, walk around the shrine (7.57–58), and give food or a gift to someone in need (7.71).", "स्तुति करें, साष्टांग प्रणाम और प्रदक्षिणा करें (७.५७–५८), और किसी को भोजन या दान दें (७.७१)।") },
        { t: T("Break the fast after the puja", "पूजा के बाद व्रत खोलें") , d: T("Eat only after the evening worship is complete; the text blames a king who ate at night with his observance unfinished (6.67).", "सायं पूजा पूरी होने पर ही भोजन करें; ग्रन्थ में उस राजा का दोष बताया गया है जिसने व्रत अधूरा छोड़कर रात में भोजन किया (६.६७)।") }
      ],
      food: T("A fast through the day; after the evening puja, a sattvik meal. Fruit and milk in the day is popular practice.", "दिन भर उपवास; सायं पूजा के बाद सात्त्विक भोजन। दिन में फल-दूध लोक-प्रचलित है।"),
      parana: T("The same evening, after the pradosh puja.", "उसी शाम, प्रदोष पूजा के बाद।"),
      sa: [
        { t: T("What pradosh is", "प्रदोष क्या है"), sa: "त्रयोदश्यां तिथौ सायं प्रदोषः परिकीर्तितः ।\nतत्र पूज्यो महादेवो नान्यो देवः फलार्थिभिः ॥",
          m: T("The evening of the thirteenth tithi is called pradosha. Then those who seek results should worship Mahadeva, and no other god.", "त्रयोदशी तिथि की सन्ध्या प्रदोष कहलाती है। तब फल चाहनेवाले महादेव की पूजा करें, किसी अन्य देवता की नहीं।"),
          src: T("Skanda Purana, Brahmottara Khanda 6.5", "स्कन्द पुराण, ब्रह्मोत्तर खण्ड ६.५"), url: SKANDA_BK(6) }
      ],
      recite: ["shiva-om-namah-shivaya", "shiv-chalisa", "om-jai-shiv-omkara", "rudrashtakam", "shiv-panchakshara-stotram", "lingashtakam", "bilvashtakam", "shiva-mahamrityunjaya", "shiva-mahimna-stotram"],
      katha: {
        t: T("Dharmagupta and Shuchivrata", "धर्मगुप्त और शुचिव्रत"),
        p: [
          T("Satyaratha, king of Vidarbha, was killed in battle by the Shalva kings who besieged his city. His queen, who was with child, fled by night. At dawn she reached a lake and gave birth under a tree, and when she went into the water to drink, a crocodile seized her (6.16–30). A poor Brahmin widow named Uma, carrying her own year-old son, found the crying newborn. She hesitated, not knowing whose child he was, but Shiva, in the guise of a mendicant, told her to raise him (6.32–42). She brought up both boys on alms in the village of Ekachakra (6.45–47).",
            "विदर्भ के राजा सत्यरथ नगर घेरनेवाले शाल्व राजाओं से युद्ध में मारे गए। उनकी गर्भवती रानी रात में भाग निकली। भोर में वह एक सरोवर पर पहुँची, एक पेड़ के नीचे बालक को जन्म दिया, और पानी पीने उतरी तो एक ग्राह (मगर) ने उसे पकड़ लिया (६.१६–३०)। उमा नाम की एक निर्धन विधवा ब्राह्मणी अपने एक वर्ष के पुत्र को लिए वहाँ आई और रोते हुए शिशु को देखा। बालक किसका है यह न जानकर वह हिचकी, पर भिक्षुक के वेश में स्वयं शिव ने उसे पालने को कहा (६.३२–४२)। उसने एकचक्रा गाँव में भिक्षा से दोनों बालकों को पाला (६.४५–४७)।"),
          T("One day in a temple the sage Shandilya told her their past. The king, in his previous life, had left his pradosha worship half done because of an uproar in the city, had a captured enemy beheaded, and eaten at night with his observance unfinished; his son had skipped the worship altogether. Hence the king’s death and the prince’s poverty (6.62–70). Shandilya taught the boys the worship of Shiva at pradosha, and Uma told him their names: her own son Shuchivrata, and the prince, whom she had named Dharmagupta (7.2–80).",
            "एक दिन मन्दिर में ऋषि शाण्डिल्य ने उसे इनका पूर्वजन्म बताया। राजा ने पिछले जन्म में नगर में कोलाहल सुनकर प्रदोष पूजा अधूरी छोड़ दी थी, एक बन्दी शत्रु का सिर कटवाया था और व्रत अधूरा रहते रात में भोजन किया था; उसके पुत्र ने पूजा की ही नहीं थी। इसी से राजा की मृत्यु हुई और राजकुमार दरिद्र हुआ (६.६२–७०)। शाण्डिल्य ने बालकों को प्रदोष में शिव-पूजा सिखाई, और उमा ने नाम बताए: अपना पुत्र शुचिव्रत, और राजकुमार, जिसका नाम उसने धर्मगुप्त रखा था (७.२–८०)।"),
          T("After four months Shuchivrata found a pot of treasure on the river bank; Dharmagupta would not take half, saying it came from his brother’s merit (7.85–95). A year later, in a forest, Dharmagupta met Amshumati, daughter of the gandharva king Dravika, who gave him her pearl necklace (7.97–125). Dravika told him that Shiva had spoken of him, and gave him his daughter with a gandharva army as dowry (7.136–152). With it Dharmagupta won back his father’s kingdom and was crowned; Uma became queen mother and Shuchivrata his brother (7.156–158).",
            "चार महीने बाद शुचिव्रत को नदी के किनारे धन से भरा घड़ा मिला; धर्मगुप्त ने आधा भाग लेने से मना किया, कहा कि यह भाई के पुण्य का फल है (७.८५–९५)। एक वर्ष बाद वन में धर्मगुप्त की भेंट गन्धर्वराज द्रविक की पुत्री अंशुमती से हुई, जिसने उसे अपना मोतियों का हार दिया (७.९७–१२५)। द्रविक ने बताया कि शिव ने उससे धर्मगुप्त की बात कही थी, और गन्धर्व सेना के साथ अपनी पुत्री का विवाह उससे कर दिया (७.१३६–१५२)। उस सेना से धर्मगुप्त ने पिता का राज्य फिर जीता और राजा बना; उमा राजमाता बनी और शुचिव्रत उसका भाई (७.१५६–१५८)।")
        ],
        src: T("Skanda Purana, Brahma Khanda, Brahmottara Khanda 6–7 (Sanskrit Wikisource). The text ends: whoever hears this story, or tells it at the end of the pradosha puja, will not know poverty (7.162–163).", "स्कन्द पुराण, ब्रह्म खण्ड, ब्रह्मोत्तर खण्ड ६–७ (संस्कृत विकिस्रोत)। ग्रन्थ के अन्त में है: जो यह कथा सुने, या प्रदोष पूजा के अन्त में सुनाए, उसे दरिद्रता नहीं होती (७.१६२–१६३)।"),
        url: SKANDA_BK(7)
      },
      notes: [
        T("Shani pradosh. The Skanda Purana tells of a cowherd boy in Ujjayini who worshipped a stone as a Shiva linga, with offerings he only imagined, at pradosha on a Saturday. Hanuman says of him: ‘A pradosha on a Saturday is rare for all beings, and rarer still in the Krishna paksha’ (Brahmottara Khanda 5.74–75).", "शनि प्रदोष। स्कन्द पुराण में उज्जयिनी के एक ग्वाल-बालक की कथा है जिसने शनिवार के प्रदोष में एक पत्थर को शिवलिंग मानकर मन से कल्पित सामग्री से पूजा की। हनुमान उसके बारे में कहते हैं: ‘शनिवार का प्रदोष सब प्राणियों के लिए दुर्लभ है, और कृष्ण पक्ष में तो और भी दुर्लभ’ (ब्रह्मोत्तर खण्ड ५.७४–७५)।"),
        T("Soma pradosh. The same Khanda says Shiva worship is especially fruitful on a Monday that also has pradosha (8.8). Bhauma pradosh, on a Tuesday, is popular practice; we did not find it in the Skanda Purana chapters we read.", "सोम प्रदोष। इसी खण्ड में है कि प्रदोष वाले सोमवार को शिव-पूजा विशेष फल देती है (८.८)। मंगलवार का भौम प्रदोष लोक-प्रचलित है; स्कन्द पुराण के जो अध्याय हमने पढ़े उनमें यह नहीं मिला।")
      ],
      sources: [
        Object.assign(T("Skanda Purana, Brahmottara Khanda 5–8 (Sanskrit Wikisource)", "स्कन्द पुराण, ब्रह्मोत्तर खण्ड ५–८ (संस्कृत विकिस्रोत)"), { url: SKANDA_BK(6) }),
        Object.assign(T("Dharmasindhu, Pariccheda 1 (pradosha kala) and Nirnaya Sindhu, Pariccheda 1", "धर्मसिन्धु, परिच्छेद १ (प्रदोष काल) और निर्णयसिन्धु, परिच्छेद १"), { url: "https://archive.org/details/dharmasindhubykashinathupadhyaya1888nirnaysagarpress_498_a" }),
        Object.assign(T("Dates checked against Drik Panchang’s pradosh list for New Delhi, 2026 (all 25 agree)", "तिथियाँ दृक् पंचांग की नई दिल्ली की २०२६ की प्रदोष सूची से मिलाई गईं (सभी २५ मेल खाती हैं)"), { url: DRIK + "vrats/pradoshdates.html" })
      ],
      kw: "pradosh pradosham pradosh vrat kab hai pradosh vrat katha soma pradosh bhauma pradosh shani pradosh trayodashi shiva puja evening प्रदोष प्रदोष व्रत प्रदोष व्रत कथा सोम प्रदोष भौम प्रदोष शनि प्रदोष त्रयोदशी शिव पूजा"
    },
    {
      id: "sankashti", group: "monthly", god: "ganesha", page: true, calc: { ts: [19], rule: "moonrise" },
      t: T("Sankashti Chaturthi", "संकष्टी चतुर्थी"),
      short: T("The fourth tithi after the full moon: a fast for Ganesha, broken after moonrise.", "पूर्णिमा के बाद की चतुर्थी: गणेशजी का व्रत, जो चन्द्रोदय के बाद खोला जाता है।"),
      when: T("Krishna paksha Chaturthi, kept on the day the Chaturthi holds at moonrise (Dharmasindhu 1; Nirnaya Sindhu 1). When it falls on a Tuesday it is called Angaraki (popular practice).", "कृष्ण पक्ष की चतुर्थी, उस दिन जिस दिन चन्द्रोदय के समय चतुर्थी हो (धर्मसिन्धु १; निर्णयसिन्धु १)। मंगलवार को पड़े तो अंगारकी कहलाती है (लोक-प्रचलित परम्परा)।"),
      about: [
        T("Sankashta means trouble or distress; the vrat is kept to have troubles removed. The Ganesha Purana gives it in full: on the Chaturthi of the dark fortnight, at night, at moonrise, worship Ganesha, praying with each offering ‘remove my trouble’, hear the katha, and offer arghya to the Moon (Upasana Khanda 1.69.9–60). It names earlier keepers of the vrat: Parvati, Agastya, Damayanti, Rukmini and Krishna (1.70).",
          "संकष्ट का अर्थ है संकट या कष्ट; यह व्रत संकट दूर करने के लिए रखा जाता है। गणेश पुराण इसे विस्तार से देता है: कृष्ण पक्ष की चतुर्थी को रात में चन्द्रोदय होने पर गणेश की पूजा करें, हर उपचार के साथ ‘संकटं मे निवारय’ कहें, कथा सुनें, और चन्द्रमा को अर्घ्य दें (उपासना खण्ड १.६९.९–६०)। पहले यह व्रत करनेवालों में वह पार्वती, अगस्त्य, दमयन्ती, रुक्मिणी और कृष्ण के नाम लेता है (१.७०)।"),
        T("The Narada Purana gives the same rite for the Chaturthi of Magha (Purva Bhaga 113.72–79). The Dharmasindhu says it may be kept on every Krishna Chaturthi from Shravana onwards, for life, for twenty-one years, or for one year (Pariccheda 2).",
          "नारद पुराण यही विधि माघ की चतुर्थी के लिए देता है (पूर्व भाग ११३.७२–७९)। धर्मसिन्धु के अनुसार इसे श्रावण से आरम्भ करके हर कृष्ण चतुर्थी को, जीवन भर, इक्कीस वर्ष, या एक वर्ष तक रखा जा सकता है (परिच्छेद २)।")
      ],
      who: T("Anyone. It is widely kept by mothers for their children in north India, and by men and women alike in Maharashtra (popular practice).", "कोई भी। उत्तर भारत में माताएँ सन्तान के लिए और महाराष्ट्र में स्त्री-पुरुष दोनों इसे व्यापक रूप से रखते हैं (लोक-प्रचलित परम्परा)।"),
      steps: [
        { t: T("Morning bath and sankalp", "प्रातः स्नान और संकल्प"), d: T("Bathe, in the text with herbs and white sesame, and take the vow while meditating on Ganesha (Ganesha Purana 1.69.7–8).", "स्नान करें, ग्रन्थ के अनुसार औषधियों और सफ़ेद तिल से, और गणेश का ध्यान करते हुए संकल्प लें (गणेश पुराण १.६९.७–८)।") },
        { t: T("Fast until moonrise", "चन्द्रोदय तक उपवास"), d: T("Keep the fast through the day and wait for the Moon (Narada Purana 113.72–73). Fruit and milk in the day is popular practice.", "दिन भर उपवास रखें और चन्द्रमा की प्रतीक्षा करें (नारद पुराण ११३.७२–७३)। दिन में फल-दूध लेना लोक-प्रचलित है।") },
        { t: T("Worship at moonrise", "चन्द्रोदय पर पूजा"), d: T("Set up an image of Ganesha (a clay one will do) and worship it with the sixteen offerings (Narada Purana 113.73–74), with twenty-one blades of durva grass (Ganesha Purana 1.69). Offer modak, or sesame-and-jaggery sweets (113.75).", "गणेश की प्रतिमा (मिट्टी की भी चलेगी) स्थापित करके षोडशोपचार पूजा करें (नारद पुराण ११३.७३–७४), इक्कीस दूर्वा सहित (गणेश पुराण १.६९)। मोदक या तिल-गुड़ का नैवेद्य चढ़ाएँ (११३.७५)।") },
        { t: T("Katha and arghya to the Moon", "कथा और चन्द्र-अर्घ्य"), d: T("Hear the katha (Ganesha Purana 1.69.57). Then offer arghya to the Moon from a copper vessel: water with red sandal, kusha, durva, flowers, rice, shami leaves and curd, with the mantra below (Narada Purana 113.75–77).", "कथा सुनें (गणेश पुराण १.६९.५७)। फिर ताँबे के पात्र से चन्द्रमा को अर्घ्य दें: जल में लाल चन्दन, कुश, दूर्वा, फूल, अक्षत, शमी-पत्र और दही, नीचे दिए मन्त्र के साथ (नारद पुराण ११३.७५–७७)।") },
        { t: T("Break the fast", "व्रत खोलें"), d: T("Feed others as you can, then eat (Narada Purana 113.78).", "यथाशक्ति दूसरों को भोजन कराएँ, फिर स्वयं भोजन करें (नारद पुराण ११३.७८)।") }
      ],
      food: T("A fast until moonrise. Many take fruit, milk and sabudana in the day and avoid grain until the Moon is seen (popular practice).", "चन्द्रोदय तक उपवास। अनेक लोग दिन में फल, दूध, साबूदाना लेते हैं और चन्द्र-दर्शन तक अन्न नहीं खाते (लोक-प्रचलित परम्परा)।"),
      parana: T("After moonrise, the puja and the arghya to the Moon. Moonrise time for your place is in the dates list.", "चन्द्रोदय, पूजा और चन्द्र-अर्घ्य के बाद। आपके स्थान का चन्द्रोदय तिथि-सूची में है।"),
      sa: [
        { t: T("Arghya to the Moon", "चन्द्रमा को अर्घ्य"), sa: "गगनार्णवमाणिक्य चन्द्र दाक्षायणीपते ।\nगृहाणार्घ्यं मया दत्तं गणेशप्रतिरूपक ॥",
          m: T("O Moon, jewel of the ocean of the sky, lord of Daksha’s daughters, image of Ganesha: accept the arghya I offer.", "हे चन्द्र, आकाश-समुद्र के रत्न, दक्ष-कन्याओं के स्वामी, गणेश के प्रतिरूप: मेरा दिया अर्घ्य ग्रहण करें।"),
          src: T("Narada Purana, Purva Bhaga 113.77", "नारद पुराण, पूर्व भाग ११३.७७"), url: WS + "नारदपुराणम्-_पूर्वार्धः/अध्यायः_११३" }
      ],
      recite: ["sankatnashan-ganesh-stotram", "ganesh-chalisa", "jai-ganesh-deva", "ganapati-atharvashirsha", "ganesha-om-gam", "ganesha-vakratunda", "ganesha-pancharatnam"],
      katha: {
        t: T("King Kritavirya and his son", "राजा कृतवीर्य और उनका पुत्र"),
        p: [
          T("King Kritavirya had no son. One night his dead father appeared to him in a dream. He said he had asked Brahma how his son might have children, and Brahma had told him of the Sankashta Chaturthi vrata and written it down; he gave the book to Kritavirya and told him to keep the vrata for a year (1.68.1–12). When the king woke, the book was in his hand, and his Brahmins explained it (68.14–29). The king and queen kept the vrata, and a son was born, but without arms or legs (72.2–4). They named him Kartavirya (72.25).",
            "राजा कृतवीर्य के कोई पुत्र नहीं था। एक रात उनके दिवंगत पिता स्वप्न में आए। उन्होंने बताया कि उन्होंने ब्रह्मा से पूछा था कि उनके पुत्र को सन्तान कैसे हो, और ब्रह्मा ने संकष्ट चतुर्थी व्रत बताकर उसे लिख दिया था; वह पुस्तक उन्होंने कृतवीर्य को दी और एक वर्ष यह व्रत करने को कहा (१.६८.१–१२)। राजा जागे तो पुस्तक उनके हाथ में थी, और ब्राह्मणों ने उसका अर्थ समझाया (६८.१४–२९)। राजा-रानी ने व्रत किया और पुत्र हुआ, पर बिना हाथ-पैर के (७२.२–४)। उन्होंने उसका नाम कार्तवीर्य रखा (७२.२५)।"),
          T("Twelve years later the sage Dattatreya came, and saw the cause in meditation: during the night vigil of the vrata the king had yawned and had not sipped water to purify himself, and so had slighted the vrata (72.37–38). He gave the boy a one-syllable mantra of Ganesha and told him to worship Ganesha with fasts for twelve years (72.41–43). The boy asked to be taken into the forest, and there he repeated the mantra, living on air, still as a stone, for twelve years (72.44–73.2).",
            "बारह वर्ष बाद ऋषि दत्तात्रेय आए और ध्यान से कारण जाना: व्रत के रात्रि-जागरण में राजा ने जम्हाई ली थी और आचमन नहीं किया था, इस प्रकार व्रत का अनादर हुआ था (७२.३७–३८)। उन्होंने बालक को गणेश का एकाक्षर मन्त्र दिया और बारह वर्ष उपवास सहित गणेश की आराधना करने को कहा (७२.४१–४३)। बालक ने कहा कि उसे वन में ले चलें, और वहाँ बारह वर्ष तक वायु पर रहकर, पत्थर की तरह स्थिर, मन्त्र-जप करता रहा (७२.४४–७३.२)।"),
          T("Ganesha rose from a lake in a form of coral and offered a boon. The boy asked only for steady devotion, and, for his parents’ sake, a whole body. Ganesha entered him, and he stood up with a thousand arms. The gods named him Sahasrarjuna (73.3–17). Indra, who tells the story, closes: such is the power of the Sankashta Chaturthi (73.29).",
            "गणेश एक सरोवर से मूँगे की मूर्ति के रूप में प्रकट हुए और वर माँगने को कहा। बालक ने केवल अटल भक्ति माँगी, और माता-पिता के सन्तोष के लिए सुन्दर देह। गणेश उसके शरीर में प्रवेश कर गए, और वह सहस्र भुजाओं के साथ उठ खड़ा हुआ। देवताओं ने उसे सहस्रार्जुन नाम दिया (७३.३–१७)। कथा सुनानेवाले इन्द्र अन्त में कहते हैं: ऐसी है संकष्ट चतुर्थी की महिमा (७३.२९)।")
        ],
        src: T("Ganesha Purana, Upasana Khanda 68–73 (Sanskrit Wikisource). The month-by-month kathas in modern booklets are popular versions and are not retold here.", "गणेश पुराण, उपासना खण्ड ६८–७३ (संस्कृत विकिस्रोत)। आधुनिक पुस्तिकाओं की हर महीने की अलग कथाएँ लोक-प्रचलित रूप हैं और यहाँ नहीं दी गईं।"),
        url: WS + "गणेशपुराणम्/खण्डः_१(उपासनाखण्डम्)/अध्यायाः_७१-७५"
      },
      notes: [
        T("The Sankashti of Magha is kept in north India as Sakat Chauth or Til Chauth, with sesame and jaggery (regional tradition); the Narada Purana places the vrat in this month (113.72). The Sankashti of Kartika falls on the same day as Karva Chauth.", "माघ की संकष्टी उत्तर भारत में सकट चौथ या तिल चौथ के रूप में तिल-गुड़ के साथ मनाई जाती है (क्षेत्रीय परम्परा); नारद पुराण यह व्रत इसी महीने में रखता है (११३.७२)। कार्तिक की संकष्टी करवा चौथ के दिन ही पड़ती है।"),
        T("In Maharashtra a Sankashti on a Tuesday, Angaraki, is held especially auspicious, and the Ashtavinayaka temples are crowded on it (regional tradition).", "महाराष्ट्र में मंगलवार की संकष्टी, अंगारकी, विशेष शुभ मानी जाती है और अष्टविनायक मन्दिरों में भीड़ रहती है (क्षेत्रीय परम्परा)।")
      ],
      sources: [
        Object.assign(T("Ganesha Purana, Upasana Khanda 1.68–73 (Sanskrit Wikisource)", "गणेश पुराण, उपासना खण्ड १.६८–७३ (संस्कृत विकिस्रोत)"), { url: WS + "गणेशपुराणम्/खण्डः_१(उपासनाखण्डम्)/अध्यायाः_६६-७०" }),
        Object.assign(T("Narada Purana, Purva Bhaga 113.72–79 (Sanskrit Wikisource)", "नारद पुराण, पूर्व भाग ११३.७२–७९ (संस्कृत विकिस्रोत)"), { url: WS + "नारदपुराणम्-_पूर्वार्धः/अध्यायः_११३" }),
        Object.assign(T("Dharmasindhu, Pariccheda 1 (date rule) and 2 (Nirnaya Sagar Press, 1888)", "धर्मसिन्धु, परिच्छेद १ (तिथि-निर्णय) और २ (निर्णयसागर प्रेस, १८८८)"), { url: "https://archive.org/details/dharmasindhubykashinathupadhyaya1888nirnaysagarpress_498_a" }),
        Object.assign(T("Dates checked against Drik Panchang’s Sankashti list for New Delhi, 2026 (all 13 agree)", "तिथियाँ दृक् पंचांग की नई दिल्ली की २०२६ की संकष्टी सूची से मिलाई गईं (सभी १३ मेल खाती हैं)"), { url: DRIK + "vrats/sankashti-chaturthi-dates.html" })
      ],
      kw: "sankashti chaturthi sankashti kab hai sankat chauth sakat chauth til chauth angaraki chaturthi moonrise chandrodaya ganesh vrat katha संकष्टी चतुर्थी संकट चौथ सकट चौथ तिल चौथ अंगारकी चतुर्थी चन्द्रोदय गणेश व्रत कथा"
    },
    {
      id: "vinayaka-chaturthi", group: "monthly", god: "ganesha", calc: { ts: [4], rule: "madhyahna", fallback: "sunrise" },
      t: T("Vinayaka Chaturthi", "विनायक चतुर्थी"),
      short: T("The fourth tithi after the new moon: Ganesha is worshipped at midday.", "अमावस्या के बाद की चतुर्थी: दोपहर में गणेश-पूजा।"),
      when: T("Shukla paksha Chaturthi, kept on the day the Chaturthi holds at midday (as Drik Panchang reckons it). The one in Bhadrapada is Ganesh Chaturthi.", "शुक्ल पक्ष की चतुर्थी, उस दिन जिस दिन मध्याह्न में चतुर्थी हो (दृक् पंचांग की गणना के अनुसार)। भाद्रपद की विनायक चतुर्थी ही गणेश चतुर्थी है।"),
      about: [
        T("The Bhavishya Purana describes a Vinayaka Chaturthi vrata begun in Phalguna: worship Ganesha by the names Shura, Vira, Gajanana, Lambodara and Ekadanta, eat only at night, break the fast with a dish of sesame and offer the same in the fire; after four months give a golden image of Ganesha. It says Sagara, Shiva and Krishna kept it to remove obstacles (Uttara Parva 33.1–11). The monthly midday puja of Ganesha on this day is popular practice.",
          "भविष्य पुराण फाल्गुन से आरम्भ होनेवाले विनायक चतुर्थी व्रत का वर्णन करता है: शूर, वीर, गजानन, लम्बोदर और एकदन्त नामों से गणेश की पूजा, केवल रात में भोजन, तिल के अन्न से पारण और उसी की अग्नि में आहुति; चार महीने बाद गणेश की स्वर्ण-प्रतिमा का दान। उसके अनुसार सगर, शिव और कृष्ण ने विघ्न दूर करने के लिए यह व्रत किया (उत्तर पर्व ३३.१–११)। इस दिन मध्याह्न में हर महीने गणेश-पूजा लोक-प्रचलित है।")
      ],
      steps: [
        { t: T("Midday puja", "मध्याह्न पूजा"), d: T("Worship Ganesha at midday with durva, red flowers and modak (popular practice).", "मध्याह्न में दूर्वा, लाल फूल और मोदक से गणेश की पूजा (लोक-प्रचलित परम्परा)।") },
        { t: T("One meal at night", "रात में एक भोजन"), d: T("Eat once, at night; the Bhavishya Purana breaks the fast with sesame food (Uttara Parva 33.2).", "केवल रात में एक बार भोजन; भविष्य पुराण तिल के अन्न से पारण कहता है (उत्तर पर्व ३३.२)।") }
      ],
      recite: ["ganesha-om-gam", "ganesh-chalisa", "jai-ganesh-deva", "ganapati-atharvashirsha", "ganesha-vakratunda"],
      fest: ["ganesh-chaturthi"],
      nokatha: T("The Siddhivinayaka katha is on the Ganesh Chaturthi guide page.", "सिद्धिविनायक कथा गणेश चतुर्थी गाइड पृष्ठ पर है।"),
      sources: [
        Object.assign(T("Bhavishya Purana, Uttara Parva 33 (Sanskrit Wikisource)", "भविष्य पुराण, उत्तर पर्व ३३ (संस्कृत विकिस्रोत)"), { url: WS + "भविष्यपुराणम्_/पर्व_४_(उत्तरपर्व)/अध्यायः_०३३" }),
        Object.assign(T("Dates checked against Drik Panchang’s Vinayaka Chaturthi list for New Delhi, 2026 (all 12 agree)", "तिथियाँ दृक् पंचांग की नई दिल्ली की २०२६ की विनायक चतुर्थी सूची से मिलाई गईं (सभी १२ मेल खाती हैं)"), { url: DRIK + "vrats/vinayaka-chaturthi-dates.html" })
      ],
      kw: "vinayaka chaturthi vinayak chaturthi shukla chaturthi ganesh puja monthly विनायक चतुर्थी विनायकी चतुर्थी शुक्ल चतुर्थी गणेश पूजा"
    },
    {
      id: "purnima", group: "monthly", god: "vishnu", page: true, calc: { ts: [15], rule: "madhyahna" },
      t: T("Purnima and Satyanarayan puja", "पूर्णिमा और सत्यनारायण पूजा"),
      short: T("The full moon: a day of fasting for many, and the usual day for the Satyanarayan katha.", "पूर्णिमा: अनेक लोगों के लिए व्रत का दिन, और सत्यनारायण कथा का सामान्य दिन।"),
      when: T("The full-moon tithi. The fast is kept on the day Purnima holds at midday (as Drik Panchang reckons it); the bath and charity of the named Purnimas are often on the next day.", "पूर्णिमा तिथि। व्रत उस दिन रखा जाता है जिस दिन मध्याह्न में पूर्णिमा हो (दृक् पंचांग की गणना के अनुसार); नामित पूर्णिमाओं का स्नान-दान प्रायः अगले दिन होता है।"),
      about: [
        T("We did not find a monthly Purnima fast as such in the texts we read; it is popular practice. The Vedic precedent is the upavasatha, the day of restraint before the full- and new-moon sacrifices, when the householder eats only what grows in the forest (Shatapatha Brahmana 1.1.1.7–10). The Narada Purana lists observances for particular Purnimas, such as those of Chaitra and Vaishakha (Purva Bhaga 124).",
          "जिन ग्रन्थों को हमने पढ़ा उनमें हर महीने का पूर्णिमा व्रत इस रूप में नहीं मिला; यह लोक-प्रचलित परम्परा है। इसका वैदिक पूर्वरूप उपवसथ है, पूर्णमास और दर्श यज्ञ से पहले का संयम-दिवस, जब गृहस्थ केवल वन में उगनेवाली वस्तुएँ खाता है (शतपथ ब्राह्मण १.१.१.७–१०)। नारद पुराण चैत्र, वैशाख आदि विशेष पूर्णिमाओं के व्रत बताता है (पूर्व भाग १२४)।"),
        T("Many households hear the Satyanarayan katha on Purnima. The popular katha itself says the puja may be done on any day, in the evening, with family and friends (chapter 1), and its merchant resolves to keep it on every Purnima and Sankranti (chapter 4).",
          "अनेक घरों में पूर्णिमा को सत्यनारायण कथा होती है। प्रचलित कथा स्वयं कहती है कि यह पूजा किसी भी दिन, सायंकाल, परिवार और मित्रों के साथ की जा सकती है (अध्याय १), और उसका वणिक हर पूर्णिमा और संक्रान्ति को यह पूजा करने का निश्चय करता है (अध्याय ४)।")
      ],
      who: T("Anyone; the Satyanarayan puja is a household puja for the whole family.", "कोई भी; सत्यनारायण पूजा पूरे परिवार की गृह-पूजा है।"),
      steps: [
        { t: T("Fast in the day", "दिन में उपवास"), d: T("Keep a fast or a phalahar through the day (popular practice).", "दिन भर उपवास या फलाहार रखें (लोक-प्रचलित परम्परा)।") },
        { t: T("Set up the puja in the evening", "सायंकाल पूजा की तैयारी"), d: T("For the Satyanarayan puja: a clean place, an image or picture of Vishnu as Satyanarayan, a kalasha, a lamp, tulasi, flowers and fruit (popular practice). The katha itself asks for the puja at nightfall, with Brahmins and relatives (chapter 1).", "सत्यनारायण पूजा के लिए: स्वच्छ स्थान, सत्यनारायण रूप में विष्णु की प्रतिमा या चित्र, कलश, दीपक, तुलसी, फूल और फल (लोक-प्रचलित परम्परा)। कथा स्वयं सन्ध्या के समय, ब्राह्मणों और सम्बन्धियों के साथ पूजा कहती है (अध्याय १)।") },
        { t: T("Prepare the prasad", "प्रसाद बनाएँ"), d: T("The katha’s offering is one and a quarter measures (sapada) of wheat flour, or rice flour if there is no wheat, with banana, ghee, milk and sugar or jaggery, all mixed together (chapter 1).", "कथा में बताया नैवेद्य सवाया (सपाद) माप में गेहूँ का आटा, गेहूँ न हो तो चावल का आटा, साथ में केला, घी, दूध और शक्कर या गुड़, सब मिलाकर (अध्याय १)।") },
        { t: T("Puja and katha", "पूजा और कथा"), d: T("Worship Satyanarayan, hear all five chapters of the katha, and do the arati (the Satyanarayan aarti is linked below).", "सत्यनारायण की पूजा करें, कथा के पाँचों अध्याय सुनें, और आरती करें (सत्यनारायण आरती नीचे दी है)।") },
        { t: T("Share the prasad", "प्रसाद बाँटें"), d: T("Give dakshina, feed the guests, and everyone takes the prasad with respect. The katha warns, twice, against leaving the prasad untouched (chapters 4–5).", "दक्षिणा दें, अतिथियों को भोजन कराएँ, और सब आदर से प्रसाद लें। कथा दो बार प्रसाद छोड़ देने के विरुद्ध चेतावनी देती है (अध्याय ४–५)।") },
        { t: T("Arghya to the Moon", "चन्द्रमा को अर्घ्य"), d: T("Many offer water to the rising full Moon and then break the fast (popular practice).", "अनेक लोग उदित पूर्ण चन्द्र को जल अर्पित करके व्रत खोलते हैं (लोक-प्रचलित परम्परा)।") }
      ],
      food: T("A day fast or phalahar, broken after the evening puja or moonrise (popular practice).", "दिन में उपवास या फलाहार, सायं पूजा या चन्द्रोदय के बाद खोला जाता है (लोक-प्रचलित परम्परा)।"),
      parana: T("In the evening, after the puja and the prasad (popular practice).", "सायंकाल, पूजा और प्रसाद के बाद (लोक-प्रचलित परम्परा)।"),
      recite: ["satyanarayan-aarti", "om-jai-jagdish-hare", "vishnu-sahasranama", "vishnu-om-namo-narayanaya", "vishnu-shantakaram"],
      katha: {
        t: T("The Satyanarayan katha", "श्री सत्यनारायण कथा"),
        p: [
          T("At Naimisharanya the sages ask Suta how people may be freed from suffering. He tells how Narada, seeing the misery of the world, asked Vishnu, and Vishnu taught him this puja (chapter 1). A poor Brahmin of Kashi is taught it by Vishnu himself in the form of an old Brahmin, keeps it every month and prospers; a woodcutter who sees it in his house keeps it too, and sells his wood for double the price (chapter 2).",
            "नैमिषारण्य में ऋषि सूतजी से पूछते हैं कि मनुष्य दुःख से कैसे छूटें। सूतजी बताते हैं कि संसार का दुःख देखकर नारद ने विष्णु से पूछा, और विष्णु ने उन्हें यह पूजा बताई (अध्याय १)। काशी के एक निर्धन ब्राह्मण को वृद्ध ब्राह्मण के रूप में स्वयं विष्णु यह व्रत सिखाते हैं; वह हर महीने पूजा करके समृद्ध होता है, और उसके घर यह पूजा देखनेवाला एक लकड़हारा भी व्रत करता है और उसकी लकड़ी दूने दाम में बिकती है (अध्याय २)।"),
          T("King Ulkamukha keeps the vrat on the bank of a river. The merchant Sadhu, watching, vows to keep it if he has a child. His wife Lilavati bears a daughter, Kalavati, but Sadhu puts the vow off, then forgets it. He and his son-in-law go to trade in the city of King Chandraketu, are falsely accused of theft and jailed, while at home Lilavati and Kalavati are reduced to begging. Kalavati sees the puja in a Brahmin’s house; Lilavati keeps it, and the king, warned in a dream, frees the two men and doubles their wealth (chapter 3).",
            "राजा उल्कामुख नदी के तट पर यह व्रत करते हैं। उसे देखकर साधु नाम का वणिक मन्नत मानता है कि सन्तान होने पर वह यह व्रत करेगा। उसकी पत्नी लीलावती को कलावती नाम की पुत्री होती है, पर साधु व्रत टालता रहता है और फिर भूल जाता है। वह और उसका दामाद राजा चन्द्रकेतु के नगर में व्यापार करने जाते हैं, चोरी के झूठे आरोप में बन्दी बनाए जाते हैं, और घर पर लीलावती और कलावती भीख माँगने को विवश होती हैं। कलावती एक ब्राह्मण के घर यह पूजा देखती है; लीलावती व्रत करती है, और स्वप्न में चेतावनी पाकर राजा दोनों को छोड़कर उनका धन दूना कर देता है (अध्याय ३)।"),
          T("On the way home the god, disguised as an ascetic, asks what the boat carries. ‘Only creepers and leaves,’ says the merchant, and so it becomes, until he repents. Then Kalavati, hurrying to meet her husband, leaves the prasad untouched, and his boat sinks; when she goes back and takes the prasad, he returns (chapter 4). King Tungadhvaja, proud after a hunt, ignores cowherds keeping the puja under a banyan tree and leaves their prasad; he loses his sons and wealth until he keeps the puja with them (chapter 5).",
            "घर लौटते समय भगवान संन्यासी के वेश में पूछते हैं कि नाव में क्या है। ‘केवल लता-पत्र,’ वणिक कहता है, और वही हो जाता है, जब तक वह पश्चात्ताप नहीं करता। फिर पति से मिलने की जल्दी में कलावती प्रसाद छोड़ देती है और पति की नाव डूब जाती है; लौटकर प्रसाद लेने पर वह लौट आता है (अध्याय ४)। शिकार से लौटते अभिमानी राजा तुंगध्वज बरगद के नीचे पूजा करते ग्वालों की उपेक्षा करके उनका प्रसाद छोड़ देते हैं; वे पुत्र और धन खो बैठते हैं, जब तक उन्हीं के साथ पूजा नहीं करते (अध्याय ५)।")
        ],
        src: T("Popular five-chapter katha, read in the text on Sanskrit Wikisource. Vrat books print it as from the Skanda Purana, Reva Khanda, but it is not in the printed Reva Khanda (Venkateshwar Press, Bombay, 1909), which ends at chapter 232. A six-chapter version with different names (the Brahmin Shatananda, King Chandrachuda, the son-in-law Shankhapati, and no Tungadhvaja) is in the Bhavishya Purana, Pratisarga Parva 3.2.24–29.", "लोक-प्रचलित पाँच अध्याय की कथा, संस्कृत विकिस्रोत पर उपलब्ध पाठ से। व्रत-पुस्तकें इसे स्कन्द पुराण, रेवा खण्ड की बताती हैं, पर यह मुद्रित रेवा खण्ड (वेंकटेश्वर प्रेस, बम्बई, १९०९) में नहीं है, जो अध्याय २३२ पर समाप्त होता है। भिन्न नामों वाला छह अध्याय का रूप (ब्राह्मण शतानन्द, राजा चन्द्रचूड़, दामाद शंखपति, और तुंगध्वज नहीं) भविष्य पुराण, प्रतिसर्ग पर्व ३.२.२४–२९ में है।"),
        url: WS + "भविष्यपुराणम्_/पर्व_३_(प्रतिसर्गपर्व)/खण्डः_२/अध्यायः_२४"
      },
      notes: [
        T("Named Purnimas with their own observances: Guru Purnima (Ashadha), Sharad Purnima (Ashvina), Kartika Purnima, and Holi (Phalguna); see the festival calendar.", "अपने विशेष पर्वों वाली पूर्णिमाएँ: गुरु पूर्णिमा (आषाढ़), शरद पूर्णिमा (आश्विन), कार्तिक पूर्णिमा और होली (फाल्गुन); पर्व कैलेण्डर देखें।")
      ],
      fest: ["guru-purnima", "sharad-purnima", "holi"],
      sources: [
        Object.assign(T("Shatapatha Brahmana 1.1.1.7–10, tr. J. Eggeling (1882)", "शतपथ ब्राह्मण १.१.१.७–१०, अनुवाद जे. एगेलिंग (१८८२)"), { url: "https://archive.sacred-texts.com/hin/sbr/sbe12/sbe1203.htm" }),
        Object.assign(T("Skanda Purana, Avantya Khanda (Venkateshwar Press, 1909), checked for the Satyanarayan katha", "स्कन्द पुराण, आवन्त्य खण्ड (वेंकटेश्वर प्रेस, १९०९), सत्यनारायण कथा के लिए जाँचा गया"), { url: "https://archive.org/details/vcgr-skanda-mahapurana-avantya-khanda-nagara-khanda-and" }),
        Object.assign(T("Bhavishya Purana, Pratisarga Parva 3.2.24–29 (Sanskrit Wikisource)", "भविष्य पुराण, प्रतिसर्ग पर्व ३.२.२४–२९ (संस्कृत विकिस्रोत)"), { url: WS + "भविष्यपुराणम्_/पर्व_३_(प्रतिसर्गपर्व)/खण्डः_२/अध्यायः_२४" }),
        Object.assign(T("Dates checked against Drik Panchang’s Purnima vrat list for New Delhi, 2026 (all 13 agree)", "तिथियाँ दृक् पंचांग की नई दिल्ली की २०२६ की पूर्णिमा व्रत सूची से मिलाई गईं (सभी १३ मेल खाती हैं)"), { url: DRIK + "vrats/purnimasidates.html" })
      ],
      kw: "purnima poornima full moon purnima vrat kab hai satyanarayan katha satyanarayan puja vidhi satyanarayan vrat katha prasad पूर्णिमा पूर्णिमा व्रत सत्यनारायण कथा सत्यनारायण पूजा सत्यनारायण व्रत कथा"
    },
    {
      id: "amavasya", group: "monthly", god: "universal", calc: { ts: [30], rule: "aparahna" },
      t: T("Amavasya", "अमावस्या"),
      short: T("The new moon: the monthly day for offering water and food to the ancestors.", "अमावस्या: पितरों को जल और अन्न अर्पित करने का मासिक दिन।"),
      when: T("The new-moon tithi, on the day it holds in the afternoon (aparahna), the time for shraddha (Darsha Amavasya). The bath and charity are often done on the next day, when Amavasya holds at sunrise.", "अमावस्या तिथि, उस दिन जिस दिन अपराह्न में अमावस्या हो, जो श्राद्ध का समय है (दर्श अमावस्या)। स्नान-दान प्रायः अगले दिन होता है, जब सूर्योदय पर अमावस्या हो।"),
      about: [
        T("Manu prescribes a monthly shraddha on the new-moon day: ‘After the pitri-yajna, a Brahmin who keeps the sacred fire shall offer, month by month, on the new-moon day, the shraddha called pindanvaharyaka’ (Manusmriti 3.122, tr. Bühler). The Narada Purana says shraddha, feeding Brahmins and giving on the Amavasya of every month bring great merit (Purva Bhaga 124.83–88).",
          "मनु अमावस्या को मासिक श्राद्ध का विधान करते हैं: ‘पितृयज्ञ के बाद अग्निहोत्री ब्राह्मण हर महीने अमावस्या को पिण्डान्वाहार्यक नाम का श्राद्ध करे’ (मनुस्मृति ३.१२२)। नारद पुराण के अनुसार हर महीने की अमावस्या को श्राद्ध, ब्राह्मण-भोजन और दान से बड़ा पुण्य होता है (पूर्व भाग १२४.८३–८८)।")
      ],
      steps: [
        { t: T("Tarpan", "तर्पण"), d: T("After bathing, offer water with black sesame and kusha to the ancestors, facing south, naming them (popular practice; the full rite is given by the family priest).", "स्नान के बाद दक्षिण की ओर मुख करके, पितरों का नाम लेकर, काले तिल और कुश सहित जल अर्पित करें (लोक-प्रचलित परम्परा; पूरी विधि कुल-पुरोहित बताते हैं)।") },
        { t: T("Food and charity", "भोजन और दान"), d: T("Feed a Brahmin or someone in need, and give food to a cow, crows and dogs (popular practice).", "किसी ब्राह्मण या ज़रूरतमन्द को भोजन कराएँ, और गाय, कौए और कुत्ते को अन्न दें (लोक-प्रचलित परम्परा)।") },
        { t: T("A lamp in the evening", "सायंकाल दीपक"), d: T("Many light a lamp under a pipal tree in the evening (popular practice).", "अनेक लोग सायंकाल पीपल के नीचे दीपक जलाते हैं (लोक-प्रचलित परम्परा)।") }
      ],
      recite: ["gita-chapter-15", "universal-purnamadah", "vishnu-sahasranama"],
      nokatha: T("A monthly observance with no katha of its own.", "मासिक कर्म, जिसकी अपनी कोई कथा नहीं।"),
      notes: [
        T("An Amavasya on a Monday is called Somvati Amavasya and on a Saturday Shani Amavasya; the Amavasya of Magha is Mauni Amavasya (popular practice). The Amavasya at the end of Pitru Paksha (Ashvina) is Sarvapitri Amavasya.", "सोमवार की अमावस्या सोमवती और शनिवार की शनि अमावस्या कहलाती है; माघ की अमावस्या मौनी अमावस्या है (लोक-प्रचलित परम्परा)। पितृ पक्ष (आश्विन) के अन्त की अमावस्या सर्वपितृ अमावस्या है।")
      ],
      sources: [
        Object.assign(T("Manusmriti 3.122–123, Sanskrit and tr. G. Bühler (1886)", "मनुस्मृति ३.१२२–१२३, संस्कृत और जी. बूलर का अनुवाद (१८८६)"), { url: "https://archive.sacred-texts.com/hin/manu/manu03.htm" }),
        Object.assign(T("Narada Purana, Purva Bhaga 124 (GRETIL e-text)", "नारद पुराण, पूर्व भाग १२४ (ग्रेटिल ई-पाठ)"), { url: "https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/plaintext/sa_nAradapurANa.txt" }),
        Object.assign(T("Dates checked against Drik Panchang’s Darsha Amavasya list for New Delhi, 2026 (all 12 agree)", "तिथियाँ दृक् पंचांग की नई दिल्ली की २०२६ की दर्श अमावस्या सूची से मिलाई गईं (सभी १२ मेल खाती हैं)"), { url: DRIK + "vrats/amavasyadates.html" })
      ],
      kw: "amavasya amavas new moon pitru tarpan shraddha somvati amavasya shani amavasya mauni amavasya darsha अमावस्या अमावस पितृ तर्पण श्राद्ध सोमवती अमावस्या शनि अमावस्या मौनी अमावस्या"
    },
    {
      id: "masik-shivratri", group: "monthly", god: "shiva", calc: { ts: [29], rule: "nishita" },
      t: T("Masik Shivratri", "मासिक शिवरात्रि"),
      short: T("The fourteenth tithi of the dark fortnight, a night of Shiva worship every month.", "कृष्ण पक्ष की चतुर्दशी, हर महीने शिव-पूजा की रात्रि।"),
      when: T("Krishna paksha Chaturdashi, kept on the day it holds at midnight (nishita), like Mahashivratri (Dharmasindhu 1).", "कृष्ण पक्ष की चतुर्दशी, उस दिन जिस दिन निशीथ (मध्यरात्रि) में चतुर्दशी हो, महाशिवरात्रि की तरह (धर्मसिन्धु १)।"),
      about: [
        T("The Shiva Purana says the Shivaratri vrata may be kept every month and then completed with an udyapan (Koti Rudra Samhita 38.85). The Dharmasindhu calls the monthly vrata optional (kamya) and says it is taken, like Mahashivratri, on the Chaturdashi that holds at midnight, with the fast broken on the Chaturdashi itself (Pariccheda 1).",
          "शिव पुराण के अनुसार शिवरात्रि व्रत हर महीने रखा जा सकता है और फिर उद्यापन से पूरा किया जाता है (कोटिरुद्र संहिता ३८.८५)। धर्मसिन्धु मासिक व्रत को काम्य कहता है, और बताता है कि महाशिवरात्रि की तरह यह निशीथ-व्यापिनी चतुर्दशी को रखा जाता है, और पारण चतुर्दशी में ही होता है (परिच्छेद १)।")
      ],
      steps: [
        { t: T("Fast and night puja", "उपवास और रात्रि-पूजा"), d: T("Fast in the day and worship Shiva at night with water, bilva leaves and flowers; the full procedure is that of Mahashivratri (see its page).", "दिन में उपवास और रात में जल, बेलपत्र और फूलों से शिव-पूजा; पूरी विधि महाशिवरात्रि की है (उसका पृष्ठ देखें)।") }
      ],
      recite: ["shiva-om-namah-shivaya", "shiv-chalisa", "rudrashtakam", "lingashtakam", "shiva-mahamrityunjaya"],
      nokatha: T("The katha of the hunter is told on the Mahashivratri page.", "शिकारी की कथा महाशिवरात्रि के पृष्ठ पर दी है।"),
      related: ["maha-shivratri"],
      sources: [
        Object.assign(T("Shiva Purana, Koti Rudra Samhita 38 (Sanskrit Wikisource)", "शिव पुराण, कोटिरुद्र संहिता ३८ (संस्कृत विकिस्रोत)"), { url: SHIVA_KR(38) }),
        Object.assign(T("Dharmasindhu, Pariccheda 1 (Nirnaya Sagar Press, 1888)", "धर्मसिन्धु, परिच्छेद १ (निर्णयसागर प्रेस, १८८८)"), { url: "https://archive.org/details/dharmasindhubykashinathupadhyaya1888nirnaysagarpress_498_a" }),
        Object.assign(T("Dates checked against Drik Panchang’s Masik Shivaratri list for New Delhi, 2026 (all 12 agree)", "तिथियाँ दृक् पंचांग की नई दिल्ली की २०२६ की मासिक शिवरात्रि सूची से मिलाई गईं (सभी १२ मेल खाती हैं)"), { url: DRIK + "vrats/masik-shivaratri-dates.html" })
      ],
      kw: "masik shivratri monthly shivaratri chaturdashi shiva night मासिक शिवरात्रि चतुर्दशी शिव"
    },
    /* ================= every week (deities from WEEK in texts.js) ================= */
    {
      id: "somvar", group: "weekly", god: "shiva", calc: { weekday: 1 }, t: T("Somvar vrat (Monday)", "सोमवार व्रत"),
      short: T("Monday, Shiva’s day.", "सोमवार, शिवजी का दिन।"),
      when: T("Every Monday; many keep the Mondays of Shravana, or sixteen Mondays (Solah Somvar).", "हर सोमवार; अनेक लोग श्रावण के सोमवार या सोलह सोमवार रखते हैं।"),
      about: [
        T("The Skanda Purana prescribes worship of Shiva on Monday: ‘fasting, pure and self-controlled, let one worship Shiva on Monday with Vedic or ordinary mantras’, and says that anyone may keep it, a student, a householder, an unmarried girl, a married woman or a widow (Brahmottara Khanda 8.10–11). Its heroine Simantini worships Shiva and Gauri every Monday, fasting, bathed, in clean clothes and in silence (8.31–32).",
          "स्कन्द पुराण सोमवार को शिव-पूजा का विधान करता है: ‘उपवास करके, पवित्र और संयमी होकर सोमवार को वैदिक या लौकिक मन्त्रों से शिव की पूजा करें’, और कहता है कि ब्रह्मचारी, गृहस्थ, कुमारी, सुहागिन या विधवा, कोई भी इसे रख सकता है (ब्रह्मोत्तर खण्ड ८.१०–११)। इसकी नायिका सीमन्तिनी हर सोमवार उपवास करके, स्नान करके, स्वच्छ वस्त्रों में, मौन रहकर शिव-गौरी की पूजा करती है (८.३१–३२)।")
      ],
      steps: [
        { t: T("Puja", "पूजा"), d: T("Worship Shiva and Parvati: water or milk on the linga, bilva leaves, white flowers, a lamp (popular practice).", "शिव-पार्वती की पूजा: शिवलिंग पर जल या दूध, बेलपत्र, सफ़ेद फूल, दीपक (लोक-प्रचलित परम्परा)।") },
        { t: T("Fast", "उपवास"), d: T("Fast until the evening and eat one meal after the evening puja (popular practice).", "शाम तक उपवास और सायं पूजा के बाद एक बार भोजन (लोक-प्रचलित परम्परा)।") }
      ],
      katha: {
        t: T("Simantini’s Monday vrat", "सीमन्तिनी का सोमवार व्रत"),
        p: [
          T("Simantini was the daughter of King Chitravarman. One astrologer foretold a long married life with eight sons; another said she would be widowed in her fourteenth year (8.13–24). She went to Maitreyi, wife of Yajnavalkya, who told her to worship Shiva and Gauri every Monday (8.28–32). She married Chandrangada, grandson of Nala and Damayanti. While he was staying with her family, his boat overturned in the Yamuna and he was given up for drowned. Her father would not let her follow him in death; she lived as a widow, but did not give up the Monday vrat, and three years passed (8.40–59).",
            "सीमन्तिनी राजा चित्रवर्मा की पुत्री थी। एक ज्योतिषी ने लम्बा सुहाग और आठ पुत्र बताए; दूसरे ने कहा कि चौदहवें वर्ष में वह विधवा होगी (८.१३–२४)। वह याज्ञवल्क्य की पत्नी मैत्रेयी के पास गई, जिन्होंने उसे हर सोमवार शिव-गौरी की पूजा करने को कहा (८.२८–३२)। उसका विवाह नल-दमयन्ती के पौत्र चन्द्रांगद से हुआ। जब वह ससुराल में ठहरा था, यमुना में उसकी नाव उलट गई और उसे डूबा हुआ मान लिया गया। पिता ने सीमन्तिनी को सती नहीं होने दिया; वह विधवा का जीवन जीने लगी, पर सोमवार व्रत नहीं छोड़ा, और तीन वर्ष बीत गए (८.४०–५९)।"),
          T("Chandrangada had in fact been carried by naga maidens to the city of Takshaka in Patala. Asked which god he worshipped, he praised Shiva; offered a deathless life there, he asked to return to his wife and parents (8.62–105). He rose from the Yamuna on a Monday when Simantini had come to bathe, and told her that her husband, pleased by her vrat, would come in a few days (8.112–137). He won back his father’s kingdom, which kinsmen had seized, and Simantini was married to him again with full rites (8.150–169). The text ends: her good fortune came from the Monday vrat (8.176).",
            "वास्तव में नाग-कन्याएँ चन्द्रांगद को पाताल में तक्षक के नगर ले गई थीं। किस देवता को पूजते हो, यह पूछे जाने पर उसने शिव की स्तुति की; वहाँ अमर जीवन मिलने पर भी उसने पत्नी और माता-पिता के पास लौटने की इच्छा की (८.६२–१०५)। एक सोमवार, जब सीमन्तिनी स्नान करने आई थी, वह यमुना से निकला और बोला कि तुम्हारे व्रत से प्रसन्न होकर तुम्हारा पति कुछ दिनों में आएगा (८.११२–१३७)। उसने सम्बन्धियों द्वारा छीना गया पिता का राज्य फिर पाया, और पूरे विधि-विधान से सीमन्तिनी का उससे फिर विवाह हुआ (८.१५०–१६९)। ग्रन्थ के अन्त में है: उसका सौभाग्य सोमवार व्रत से मिला (८.१७६)।")
        ],
        src: T("Skanda Purana, Brahma Khanda, Brahmottara Khanda 8 (Sanskrit Wikisource)", "स्कन्द पुराण, ब्रह्म खण्ड, ब्रह्मोत्तर खण्ड ८ (संस्कृत विकिस्रोत)"), url: SKANDA_BK(8)
      },
      related: ["solah-somvar", "pradosh"], fest: ["shravan"],
      sources: [Object.assign(T("Skanda Purana, Brahmottara Khanda 8", "स्कन्द पुराण, ब्रह्मोत्तर खण्ड ८"), { url: SKANDA_BK(8) })],
      kw: "somvar vrat monday fast shiva somvar vrat katha shravan somvar सोमवार व्रत सोमवार व्रत कथा शिव श्रावण सोमवार"
    },
    {
      id: "mangalvar", group: "weekly", god: "hanuman", calc: { weekday: 2 }, t: T("Mangalvar vrat (Tuesday)", "मंगलवार व्रत"),
      short: T("Tuesday, kept for Hanuman.", "मंगलवार, हनुमानजी के लिए।"),
      when: T("Every Tuesday; often for 21 or 45 Tuesdays at a stretch (popular practice).", "हर मंगलवार; प्रायः लगातार २१ या ४५ मंगलवार (लोक-प्रचलित परम्परा)।"),
      about: [T("A popular weekly vrat for Hanuman, also kept for the planet Mangala. Many eat one meal, often without salt, and read the Hanuman Chalisa or the Sundar Kand (popular practice).", "हनुमानजी का लोक-प्रचलित साप्ताहिक व्रत, जो मंगल ग्रह के लिए भी रखा जाता है। अनेक लोग एक समय भोजन करते हैं, प्रायः बिना नमक, और हनुमान चालीसा या सुन्दरकाण्ड पढ़ते हैं (लोक-प्रचलित परम्परा)।")],
      steps: [{ t: T("Puja", "पूजा"), d: T("Red flowers, sindoor and a lamp of ghee or oil before Hanuman; the Hanuman Chalisa (popular practice).", "हनुमानजी के सामने लाल फूल, सिन्दूर और घी या तेल का दीपक; हनुमान चालीसा (लोक-प्रचलित परम्परा)।") }],
      katha: {
        t: T("The revived husband", "पुनर्जीवित पति"),
        p: [
          T("Mangala, worshipped by gods and demons, giver of welfare, tells the sage Gautama the story of this vrat. Long ago the excellent brahmana Nandaka, grown old, had no child. He reared another man's virtuous daughter; beautiful and endowed with every mark, she worshipped Mangala with single devotion. Much gold came daily into that house because of her, and Nandaka became a lord of crores, shining like Indra. She was married to a brahmana named Someshvara.",
            "देवताओं और दैत्यों से पूजित, कल्याण देने वाले मंगल ने गौतम ऋषि से इस व्रत की कथा कही। बहुत पहले श्रेष्ठ ब्राह्मण नन्दक वृद्ध होकर भी सन्तानरहित थे। उन्होंने दूसरे की पुण्यवती कन्या का पालन किया; वह सुन्दरी और सब लक्षणों से युक्त, एकभाव से मंगल की पूजा करती थी। उसके कारण उस घर में प्रतिदिन बहुत सोना आता, और नन्दक करोड़ों के स्वामी होकर इन्द्र के समान शोभित हुए। उसका विवाह सोमेश्वर नामक ब्राह्मण से हुआ।"),
          T("Travelling home with her husband through a forest by a crooked path, her husband was killed — by Nandaka himself, disguised as a thief and overcome by great greed. Seeing her husband dead, the woman, pierced by grief, resolved to die with him. Thinking of her husband at every step, she circumambulated him and stood near the pyre, when Mangala, pleased, prompted her to ask a boon. She asked: if you are pleased, deity, let my husband live. Mangala said: your husband shall be unwasting, undecaying and wise.",
            "टेढ़े मार्ग से वन होकर पति के साथ घर लौटते समय उसके पति की हत्या हो गई — स्वयं नन्दक ने, चोर के रूप में छिपकर, महालोभ से वशीभूत होकर, यह किया। पति को मृत देखकर वह स्त्री शोक से पीड़ित हुई और पति के साथ मरने का निश्चय किया। पति का ही चिन्तन करते हुए उसने पति की परिक्रमा की और चिता के पास खड़ी हुई, तभी प्रसन्न मंगल ने उसे वर माँगने को प्रेरित किया। उसने माँगा: हे देव, यदि आप मुझ पर प्रसन्न हैं तो मेरा पति जीवित हो। मंगल बोले: तुम्हारा पति अजर, अमर और प्राज्ञ होगा।"),
          T("She asked a second boon: those who remember you, lord of the grahas, worshipping with red sandal and red flowers at dawn on Tuesday — for them may there be no bondage, no disease, no fear from serpents and fire, and no separation from their own people; be a giver of happiness to your devotees, son of the earth. Mangala granted it, and told the fruit: worship for twenty-one Tuesdays, one meal of white food in a house with four lamps, arghya, feeding brahmanas, and giving a young red bullock and gold as one is able. For such a one graha affliction never arises, nor harm from ghosts, vetalas and dakinis; poverty perishes, and he grows with sons and grandsons. Having spoken thus, Mangala went to heaven. The vrat is to be kept especially by women and also by men; for them liberation is certain, and residence in heaven, without doubt.",
            "उसने दूसरा वर माँगा: हे ग्रहों के स्वामी, जो मंगलवार को प्रातःकाल लाल चन्दन और लाल फूलों से आपका स्मरण करके पूजें, उनके लिए बन्धन न हो, व्याधि न हो, सर्पों और अग्नि से भय न हो, और स्वजनों से वियोग न हो; हे भूमिपुत्र, आप अपने भक्तों को सुख देने वाले हों। मंगल ने यह वरदान दिया और फल बताया: इक्कीस मंगलवारों तक पूजा — चार दीपकों वाले घर में एक समय सफ़ेद भोजन, अर्घ्य, ब्राह्मणों को भोजन, और शक्ति अनुसार एक युवा लाल बैल तथा सोने का दान। ऐसे व्यक्ति के लिए ग्रह-पीड़ा कभी नहीं होती, भूत-वेताल-डाकिनियों से हानि नहीं होती; दरिद्रता नष्ट होती है और वह पुत्र-पौत्रों सहित बढ़ता है। यह कहकर मंगल स्वर्ग को गए। यह व्रत विशेष रूप से स्त्रियों को और पुरुषों को भी रखना चाहिए; उनके लिए मुक्ति निश्चित है, और संशय बिना स्वर्गवास है।")
        ],
        src: T("Padma Purana, Bhauma-var vrat katha, as printed in the Vrataraja (1897)", "पद्म पुराण, भौमवार-व्रत कथा, व्रतराज (१८९७) में मुद्रित")
      },
      kw: "mangalvar vrat tuesday fast hanuman मंगलवार व्रत हनुमान"
    },
    {
      id: "budhvar", group: "weekly", god: "ganesha", calc: { weekday: 3 }, t: T("Budhvar vrat (Wednesday)", "बुधवार व्रत"),
      short: T("Wednesday, kept for Ganesha and the planet Budha.", "बुधवार, गणेशजी और बुध ग्रह के लिए।"),
      when: T("Every Wednesday (popular practice).", "हर बुधवार (लोक-प्रचलित परम्परा)।"),
      about: [T("A popular weekly vrat for Ganesha, also kept for the planet Budha. Durva grass and green offerings are common (popular practice).", "गणेशजी का लोक-प्रचलित साप्ताहिक व्रत, जो बुध ग्रह के लिए भी रखा जाता है। दूर्वा और हरी वस्तुओं का अर्पण आम है (लोक-प्रचलित परम्परा)।")],
      steps: [{ t: T("Puja", "पूजा"), d: T("Worship Ganesha with durva and modak; one meal (popular practice).", "दूर्वा और मोदक से गणेश-पूजा; एक समय भोजन (लोक-प्रचलित परम्परा)।") }],
      nokatha: T("The Budhvar vrat katha is a popular katha, not found in the Puranas; it is not included yet.", "बुधवार व्रत कथा लोक-प्रचलित कथा है, पुराणों में नहीं मिलती; अभी शामिल नहीं की गई।"),
      kw: "budhvar vrat wednesday fast ganesh budh बुधवार व्रत गणेश बुध"
    },
    {
      id: "guruvar", group: "weekly", god: "vishnu", calc: { weekday: 4 }, t: T("Guruvar vrat (Thursday)", "गुरुवार व्रत"),
      short: T("Thursday, kept for Vishnu and Brihaspati.", "गुरुवार, विष्णु और बृहस्पति के लिए।"),
      when: T("Every Thursday (popular practice).", "हर गुरुवार (लोक-प्रचलित परम्परा)।"),
      about: [T("A popular weekly vrat for Vishnu and for Brihaspati, the guru of the gods and the planet Jupiter. Yellow is the colour of the day: yellow clothes, chana dal, jaggery and turmeric; some worship a banana plant (popular practice).", "विष्णु और देवगुरु बृहस्पति (गुरु ग्रह) का लोक-प्रचलित साप्ताहिक व्रत। दिन का रंग पीला है: पीले वस्त्र, चने की दाल, गुड़ और हल्दी; कुछ लोग केले के पौधे की पूजा करते हैं (लोक-प्रचलित परम्परा)।")],
      steps: [{ t: T("Puja", "पूजा"), d: T("Worship Vishnu with yellow flowers, offer chana dal and jaggery, one meal without salt (popular practice).", "पीले फूलों से विष्णु-पूजा, चने की दाल और गुड़ का भोग, बिना नमक एक समय भोजन (लोक-प्रचलित परम्परा)।") }],
      nokatha: T("The Brihaspativar vrat katha is a popular katha, not found in the Puranas; it is not included yet.", "बृहस्पतिवार व्रत कथा लोक-प्रचलित कथा है, पुराणों में नहीं मिलती; अभी शामिल नहीं की गई।"),
      kw: "guruvar vrat brihaspativar vrat thursday fast vishnu brihaspati गुरुवार व्रत बृहस्पतिवार व्रत विष्णु बृहस्पति"
    },
    {
      id: "shukravar", group: "weekly", god: "lakshmi", calc: { weekday: 5 }, t: T("Shukravar vrat (Friday)", "शुक्रवार व्रत"),
      short: T("Friday, kept for Lakshmi and the Goddess.", "शुक्रवार, लक्ष्मी और देवी के लिए।"),
      when: T("Every Friday (popular practice).", "हर शुक्रवार (लोक-प्रचलित परम्परा)।"),
      about: [T("A popular weekly vrat for Lakshmi and the Goddess. Two well-known Friday vrats are the Santoshi Mata vrat, in which nothing sour is eaten, and the Vaibhav Lakshmi vrat; both are modern popular practice with their own booklets, not found in the Puranas.", "लक्ष्मी और देवी का लोक-प्रचलित साप्ताहिक व्रत। दो प्रसिद्ध शुक्रवार व्रत हैं: सन्तोषी माता व्रत, जिसमें खट्टा नहीं खाया जाता, और वैभव लक्ष्मी व्रत; दोनों आधुनिक लोक-प्रचलित परम्पराएँ हैं जिनकी अपनी पुस्तिकाएँ हैं, पुराणों में ये नहीं मिलते।")],
      steps: [{ t: T("Puja", "पूजा"), d: T("Worship Lakshmi with a lamp, white or red flowers and a sweet; one meal (popular practice).", "दीपक, सफ़ेद या लाल फूल और मिठाई से लक्ष्मी-पूजा; एक समय भोजन (लोक-प्रचलित परम्परा)।") }],
      katha: {
        t: T("Chitranemi's leprosy healed", "चित्रनेमि का कुष्ठ दूर हुआ"),
        p: [
          T("Chitranemi, dwelling by a lake become leprous, saw celestial women intent on the worship of the gods. He bowed to them and asked: what is this puja, fortunate ones? What is desired here today, which gives manifold fruit, by which I shall be released from long suffering? They told him to keep the divine Varalakshmi vrat, giver of all desired prosperity.",
            "सरोवर के पास कुष्ठी होकर रहते हुए चित्रनेमि ने देवपूजा में लगी स्वर्ग की स्त्रियों को देखा। उसने प्रणाम करके पूछा: हे भाग्यवती देवियों, यह पूजा क्या है? यहाँ आज क्या करना है, जिससे अनेक फल मिलें और जिससे मैं चिरकाल के दुःख से मुक्त होऊँ? उन्होंने उससे कहा कि वह दिव्य वरलक्ष्मी व्रत करे, जो सब इच्छित समृद्धि देता है।"),
          T("The vrat is begun in Shravana Shukla on Friday, when the Sun is in Karka, at the confluence of the Ganga and Yamuna or on the bank of the river Bhadra, by those devoted to Mahalakshmi. A golden four-armed image is made; a kalasha filled with waters, fruits and gold is set up and covered with cloth; the goddess is worshipped with twenty-one leaves and many kinds of flowers, twenty-one offerings and five panchavayana gifts, and the katha is heard with effort. The apsaras performed the vrat duly, giving all prosperity. Chitranemi watched until the puja ended. He then himself made the golden goddess with garments and ornaments, worshipped her by the same vidhi with effort, filled twenty-one vessels of cooked offerings, made the five panchavayana gifts, offered all to brahmanas and to a celibate, ate, and tied the end of the cloth; if in the morning it had turned red, he did the vrat with devotion.",
            "श्रावण शुक्ल में, सूर्य के कर्क में होने पर, शुक्रवार को, गंगा-यमुना के संगम पर या नदी भद्रा के तट पर, महालक्ष्मी के भक्तों द्वारा यह व्रत प्रारम्भ किया जाता है। सोने की चतुर्भुज प्रतिमा बनाई जाती है; जल, फल और सोने से भरा कलश स्थापित करके वस्त्र से ढका जाता है; इक्कीस पत्तों और अनेक प्रकार के फूलों से, इक्कीस नैवेद्यों और पाँच पंचवायन दानों से देवी की पूजा होती है, और प्रयत्नपूर्वक कथा सुनी जाती है। स्वर्ग की स्त्रियों ने यह व्रत विधिपूर्वक किया, जो सब समृद्धि देने वाला है। चित्रनेमि पूजा के अन्त तक देखता रहा। फिर उसने स्वयं वस्त्रालंकारयुक्त सोने की देवी बनाकर उसी विधि से प्रयत्नपूर्वक पूजा की, इक्कीस पके अन्न के पात्र भरे, पाँच पंचवायन दान दिए, सब ब्राह्मणों और एक ब्रह्मचारी को अर्पित किया, भोजन किया, वस्त्र का अन्त बाँधा; और प्रातःकाल यदि वह लाल हो गया हो तो भक्तिपूर्वक व्रत करता।"),
          T("His leprosy departed; he became lustrous and pure, his mind given over to the goddess. Chitranemi went to Kailasa, the abode of Shankara, and bowed with respect to the god and the goddess. Parvati said to him as to a son: you are to be protected by me; know this as true. Mahadeva said: pure-vowed Chitranemi, from today enjoy desired pleasures on Kailasa; afterwards you shall go to Vaikuntha. Also: Nanda, bereft of his beloved, obtained a beloved endowed with good marks; by her the whole vrat was kept for the sake of a son, and she bore a son able to bear the three worlds. From then this auspicious Varalakshmi vrat is kept in the world: a woman or a man who keeps it pure-vowed enjoys great pleasures and in the end goes to Shiva's city. Who hears this katha daily with concentration gains wealth and grain by Varalakshmi's favour.",
            "उसका कुष्ठ दूर हो गया; वह तेजस्वी और शुद्ध हुआ, उसका मन देवी में लगा। चित्रनेमि शंकर के निवास कैलाश गया और आदरपूर्वक देव और देवी को प्रणाम किया। पार्वती ने उससे पुत्र के समान कहा: तुम्हारी रक्षा मुझसे होनी है; इसे सत्य जानो। महादेव बोले: शुद्धव्रत चित्रनेमि, आज से कैलाश पर इच्छित भोग भोगो; पश्चात् तुम वैकुण्ठ जाओगे। यह भी हुआ: कान्ता से हीन नन्द को सुलक्षणा कान्ता मिली; उसके द्वारा उस व्रत को सारा पुत्र के लिए किया गया, और उसने त्रिलोकी का भार सहने योग्य पुत्र प्रसव किया। तब से इस लोक में यह शुभ वरलक्ष्मी व्रत किया जाता है: जो स्त्री या पुरुष शुद्धव्रत होकर इसे करता है, वह बड़े भोग भोगकर अन्त में शिवपुर जाता है। जो एकाग्र होकर प्रतिदिन यह कथा सुनता है, वह वरलक्ष्मी की कृपा से धन और अन्न प्राप्त करता है।")
        ],
        src: T("Bhavishyottara Purana, Shravana-Shukravar Varada-Lakshmi vrat katha, as printed in the Vrataraja (1897)", "भाविष्योत्तर पुराण, श्रावण-शुक्रवार वरदलक्ष्मी-व्रत कथा, व्रतराज (१८९७) में मुद्रित")
      },
      kw: "shukravar vrat friday fast lakshmi santoshi mata vaibhav lakshmi शुक्रवार व्रत लक्ष्मी सन्तोषी माता वैभव लक्ष्मी"
    },
    {
      id: "shanivar", group: "weekly", god: "shani", calc: { weekday: 6 }, t: T("Shanivar vrat (Saturday)", "शनिवार व्रत"),
      short: T("Saturday, kept for Shani and Hanuman.", "शनिवार, शनिदेव और हनुमानजी के लिए।"),
      when: T("Every Saturday (popular practice). A pradosh on a Saturday is Shani pradosh.", "हर शनिवार (लोक-प्रचलित परम्परा)। शनिवार का प्रदोष शनि प्रदोष है।"),
      about: [T("A popular weekly vrat for Shani, the planet Saturn, and for Hanuman. Mustard or sesame oil, black sesame, black cloth and a lamp under a pipal tree in the evening are common (popular practice).", "शनि ग्रह और हनुमानजी का लोक-प्रचलित साप्ताहिक व्रत। सरसों या तिल का तेल, काले तिल, काला वस्त्र और सायंकाल पीपल के नीचे दीपक आम हैं (लोक-प्रचलित परम्परा)।")],
      steps: [{ t: T("Puja", "पूजा"), d: T("Offer oil and black sesame to Shani, read the Hanuman Chalisa, light a lamp under a pipal tree at dusk; one meal (popular practice).", "शनिदेव को तेल और काले तिल अर्पित करें, हनुमान चालीसा पढ़ें, सन्ध्या को पीपल के नीचे दीपक जलाएँ; एक समय भोजन (लोक-प्रचलित परम्परा)।") }],
      related: ["pradosh"],
      katha: {
        t: T("Dasharatha stops Shani", "दशरथ ने शनि को रोका"),
        p: [
          T("Shiva tells this katha. King Dasharatha, a chakravartin lord of the seven islands, was told: Shani, abiding at the end of Krittika, is about to pierce Rohini; by that piercing of the Shakata all worlds will be afraid, and a terrible twelve-year famine will follow. Panic spread through city and country, and the king asked the brahmanas what remedy there was. Vasishtha said he deemed this yoga beyond remedy, even for Brahma, Indra and the other gods: once Rohini is pierced, where will the subjects be protected?",
            "शिव यह कथा सुनाते हैं। सप्तद्वीपों के स्वामी चक्रवर्ती राजा दशरथ को बताया गया: कृतिका के अन्त में स्थित शनि रोहिणी का भेदन करने वाले हैं; उस शकट-भेदन से सब लोक भयभीत होंगे, और बारह वर्ष का भयानक दुर्भिक्ष होगा। नगर और देश में घबराहट फैल गई, और राजा ने ब्राह्मणों से पूछा कि इसका उपाय क्या है। वसिष्ठ बोले: मैं इस योग को असाध्य समझता हूँ, ब्रह्मा, इन्द्र आदि देवों के लिए भी; रोहिणी भिद जाने पर प्रजाओं की रक्षा कहाँ होगी?"),
          T("The king resolved on courage. Taking up his bow, he mounted his chariot and went swiftly to the circle of nakshatras, Rohini behind him. With swan-coloured horses yoked and shining like a second sun, he drew his bow to the ear and joined the Samhara astra against Shani entering Rohini. Seeing the angry king before him, terrible to gods and asuras, Shani smiled and said: your manliness, king of kings, is exceedingly fearful to enemies; gods, asuras, men, horses, siddhas, vidyadharas and serpents seen by me become ashes. Pleased with you by your tapas and manliness, ask a boon; I will give as desired, Raghunandana. Dasharatha asked only this: you must not go on piercing Rohini, Shani; I ask no other boon. Shani, satisfied, said: the twelve-year famine will never be, and my fame will be in the three worlds.",
            "राजा ने साहस का निश्चय किया। धनुष लेकर वह रथ पर चढ़ा और वेग से नक्षत्रमण्डल को गया, रोहिणी को पीछे करके। हंसवर्ण के जुते घोड़ों सहित, दूसरे सूर्य के समान दीप्त, उसने कान तक धनुष खींचकर रोहिणी में प्रवेश करते शनि पर संहारास्त्र जोड़ा। क्रोधित राजा को सामने देखकर, जो देव-असुरों के लिए भयानक थे, शनि हँसकर बोले: हे राजेन्द्र, आपका पौरुष शत्रुओं के लिए परम भयकर है; मेरे द्वारा देखे गए देव, असुर, मनुष्य, घोड़े, सिद्ध, विद्याधर और सर्प भस्म हो जाते हैं। आपके तप और पौरुष से संतुष्ट होकर वर माँगो; जैसी इच्छा हो, वैसा दूँगा, रघुनन्दन। दशरथ ने केवल यही माँगा: हे शने, तुम्हें रोहिणी भेदकर नहीं जाना है; मैं और वर नहीं चाहता। संतुष्ट शनि बोले: बारह वर्षों का दुर्भिक्ष कभी नहीं होगा, और मेरी कीर्ति तीनों लोकों में होगी।"),
          T("Having won the boon, the king laid down his bow, folded his hands, and hymned Sauri with devotion: salutation to the dark blue one, like Shiva's throat; salutation to the man-bodied one with coarse hair; salutation to the blue-stone necked one, like the blue lotus. Shani, thus praised, with hair bristling in delight, spoke auspiciously: whoever recites this stotra made by you with devotion and folded hands — for seven births, king of kings, his prosperity will be; always with sons and grandsons, then he attains liberation; pleased with him, I inflict no affliction. Wherever I stand, in transit or in the eighth house, or in birth or twelfth place, pleased I give a kingdom, angry I take a kingdom away; worshipped on Saturday in Shravana, I give happiness. Even Brahma, Vishnu and Maheshvara cannot ward off those afflicted by me. Hearing Shani's words, the greatly delighted king circumambulated him and asked for a boon.",
            "वरदान पाकर राजा ने धनुष त्याग दिया, हाथ जोड़े, और भक्तिपूर्वक सौरि की स्तुति की: नमस्कार कृष्णाय, नीलाय, शितिकण्ठ के समान; नमस्कार पुरुषगात्राय, स्थूलरोमा को नमस्कार; नमस्कार नीलमणिग्रीवाय, नीलोत्पल के समान। इस प्रकार स्तुति किए गए सौरि ने, हृष्टरोमा होकर, शुभ वचन कहा — भास्करपुत्र शनि बोले: जो तुम्हारे बनाए इस स्तोत्र को भक्तिपूर्वक, हाथ जोड़कर, पढ़ता है, हे राजेन्द्र, उसके सात जन्मों तक ऐश्वर्य होगा; सदा पुत्र-पौत्रों सहित, तत्पश्चात् वह मोक्ष पाता है; उस पर संतुष्ट होकर मैं पीड़ा नहीं करता। जहाँ कहीं मैं स्थित होऊँ — गोचर में, अष्टम स्थान में, अथवा जन्म या द्वादश स्थान में — संतुष्ट होने पर राज्य देता हूँ, कुपित होने पर राज्य हर लेता हूँ; श्रावण में शनिवार को पूजित होकर मैं सुख देता हूँ। मेरे द्वारा पीड़ितों की रक्षा ब्रह्मा, विष्णु और महेश्वर भी नहीं कर सकते। शनि के वचन सुनकर परम प्रसन्न राजा ने उनकी परिक्रमा की और वर माँगा।")
        ],
        src: T("Skanda Purana, Shanivar-vrat katha, as printed in the Vrataraja (1897)", "स्कन्द पुराण, शनिवार-व्रत कथा, व्रतराज (१८९७) में मुद्रित")
      },
      kw: "shanivar vrat saturday fast shani hanuman शनिवार व्रत शनि हनुमान"
    },
    {
      id: "ravivar", group: "weekly", god: "surya", calc: { weekday: 0 }, t: T("Ravivar vrat (Sunday)", "रविवार व्रत"),
      short: T("Sunday, kept for Surya.", "रविवार, सूर्यदेव के लिए।"),
      when: T("Every Sunday (popular practice).", "हर रविवार (लोक-प्रचलित परम्परा)।"),
      about: [T("A popular weekly vrat for Surya. Water is offered to the rising Sun from a copper vessel, and many eat one meal before sunset, without salt (popular practice).", "सूर्यदेव का लोक-प्रचलित साप्ताहिक व्रत। उगते सूर्य को ताँबे के पात्र से जल अर्पित किया जाता है, और अनेक लोग सूर्यास्त से पहले बिना नमक एक समय भोजन करते हैं (लोक-प्रचलित परम्परा)।")],
      steps: [{ t: T("Arghya", "अर्घ्य"), d: T("Offer water with red flowers and rice to the rising Sun; recite the Aditya Hridayam or the Surya mantra (popular practice).", "उगते सूर्य को लाल फूल और अक्षत सहित जल अर्पित करें; आदित्यहृदय या सूर्य मन्त्र पढ़ें (लोक-प्रचलित परम्परा)।") }],
      nokatha: T("The Vrataraja's Sunday chapter (printed p.341) opens with King Mandhata asking Vasishtha for the Surya vrat that destroys kushta, and Samba asking Krishna how to perform the all-fruit vrat for a year, with puja, arghya, dana and naivedya. The narrative verses between this frame and the vidhi could not be read reliably in the scan available to us, so no episode is retold here. Popular booklet kathas are not included.", "व्रतराज के रविवार-प्रकरण (मुद्रित पृ. ३४१) का आरम्भ राजा मांधाता के वसिष्ठ से कुष्ठ-नाशन सूर्यव्रत पूछने और सांब के कृष्ण से वर्ष भर सर्वफलप्रद व्रत की विधि पूछने से होता है, जिसमें पूजा, अर्घ्य, दान और नैवेद्य बताया गया है। उपलब्ध स्कैन में इस फ्रेम और विधि के बीच के कथात्मक श्लोक विश्वसनीयता से नहीं पढ़े जा सके, इसलिए यहाँ कोई प्रसंग नहीं कहा गया। लोक-प्रचलित पुस्तिका-कथाएँ शामिल नहीं की गईं।"),
      kw: "ravivar vrat sunday fast surya arghya रविवार व्रत सूर्य अर्घ्य"
    },
    /* ================= through the year (dates of festivals come from the festival calendar) ================= */
    {
      id: "navratri", group: "annual", god: "durga", page: true, calc: { fest: ["sharad-navratri", "chaitra-navratri"] }, fest: ["sharad-navratri", "chaitra-navratri"],
      t: T("Navratri", "नवरात्र"),
      short: T("Nine nights of the Goddess, twice a year, in Chaitra and in Ashvina.", "देवी की नौ रात्रियाँ, वर्ष में दो बार, चैत्र और आश्विन में।"),
      when: T("Shukla Pratipada to Navami of Chaitra (ending with Ram Navami) and of Ashvina (Sharad Navratri, followed by Vijayadashami).", "चैत्र (राम नवमी पर समाप्त) और आश्विन (शारदीय नवरात्र, फिर विजयादशमी) की शुक्ल प्रतिपदा से नवमी तक।"),
      about: [
        T("The Devi Bhagavata Purana sets the Navaratra vrata in the two seasons of Sharad and Vasanta, in Ashvina and Chaitra, which it calls the jaws of Yama because they bring disease (3.26.3–7). It gives the full rite (3.26–27) and tells how Rama kept it on Narada’s advice (3.30). It says Vishnu, Shiva, Brahma, Indra, Vishvamitra and Vasishtha kept it before him (3.30.21–26).",
          "देवी भागवत पुराण नवरात्र व्रत को शरद और वसन्त ऋतुओं में, आश्विन और चैत्र में रखता है, जिन्हें वह रोग लानेवाली होने के कारण यम की दाढ़ें कहता है (३.२६.३–७)। वह पूरी विधि देता है (३.२६–२७) और बताता है कि श्रीराम ने नारद के कहने पर यह व्रत किया (३.३०)। उसके अनुसार विष्णु, शिव, ब्रह्मा, इन्द्र, विश्वामित्र और वसिष्ठ ने उनसे पहले यह व्रत किया था (३.३०.२१–२६)।")
      ],
      who: T("Anyone. The text gives a choice of fasts, and lets those who cannot fast all nine days fast on Saptami, Ashtami and Navami (3.27.12–13).", "कोई भी। ग्रन्थ उपवास के कई रूप देता है, और जो नौ दिन न कर सकें उन्हें सप्तमी, अष्टमी और नवमी को उपवास की अनुमति देता है (३.२७.१२–१३)।"),
      steps: [
        { t: T("Amavasya: prepare", "अमावस्या: तैयारी"), d: T("Gather what is needed and eat a single simple (havishya) meal (3.26.8).", "सामग्री जुटाएँ और एक बार सादा (हविष्य) भोजन करें (३.२६.८)।") },
        { t: T("Pratipada: kalasha and the Goddess", "प्रतिपदा: कलश और देवी-स्थापना"), d: T("Bathe, install the Goddess, four-armed on a lion, or eighteen-armed; if there is no image, a yantra with the Navarna mantra. Set a kalasha beside her (3.26.18–22). The text says the start is best with Hasta nakshatra (3.26.24).", "स्नान करके देवी की स्थापना करें, सिंहवाहिनी चतुर्भुजा या अष्टादशभुजा; प्रतिमा न हो तो नवार्ण मन्त्र सहित यन्त्र। पास में कलश रखें (३.२६.१८–२२)। ग्रन्थ के अनुसार हस्त नक्षत्र में आरम्भ उत्तम है (३.२६.२४)।") },
        { t: T("Take the vow", "संकल्प"), d: T("Choose a full fast, one meal at night (nakta), or one meal a day (ekabhukta), and keep it for the nine days (3.26.25–27).", "पूरा उपवास, रात में एक भोजन (नक्त) या दिन में एक भोजन (एकभुक्त) चुनें और नौ दिन निभाएँ (३.२६.२५–२७)।") },
        { t: T("Daily worship", "दैनिक पूजा"), d: T("Worship three times a day with flowers, bilva and fruit, recite the Devi’s texts, and sleep on the ground (3.26.28–37).", "दिन में तीन बार फूल, बेलपत्र और फल से पूजा करें, देवी के पाठ करें, और भूमि पर सोएँ (३.२६.२८–३७)।") },
        { t: T("Kumari puja", "कुमारी पूजन"), d: T("Worship young girls as the Goddess: one a day, or one more each day, or nine each day (3.26.38). The text names them by age (table below) and takes girls from two to ten years old (3.26.40–43).", "कन्याओं को देवी मानकर पूजें: रोज़ एक, या हर दिन एक अधिक, या रोज़ नौ (३.२६.३८)। ग्रन्थ आयु के अनुसार उनके नाम देता है (नीचे तालिका) और दो से दस वर्ष की कन्याएँ लेता है (३.२६.४०–४३)।") },
        { t: T("Ashtami", "अष्टमी"), d: T("Those who cannot worship every day should worship especially on Ashtami (3.27.8–10).", "जो रोज़ पूजा न कर सकें, वे विशेष रूप से अष्टमी को पूजा करें (३.२७.८–१०)।") },
        { t: T("Completion", "समापन"), d: T("Complete the vrat with puja, homa, kumari puja and feeding Brahmins (3.27.14). Rama set out on Dashami after the Vijaya puja (3.30.60).", "पूजा, हवन, कुमारी पूजन और ब्राह्मण-भोजन से व्रत पूरा करें (३.२७.१४)। श्रीराम विजया-पूजन के बाद दशमी को निकले (३.३०.६०)।") }
      ],
      table: { t: T("Kumaris by age (Devi Bhagavata 3.26.40–43)", "आयु के अनुसार कुमारियाँ (देवी भागवत ३.२६.४०–४३)"), head: [T("Age", "आयु"), T("Name", "नाम")],
        rows: [["2", T("Kumarika", "कुमारिका")], ["3", T("Trimurti", "त्रिमूर्ति")], ["4", T("Kalyani", "कल्याणी")], ["5", T("Rohini", "रोहिणी")], ["6", T("Kalika", "कालिका")], ["7", T("Chandika", "चण्डिका")], ["8", T("Shambhavi", "शाम्भवी")], ["9", T("Durga", "दुर्गा")], ["10", T("Subhadra", "सुभद्रा")]] },
      food: T("The text’s choice: a full fast, one meal at night, or one meal a day (3.26.25–27). Phalahar without grain, or one sattvik meal, is common popular practice.", "ग्रन्थ के विकल्प: पूरा उपवास, रात में एक भोजन, या दिन में एक भोजन (३.२६.२५–२७)। बिना अन्न का फलाहार या एक बार सात्त्विक भोजन लोक-प्रचलित है।"),
      parana: T("After the kumari puja and the completion rites at the end of the nine days (3.27.14); families differ on whether this is on Navami or Dashami.", "नौ दिनों के अन्त में कुमारी पूजन और समापन के बाद (३.२७.१४); नवमी या दशमी, यह परिवार की रीति पर निर्भर है।"),
      recite: ["durga-chalisa", "ya-devi-stuti", "mahishasura-mardini", "devi-sukta-rigveda", "durga-navarna", "durga-sarvamangala", "jai-ambe-gauri", "ambe-tu-hai-jagdambe", "devi-aparadha-kshamapana", "bhavani-ashtakam"],
      katha: {
        t: T("Rama keeps the Navaratra", "श्रीराम का नवरात्र व्रत"),
        p: [
          T("After Sita was carried off, Rama spent the rains at Kishkindha in grief, while Lakshmana tried to console him (Devi Bhagavata 3.29). Narada came to him, playing his vina. He confirmed that Ravana had taken Sita, and told him the remedy: keep the Navaratra vrata now, in Ashvina, nine nights of fasting, worship of the Goddess, japa and homa (3.30.1–20). He explained that the Devi is the primal power behind all the gods, and offered to act as priest himself (27–40).",
            "सीता-हरण के बाद श्रीराम ने वर्षा के महीने किष्किन्धा में शोक में बिताए, और लक्ष्मण उन्हें धीरज देते रहे (देवी भागवत ३.२९)। वीणा बजाते हुए नारद उनके पास आए। उन्होंने बताया कि सीता को रावण ले गया है, और उपाय बताया: अभी आश्विन में नवरात्र व्रत करें, नौ रातों का उपवास, देवी-पूजा, जप और हवन (३.३०.१–२०)। उन्होंने समझाया कि देवी सब देवताओं के पीछे की आदिशक्ति हैं, और स्वयं आचार्य बनने को कहा (२७–४०)।"),
          T("So in Ashvina, on that mountain, Rama and Lakshmana fasted and worshipped her (41–44). On the night of Ashtami, at midnight, the Goddess appeared on her lion on the mountain top. She told Rama she was pleased, promised that the monkeys would fight for him filled with her power and that Lakshmana would kill Ravana’s son, asked him to worship her in the spring Navaratra as well, and foretold a long reign (44–59). On Dashami Rama set out, bridged the sea and killed Ravana (60–61).",
            "तब आश्विन में उसी पर्वत पर राम और लक्ष्मण ने उपवास करके देवी की पूजा की (४१–४४)। अष्टमी की आधी रात को देवी सिंह पर सवार होकर पर्वत-शिखर पर प्रकट हुईं। उन्होंने कहा कि वे प्रसन्न हैं, वचन दिया कि वानर उनकी शक्ति से भरकर राम के लिए लड़ेंगे और लक्ष्मण रावण के पुत्र को मारेंगे, वसन्त के नवरात्र में भी पूजा करने को कहा, और लम्बे राज्य का वर दिया (४४–५९)। दशमी को श्रीराम निकले, समुद्र पर सेतु बाँधा और रावण को मारा (६०–६१)।")
        ],
        src: T("Devi Bhagavata Purana 3.29–30 (Sanskrit Wikisource). In this account the vrata is kept at Kishkindha, before the search for Sita, not on the seashore.", "देवी भागवत पुराण ३.२९–३० (संस्कृत विकिस्रोत)। इस वर्णन में व्रत किष्किन्धा में, सीता की खोज से पहले, होता है, समुद्र-तट पर नहीं।"),
        url: DBP3(30)
      },
      notes: [
        T("The text also prescribes animal bali for those who eat meat (3.26.32–34). Most households today offer none; customs differ (popular practice).", "ग्रन्थ मांसाहारियों के लिए पशु-बलि भी कहता है (३.२६.३२–३४)। आज अधिकतर घरों में बलि नहीं होती; रीतियाँ भिन्न हैं (लोक-प्रचलित परम्परा)।"),
        T("In Bengal the Sharad Navratri is kept as Durga Puja, in Gujarat with garba, and in the south with the display of dolls (golu); the nine forms of Durga worshipped day by day are popular practice (regional traditions).", "बंगाल में शारदीय नवरात्र दुर्गा पूजा के रूप में, गुजरात में गरबा के साथ, और दक्षिण में गुड़ियों की सजावट (गोलू) के साथ मनाया जाता है; दिन-प्रतिदिन दुर्गा के नौ रूपों की पूजा लोक-प्रचलित है (क्षेत्रीय परम्पराएँ)।")
      ],
      sources: [Object.assign(T("Devi Bhagavata Purana 3.26–30 (Sanskrit Wikisource)", "देवी भागवत पुराण ३.२६–३० (संस्कृत विकिस्रोत)"), { url: DBP3(26) })],
      kw: "navratri navratra chaitra navratri sharad navratri kalash sthapana ghatasthapana kanya puja kumari puja durga ashtami navami vrat नवरात्र नवरात्रि चैत्र नवरात्र शारदीय नवरात्र कलश स्थापना घटस्थापना कन्या पूजन कुमारी पूजन दुर्गा अष्टमी नवमी व्रत"
    },
    {
      id: "maha-shivratri", group: "annual", god: "shiva", page: true, calc: { fest: ["maha-shivratri"] }, fest: ["maha-shivratri"],
      t: T("Mahashivratri", "महाशिवरात्रि"),
      short: T("The great night of Shiva: a fast, a vigil and worship in the four watches of the night.", "शिव की महान रात्रि: उपवास, जागरण और रात के चारों प्रहरों में पूजा।"),
      when: T("The Krishna Chaturdashi of Phalguna in the north Indian (purnimanta) reckoning, Magha in the amanta, taken on the night it covers midnight (Shiva Purana, Koti Rudra Samhita 38.24).", "उत्तर भारतीय (पूर्णिमान्त) गणना में फाल्गुन, अमान्त में माघ, की कृष्ण चतुर्दशी, उस रात जिसमें निशीथ हो (शिव पुराण, कोटिरुद्र संहिता ३८.२४)।"),
      about: [
        T("The Shiva Purana ranks it first of the four Shiva observances (Ashtami, Mondays, Krishna Chaturdashi and Shivaratri) and opens it to all: every varna and ashrama, women, children and servants (Koti Rudra Samhita 38.19–23).",
          "शिव पुराण इसे शिव के चार व्रतों (अष्टमी, सोमवार, कृष्ण चतुर्दशी और शिवरात्रि) में श्रेष्ठ बताता है और सबके लिए खोलता है: हर वर्ण और आश्रम, स्त्रियाँ, बच्चे और सेवक (कोटिरुद्र संहिता ३८.१९–२३)।")
      ],
      steps: [
        { t: T("Morning: sankalp", "प्रातः: संकल्प"), d: T("Bathe, finish the daily rites, worship at a Shiva temple and take the vow (38.26–29).", "स्नान और नित्यकर्म करके शिव मन्दिर में पूजा करें और संकल्प लें (३८.२६–२९)।") },
        { t: T("Fast", "उपवास"), d: T("Keep the fast through the day and night (the prayer at 38.80 speaks of ‘this fast’).", "दिन-रात उपवास रखें (३८.८० की प्रार्थना ‘इस उपवास’ की बात करती है)।") },
        { t: T("Night: the four watches", "रात्रि: चार प्रहर"), d: T("At night bathe again, go to a linga (a clay linga will do), and worship in each of the four watches with song and music, staying awake all night (38.30–40).", "रात में फिर स्नान करके शिवलिंग के पास जाएँ (मिट्टी का लिंग भी चलेगा), और गीत-संगीत के साथ चारों प्रहरों में पूजा करें, रात भर जागें (३८.३०–४०)।") },
        { t: T("First watch", "पहला प्रहर"), d: T("A stream of water with 108 repetitions of the mantra; sandal, rice, black sesame; lotus and karavira flowers offered with eight names of Shiva: Bhava, Sharva, Rudra, Pashupati, Ugra, Mahan, Bhima, Ishana (38.47–59).", "मन्त्र के १०८ जप के साथ जलधारा; चन्दन, अक्षत, काले तिल; शिव के आठ नामों के साथ कमल और कनेर: भव, शर्व, रुद्र, पशुपति, उग्र, महान, भीम, ईशान (३८.४७–५९)।") },
        { t: T("Second, third and fourth watches", "दूसरा, तीसरा और चौथा प्रहर"), d: T("Double the japa; offer bilva leaves especially (38.62), and fruits for the arghya: citron, then pomegranate, then banana; end with music until dawn (38.60–74).", "जप दुगुना करें; विशेष रूप से बेलपत्र अर्पित करें (३८.६२), और अर्घ्य में फल: बिजौरा, फिर अनार, फिर केला; भोर तक संगीत के साथ समापन (३८.६०–७४)।") },
        { t: T("Morning: parana", "प्रातः: पारण"), d: T("Bathe and worship again, give food and gifts to Brahmins and ascetics, then eat (38.40–45, 75–82).", "फिर स्नान और पूजा करें, ब्राह्मणों और संन्यासियों को भोजन और दान दें, फिर स्वयं भोजन करें (३८.४०–४५, ७५–८२)।") }
      ],
      food: T("A fast through the day and night. Phalahar, or milk and fruit, is common popular practice for those who cannot keep a full fast.", "दिन-रात उपवास। जो पूरा उपवास न कर सकें उनके लिए फलाहार या दूध-फल लोक-प्रचलित है।"),
      parana: T("Next morning, after worship and gifts (38.44–45).", "अगली सुबह, पूजा और दान के बाद (३८.४४–४५)।"),
      recite: ["shiva-om-namah-shivaya", "shiv-chalisa", "rudrashtakam", "shiva-mahimna-stotram", "lingashtakam", "shiv-panchakshara-stotram", "bilvashtakam", "shiva-mahamrityunjaya", "shiv-tandav-stotram", "om-jai-shiv-omkara"],
      katha: {
        t: T("The hunter on the bilva tree", "बेल के पेड़ पर शिकारी"),
        p: [
          T("Gurudruha was a Bhil hunter, strong and cruel, who lived by hunting and theft (40.4–6). One day, not knowing that it was Shivaratri, he went out because his parents and wife were hungry, hunted all day and found nothing (7–12). At sunset he took water with him, climbed a bilva tree beside a watering place and waited, hungry and thirsty (13–16). Below the tree stood a Shiva linga. In the first watch of the night a doe came to drink. As he fitted an arrow, some water and bilva leaves fell on the linga, and so the first watch’s worship was done. The doe begged to be allowed to leave her fawns in safe keeping and come back; he let her go, and stayed awake (17–36).",
            "गुरुद्रुह एक भील शिकारी था, बलवान और क्रूर, जो शिकार और चोरी से जीता था (४०.४–६)। एक दिन, यह न जानते हुए कि शिवरात्रि है, माता-पिता और पत्नी के भूखे होने से वह शिकार के लिए निकला, दिन भर भटका और कुछ नहीं मिला (७–१२)। सूर्यास्त पर वह जल लेकर पानी पीने की जगह के पास एक बेल के पेड़ पर चढ़ गया और भूखा-प्यासा प्रतीक्षा करने लगा (१३–१६)। पेड़ के नीचे एक शिवलिंग था। रात के पहले प्रहर में एक हिरनी पानी पीने आई। बाण चढ़ाते समय कुछ जल और बेलपत्र शिवलिंग पर गिरे, और इस तरह पहले प्रहर की पूजा हो गई। हिरनी ने विनती की कि वह अपने बच्चों को सुरक्षित छोड़कर लौट आएगी; उसने उसे जाने दिया, और जागता रहा (१७–३६)।"),
          T("In the second watch her sister came, in the third a stag; each time, as he drew his bow, water and leaves fell on the linga, and each animal promised to return (37–67). True to their word, all three came back with the fawns. In the fourth watch, as he drew the bow once more, water and leaves fell again, and with this fourth worship his sins were burnt away. Seeing the deer ready to give up their lives, he was ashamed of his own life and let them go (68–85). Shiva appeared, named him Guha, and promised him a kingdom at Shringaverapura, the friendship of Rama, and liberation (86–92). The text draws the lesson: he gained this by keeping the vrata without knowing it; how much more will those who keep it with devotion (97).",
            "दूसरे प्रहर में उसकी बहन आई, तीसरे में एक हिरन; हर बार धनुष खींचते समय जल और पत्ते शिवलिंग पर गिरे, और हर पशु ने लौटने का वचन दिया (३७–६७)। वचन के पक्के तीनों बच्चों सहित लौट आए। चौथे प्रहर में फिर धनुष खींचने पर जल और पत्ते गिरे, और इस चौथी पूजा से उसके पाप भस्म हो गए। हिरनों को प्राण देने को तैयार देखकर उसे अपने जीवन पर लज्जा आई और उसने उन्हें छोड़ दिया (६८–८५)। शिव प्रकट हुए, उसे गुह नाम दिया, और शृंगवेरपुर का राज्य, श्रीराम की मित्रता और मोक्ष का वर दिया (८६–९२)। ग्रन्थ का निष्कर्ष है: अनजाने में व्रत करके उसने यह पाया; भक्ति से करनेवाले क्या नहीं पाएँगे (९७)।")
        ],
        src: T("Shiva Purana, Koti Rudra Samhita 40 (Sanskrit Wikisource). In the text the leaves fall as he draws his bow; he does not pluck them.", "शिव पुराण, कोटिरुद्र संहिता ४० (संस्कृत विकिस्रोत)। ग्रन्थ में पत्ते धनुष खींचने से गिरते हैं; वह उन्हें तोड़ता नहीं।"),
        url: SHIVA_KR(40)
      },
      notes: [
        T("Udyapan: after fourteen years, with one meal on Trayodashi and a full fast on Chaturdashi, a mandala, a golden image of Uma and Shiva, a night vigil, homa next morning and gifts (Koti Rudra Samhita 39). The vrata may also be kept every month (38.85); see Masik Shivratri.", "उद्यापन: चौदह वर्ष बाद, त्रयोदशी को एक भोजन और चतुर्दशी को पूरा उपवास, मण्डल, उमा-शिव की स्वर्ण-प्रतिमा, रात्रि-जागरण, अगली सुबह हवन और दान (कोटिरुद्र संहिता ३९)। यह व्रत हर महीने भी रखा जा सकता है (३८.८५); मासिक शिवरात्रि देखें।")
      ],
      related: ["masik-shivratri"],
      sources: [Object.assign(T("Shiva Purana, Koti Rudra Samhita 38–40 (Sanskrit Wikisource)", "शिव पुराण, कोटिरुद्र संहिता ३८–४० (संस्कृत विकिस्रोत)"), { url: SHIVA_KR(38) })],
      kw: "mahashivratri maha shivratri shivaratri vrat katha char prahar puja jagran bilva shikari mahashivratri kab hai महाशिवरात्रि शिवरात्रि व्रत कथा चार प्रहर पूजा जागरण बेलपत्र शिकारी"
    },
    {
      id: "janmashtami", group: "annual", god: "krishna", page: true, calc: { fest: ["janmashtami"] }, fest: ["janmashtami"],
      t: T("Janmashtami", "जन्माष्टमी"),
      short: T("Krishna’s birth at midnight on the Ashtami of Bhadrapada, kept with a fast until midnight.", "भाद्रपद की अष्टमी की आधी रात को श्रीकृष्ण का जन्म, आधी रात तक उपवास के साथ।"),
      when: T("Bhadrapada Krishna Ashtami (purnimanta), taken for the night on which Ashtami holds at midnight; if it still holds at the next sunrise, householders keep the next day. Vaishnava communities sometimes keep a different day (see the festival calendar).", "भाद्रपद कृष्ण अष्टमी (पूर्णिमान्त), वह रात जिसमें निशीथ के समय अष्टमी हो; अगले सूर्योदय तक रहे तो गृहस्थ अगले दिन रखते हैं। वैष्णव सम्प्रदाय कभी-कभी अलग दिन रखते हैं (पर्व कैलेण्डर देखें)।"),
      about: [
        T("The Bhagavata Purana tells the birth: at midnight, in deep darkness, Vishnu appeared from Devaki like the full moon rising in the east (10.3.8). The fast until midnight and the midnight puja are popular practice; we have not yet read the Purana chapters that give the vrata itself.",
          "भागवत पुराण जन्म की कथा कहता है: आधी रात को, घने अन्धकार में, विष्णु देवकी से वैसे प्रकट हुए जैसे पूर्व में पूर्ण चन्द्र उदित होता है (१०.३.८)। आधी रात तक उपवास और मध्यरात्रि पूजा लोक-प्रचलित परम्परा है; व्रत का विधान देनेवाले पुराण-अध्याय हमने अभी नहीं पढ़े।")
      ],
      steps: [
        { t: T("Fast", "उपवास"), d: T("Fast through the day, with or without water, or keep a phalahar (popular practice).", "दिन भर उपवास, निर्जल या जल सहित, या फलाहार (लोक-प्रचलित परम्परा)।") },
        { t: T("Prepare the cradle", "झूला सजाएँ"), d: T("Decorate a small cradle or shrine for the infant Krishna; sing bhajans in the evening (popular practice).", "बालकृष्ण के लिए छोटा झूला या मन्दिर सजाएँ; शाम को भजन करें (लोक-प्रचलित परम्परा)।") },
        { t: T("Midnight puja", "मध्यरात्रि पूजा"), d: T("At midnight bathe the image with panchamrita, dress it, offer tulasi, makhan-mishri and panjiri, rock the cradle and do the aarti (popular practice).", "आधी रात को प्रतिमा को पंचामृत से स्नान कराएँ, वस्त्र पहनाएँ, तुलसी, माखन-मिश्री और पंजीरी का भोग लगाएँ, झूला झुलाएँ और आरती करें (लोक-प्रचलित परम्परा)।") },
        { t: T("Break the fast", "व्रत खोलें"), d: T("Break the fast with the prasad after midnight, or the next morning; families differ (popular practice).", "आधी रात के बाद या अगली सुबह प्रसाद से व्रत खोलें; परिवारों की रीति भिन्न है (लोक-प्रचलित परम्परा)।") }
      ],
      recite: ["aarti-kunj-bihari", "madhurashtakam", "krishna-govindaya", "krishna-hare-krishna", "bhajan-maiya-mori", "achyutashtakam", "bhaja-govindam", "gita-chapter-12"],
      katha: {
        t: T("The birth of Krishna", "श्रीकृष्ण का जन्म"),
        p: [
          T("An auspicious hour came. The birth-star of the Unborn (read by commentators as Rohini) was in the sky, the planets and stars were calm, rivers ran clear and the sacred fires burned steadily (10.3.1–7). At midnight, in deep darkness, Vishnu appeared from Devaki like the full moon rising in the east (8). Vasudeva saw a four-armed child holding the conch, mace and other weapons, with the Shrivatsa mark and the Kaustubha jewel, dressed in yellow and crowned (9–10). He praised the child; Devaki, afraid of Kamsa, praised him too and asked him to put away the four-armed form (13–31). The Lord told them that they had been Prishni and Sutapa, then Aditi and Kashyapa, and that this was his third birth to them; then he became an ordinary infant (32–46).",
            "शुभ घड़ी आई। आकाश में अजन्मा (ब्रह्मा) का जन्म-नक्षत्र था, जिसे टीकाकार रोहिणी मानते हैं; ग्रह-नक्षत्र शान्त थे, नदियाँ निर्मल थीं और यज्ञ की अग्नियाँ स्थिर जल रही थीं (१०.३.१–७)। आधी रात को, घने अन्धकार में, विष्णु देवकी से वैसे प्रकट हुए जैसे पूर्व दिशा में पूर्ण चन्द्र (८)। वसुदेव ने शंख, गदा आदि आयुध लिए, श्रीवत्स और कौस्तुभ से युक्त, पीताम्बर और मुकुट धारण किए चतुर्भुज बालक को देखा (९–१०)। उन्होंने स्तुति की; कंस से डरी देवकी ने भी स्तुति की और चतुर्भुज रूप छिपा लेने को कहा (१३–३१)। भगवान ने बताया कि वे पहले पृश्नि और सुतपा, फिर अदिति और कश्यप थे, और यह उनके यहाँ तीसरा जन्म है; फिर वे साधारण शिशु बन गए (३२–४६)।"),
          T("At that moment Yogamaya was born to Yashoda in Nanda’s village. The guards and townspeople fell asleep, and the prison doors, barred with iron, opened of themselves (47–49). Vasudeva carried his son out in the rain, with Shesha sheltering them with his hoods, and the flooded Yamuna made way for him. In Nanda’s village, where everyone slept, he laid the boy beside Yashoda, took her daughter, came back, laid the girl on Devaki’s bed and put the fetters back on his own feet (49–52). Yashoda knew a child had been born, but not whether it was a boy or a girl (53).",
            "उसी समय नन्द के व्रज में यशोदा से योगमाया का जन्म हुआ। पहरेदार और नगरवासी सो गए, और लोहे की साँकलों से बन्द कारागार के द्वार अपने आप खुल गए (४७–४९)। वसुदेव पुत्र को लेकर वर्षा में निकले, शेषनाग अपने फनों से छाया करते पीछे चले, और उफनती यमुना ने रास्ता दे दिया। व्रज में सब सो रहे थे; उन्होंने बालक को यशोदा के पास लिटाया, उनकी कन्या को उठाया, लौटकर उसे देवकी की शय्या पर रखा और अपने पैरों में फिर बेड़ियाँ डाल लीं (४९–५२)। यशोदा जानती थीं कि सन्तान हुई है, पर यह नहीं कि पुत्र है या पुत्री (५३)।")
        ],
        src: T("Bhagavata Purana 10.3 (Sanskrit Wikisource). The chapter gives the hour, midnight, but not the tithi; the Ashtami comes from the tradition of the vrata.", "भागवत पुराण १०.३ (संस्कृत विकिस्रोत)। अध्याय में समय, आधी रात, दिया है, तिथि नहीं; अष्टमी व्रत की परम्परा से है।"),
        url: WS + "श्रीमद्भागवतपुराणम्/स्कन्धः_१०/पूर्वार्धः/अध्यायः_३"
      },
      sources: [Object.assign(T("Bhagavata Purana 10.3 (Sanskrit Wikisource)", "भागवत पुराण १०.३ (संस्कृत विकिस्रोत)"), { url: WS + "श्रीमद्भागवतपुराणम्/स्कन्धः_१०/पूर्वार्धः/अध्यायः_३" })],
      kw: "janmashtami krishna janmashtami gokulashtami vrat midnight puja kab hai जन्माष्टमी कृष्ण जन्माष्टमी गोकुलाष्टमी व्रत मध्यरात्रि पूजा"
    },
    {
      id: "karva-chauth", group: "annual", god: "durga", page: true, calc: { mas: 7, p: "K", t: 4, rule: "moonrise" },
      t: T("Karva Chauth", "करवा चौथ"),
      short: T("A fast kept by married women from dawn until moonrise on the Krishna Chaturthi of Kartika.", "कार्तिक कृष्ण चतुर्थी को विवाहित स्त्रियों का भोर से चन्द्रोदय तक का व्रत।"),
      when: T("Kartika Krishna Chaturthi (purnimanta; Ashvina in the amanta reckoning), on the day the Chaturthi holds at moonrise. The Dharmasindhu calls it Karaka Chaturthi and gives only this rule, the same as for Sankashti (Pariccheda 2).", "कार्तिक कृष्ण चतुर्थी (पूर्णिमान्त; अमान्त में आश्विन), उस दिन जिस दिन चन्द्रोदय पर चतुर्थी हो। धर्मसिन्धु इसे करक चतुर्थी कहता है और केवल यही नियम देता है, जो संकष्टी का है (परिच्छेद २)।"),
      about: [
        T("Kept by married women for the long life and well-being of their husbands, mostly in north and north-west India (regional tradition). Beyond the date rule in the Dharmasindhu, the observance is popular practice.",
          "विवाहित स्त्रियाँ पति की लम्बी आयु और कुशल के लिए रखती हैं, अधिकतर उत्तर और उत्तर-पश्चिम भारत में (क्षेत्रीय परम्परा)। धर्मसिन्धु के तिथि-नियम के अतिरिक्त पूरा विधान लोक-प्रचलित परम्परा है।")
      ],
      who: T("A strict fast without water. If you are unwell, pregnant or on medicine, keep a lighter form and ask your doctor.", "बिना जल का कठिन व्रत। बीमार, गर्भवती या दवा लेनेवाली स्त्रियाँ हल्का रूप रखें और डॉक्टर से पूछ लें।"),
      steps: [
        { t: T("Sargi before dawn", "भोर से पहले सरगी"), d: T("Eat before dawn; in Punjab the mother-in-law gives the sargi (popular practice).", "भोर से पहले भोजन; पंजाब में सास सरगी देती हैं (लोक-प्रचलित परम्परा)।") },
        { t: T("Fast until moonrise", "चन्द्रोदय तक व्रत"), d: T("No food or water through the day (popular practice).", "दिन भर न अन्न, न जल (लोक-प्रचलित परम्परा)।") },
        { t: T("Evening puja and katha", "सायं पूजा और कथा"), d: T("Women gather for the puja of Gauri with the karva, a clay pot of water, pass the puja thalis around and hear the katha (popular practice).", "स्त्रियाँ इकट्ठी होकर करवे (मिट्टी के जल-पात्र) के साथ गौरी की पूजा करती हैं, पूजा की थालियाँ फेरती हैं और कथा सुनती हैं (लोक-प्रचलित परम्परा)।") },
        { t: T("Moonrise", "चन्द्रोदय"), d: T("When the Moon rises, look at it (many through a sieve), offer arghya from the karva, and break the fast with water from the husband’s hand (popular practice).", "चन्द्रमा निकलने पर उसका दर्शन करें (अनेक स्त्रियाँ छलनी से), करवे से अर्घ्य दें, और पति के हाथ से जल पीकर व्रत खोलें (लोक-प्रचलित परम्परा)।") }
      ],
      food: T("Sargi before dawn; then no food or water until moonrise (popular practice).", "भोर से पहले सरगी; फिर चन्द्रोदय तक न अन्न, न जल (लोक-प्रचलित परम्परा)।"),
      parana: T("After moonrise and the arghya. Moonrise for your place is in the dates list.", "चन्द्रोदय और अर्घ्य के बाद। आपके स्थान का चन्द्रोदय तिथि-सूची में है।"),
      recite: ["jai-ambe-gauri", "ganesha-vakratunda", "om-jai-shiv-omkara"],
      nokatha: T("The Karva Chauth kathas, such as that of Veeravati and her brothers, are popular kathas, not found in the Puranas; they are not included yet.", "करवा चौथ की कथाएँ, जैसे वीरवती और उसके भाइयों की, लोक-प्रचलित हैं, पुराणों में नहीं मिलतीं; अभी शामिल नहीं की गईं।"),
      related: ["sankashti"],
      sources: [
        Object.assign(T("Dharmasindhu, Pariccheda 2 (Nirnaya Sagar Press, 1888)", "धर्मसिन्धु, परिच्छेद २ (निर्णयसागर प्रेस, १८८८)"), { url: "https://archive.org/details/dharmasindhubykashinathupadhyaya1888nirnaysagarpress_498_a" }),
        Object.assign(T("Dates checked against Drik Panchang, New Delhi, 2026 and 2027", "तिथियाँ दृक् पंचांग, नई दिल्ली, २०२६ और २०२७ से मिलाई गईं"), { url: DRIK + "festivals/karwa-chauth/karwa-chauth-date-time.html" })
      ],
      kw: "karva chauth karwa chauth karwa chauth kab hai moonrise chand kab niklega sargi karak chaturthi करवा चौथ करवाचौथ करक चतुर्थी सरगी चन्द्रोदय चाँद"
    },
    {
      id: "hartalika-teej", group: "annual", god: "durga", calc: { mas: 5, p: "S", t: 3, rule: "sunrise" },
      t: T("Hartalika Teej", "हरतालिका तीज"),
      short: T("Bhadrapada Shukla Tritiya: women worship Shiva and Parvati, many without food or water.", "भाद्रपद शुक्ल तृतीया: स्त्रियाँ शिव-पार्वती की पूजा करती हैं, अनेक निर्जल रहकर।"),
      when: T("Bhadrapada Shukla Tritiya, on the day it holds at sunrise. When it falls with Hasta nakshatra the Narada Purana calls it Hastagauri vrata (Purva Bhaga 112.37).", "भाद्रपद शुक्ल तृतीया, उस दिन जिस दिन सूर्योदय पर तृतीया हो। हस्त नक्षत्र के साथ पड़े तो नारद पुराण इसे हस्तगौरी व्रत कहता है (पूर्व भाग ११२.३७)।"),
      about: [
        T("The Narada Purana names the vrat: on Bhadrapada Shukla Tritiya keep the Haritalaka vrata with worship, give food in a vessel with fruit and cloth to a Brahmin, and break the fast with family; it says such a woman becomes a companion of Gauri (Purva Bhaga 112.30–33). It is kept by married and unmarried women, mainly in north India, Maharashtra and Karnataka (regional tradition). A fast without water, images of Shiva and Parvati made of sand or clay, a night vigil and immersion the next morning are popular practice.",
          "नारद पुराण इस व्रत का नाम देता है: भाद्रपद शुक्ल तृतीया को पूजा सहित हारितालक व्रत करें, फल और वस्त्र सहित पात्र में अन्न ब्राह्मण को दें, और परिवार के साथ पारण करें; उसके अनुसार ऐसी स्त्री गौरी की सहचरी होती है (पूर्व भाग ११२.३०–३३)। विवाहित और अविवाहित स्त्रियाँ इसे रखती हैं, मुख्यतः उत्तर भारत, महाराष्ट्र और कर्नाटक में (क्षेत्रीय परम्परा)। निर्जल उपवास, बालू या मिट्टी की शिव-पार्वती प्रतिमाएँ, रात्रि-जागरण और अगली सुबह विसर्जन लोक-प्रचलित हैं।")
      ],
      katha: {
        t: T("How Parvati won Shiva", "पार्वती ने शिव को कैसे पाया"),
        p: [
          T("Parvati asks Shiva how she won him, and he reminds her. As a girl she did hard tapas in the Himalaya. Narada came to her father Himavan and asked for her hand for Vishnu, and Himavan agreed. Grieved, she told a friend, who took her away into the forest. In a cave by a river she made a linga of sand and, on Bhadrapada Shukla Tritiya with Hasta nakshatra, worshipped it and stayed awake all night. Shiva’s seat shook; he came and granted that he would be her husband. At dawn she immersed the linga and broke her fast. When Himavan found her, she agreed to go home only if he would give her to Shiva, and he agreed. Because her friends took her away, the vrat is called Haritalika: ‘taken (harita) by her friends (ali)’.",
            "पार्वती शिव से पूछती हैं कि उन्होंने शिव को कैसे पाया, और शिव उन्हें याद दिलाते हैं। बचपन में उन्होंने हिमालय में कठोर तप किया। नारद ने उनके पिता हिमवान के पास आकर विष्णु के लिए उनका हाथ माँगा, और हिमवान मान गए। दुःखी पार्वती ने सखी को बताया, जो उन्हें वन में ले गई। नदी के किनारे एक गुफा में उन्होंने बालू का शिवलिंग बनाया और भाद्रपद शुक्ल तृतीया को, हस्त नक्षत्र में, उसकी पूजा करके रात भर जागीं। शिव का आसन डोल उठा; वे आए और पति होने का वर दिया। भोर में पार्वती ने लिंग का विसर्जन करके पारण किया। हिमवान ने उन्हें ढूँढ लिया, तो वे इसी शर्त पर घर लौटीं कि उनका विवाह शिव से हो, और हिमवान मान गए। सखियों द्वारा हर ली जाने से व्रत का नाम हरितालिका पड़ा: ‘आलि (सखी) द्वारा हरिता’।")
        ],
        src: T("Popular katha, read in the Vrataraja, a later compilation of vrat rites by Vishvanatha (Khemraj Shrikrishnadas print, Bombay, 1897), which credits it to the Bhavishyottara Purana. The printed Bhavishya Purana tells a different story for this day: Shiva teases Kali for her dark skin, she casts her colour onto the grass and is reborn as Gauri (Uttara Parva 20).", "लोक-प्रचलित कथा, विश्वनाथ के बाद के व्रत-संग्रह व्रतराज (खेमराज श्रीकृष्णदास, बम्बई, १८९७) से, जो इसे भविष्योत्तर पुराण का बताता है। मुद्रित भविष्य पुराण इस दिन की भिन्न कथा देता है: शिव काली को उसके श्याम वर्ण पर छेड़ते हैं, वह अपना रंग घास पर डाल देती है और गौरी के रूप में फिर जन्म लेती है (उत्तर पर्व २०)।"),
        url: "https://archive.org/details/onfy-vrataraja-by-vishvanatha-sharma-sanskrit-dharmasha"
      },
      recite: ["om-jai-shiv-omkara", "jai-ambe-gauri", "shiv-chalisa", "shiva-om-namah-shivaya"],
      sources: [
        Object.assign(T("Narada Purana, Purva Bhaga 112.30–37 (Sanskrit Wikisource)", "नारद पुराण, पूर्व भाग ११२.३०–३७ (संस्कृत विकिस्रोत)"), { url: WS + "नारदपुराणम्-_पूर्वार्धः/अध्यायः_११२" }),
        Object.assign(T("Bhavishya Purana, Uttara Parva 20 (Sanskrit Wikisource)", "भविष्य पुराण, उत्तर पर्व २० (संस्कृत विकिस्रोत)"), { url: WS + "भविष्यपुराणम्_/पर्व_४_(उत्तरपर्व)/अध्यायः_०२०" }),
        Object.assign(T("Dates checked against Drik Panchang, New Delhi, 2026 and 2027", "तिथियाँ दृक् पंचांग, नई दिल्ली, २०२६ और २०२७ से मिलाई गईं"), { url: DRIK + "festivals/teej/hartalika-teej-date-time.html" })
      ],
      kw: "hartalika teej haritalika teej teej vrat katha bhadrapada tritiya हरतालिका तीज हरितालिका तीज व्रत कथा भाद्रपद तृतीया"
    },
    {
      id: "vat-savitri", group: "annual", god: "universal", page: true, calc: { mas: 2, p: "K", t: 15, rule: "aparahna" },
      t: T("Vat Savitri", "वट सावित्री"),
      short: T("Women worship the banyan and remember Savitri, who won her husband back from Yama.", "स्त्रियाँ वट वृक्ष की पूजा करती हैं और सावित्री को याद करती हैं, जिन्होंने यम से पति को लौटा लिया।"),
      when: T("Jyeshtha Amavasya in north India; Jyeshtha Purnima (Vat Purnima) in Maharashtra, Gujarat and the south (regional traditions). Both dates are listed.", "उत्तर भारत में ज्येष्ठ अमावस्या; महाराष्ट्र, गुजरात और दक्षिण में ज्येष्ठ पूर्णिमा (वट पूर्णिमा) (क्षेत्रीय परम्पराएँ)। दोनों तिथियाँ दी गई हैं।"),
      about: [
        T("The story is the Mahabharata’s: Savitri keeps a three-night vow before the day her husband is to die, follows Yama, and wins him back (Vana Parva, critical edition 3.277–283). The Mahabharata does not mention a banyan. The banyan comes from the Skanda Purana’s Savitri vrata, which has Satyavan leaning on a banyan branch, sets the vow in Jyeshtha with a three-night fast from Trayodashi, and has couples honoured beneath a banyan on the Purnima (Prabhasa Khanda, Prabhasakshetra Mahatmya 166.45–96).",
          "कथा महाभारत की है: पति की मृत्यु के निश्चित दिन से पहले सावित्री तीन रात का व्रत करती हैं, यम के पीछे जाती हैं और पति को लौटा लाती हैं (वन पर्व, समीक्षित संस्करण ३.२७७–२८३)। महाभारत में वट वृक्ष का उल्लेख नहीं है। वट स्कन्द पुराण के सावित्री व्रत से आता है, जिसमें सत्यवान वट की शाखा का सहारा लेते हैं, व्रत ज्येष्ठ में त्रयोदशी से तीन रात के उपवास के साथ होता है, और पूर्णिमा को वट के नीचे दम्पतियों का सम्मान होता है (प्रभास खण्ड, प्रभासक्षेत्र माहात्म्य १६६.४५–९६)।")
      ],
      who: T("Kept by married women for their husbands’ long life (regional tradition).", "विवाहित स्त्रियाँ पति की लम्बी आयु के लिए रखती हैं (क्षेत्रीय परम्परा)।"),
      steps: [
        { t: T("Three-night fast", "तीन रात का उपवास"), d: T("Fast for three nights from Trayodashi; if that is too hard, eat only at night on Trayodashi, only unasked-for food on Chaturdashi, and fast on the last day (Skanda Purana, Prabhasa Khanda 166.77–78).", "त्रयोदशी से तीन रात उपवास करें; यह कठिन हो तो त्रयोदशी को केवल रात में, चतुर्दशी को केवल बिना माँगा अन्न, और अन्तिम दिन उपवास (स्कन्द पुराण, प्रभास खण्ड १६६.७७–७८)।") },
        { t: T("Worship Savitri", "सावित्री-पूजन"), d: T("Worship an image of Savitri with Brahma in a bamboo basket, praying ‘grant that I am never widowed’ (166.82–90).", "बाँस की टोकरी में ब्रह्मा सहित सावित्री की प्रतिमा की पूजा करें, ‘मुझे अवैधव्य दें’ की प्रार्थना के साथ (१६६.८२–९०)।") },
        { t: T("The banyan", "वट-पूजन"), d: T("Worship the banyan with water, roli, soaked gram and fruit, and wind raw cotton thread round the trunk as you walk around it, seven or 108 times (popular practice).", "वट वृक्ष की जल, रोली, भीगे चने और फल से पूजा करें, और उसकी परिक्रमा करते हुए तने पर कच्चा सूत लपेटें, सात या १०८ बार (लोक-प्रचलित परम्परा)।") },
        { t: T("The story", "कथा"), d: T("Hear the Savitri story; the Skanda Purana has it recited through the night (166.91–92).", "सावित्री की कथा सुनें; स्कन्द पुराण में यह रात भर सुनाई जाती है (१६६.९१–९२)।") },
        { t: T("Break the fast", "व्रत खोलें"), d: T("Break the fast after the puja; on the Purnima the Skanda Purana has married couples fed beneath a banyan (166.96).", "पूजा के बाद व्रत खोलें; स्कन्द पुराण में पूर्णिमा को वट के नीचे दम्पतियों को भोजन कराने की बात है (१६६.९६)।") }
      ],
      katha: {
        t: T("Savitri and Satyavan", "सावित्री और सत्यवान"),
        p: [
          T("King Ashvapati of Madra had no children. For eighteen years he kept strict vows and made offerings to the goddess Savitri, who at last rose from the sacred fire and promised him a daughter; the girl was named Savitri after her (CE 3.277). No one came to ask for her hand, so her father sent her out to choose a husband herself. She came back while the sage Narada was at court and named Satyavan, son of Dyumatsena, a blind king living in exile in a forest hermitage. Narada praised Satyavan but warned that he would die one year from that day. Savitri would not choose again, and the marriage was made (3.278). In the hermitage she put away her jewels, wore bark cloth and served her husband’s parents (3.279).",
            "मद्र के राजा अश्वपति के कोई सन्तान नहीं थी। अठारह वर्ष उन्होंने कठोर व्रत रखे और देवी सावित्री को आहुतियाँ दीं, जिन्होंने अन्त में यज्ञाग्नि से प्रकट होकर पुत्री का वर दिया; उन्हीं के नाम पर कन्या का नाम सावित्री रखा गया (समी. ३.२७७)। कोई उसका हाथ माँगने नहीं आया, तो पिता ने उसे स्वयं वर चुनने भेजा। वह लौटी तब नारद सभा में थे; उसने सत्यवान का नाम लिया, जो वन के आश्रम में निर्वासित अन्धे राजा द्युमत्सेन के पुत्र थे। नारद ने सत्यवान की प्रशंसा की पर चेताया कि आज से एक वर्ष में उनकी मृत्यु होगी। सावित्री ने दूसरा वर चुनने से मना कर दिया, और विवाह हुआ (३.२७८)। आश्रम में उसने आभूषण उतारकर वल्कल पहने और सास-ससुर की सेवा की (३.२७९)।"),
          T("Four days before the day of his death she began a three-night vow, standing and fasting day and night (3.280.3–8). On the last day she would not eat until sunset, and went with Satyavan into the forest. As he split wood he felt a pain in his head and lay with his head in her lap. Yama came, drew Satyavan’s life out of his body with his noose, and set off south. Savitri followed, speaking of dharma and of the company of the good. Pleased, Yama granted her boons, anything but her husband’s life: sight and his kingdom for her father-in-law, a hundred sons for her own father, and a hundred sons for herself by Satyavan. Then he offered one more boon without any condition, and she asked for Satyavan’s life (3.281). Satyavan woke, and Dyumatsena regained his sight and then his kingdom (3.282–283).",
            "पति की मृत्यु के दिन से चार दिन पहले उसने तीन रात का व्रत आरम्भ किया, दिन-रात खड़ी रहकर उपवास करते हुए (३.२८०.३–८)। अन्तिम दिन उसने सूर्यास्त तक भोजन न करने का निश्चय किया और सत्यवान के साथ वन गई। लकड़ी चीरते हुए सत्यवान के सिर में पीड़ा हुई और वे उसकी गोद में सिर रखकर लेट गए। यम आए, पाश से सत्यवान के प्राण निकाले और दक्षिण की ओर चले। सावित्री पीछे चली, धर्म और सत्संग की बातें करती हुई। प्रसन्न होकर यम ने पति के प्राणों के सिवा वर दिए: ससुर को आँखें और राज्य, अपने पिता को सौ पुत्र, और सत्यवान से अपने लिए सौ पुत्र। फिर उन्होंने बिना शर्त एक वर और दिया, और सावित्री ने सत्यवान का जीवन माँगा (३.२८१)। सत्यवान जाग उठे, और द्युमत्सेन को आँखें और फिर राज्य मिला (३.२८२–२८३)।")
        ],
        src: T("Mahabharata, Vana Parva, Pativrata Mahatmya Parva: critical edition 3.277–283 (Sanskrit), K. M. Ganguli’s translation sections 291–297. The text has five boons, not three, and no banyan.", "महाभारत, वन पर्व, पतिव्रता माहात्म्य पर्व: समीक्षित संस्करण ३.२७७–२८३ (संस्कृत), के. एम. गांगुली का अनुवाद, खण्ड २९१–२९७। ग्रन्थ में तीन नहीं, पाँच वर हैं, और वट का उल्लेख नहीं है।"),
        url: "https://sacred-texts.com/hin/m03/m03294.htm"
      },
      alt: { id: "vat-purnima", t: T("Vat Purnima (Jyeshtha Purnima)", "वट पूर्णिमा (ज्येष्ठ पूर्णिमा)") },
      sources: [
        Object.assign(T("Mahabharata 3.277–283, Sanskrit (critical edition text)", "महाभारत ३.२७७–२८३, संस्कृत (समीक्षित संस्करण का पाठ)"), { url: "https://sacred-texts.com/hin/mbs/mbs03280.htm" }),
        Object.assign(T("Mahabharata, tr. K. M. Ganguli, Vana Parva sections 291–297 (public domain)", "महाभारत, के. एम. गांगुली का अनुवाद, वन पर्व खण्ड २९१–२९७ (सार्वजनिक)"), { url: "https://sacred-texts.com/hin/m03/m03291.htm" }),
        Object.assign(T("Skanda Purana, Prabhasa Khanda, Prabhasakshetra Mahatmya 166 (Sanskrit Wikisource)", "स्कन्द पुराण, प्रभास खण्ड, प्रभासक्षेत्र माहात्म्य १६६ (संस्कृत विकिस्रोत)"), { url: WS + "स्कन्दपुराणम्/खण्डः_७_(प्रभासखण्डः)/प्रभासक्षेत्र_माहात्म्यम्/अध्यायः_१६६" }),
        Object.assign(T("Dates checked against Drik Panchang, New Delhi, 2026 and 2027", "तिथियाँ दृक् पंचांग, नई दिल्ली, २०२६ और २०२७ से मिलाई गईं"), { url: DRIK + "festivals/savitri/vat-savitri-date-time.html" })
      ],
      kw: "vat savitri vat savitri vrat katha vat purnima savitri satyavan bargad puja vat savitri kab hai वट सावित्री वट सावित्री व्रत कथा वट पूर्णिमा सावित्री सत्यवान बरगद पूजा"
    },
    { id: "vat-purnima", group: "annual", hidden: true, god: "universal", calc: { mas: 2, p: "S", t: 15, rule: "madhyahna" }, t: T("Vat Purnima", "वट पूर्णिमा"), kw: "" },
    {
      id: "ahoi-ashtami", group: "annual", god: "durga", calc: { mas: 7, p: "K", t: 8, rule: "pradosh" },
      t: T("Ahoi Ashtami", "अहोई अष्टमी"),
      short: T("Mothers fast for their children until the stars come out, four days after Karva Chauth.", "करवा चौथ के चार दिन बाद, माताएँ सन्तान के लिए तारे निकलने तक व्रत रखती हैं।"),
      when: T("Kartika Krishna Ashtami (purnimanta), on the day the Ashtami holds in the evening.", "कार्तिक कृष्ण अष्टमी (पूर्णिमान्त), उस दिन जिस दिन सन्ध्या में अष्टमी हो।"),
      about: [T("Kept by mothers for the long life and well-being of their children, and by women who wish for a child, mainly in north India (regional tradition). A fast from dawn until the stars are seen, a picture of Ahoi Mata drawn or hung on the wall, an evening puja with the katha, and water offered to the stars are popular practice.", "माताएँ सन्तान की लम्बी आयु और कुशल के लिए, और सन्तान चाहनेवाली स्त्रियाँ रखती हैं, मुख्यतः उत्तर भारत में (क्षेत्रीय परम्परा)। भोर से तारे दिखने तक उपवास, दीवार पर अहोई माता का चित्र बनाना या लगाना, कथा सहित सायं पूजा, और तारों को अर्घ्य लोक-प्रचलित हैं।")],
      nokatha: T("The Ahoi Ashtami katha is a popular katha, not found in the Puranas; it is not included yet.", "अहोई अष्टमी की कथा लोक-प्रचलित है, पुराणों में नहीं मिलती; अभी शामिल नहीं की गई।"),
      sources: [Object.assign(T("Dates checked against Drik Panchang, New Delhi, 2026 and 2027", "तिथियाँ दृक् पंचांग, नई दिल्ली, २०२६ और २०२७ से मिलाई गईं"), { url: DRIK + "festivals/ahoi-ashtami/ahoi-ashtami-date-time.html" })],
      kw: "ahoi ashtami ahoi mata vrat kab hai tare अहोई अष्टमी अहोई माता व्रत तारे"
    },
    {
      id: "chhath", group: "annual", god: "surya", calc: { fest: ["chhath"] }, fest: ["chhath"],
      t: T("Chhath", "छठ"),
      short: T("Four days of fasting and arghya to the setting and the rising Sun, in Kartika.", "कार्तिक में चार दिन का व्रत, और डूबते तथा उगते सूर्य को अर्घ्य।"),
      when: T("Kartika Shukla Chaturthi to Saptami, with the main arghya on Shashthi; also Chaiti Chhath in Chaitra (regional tradition).", "कार्तिक शुक्ल चतुर्थी से सप्तमी तक, मुख्य अर्घ्य षष्ठी को; चैत्र में चैती छठ भी (क्षेत्रीय परम्परा)।"),
      about: [T("The great vrat of Bihar, Jharkhand, eastern Uttar Pradesh and the Nepal Terai, for Surya and Chhathi Maiya (regional tradition). Day 1, Nahay-khay: a bath and one sattvik meal. Day 2, Kharna: a fast all day, broken in the evening with kheer and roti. Day 3: a fast without water and the evening arghya to the setting Sun, standing in a river or pond, with thekua and fruit in bamboo baskets. Day 4: arghya to the rising Sun, then the parana.", "बिहार, झारखण्ड, पूर्वी उत्तर प्रदेश और नेपाल के तराई क्षेत्र का महाव्रत, सूर्य और छठी मैया के लिए (क्षेत्रीय परम्परा)। पहला दिन, नहाय-खाय: स्नान और एक सात्त्विक भोजन। दूसरा दिन, खरना: दिन भर उपवास, शाम को खीर-रोटी से पारण। तीसरा दिन: निर्जल उपवास और नदी या तालाब में खड़े होकर डूबते सूर्य को सायं अर्घ्य, बाँस की टोकरियों में ठेकुआ और फल के साथ। चौथा दिन: उगते सूर्य को अर्घ्य, फिर पारण।")],
      recite: ["aditya-hridayam", "surya-ashtakam", "surya-gayatri", "surya-japakusuma"],
      nokatha: T("We found no katha of Chhath in the Puranas that we could verify; none is included yet.", "छठ की कोई कथा हमें पुराणों में प्रमाण सहित नहीं मिली; अभी कोई शामिल नहीं की गई।"),
      kw: "chhath chhath puja chhath vrat nahay khay kharna sandhya arghya usha arghya chhathi maiya छठ छठ पूजा नहाय खाय खरना संध्या अर्घ्य उषा अर्घ्य छठी मैया"
    },
    {
      id: "nirjala-ekadashi", group: "annual", god: "vishnu", page: true, calc: { ekName: "nirjala" },
      t: T("Nirjala Ekadashi", "निर्जला एकादशी"),
      short: T("The Ekadashi of Jyeshtha, kept without even water; the Padma Purana says it counts for all twenty-four.", "ज्येष्ठ की एकादशी, जल के बिना; पद्म पुराण के अनुसार यह चौबीसों के बराबर है।"),
      when: T("Jyeshtha Shukla Ekadashi, when the Sun is in Vrisha or Mithuna (Padma Purana, Uttara Khanda 51.19). The day follows the Ekadashi rules.", "ज्येष्ठ शुक्ल एकादशी, जब सूर्य वृष या मिथुन में हो (पद्म पुराण, उत्तर खण्ड ५१.१९)। दिन एकादशी के नियमों से तय होता है।"),
      about: [
        T("The Padma Purana says that keeping this one fast without water gives the fruit of all the Ekadashis of the year (Uttara Khanda 51.24, 29–30). It is also called Pandava Dvadashi (51.64); Bhimseni Ekadashi is a popular name.",
          "पद्म पुराण के अनुसार यह एक व्रत जल के बिना रखने से वर्ष की सब एकादशियों का फल मिलता है (उत्तर खण्ड ५१.२४, २९–३०)। इसे पाण्डव द्वादशी भी कहते हैं (५१.६४); भीमसेनी एकादशी लोक-प्रचलित नाम है।")
      ],
      who: T("A whole day without water in the heat of Jyeshtha is hard on the body. If you are unwell, elderly, pregnant or on medicine, keep a lighter form and ask your doctor.", "ज्येष्ठ की गर्मी में पूरे दिन बिना जल रहना शरीर के लिए कठिन है। बीमार, वृद्ध, गर्भवती या दवा लेनेवाले हल्का रूप रखें और डॉक्टर से पूछ लें।"),
      steps: [
        { t: T("Sankalp", "संकल्प"), d: T("After cleaning the teeth, take the vow with the mantra below (51.57–58).", "दन्तधावन के बाद नीचे दिए मन्त्र से संकल्प लें (५१.५७–५८)।") },
        { t: T("No food, no water", "न अन्न, न जल"), d: T("From one sunrise to the next take no water at all, except what is used to rinse the mouth and for achamana; otherwise the vow is broken (51.20–21).", "एक सूर्योदय से अगले सूर्योदय तक जल बिल्कुल न लें, केवल कुल्ला और आचमन के जल को छोड़कर; अन्यथा व्रत भंग होता है (५१.२०–२१)।") },
        { t: T("Worship and gifts", "पूजा और दान"), d: T("Worship Vishnu lying on the waters; give a cow, or a cow made of water or ghee, with dakshina and sweets (51.47–49). The text lists gifts for the day: food, cloth, water, a bed, a seat, a water-pot, an umbrella and sandals (51.53–54).", "जल पर शयन करते विष्णु की पूजा करें; गाय, या जल या घी से बनी गाय, दक्षिणा और मिठाई सहित दान करें (५१.४७–४९)। ग्रन्थ इस दिन के दान गिनाता है: अन्न, वस्त्र, जल, शय्या, आसन, जल-पात्र, छाता और जूते (५१.५३–५४)।") },
        { t: T("Night vigil", "रात्रि जागरण"), d: T("Keep awake at night (51.52).", "रात में जागरण करें (५१.५२)।") },
        { t: T("Dvadashi", "द्वादशी"), d: T("Bathe, worship Vishnu as Trivikrama, give pots of water with sugar and gold to Brahmins with the prayer below, feed them, and then eat (51.22–23, 58–63).", "स्नान करके त्रिविक्रम रूप में विष्णु की पूजा करें, नीचे दी प्रार्थना के साथ शक्कर सहित जल-कलश और सोना ब्राह्मणों को दें, उन्हें भोजन कराएँ, फिर स्वयं भोजन करें (५१.२२–२३, ५८–६३)।") }
      ],
      food: T("Nothing, not even water, from sunrise to sunrise (51.20–21).", "सूर्योदय से सूर्योदय तक कुछ नहीं, जल भी नहीं (५१.२०–२१)।"),
      parana: T("On Dvadashi morning, after the gifts of water-pots (51.22–23, 61–63); the parana time for your place is on the Ekadashi page.", "द्वादशी की सुबह, जल-कलश के दान के बाद (५१.२२–२३, ६१–६३); आपके स्थान का पारण समय एकादशी पृष्ठ पर है।"),
      sa: [
        { t: T("Sankalp", "संकल्प"), sa: "एकादश्यां निराहारो वर्जयिष्यामि वै जलम् ।\nकेशवप्रीणनार्थाय अन्यदाचमनादृते ॥",
          m: T("On Ekadashi I shall stay without food and give up water too, except for achamana, to please Keshava.", "एकादशी को मैं निराहार रहूँगा और आचमन के सिवा जल भी त्याग दूँगा, केशव की प्रसन्नता के लिए।"),
          src: T("Padma Purana, Uttara Khanda 51.57–58", "पद्म पुराण, उत्तर खण्ड ५१.५७–५८"), url: PADMA(51) },
        { t: T("Giving the water-pot on Dvadashi", "द्वादशी को जल-कलश का दान"), sa: "देवदेव हृषीकेश संसारार्णवतारक ।\nउदकुम्भप्रदानेन नय मां परमां गतिम् ॥",
          m: T("God of gods, Hrishikesha, who carries us across the ocean of the world: by this gift of a water-pot lead me to the highest goal.", "हे देवदेव हृषीकेश, संसार-सागर से पार करानेवाले: इस जल-कलश के दान से मुझे परम गति दें।"),
          src: T("Padma Purana, Uttara Khanda 51.60", "पद्म पुराण, उत्तर खण्ड ५१.६०"), url: PADMA(51) }
      ],
      recite: ["vishnu-sahasranama", "om-jai-jagdish-hare", "vishnu-om-namo-bhagavate-vasudevaya", "achyutashtakam"],
      katha: {
        t: T("Bhima’s one fast", "भीम का एक व्रत"),
        p: [
          T("Yudhishthira asked about the Ekadashi of Jyeshtha Shukla, and Krishna let Vyasa answer (51.1–2). Vyasa said that in the Kali age the full duties of the Vedas cannot be carried out, but there is an easy way: do not eat on the Ekadashi of either fortnight (4–6). Bhima trembled like a pipal leaf. His brothers, Kunti and Draupadi never ate on Ekadashi, he said, but he could not bear hunger; a fire called Vrika lived in his belly and was quieted only when he ate beyond measure. He could not manage even one meal a day, let alone a fast. Was there one observance that would win him heaven? (10–18)",
            "युधिष्ठिर ने ज्येष्ठ शुक्ल की एकादशी के बारे में पूछा, और कृष्ण ने व्यासजी से उत्तर दिलवाया (५१.१–२)। व्यासजी बोले कि कलियुग में वेदों के सब कर्तव्य पूरे नहीं हो सकते, पर एक सरल उपाय है: दोनों पक्षों की एकादशी को भोजन न करें (४–६)। भीम पीपल के पत्ते की तरह काँप उठे। उन्होंने कहा कि उनके भाई, कुन्ती और द्रौपदी एकादशी को कभी नहीं खाते, पर वे भूख नहीं सह सकते; उनके पेट में वृक नाम की अग्नि रहती है जो बहुत अधिक खाने से ही शान्त होती है। वे दिन में एक बार भोजन पर भी नहीं रह सकते, उपवास तो दूर की बात है। क्या कोई एक व्रत है जिससे उन्हें स्वर्ग मिले? (१०–१८)"),
          T("Vyasa told him: when Ekadashi falls in Jyeshtha, with the Sun in Vrisha or Mithuna, keep it without water. Apart from the water used to rinse the mouth and for achamana, take no water at all, from one sunrise to the next, or the vow is broken (19–21). On Dvadashi bathe, give water and gold to Brahmins, and eat with them (22–23). Keeping this one fast, Vyasa said, gives the fruit of all the Ekadashis of the year (24, 29–30). From then on Bhima kept it, and it became known in the world as Pandava Dvadashi (64).",
            "व्यासजी ने कहा: जब एकादशी ज्येष्ठ में पड़े और सूर्य वृष या मिथुन में हो, तो उसे निर्जल रखो। कुल्ले और आचमन के जल के सिवा एक सूर्योदय से अगले सूर्योदय तक जल बिल्कुल न लो, नहीं तो व्रत भंग होगा (१९–२१)। द्वादशी को स्नान करके ब्राह्मणों को जल और सोना दो, और उनके साथ भोजन करो (२२–२३)। व्यासजी ने कहा कि यह एक व्रत करने से वर्ष की सब एकादशियों का फल मिलता है (२४, २९–३०)। तब से भीम ने यह व्रत किया, और यह संसार में पाण्डव द्वादशी के नाम से प्रसिद्ध हुआ (६४)।")
        ],
        src: T("Padma Purana, Uttara Khanda 51 (Sanskrit Wikisource)", "पद्म पुराण, उत्तर खण्ड ५१ (संस्कृत विकिस्रोत)"), url: PADMA(51)
      },
      related: ["ekadashi"],
      sources: [Object.assign(T("Padma Purana, Uttara Khanda 51 (Sanskrit Wikisource)", "पद्म पुराण, उत्तर खण्ड ५१ (संस्कृत विकिस्रोत)"), { url: PADMA(51) })],
      kw: "nirjala ekadashi bhimseni ekadashi pandava ekadashi nirjala ekadashi kab hai vrat katha bhima निर्जला एकादशी भीमसेनी एकादशी पाण्डव द्वादशी निर्जला एकादशी व्रत कथा भीम"
    },
    {
      id: "rishi-panchami", group: "annual", god: "universal", calc: { mas: 5, p: "S", t: 5, rule: "madhyahna" },
      t: T("Rishi Panchami", "ऋषि पंचमी"),
      short: T("Bhadrapada Shukla Panchami: the seven rishis are worshipped, and only uncultivated grain is eaten.", "भाद्रपद शुक्ल पंचमी: सप्तर्षियों की पूजा, और केवल बिना जोते खेत का अन्न।"),
      when: T("Bhadrapada Shukla Panchami, on the day it holds at midday.", "भाद्रपद शुक्ल पंचमी, उस दिन जिस दिन मध्याह्न में पंचमी हो।"),
      about: [
        T("Kept mostly by women. In the Padma Purana the vrat removes the fault of rites done during menstrual impurity, and frees the ancestors (Uttara Khanda 77.3, 48–49). The Narada Purana gives the rite with the seven rishis Kashyapa, Atri, Bharadvaja, Vishvamitra, Gautama, Jamadagni and Vasishtha, an offering of uncultivated grain such as shyamaka, and repetition for seven years before an udyapan (Purva Bhaga 114.34–42).",
          "अधिकतर स्त्रियाँ रखती हैं। पद्म पुराण में यह व्रत रजस्वला अवस्था में हुए कर्मों का दोष मिटाता है और पितरों को मुक्ति देता है (उत्तर खण्ड ७७.३, ४८–४९)। नारद पुराण इसकी विधि कश्यप, अत्रि, भरद्वाज, विश्वामित्र, गौतम, जमदग्नि और वसिष्ठ, इन सात ऋषियों के साथ देता है, साँवा जैसे बिना जोते अन्न का नैवेद्य, और उद्यापन से पहले सात वर्ष तक व्रत (पूर्व भाग ११४.३४–४२)।")
      ],
      steps: [
        { t: T("Bath and mandala", "स्नान और मण्डल"), d: T("By a river, well or tank, or at home, make a mandala of cow dung and set a kalasha on it, with a vessel of rishi-grain (uncultivated grain), a sacred thread, gold and fruit (Padma Purana 77.49–51).", "नदी, कुएँ या तालाब के पास, या घर पर, गोबर का मण्डल बनाकर उस पर कलश रखें, ऊपर ऋषि-धान्य (बिना जोते अन्न) से भरा पात्र, यज्ञोपवीत, सोना और फल (पद्म पुराण ७७.४९–५१)।") },
        { t: T("Worship the seven rishis", "सप्तर्षि-पूजन"), d: T("Invoke and worship the seven rishis with incense, a lamp and food, hear the katha, walk around, and give each an arghya (77.51–57).", "सात ऋषियों का आवाहन करके धूप, दीप और नैवेद्य से पूजा करें, कथा सुनें, प्रदक्षिणा करें, और हर एक को अर्घ्य दें (७७.५१–५७)।") },
        { t: T("One meal of rishi-grain", "ऋषि-धान्य का एक भोजन"), d: T("Eat once, and only rishi-grain (77.52–53).", "एक ही बार, और केवल ऋषि-धान्य खाएँ (७७.५२–५३)।") }
      ],
      katha: {
        t: T("Devasharma’s parents", "देवशर्मा के माता-पिता"),
        p: [
          T("The Brahmin Devasharma, learned in the Vedas, held the yearly shraddha of his father on Bhadrapada Shukla Panchami and fed the Brahmins and his kin (77.4–15). That night, sitting at the door of his house, he heard a bitch and an ox of the household talking. The bitch said she had seen a snake drink from the milk kept for the meal; to save the Brahmins from poison she drank it herself, and his wife saw her and beat her. The ox said he had been given neither grass nor water all day. Devasharma understood that they were his own mother and father (16–25).",
            "वेदज्ञ ब्राह्मण देवशर्मा ने भाद्रपद शुक्ल पंचमी को पिता का वार्षिक श्राद्ध किया और ब्राह्मणों तथा सम्बन्धियों को भोजन कराया (७७.४–१५)। उस रात घर के द्वार पर बैठे उन्होंने घर की एक कुतिया और एक बैल को बातें करते सुना। कुतिया बोली कि उसने भोजन के लिए रखे दूध में साँप को पीते देखा था; ब्राह्मणों को विष से बचाने के लिए उसने वह दूध स्वयं पी लिया, और बहू ने देखकर उसे पीटा। बैल बोला कि उसे दिन भर न घास मिली, न पानी। देवशर्मा समझ गए कि ये उनके अपने माता-पिता हैं (१६–२५)।"),
          T("In the morning he went to the rishis. Vasishtha told him that in their former life, in the city of Kundana, his mother had cooked and served the shraddha meal during her monthly impurity, and so had been born as a dog, and his father as an ox (42–46). The remedy was the Rishi Panchami vrat (47–58). Devasharma kept it for his parents, and they were freed (60).",
            "सुबह वे ऋषियों के पास गए। वसिष्ठ ने बताया कि पिछले जन्म में कुण्डन नगर में उनकी माता ने रजस्वला अवस्था में श्राद्ध का भोजन बनाकर परोसा था, इसी से वह कुतिया हुई और पिता बैल (४२–४६)। उपाय ऋषि पंचमी का व्रत था (४७–५८)। देवशर्मा ने माता-पिता के लिए यह व्रत किया, और वे मुक्त हुए (६०)।")
        ],
        src: T("Padma Purana, Uttara Khanda 77 (Sanskrit Wikisource). Another katha, of the Brahmin Uttanka and his widowed daughter, is given by Hemadri’s Chaturvargachintamani (13th century) as from the Brahmanda Purana; we have not checked a printed Brahmanda Purana.", "पद्म पुराण, उत्तर खण्ड ७७ (संस्कृत विकिस्रोत)। एक और कथा, ब्राह्मण उत्तंक और उनकी विधवा पुत्री की, हेमाद्रि का चतुर्वर्गचिन्तामणि (१३वीं शताब्दी) ब्रह्माण्ड पुराण से बताता है; मुद्रित ब्रह्माण्ड पुराण से हमने इसे नहीं मिलाया।"),
        url: PADMA(77)
      },
      sources: [
        Object.assign(T("Padma Purana, Uttara Khanda 77 (Sanskrit Wikisource)", "पद्म पुराण, उत्तर खण्ड ७७ (संस्कृत विकिस्रोत)"), { url: PADMA(77) }),
        Object.assign(T("Narada Purana, Purva Bhaga 114.34–42 (Sanskrit Wikisource)", "नारद पुराण, पूर्व भाग ११४.३४–४२ (संस्कृत विकिस्रोत)"), { url: WS + "नारदपुराणम्-_पूर्वार्धः/अध्यायः_११४" }),
        Object.assign(T("Dates checked against Drik Panchang, New Delhi, 2026 and 2027", "तिथियाँ दृक् पंचांग, नई दिल्ली, २०२६ और २०२७ से मिलाई गईं"), { url: DRIK + "festivals/rishi-panchami/rishi-panchami-date-time.html" })
      ],
      kw: "rishi panchami rishi panchami vrat katha saptarishi puja bhadrapada panchami ऋषि पंचमी ऋषि पंचमी व्रत कथा सप्तर्षि पूजा भाद्रपद पंचमी"
    },
    {
      id: "solah-somvar", group: "annual", god: "shiva",
      t: T("Solah Somvar", "सोलह सोमवार"),
      short: T("Sixteen Mondays in a row, kept for Shiva and Parvati.", "लगातार सोलह सोमवार, शिव-पार्वती के लिए।"),
      when: T("Sixteen consecutive Mondays, often begun in Shravana, with an udyapan on the seventeenth (popular practice).", "लगातार सोलह सोमवार, प्रायः श्रावण में आरम्भ, सत्रहवें सोमवार को उद्यापन (लोक-प्रचलित परम्परा)।"),
      about: [T("Kept by unmarried girls for a good husband and by married couples for family well-being (popular practice). Each Monday has the Somvar puja and one meal; the udyapan closes the vow.", "अविवाहित कन्याएँ अच्छे वर के लिए और दम्पती परिवार के कुशल के लिए रखते हैं (लोक-प्रचलित परम्परा)। हर सोमवार सोमवार की पूजा और एक भोजन; उद्यापन से व्रत पूरा होता है।")],
      nokatha: T("The Solah Somvar katha is a popular katha, not found in the Puranas; it is not included yet. The Somvar vrat has a Puranic katha, Simantini’s, on this page.", "सोलह सोमवार की कथा लोक-प्रचलित है, पुराणों में नहीं मिलती; अभी शामिल नहीं की गई। सोमवार व्रत की पौराणिक कथा, सीमन्तिनी की, इसी पृष्ठ पर है।"),
      related: ["somvar"],
      kw: "solah somvar 16 somvar vrat katha udyapan सोलह सोमवार १६ सोमवार व्रत कथा उद्यापन"
    },
    {
      id: "satyanarayan", group: "annual", god: "vishnu", href: "/vrat/purnima/#katha",
      t: T("Satyanarayan vrat", "सत्यनारायण व्रत"),
      short: T("A household puja of Vishnu with the five-chapter katha, usually on Purnima.", "पाँच अध्याय की कथा के साथ विष्णु की गृह-पूजा, प्रायः पूर्णिमा को।"),
      when: T("Any day, in the evening, as the katha itself says; most often on Purnima or Sankranti.", "किसी भी दिन, सायंकाल, जैसा कथा स्वयं कहती है; प्रायः पूर्णिमा या संक्रान्ति को।"),
      about: [T("The puja, the prasad and the katha, with the question of its source, are on the Purnima page.", "पूजा, प्रसाद और कथा, उसके स्रोत के प्रश्न सहित, पूर्णिमा के पृष्ठ पर हैं।")],
      recite: ["satyanarayan-aarti", "om-jai-jagdish-hare"],
      related: ["purnima"],
      kw: "satyanarayan vrat satyanarayan katha satyanarayan puja satya narayan सत्यनारायण व्रत सत्यनारायण कथा सत्यनारायण पूजा"
    }

  ];

  window.VRATS = VRATS;
})();
