/* Sanskar (/sanskar/): the sixteen samskaras and the last rite, from texts read for this page.
   The list of sixteen is Vyasa Smriti 1.13-15 (Sanskrit Wikisource). Times from Manusmriti 2 and Vyasa Smriti 1.16-19, the rites
   from the Paraskara and Ashvalayana Grihya Sutras (Sanskrit Wikisource; English: H. Oldenberg, The Grihya-Sutras, Sacred Books of
   the East 29, 1886, public domain), muhurta rules from Muhurta Chintamani ch. 5 (Wikisource numbering). Quoted English is
   Oldenberg's or Buhler's (SBE 25, 1886) wording; Hindi renderings are our own. "Today" lines are popular practice and say so.
   Read by pages/sanskar.mjs. */
(function () {
  const WS = "https://sa.wikisource.org/wiki/";
  const U = {
    vyasa: WS + "वेदव्यासस्मृतिः",
    manu2: WS + "मनुस्मृतिः/द्वितीयोध्यायः",
    manu8: WS + "मनुस्मृतिः/अष्टमोध्यायः",
    buhler: "https://archive.org/details/lawsofmanu00manuuoft",
    sbe29: "https://archive.org/details/grihyastrasrul01oldeuoft",
    paraskara: WS + "पारस्करगृह्यसूत्रम्",
    ashv1: WS + "आश्वलायनगृह्यसूत्रम्/अध्यायः_१",
    ashv4: WS + "आश्वलायनगृह्यसूत्रम्/अध्यायः_४",
    gobhila3: WS + "गोभिलगृह्यसूत्रम्/तृतीयः_प्रपाठकः",
    rv1014: WS + "ऋग्वेदः_सूक्तं_१०.१४",
    rv1085: WS + "ऋग्वेदः_सूक्तं_१०.८५",
    mc: WS + "मुहूर्त्तचिन्तामणिः",
    mcnsp: "https://archive.org/details/muhurtachintamanioframadaivagnapiyushadharagovindajyotishinarayanaramaacharyanirnayasagarpress__790_k",
    ds: "https://archive.org/details/dharmasindhukaisnathaupadhyayaed.krishnajeeramachandrashastrinavarenirnayasagarpress_202003_707_D",
    ns: "https://archive.org/details/nirnayasindhukamalakarabhattanarayanramacharyanirnayasagarpress_202003_423_C",
    narapati: "https://archive.org/details/QwjT_narapati-jayacharya-svarodaya-of-shri-narapati-with-jaya-lakshmi-tika-of-harivansha-1946-khemar"
  };
  const S = (en, hi, url) => ({ en, hi, url });
  const OLD = (sutra, hiSutra) => S(`${sutra}, tr. Oldenberg (SBE 29)`, `${hiSutra}, ओल्डनबर्ग का अंग्रेज़ी अनुवाद (एस.बी.ई. २९)`, U.sbe29);

  window.SANSKAR = {
    U,
    // the list of sixteen
    list: {
      sa: "गर्भाधानं पुंसवनं सीमन्तो जातकर्म च ।\nनामक्रियानिष्क्रमणेऽन्नाशनं वपनक्रिया ॥\nकर्णवेधो व्रतादेशो वेदारम्भक्रियाविधिः ।\nकेशान्तः स्नानमुद्वाहो विवाहाग्निपरिग्रहः ॥\nत्रेताग्निसंग्रहश्चेति संस्काराः षोडश स्मृताः ।",
      m: { en: "Conception, the rite for a son, the parting of the hair, the birth rite; naming, the first going out, the first food, the shaving of the head; piercing the ears, the vow (upanayana), the beginning of the Veda; the cutting of the beard, the bath, marriage, the taking up of the wedding fire, and the gathering of the three fires: these are remembered as the sixteen samskaras.",
        hi: "गर्भाधान, पुंसवन, सीमन्त, जातकर्म; नामकरण, निष्क्रमण, अन्नप्राशन, मुण्डन; कर्णवेध, व्रतादेश (उपनयन), वेदारम्भ; केशान्त, स्नान (समावर्तन), विवाह, विवाहाग्नि का ग्रहण और तीनों अग्नियों का संग्रह: ये सोलह संस्कार कहे गए हैं।" },
      src: S("Vyasa Smriti 1.13–15", "व्यास स्मृति १.१३–१५", U.vyasa)
    },
    items: [
      { id: "garbhadhana", n: 1, t: { en: "Garbhadhana", hi: "गर्भाधान" }, sa: "गर्भाधानम्",
        short: { en: "The rite of conception, the first of the sixteen.", hi: "गर्भ-धारण का संस्कार, सोलह में पहला।" },
        when: { en: "First of all the rites (Vyasa Smriti 1.16: ‘गर्भाधानं प्रथमतः’). Muhurta Chintamani 5.5–6 lists the nights and stars to avoid.", hi: "सबसे पहला संस्कार (व्यास स्मृति १.१६: ‘गर्भाधानं प्रथमतः’)। मुहूर्तचिन्तामणि ५.५–६ वर्जित रातें और नक्षत्र बताता है।" },
        rite: [{ en: "A private rite of husband and wife, a prayer for a child. Manu counts the oblations made in pregnancy among the rites that purify a child (Manusmriti 2.27).", hi: "पति-पत्नी का निजी संस्कार, सन्तान के लिए प्रार्थना। मनु गर्भकाल के होमों को उन संस्कारों में गिनते हैं जो बालक को शुद्ध करते हैं (मनुस्मृति २.२७)।" }],
        src: [S("Vyasa Smriti 1.13, 1.16", "व्यास स्मृति १.१३, १.१६", U.vyasa), S("Manusmriti 2.27", "मनुस्मृति २.२७", U.manu2), S("Muhurta Chintamani 5.5–6", "मुहूर्तचिन्तामणि ५.५–६", U.mc)] },

      { id: "pumsavana", n: 2, t: { en: "Pumsavana", hi: "पुंसवन" }, sa: "पुंसवनम्",
        short: { en: "A rite in early pregnancy; the texts say it is for the birth of a son.", hi: "गर्भ के आरम्भ का संस्कार; ग्रन्थ इसे पुत्र-जन्म के लिए बताते हैं।" },
        when: { en: "In the third month (Vyasa Smriti 1.16); before the child moves, in the second or third month (Paraskara Grihya Sutra 1.14.2).", hi: "तीसरे महीने में (व्यास स्मृति १.१६); गर्भ के हिलने से पहले, दूसरे या तीसरे महीने में (पारस्कर गृह्यसूत्र १.१४.२)।" },
        rite: [{ en: "On a day when the Moon is in a star with a masculine name, the wife fasts and bathes; the husband crushes shoots of a banyan tree in water at night and puts the juice into her right nostril with two verses (Paraskara 1.14.3).", hi: "जिस दिन चन्द्रमा पुंलिंग नामवाले नक्षत्र में हो, पत्नी उपवास और स्नान करती है; पति रात में वटवृक्ष के अंकुर जल में पीसकर दो मन्त्रों के साथ उसका रस उसकी दाहिनी नासिका में डालता है (पारस्कर १.१४.३)।" }],
        src: [S("Vyasa Smriti 1.16", "व्यास स्मृति १.१६", U.vyasa), OLD("Paraskara Grihya Sutra 1.14", "पारस्कर गृह्यसूत्र १.१४"), S("Muhurta Chintamani 5.10", "मुहूर्तचिन्तामणि ५.१०", U.mc)] },

      { id: "simantonnayana", n: 3, t: { en: "Simantonnayana", hi: "सीमन्तोन्नयन" }, sa: "सीमन्तोन्नयनम्",
        short: { en: "Parting the hair of the expectant mother.", hi: "गर्भवती की माँग सँवारने का संस्कार।" },
        when: { en: "In the eighth month (Vyasa Smriti 1.17); in the first pregnancy, in the sixth or eighth month (Paraskara 1.15.3; Muhurta Chintamani 5.8).", hi: "आठवें महीने में (व्यास स्मृति १.१७); पहले गर्भ में, छठे या आठवें महीने में (पारस्कर १.१५.३; मुहूर्तचिन्तामणि ५.८)।" },
        rite: [{ en: "The wife sits west of the fire. The husband parts her hair upwards, from the front, with a bunch of unripe udumbara fruits, three bunches of darbha grass and a porcupine quill with three white spots, saying ‘Bhur bhuvah svah’. Lute players are asked to sing (Paraskara 1.15.4–8).", hi: "पत्नी अग्नि के पश्चिम में बैठती है। पति कच्चे गूलर के फलों के गुच्छे, दर्भ के तीन गुच्छों और तीन सफ़ेद चिह्नोंवाले साही के काँटे से ‘भूर्भुवः स्वः’ कहते हुए उसकी माँग आगे से ऊपर की ओर निकालता है। वीणा बजानेवालों से गाने को कहा जाता है (पारस्कर १.१५.४–८)।" }],
        today: { en: "In many regions the celebration for the mother in the seventh or eighth month (godh bharai, seemantham, valaikappu) continues this rite (regional tradition).", hi: "अनेक क्षेत्रों में सातवें या आठवें महीने में माता का उत्सव (गोद भराई, सीमन्तम्, वळैकाप्पु) इसी संस्कार की परम्परा है (क्षेत्रीय परम्परा)।" },
        src: [S("Vyasa Smriti 1.17", "व्यास स्मृति १.१७", U.vyasa), OLD("Paraskara Grihya Sutra 1.15", "पारस्कर गृह्यसूत्र १.१५"), S("Muhurta Chintamani 5.8", "मुहूर्तचिन्तामणि ५.८", U.mc)] },

      { id: "jatakarma", n: 4, t: { en: "Jatakarma", hi: "जातकर्म" }, sa: "जातकर्म",
        short: { en: "The birth rite: the father welcomes the newborn.", hi: "जन्म का संस्कार: पिता नवजात का स्वागत करता है।" },
        when: { en: "At birth, before the navel cord is cut (Manusmriti 2.29; Paraskara 1.16.3).", hi: "जन्म के समय, नाल काटने से पहले (मनुस्मृति २.२९; पारस्कर १.१६.३)।" },
        rite: [
          { en: "Manu: ‘Before the navel-string is cut, the Jatakarman (birth-rite) must be performed for a male (child); and while sacred formulas are being recited, he must be fed with gold, honey, and butter’ (2.29, tr. Bühler).", hi: "मनु: ‘नाल काटने से पहले बालक का जातकर्म किया जाता है, और मन्त्रों के साथ उसे सोना, मधु और घी चटाया जाता है’ (२.२९)।" },
          { en: "Paraskara gives two parts. For intelligence (medhajanana) the father, with his fourth finger and with gold, gives the child honey and ghee; for long life (ayushya) he murmurs near its navel or right ear that Agni, Soma, the Brahman, the gods, the rishis, the fathers, the sacrifice and the ocean are long-lived, and by that long life makes the child long-lived (1.16.4–6). He touches the child and says the verse below (1.16.18), and blesses the mother (1.16.19).", hi: "पारस्कर इसके दो अंग बताते हैं। मेधा के लिए (मेधाजनन) पिता अनामिका अँगुली और सोने से बालक को मधु और घी चटाता है; आयु के लिए (आयुष्य) वह उसकी नाभि या दाहिने कान के पास जपता है कि अग्नि, सोम, ब्रह्म, देवता, ऋषि, पितर, यज्ञ और समुद्र दीर्घायु हैं, और उसी आयु से वह बालक को दीर्घायु करता है (१.१६.४–६)। फिर वह बालक को छूकर नीचे का मन्त्र कहता है (१.१६.१८) और माता को आशीर्वाद देता है (१.१६.१९)।" }],
        verse: [{ sa: "अश्मा भव परशुर्भव हिरण्यमस्रुतं भव ।\nआत्मा वै पुत्रनामाऽसि स जीव शरदः शतम् ॥",
          m: { en: "‘Be a stone, be an axe, be imperishable gold. Thou indeed art the Self called son; thus live a hundred autumns.’", hi: "‘पत्थर-सा दृढ़ हो, परशु-सा हो, अक्षय सोना हो। तू पुत्र नाम से मेरा ही आत्मा है; सौ शरद् जी।’" },
          src: S("Paraskara Grihya Sutra 1.16.18; English tr. Oldenberg", "पारस्कर गृह्यसूत्र १.१६.१८", U.paraskara) }],
        today: { en: "Many families still touch honey and ghee to the newborn’s lips, often with a gold ring (popular practice).", hi: "अनेक परिवार आज भी नवजात के होठों से मधु और घी लगाते हैं, प्रायः सोने की अँगूठी से (लोक-प्रचलित)।" },
        src: [S("Manusmriti 2.29", "मनुस्मृति २.२९", U.manu2), S("Paraskara Grihya Sutra 1.16 (Sanskrit)", "पारस्कर गृह्यसूत्र १.१६", U.paraskara), OLD("Paraskara Grihya Sutra 1.16", "पारस्कर गृह्यसूत्र १.१६")] },

      { id: "namakarana", n: 5, page: true, t: { en: "Namakarana", hi: "नामकरण" }, sa: "नामकरणम्",
        short: { en: "Giving the child its name.", hi: "बालक का नाम रखने का संस्कार।" },
        when: { en: "On the tenth or twelfth day, or on a good tithi, muhurta or star (Manusmriti 2.30); on the tenth day (Paraskara 1.17.1); on the eleventh day (Vyasa Smriti 1.17); on the eleventh or twelfth day (Muhurta Chintamani 5.11).", hi: "दसवें या बारहवें दिन, या शुभ तिथि, मुहूर्त या नक्षत्र में (मनुस्मृति २.३०); दसवें दिन (पारस्कर १.१७.१); ग्यारहवें दिन (व्यास स्मृति १.१७); ग्यारहवें या बारहवें दिन (मुहूर्तचिन्तामणि ५.११)।" },
        rite: [{ en: "After the mother has got up from childbed and Brahmins have been fed, the father gives the name (Paraskara 1.17.1). The Muhurta Chintamani’s commentary quotes Vasishtha: the name is said clearly into the child’s right ear (Piyushadhara on 5.11).", hi: "माता के सूतिका-शय्या से उठने और ब्राह्मण-भोजन के बाद पिता नाम रखता है (पारस्कर १.१७.१)। मुहूर्तचिन्तामणि की टीका वसिष्ठ का वचन देती है: नाम बालक के दाहिने कान में स्पष्ट कहा जाए (५.११ पर पीयूषधारा)।" }],
        today: { en: "Many families choose the first sound of the name from the birth star’s syllable and hold the namkaran on the eleventh or twelfth day, or later (popular practice).", hi: "अनेक परिवार नाम का पहला अक्षर जन्म-नक्षत्र के अक्षर से चुनते हैं और नामकरण ग्यारहवें या बारहवें दिन, या बाद में करते हैं (लोक-प्रचलित)।" },
        src: [S("Manusmriti 2.30–33", "मनुस्मृति २.३०–३३", U.manu2), S("Paraskara Grihya Sutra 1.17", "पारस्कर गृह्यसूत्र १.१७", U.paraskara), S("Vyasa Smriti 1.17", "व्यास स्मृति १.१७", U.vyasa), S("Muhurta Chintamani 5.11, with the Piyushadhara (Nirnaya Sagar Press)", "मुहूर्तचिन्तामणि ५.११, पीयूषधारा टीका सहित (निर्णयसागर प्रेस)", U.mcnsp)] },

      { id: "nishkramana", n: 6, t: { en: "Nishkramana", hi: "निष्क्रमण" }, sa: "निष्क्रमणम्",
        short: { en: "The child’s first going out of the house, to see the Sun.", hi: "बालक का पहली बार घर से बाहर निकलना, सूर्य-दर्शन।" },
        when: { en: "In the fourth month (Manusmriti 2.34; Paraskara 1.17.5; Vyasa Smriti 1.17); in the fourth month or on the twelfth day (Muhurta Chintamani 5.15).", hi: "चौथे महीने में (मनुस्मृति २.३४; पारस्कर १.१७.५; व्यास स्मृति १.१७); चौथे महीने में या बारहवें दिन (मुहूर्तचिन्तामणि ५.१५)।" },
        rite: [{ en: "The father makes the child look at the Sun, saying the verse that begins ‘तच्चक्षुः’, ‘That eye’ (Paraskara 1.17.6). Vyasa calls the rite ‘looking at the Sun’ (अर्कस्येक्षा, 1.17).", hi: "पिता ‘तच्चक्षुः’ से आरम्भ होनेवाला मन्त्र कहकर बालक को सूर्य के दर्शन कराता है (पारस्कर १.१७.६)। व्यास इसे ‘सूर्य का दर्शन’ (अर्कस्येक्षा, १.१७) कहते हैं।" }],
        today: { en: "Often the child’s first visit to a temple (popular practice).", hi: "प्रायः बालक का पहली बार मन्दिर जाना (लोक-प्रचलित)।" },
        src: [S("Manusmriti 2.34", "मनुस्मृति २.३४", U.manu2), S("Paraskara Grihya Sutra 1.17.5–6", "पारस्कर गृह्यसूत्र १.१७.५–६", U.paraskara), S("Vyasa Smriti 1.17", "व्यास स्मृति १.१७", U.vyasa), S("Muhurta Chintamani 5.15", "मुहूर्तचिन्तामणि ५.१५", U.mc)] },

      { id: "annaprashana", n: 7, page: true, t: { en: "Annaprashana", hi: "अन्नप्राशन" }, sa: "अन्नप्राशनम्",
        short: { en: "The child’s first solid food.", hi: "बालक को पहली बार अन्न खिलाने का संस्कार।" },
        when: { en: "In the sixth month (Manusmriti 2.34; Paraskara 1.19.1; Vyasa Smriti 1.18). Muhurta Chintamani 5.17: for a boy in an even month from the sixth, for a girl in an odd month from the fifth.", hi: "छठे महीने में (मनुस्मृति २.३४; पारस्कर १.१९.१; व्यास स्मृति १.१८)। मुहूर्तचिन्तामणि ५.१७: बालक का छठे से सम महीनों में, कन्या का पाँचवें से विषम महीनों में।" },
        rite: [{ en: "The father cooks a sacrificial dish (sthalipaka), offers ghee with a verse to Speech, and four offerings for the senses; then he takes a little of every kind of food and every taste and feeds the child, silently or saying ‘hanta’ (Paraskara 1.19.2–6).", hi: "पिता स्थालीपाक पकाता है, वाणी के मन्त्र से घी की आहुति देता है और इन्द्रियों के लिए चार आहुतियाँ; फिर हर प्रकार के अन्न और हर रस में से थोड़ा लेकर मौन होकर या ‘हन्त’ कहकर बालक को खिलाता है (पारस्कर १.१९.२–६)।" }],
        today: { en: "Most families feed rice cooked in milk (kheer) from a silver spoon, often at a temple or at home with a small puja (popular practice).", hi: "अधिकतर परिवार चाँदी के चम्मच से खीर खिलाते हैं, प्रायः मन्दिर में या घर पर छोटी पूजा के साथ (लोक-प्रचलित)।" },
        src: [S("Manusmriti 2.34", "मनुस्मृति २.३४", U.manu2), S("Paraskara Grihya Sutra 1.19", "पारस्कर गृह्यसूत्र १.१९", U.paraskara), OLD("Paraskara Grihya Sutra 1.19", "पारस्कर गृह्यसूत्र १.१९"), S("Vyasa Smriti 1.18", "व्यास स्मृति १.१८", U.vyasa), S("Muhurta Chintamani 5.17, 5.21–22", "मुहूर्तचिन्तामणि ५.१७, ५.२१–२२", U.mc)] },

      { id: "chudakarana", n: 8, page: true, t: { en: "Chudakarana (mundan)", hi: "चूडाकरण (मुण्डन)" }, sa: "चूडाकरणम्",
        short: { en: "The first shaving of the child’s head, leaving a tuft.", hi: "बालक के सिर का पहला मुण्डन, शिखा छोड़कर।" },
        when: { en: "In the first or third year (Manusmriti 2.35); when the child is one year old, or before the third year ends (Paraskara 2.1.1–2); as is the custom of the family (Vyasa Smriti 1.18: ‘चूडाकर्म कुलोचितम्’); from the third year, in an odd year (Muhurta Chintamani 5.29).", hi: "पहले या तीसरे वर्ष में (मनुस्मृति २.३५); एक वर्ष का होने पर, या तीसरा वर्ष बीतने से पहले (पारस्कर २.१.१–२); कुल की रीति के अनुसार (व्यास स्मृति १.१८: ‘चूडाकर्म कुलोचितम्’); तीसरे वर्ष से विषम वर्ष में (मुहूर्तचिन्तामणि ५.२९)।" },
        rite: [{ en: "The mother holds the child west of the fire. Warm water is mixed into cold with ‘Come with warm water, Vayu; Aditi, cut the hair’. The hair is moistened, three young kusha shoots are put into it, and it is cut with a copper razor, three times on each side; the cut hair is laid on a lump of cow dung. The locks that remain are arranged as is the custom of the family, and the hair is buried in a cow-stable, a pond or near water (Paraskara 2.1.5–22).", hi: "माता बालक को अग्नि के पश्चिम में गोद में लेकर बैठती है। ‘हे वायु, गरम जल के साथ आओ; अदिति, केश काटो’ कहकर ठण्डे जल में गरम जल मिलाया जाता है। केश भिगोए जाते हैं, उनमें कुश के तीन कोमल अंकुर रखे जाते हैं, और ताँबे के उस्तरे से हर ओर तीन बार काटे जाते हैं; कटे केश गोबर के पिण्ड पर रखे जाते हैं। बचे हुए केश कुल की रीति से सँवारे जाते हैं, और केश गोशाला, तालाब या जल के पास गाड़ दिए जाते हैं (पारस्कर २.१.५–२२)।" }],
        today: { en: "Many families hold the mundan in the first, third or fifth year, often at a tirtha or at the temple of the family deity, and offer the hair there (popular practice).", hi: "अनेक परिवार मुण्डन पहले, तीसरे या पाँचवें वर्ष में करते हैं, प्रायः किसी तीर्थ या कुलदेवता के मन्दिर में, और केश वहीं अर्पित करते हैं (लोक-प्रचलित)।" },
        src: [S("Manusmriti 2.35", "मनुस्मृति २.३५", U.manu2), S("Paraskara Grihya Sutra 2.1", "पारस्कर गृह्यसूत्र २.१", U.paraskara), OLD("Paraskara Grihya Sutra 2.1", "पारस्कर गृह्यसूत्र २.१"), S("Vyasa Smriti 1.18", "व्यास स्मृति १.१८", U.vyasa), S("Muhurta Chintamani 5.29–31", "मुहूर्तचिन्तामणि ५.२९–३१", U.mc)] },

      { id: "karnavedha", n: 9, t: { en: "Karnavedha", hi: "कर्णवेध" }, sa: "कर्णवेधः",
        short: { en: "Piercing the ears.", hi: "कान छेदने का संस्कार।" },
        when: { en: "After the chudakarana (Vyasa Smriti 1.18: ‘कृतचूडे च बाले च कर्णवेधो विधीयते’); in the sixth, seventh or eighth month, or on the twelfth or sixteenth day after birth, in an odd year (Muhurta Chintamani 5.24).", hi: "मुण्डन के बाद (व्यास स्मृति १.१८: ‘कृतचूडे च बाले च कर्णवेधो विधीयते’); छठे, सातवें या आठवें महीने में, या जन्म से बारहवें या सोलहवें दिन, विषम वर्ष में (मुहूर्तचिन्तामणि ५.२४)।" },
        rite: [{ en: "The Paraskara and Ashvalayana Grihya Sutras do not describe this rite; Vyasa counts it among the sixteen and gives its time.", hi: "पारस्कर और आश्वलायन गृह्यसूत्र इस संस्कार का वर्णन नहीं करते; व्यास इसे सोलह में गिनते हैं और इसका समय बताते हैं।" }],
        src: [S("Vyasa Smriti 1.14, 1.18", "व्यास स्मृति १.१४, १.१८", U.vyasa), S("Muhurta Chintamani 5.24", "मुहूर्तचिन्तामणि ५.२४", U.mc)] },

      { id: "upanayana", n: 10, page: true, t: { en: "Upanayana", hi: "उपनयन" }, sa: "उपनयनम्",
        short: { en: "Initiation: the child is taken to a teacher, receives the sacred thread and the Savitri (Gayatri), and becomes a student.", hi: "उपनयन: बालक को गुरु के पास ले जाया जाता है, उसे यज्ञोपवीत और सावित्री (गायत्री) मिलती है, और वह ब्रह्मचारी बनता है।" },
        when: { en: "Manu: in the eighth year from conception for a Brahmana, the eleventh for a Kshatriya, the twelfth for a Vaishya (2.36), earlier for a particular wish (2.37), and not later than the sixteenth, twenty-second and twenty-fourth years (2.38). Paraskara 2.2.1–4 gives the same ages, ‘or according as it is considered auspicious’ by each family.", hi: "मनु: ब्राह्मण का गर्भ से आठवें वर्ष में, क्षत्रिय का ग्यारहवें, वैश्य का बारहवें (२.३६), विशेष कामना से पहले भी (२.३७), और सोलहवें, बाईसवें और चौबीसवें वर्ष से बाद नहीं (२.३८)। पारस्कर २.२.१–४ यही आयु देते हैं, ‘या जैसा कुल में शुभ माना जाए’।" },
        rite: [{ en: "The boy, head shaved, says ‘I have come for brahmacharya’. The teacher dresses him, ties the girdle, gives the staff, fills his joined hands with water, makes him look at the Sun, touches his heart, asks his name and accepts him as a pupil; later he teaches him the Savitri, foot by foot, half by half, then whole (Paraskara 2.2.5–2.3.5).", hi: "मुण्डित सिरवाला बालक कहता है ‘मैं ब्रह्मचर्य के लिए आया हूँ’। गुरु उसे वस्त्र पहनाता है, मेखला बाँधता है, दण्ड देता है, उसकी अंजलि जल से भरता है, उसे सूर्य-दर्शन कराता है, उसका हृदय छूता है, नाम पूछकर उसे शिष्य स्वीकार करता है; फिर उसे सावित्री पहले एक-एक पाद, फिर आधी-आधी, फिर पूरी सिखाता है (पारस्कर २.२.५ से २.३.५)।" }],
        today: { en: "Many families perform it in childhood, some just before the wedding (popular practice).", hi: "अनेक परिवार इसे बचपन में करते हैं, कुछ विवाह से ठीक पहले (लोक-प्रचलित)।" },
        src: [S("Manusmriti 2.36–38", "मनुस्मृति २.३६–३८", U.manu2), S("Paraskara Grihya Sutra 2.2–3", "पारस्कर गृह्यसूत्र २.२–३", U.paraskara), OLD("Paraskara Grihya Sutra 2.2–3", "पारस्कर गृह्यसूत्र २.२–३"), S("Vyasa Smriti 1.19–23", "व्यास स्मृति १.१९–२३", U.vyasa), S("Muhurta Chintamani 5.39–40", "मुहूर्तचिन्तामणि ५.३९–४०", U.mc)] },

      { id: "vedarambha", n: 11, t: { en: "Vedarambha", hi: "वेदारम्भ" }, sa: "वेदारम्भः",
        short: { en: "Beginning the study of the Veda.", hi: "वेद-अध्ययन का आरम्भ।" },
        when: { en: "After the upanayana, on an auspicious day, with the teacher’s permission (Vyasa Smriti 1.24).", hi: "उपनयन के बाद, शुभ दिन, गुरु की आज्ञा से (व्यास स्मृति १.२४)।" },
        rite: [{ en: "Vyasa: on an auspicious day, permitted by the teacher, after making offerings with mantras, remembering Om and the Gayatri, he should begin the Veda from its beginning (1.24). Muhurta Chintamani 5.37 gives the first lesson in letters (lipigraha) in the fifth year, after worship of Ganesha, Vishnu, Sarasvati and Lakshmi.", hi: "व्यास: शुभ दिन, गुरु की आज्ञा से, मन्त्रों से आहुति देकर, ओंकार और गायत्री का स्मरण करके वेद का आरम्भ से अध्ययन करे (१.२४)। मुहूर्तचिन्तामणि ५.३७ अक्षर-आरम्भ (लिपिग्रहण) पाँचवें वर्ष में, गणेश, विष्णु, सरस्वती और लक्ष्मी की पूजा के बाद बताता है।" }],
        today: { en: "Many families mark a child’s first lesson in letters (vidyarambh) with a small puja (popular practice).", hi: "अनेक परिवार बालक के अक्षर-आरम्भ (विद्यारम्भ) को छोटी पूजा से मनाते हैं (लोक-प्रचलित)।" },
        src: [S("Vyasa Smriti 1.24", "व्यास स्मृति १.२४", U.vyasa), S("Muhurta Chintamani 5.37", "मुहूर्तचिन्तामणि ५.३७", U.mc)] },

      { id: "keshanta", n: 12, t: { en: "Keshanta (godana)", hi: "केशान्त (गोदान)" }, sa: "केशान्तः",
        short: { en: "The first shaving of the young man’s beard.", hi: "युवक की दाढ़ी का पहला क्षौर।" },
        when: { en: "In the sixteenth year (Paraskara 2.1.3; Gobhila Grihya Sutra 3.1.1, which calls it godana).", hi: "सोलहवें वर्ष में (पारस्कर २.१.३; गोभिल गृह्यसूत्र ३.१.१, जो इसे गोदान कहता है)।" },
        rite: [{ en: "Done like the chudakarana, with ‘hair and beard’ in place of ‘hair’ and the face included; a cow is given to the teacher, and the youth keeps chastity and does not shave for a year, or at least three nights (Paraskara 2.1.7, 18, 23–24; Gobhila 3.1.2).", hi: "मुण्डन की तरह, ‘केश’ के स्थान पर ‘केश और दाढ़ी’ कहकर और मुख सहित; गुरु को गाय दी जाती है, और युवक एक वर्ष, या कम से कम तीन रात, ब्रह्मचर्य रखता है और क्षौर नहीं कराता (पारस्कर २.१.७, १८, २३–२४; गोभिल ३.१.२)।" }],
        src: [S("Paraskara Grihya Sutra 2.1", "पारस्कर गृह्यसूत्र २.१", U.paraskara), S("Gobhila Grihya Sutra 3.1.1–2", "गोभिल गृह्यसूत्र ३.१.१–२", U.gobhila3)] },

      { id: "samavartana", n: 13, t: { en: "Samavartana", hi: "समावर्तन" }, sa: "समावर्तनम्",
        short: { en: "The bath that ends studentship; the student returns home.", hi: "ब्रह्मचर्य की समाप्ति का स्नान; शिष्य का घर लौटना।" },
        when: { en: "When he has finished the Veda, with his teacher’s permission (Paraskara 2.6.1–4). Vyasa’s list calls it ‘the bath’ (स्नानम्).", hi: "वेद पूरा होने पर, गुरु की आज्ञा से (पारस्कर २.६.१–४)। व्यास की सूची में इसका नाम ‘स्नान’ है।" },
        rite: [{ en: "The student honours his teacher, puts fuel on the fire, and bathes with water from vessels set out for the purpose, with verses (Paraskara 2.6.9 onward). He is then a snataka, ‘one who has bathed’, ready to marry (Paraskara 2.5.32–35 names three kinds of snataka).", hi: "शिष्य गुरु को प्रणाम करता है, अग्नि में समिधा देता है, और इसके लिए रखे पात्रों के जल से मन्त्रों के साथ स्नान करता है (पारस्कर २.६.९ से आगे)। तब वह स्नातक कहलाता है और विवाह के योग्य होता है (पारस्कर २.५.३२–३५ तीन प्रकार के स्नातक बताते हैं)।" }],
        src: [S("Paraskara Grihya Sutra 2.5–6", "पारस्कर गृह्यसूत्र २.५–६", U.paraskara), OLD("Paraskara Grihya Sutra 2.6", "पारस्कर गृह्यसूत्र २.६")] },

      { id: "vivaha", n: 14, page: true, t: { en: "Vivaha", hi: "विवाह" }, sa: "विवाहः",
        short: { en: "Marriage, completed with the seven steps.", hi: "विवाह, जो सात पदों से पूर्ण होता है।" },
        when: { en: "After the samavartana. Muhurta Chintamani chapter 6 gives the months, days and the matching of the two birth stars.", hi: "समावर्तन के बाद। मुहूर्तचिन्तामणि अध्याय ६ महीने, दिन और दोनों जन्म-नक्षत्रों का मिलान बताता है।" },
        rite: [{ en: "The groom takes the bride’s hand with the verse ‘I take thy hand for the sake of happiness’ (Ashvalayana 1.7.3, Rigveda 10.85.36). He leads her three times round the fire and the water-pot, she treads on a stone (‘like a stone be firm’), her brother pours fried grain into her joined hands for the offering (Ashvalayana 1.7.6–13), and then she takes the seven steps to the north-east with him (1.7.19).", hi: "वर ‘सौभाग्य के लिए मैं तेरा हाथ पकड़ता हूँ’ मन्त्र से वधू का हाथ ग्रहण करता है (आश्वलायन १.७.३, ऋग्वेद १०.८५.३६)। वह उसे अग्नि और जलकुम्भ की तीन परिक्रमा कराता है, वधू पत्थर पर पैर रखती है (‘पत्थर की तरह स्थिर हो’), उसका भाई आहुति के लिए उसकी अंजलि में लाजा डालता है (आश्वलायन १.७.६–१३), और फिर वधू उसके साथ ईशान दिशा में सात पद चलती है (१.७.१९)।" }],
        today: { en: "Most Hindu weddings keep the rounds of the fire (phere) and the seven steps; how many rounds and which comes first differ by region (popular practice).", hi: "अधिकतर हिन्दू विवाहों में अग्नि के फेरे और सप्तपदी होते हैं; फेरों की संख्या और क्रम क्षेत्र के अनुसार अलग हैं (लोक-प्रचलित)।" },
        src: [S("Ashvalayana Grihya Sutra 1.7", "आश्वलायन गृह्यसूत्र १.७", U.ashv1), OLD("Ashvalayana Grihya Sutra 1.7", "आश्वलायन गृह्यसूत्र १.७"), S("Paraskara Grihya Sutra 1.8.1", "पारस्कर गृह्यसूत्र १.८.१", U.paraskara), S("Manusmriti 8.227", "मनुस्मृति ८.२२७", U.manu8), S("Rigveda 10.85.36", "ऋग्वेद १०.८५.३६", U.rv1085)] },

      { id: "vivahagni", n: 15, t: { en: "Vivahagni-parigraha", hi: "विवाहाग्नि-परिग्रह" }, sa: "विवाहाग्निपरिग्रहः",
        short: { en: "Taking up the domestic fire lit at the wedding, kept for the household rites.", hi: "विवाह में जलाई गृह्य अग्नि का ग्रहण, जो गृहस्थ के कर्मों के लिए रखी जाती है।" },
        when: { en: "At marriage (Vyasa Smriti 1.14).", hi: "विवाह के समय (व्यास स्मृति १.१४)।" },
        rite: [{ en: "The Grihya Sutras are the rules for the rites done in this fire: Paraskara opens with the rules for the household’s cooked offerings (1.1.1: ‘अथातो गृह्यस्थालीपाकानां कर्म’), and the new- and full-moon offerings follow (1.12).", hi: "गृह्यसूत्र इसी अग्नि में होनेवाले कर्मों के नियम हैं: पारस्कर गृहस्थ के स्थालीपाक के नियमों से आरम्भ करते हैं (१.१.१: ‘अथातो गृह्यस्थालीपाकानां कर्म’), और अमावस्या-पूर्णिमा की आहुतियाँ आगे आती हैं (१.१२)।" }],
        src: [S("Vyasa Smriti 1.14", "व्यास स्मृति १.१४", U.vyasa), S("Paraskara Grihya Sutra 1.1, 1.12", "पारस्कर गृह्यसूत्र १.१, १.१२", U.paraskara)] },

      { id: "tretagni", n: 16, t: { en: "Tretagni-sangraha", hi: "त्रेताग्नि-संग्रह" }, sa: "त्रेताग्निसंग्रहः",
        short: { en: "Setting up the three fires of the Vedic (shrauta) sacrifices.", hi: "वैदिक (श्रौत) यज्ञों की तीन अग्नियों की स्थापना।" },
        when: { en: "Last of Vyasa’s sixteen (1.15).", hi: "व्यास के सोलह में अन्तिम (१.१५)।" },
        rite: [{ en: "The three fires are named in the Ashvalayana Grihya Sutra’s funeral rules, which carry them to the pyre of one who kept them (4.2.1; 4.4.1–5).", hi: "तीनों अग्नियों के नाम आश्वलायन गृह्यसूत्र के अन्त्येष्टि-नियमों में हैं, जो इन्हें रखनेवाले की चिता तक ले जाते हैं (४.२.१; ४.४.१–५)।" }],
        src: [S("Vyasa Smriti 1.15", "व्यास स्मृति १.१५", U.vyasa), OLD("Ashvalayana Grihya Sutra 4.2–4.4", "आश्वलायन गृह्यसूत्र ४.२–४.४")] }
    ],

    antyeshti: { id: "antyeshti", n: 17, page: true, t: { en: "Antyeshti", hi: "अन्त्येष्टि" }, sa: "अन्त्येष्टिः",
      short: { en: "The last rite: cremation, the water offerings, the gathering of the bones, and the shraddhas that follow.", hi: "अन्तिम संस्कार: दाह, जलांजलि, अस्थि-संचय, और उसके बाद के श्राद्ध।" },
      when: { en: "Not in Vyasa’s sixteen, but Manu speaks of the rites done with mantras ‘from conception to the cremation ground’ (2.16: ‘निषेकादिश्मशानान्तो मन्त्रैर्यस्योदितो विधिः’).", hi: "व्यास के सोलह में नहीं, पर मनु मन्त्रों से होनेवाले संस्कारों को ‘गर्भाधान से श्मशान तक’ कहते हैं (२.१६: ‘निषेकादिश्मशानान्तो मन्त्रैर्यस्योदितो विधिः’)।" },
      rite: [{ en: "The Ashvalayana Grihya Sutra (4.1–4.6) describes the place of cremation, the pyre, the verses said while the body burns, the return without looking back, the water offerings, the days of impurity, the gathering of the bones, and a rite of peace for the family.", hi: "आश्वलायन गृह्यसूत्र (४.१–४.६) श्मशान, चिता, दाह के समय के मन्त्र, बिना पीछे देखे लौटना, जलांजलि, अशौच के दिन, अस्थि-संचय, और परिवार के लिए शान्ति-कर्म का वर्णन करता है।" }],
      src: [S("Manusmriti 2.16", "मनुस्मृति २.१६", U.manu2), S("Ashvalayana Grihya Sutra 4.1–4.6", "आश्वलायन गृह्यसूत्र ४.१–४.६", U.ashv4), OLD("Ashvalayana Grihya Sutra 4.1–4.6", "आश्वलायन गृह्यसूत्र ४.१–४.६"), S("Rigveda 10.14.7", "ऋग्वेद १०.१४.७", U.rv1014)] },

    /* ---------- the longer pages ---------- */
    pages: {
      namakarana: [
        { id: "rules", t: { en: "What kind of name", hi: "कैसा नाम" }, p: [
          { en: "Paraskara: a name of two or four syllables, beginning with a soft (voiced) sound, with a semivowel (y, r, l, v) in it, ending in a long vowel or a visarga, made with a krit suffix and not a taddhita; for a girl an odd number of syllables, ending in ā, with a taddhita (1.17.2–3).", hi: "पारस्कर: दो या चार अक्षरों का नाम, घोष वर्ण से आरम्भ, बीच में अन्तःस्थ (य, र, ल, व), अन्त में दीर्घ स्वर या विसर्ग, कृत् प्रत्यय से बना, तद्धित से नहीं; कन्या का विषम अक्षरों का, आकारान्त, तद्धित सहित (१.१७.२–३)।" },
          { en: "Manu: names for women ‘should be easy to pronounce, not imply anything dreadful, possess a plain meaning, be pleasing and auspicious, end in long vowels, and contain a word of benediction’ (2.33, tr. Bühler). Manu (2.31–32) and Paraskara (1.17.4) also give name endings by varna.", hi: "मनु: स्त्रियों के नाम ‘सरलता से बोले जा सकें, क्रूर अर्थ न हो, अर्थ स्पष्ट हो, मनोहर और मंगलकारी हों, अन्त में दीर्घ स्वर हो, और उनमें आशीर्वाद का भाव हो’ (२.३३)। मनु (२.३१–३२) और पारस्कर (१.१७.४) वर्ण के अनुसार नाम के अन्त भी बताते हैं।" }] },
        { id: "four", t: { en: "Four names", hi: "चार नाम" }, p: [
          { en: "The Dharmasindhu (3, namakarana) speaks of four names: a name of the family deity, a month name, a star name, and the everyday name. Its month names, from Chaitra: Vaikuntha, Janardana, Upendra, Yajnapurusha, Vasudeva, Hari, Yogisha, Pundarikaksha, Krishna, Ananta, Achyuta, Chakri. (The verse as quoted in the Muhurta Chintamani’s commentary has Trivikrama for Bhadrapada in place of Hari.)", hi: "धर्मसिन्धु (३, नामकरण) चार नाम बताता है: कुलदेवता का नाम, मास-नाम, नक्षत्र-नाम, और व्यवहार का नाम। चैत्र से उसके मास-नाम: वैकुण्ठ, जनार्दन, उपेन्द्र, यज्ञपुरुष, वासुदेव, हरि, योगीश, पुण्डरीकाक्ष, कृष्ण, अनन्त, अच्युत, चक्री। (मुहूर्तचिन्तामणि की टीका में उद्धृत श्लोक में भाद्रपद के लिए हरि के स्थान पर त्रिविक्रम है।)" },
          { en: "For the star name the Dharmasindhu gives names made from the star itself, such as Ashvayuj for Ashvini, Karttika for Krittika, Rauhina for Rohini, and notes that some instead take the first syllable from the chakra of syllables (‘चूचेचोला अश्विनी’), a practice it says most of the older texts do not support. The commentary on the Muhurta Chintamani (5.11) quotes the syllable verse and adds that some keep the birth-star name secret and use another name every day (‘जन्मनाम तु गोपयेत्’).", hi: "नक्षत्र-नाम के लिए धर्मसिन्धु नक्षत्र से ही बने नाम देता है, जैसे अश्विनी के लिए अश्वयुक्, कृत्तिका के लिए कार्त्तिक, रोहिणी के लिए रौहिण, और बताता है कि कुछ लोग इसके स्थान पर अक्षर-चक्र (‘चूचेचोला अश्विनी’) से पहला अक्षर लेते हैं, जिसे अधिकतर प्राचीन ग्रन्थों का समर्थन नहीं, ऐसा वह कहता है। मुहूर्तचिन्तामणि (५.११) की टीका अक्षर-श्लोक उद्धृत करती है और कहती है कि कुछ लोग जन्म-नक्षत्र का नाम गुप्त रखकर व्यवहार के लिए दूसरा नाम रखते हैं (‘जन्मनाम तु गोपयेत्’)।" }] }
      ],
      annaprashana: [
        { id: "foods", t: { en: "What the child is fed", hi: "बालक को क्या खिलाया जाता है" }, p: [
          { en: "Paraskara gives, after food of every kind, foods chosen for a wish: the flesh of the bharadvaji bird for fluent speech, of partridge for plenty of food, fish for swiftness, the krikasha bird for long life, the ati bird for holy lustre, all of them for all wishes (1.19.7–12). Most Hindu families today give vegetarian food (popular practice).", hi: "पारस्कर हर प्रकार के अन्न के बाद किसी कामना के लिए कुछ अन्न भी बताते हैं: वाणी के लिए भारद्वाजी पक्षी का मांस, अन्न की प्रचुरता के लिए कपिंजल का, वेग के लिए मछली, आयु के लिए कृकषा पक्षी का, ब्रह्मवर्चस के लिए आटी पक्षी का, सब कामनाओं के लिए सब (१.१९.७–१२)। आज अधिकतर हिन्दू परिवार शाकाहारी अन्न देते हैं (लोक-प्रचलित)।" }] },
        { id: "objects", t: { en: "Objects before the child", hi: "बालक के सामने वस्तुएँ" }, p: [
          { en: "The Muhurta Chintamani, for the child’s first sitting on the ground in the fifth month, says a cloth, a weapon, a book, a pen, gold and silver are placed before the child, and what it picks up shows its livelihood (5.21–22). Many families now do this at the annaprashana (popular practice).", hi: "मुहूर्तचिन्तामणि पाँचवें महीने में बालक के पहली बार भूमि पर बैठने (उपवेशन) के समय बताता है कि उसके सामने वस्त्र, शस्त्र, पुस्तक, लेखनी, सोना और चाँदी रखे जाते हैं, और वह जो उठाए उससे उसकी आजीविका बताई जाती है (५.२१–२२)। आज अनेक परिवार यह अन्नप्राशन के समय करते हैं (लोक-प्रचलित)।" }] }
      ],
      chudakarana: [
        { id: "verses", t: { en: "Said at the cutting", hi: "क्षौर के समय" }, verse: [
          { sa: "येनावपत्सविता क्षुरेण सोमस्य राज्ञो वरुणस्य विद्वान् ।\nतेन ब्रह्माणो वपतेदमस्यायुष्यञ्जरदष्टिर्यथासत् ॥",
            m: { en: "‘The razor with which Savitri, the knowing one, has shaven (the beard) of king Soma and Varuna, with that, ye Brahmanas, shave his (head), in order that he may be blessed with long life and may reach old age.’", hi: "‘जिस उस्तरे से ज्ञानी सविता ने राजा सोम और वरुण का क्षौर किया, उसी से, हे ब्राह्मणो, इसका क्षौर करो, ताकि यह दीर्घायु हो और वृद्धावस्था तक जिए।’" },
            src: S("Paraskara Grihya Sutra 2.1.11; English tr. Oldenberg", "पारस्कर गृह्यसूत्र २.१.११", U.paraskara) }] },
        { id: "when-not", t: { en: "When it is put off", hi: "कब टाला जाता है" }, p: [
          { en: "Muhurta Chintamani 5.31: not when the mother is more than five months pregnant, unless the child is over five years old. 5.33: not for the child of a woman in her period or newly delivered, and not in the month of Jyeshtha for the eldest child; some avoid Margashirsha too.", hi: "मुहूर्तचिन्तामणि ५.३१: माता के पाँच महीने से अधिक गर्भवती होने पर नहीं, जब तक बालक पाँच वर्ष से बड़ा न हो। ५.३३: रजस्वला या सूतिका स्त्री के बालक का नहीं, और ज्येष्ठ सन्तान का ज्येष्ठ मास में नहीं; कुछ लोग मार्गशीर्ष भी टालते हैं।" }] }
      ],
      upanayana: [
        { id: "student", t: { en: "What the student wears", hi: "ब्रह्मचारी क्या धारण करता है" }, p: [
          { en: "Vyasa: the student lives in the teacher’s house and wears the staff, loincloth, sacred thread (upavita), deerskin and girdle (1.23: ‘विभृयाद्दण्डकौपीनोपवीताजिनमेखलाः’).", hi: "व्यास: ब्रह्मचारी गुरुकुल में रहता है और दण्ड, कौपीन, उपवीत, मृगचर्म और मेखला धारण करता है (१.२३: ‘विभृयाद्दण्डकौपीनोपवीताजिनमेखलाः’)।" }] },
        { id: "savitri", t: { en: "The Savitri", hi: "सावित्री" }, p: [
          { en: "The teacher recites the Savitri to the student seated north of the fire, foot by foot, then half by half, then the whole verse together with him (Paraskara 2.3.3–5). For a Brahmana it is the verse in the gayatri metre, ‘tat savitur varenyam’ (2.3.7; Rigveda 3.62.10).", hi: "गुरु अग्नि के उत्तर में बैठे शिष्य को सावित्री पहले एक-एक पाद, फिर आधी-आधी, फिर पूरी उसके साथ बोलकर सिखाता है (पारस्कर २.३.३–५)। ब्राह्मण के लिए यह गायत्री छन्द का मन्त्र ‘तत्सवितुर्वरेण्यम्’ है (२.३.७; ऋग्वेद ३.६२.१०)।" }],
          links: [{ href: "/mantra/#gayatri-mantra", t: { en: "The Gayatri mantra, with its meaning", hi: "गायत्री मन्त्र, अर्थ सहित" } }] }
      ],
      vivaha: [
        { id: "customs", t: { en: "Customs differ", hi: "रीतियाँ भिन्न हैं" }, verse: [
          { sa: "अथ खलूच्चावचा जनपदधर्मा ग्रामधर्माश्च तान्विवाहे प्रतीयात् । यत्तु समानं तद्वक्ष्यामः ॥",
            m: { en: "‘Now various indeed are the customs of the (different) countries and the customs of the (different) villages: those one should observe at the wedding. What, however, is commonly accepted, that we shall state.’", hi: "‘देशों और गाँवों की रीतियाँ अनेक प्रकार की हैं; विवाह में उनका पालन करे। जो सबमें समान है, वह हम बताएँगे।’" },
            src: S("Ashvalayana Grihya Sutra 1.7.1–2; English tr. Oldenberg", "आश्वलायन गृह्यसूत्र १.७.१–२", U.ashv1) }] },
        { id: "matching", t: { en: "Before the wedding", hi: "विवाह से पहले" }, p: [
          { en: "Muhurta Chintamani chapter 6 gives the comparison of the two birth stars (the eight kutas, 6.21–35) and the months, days and lagna for the wedding. The kundli matching on this site follows those verses.", hi: "मुहूर्तचिन्तामणि अध्याय ६ दोनों जन्म-नक्षत्रों का मिलान (अष्टकूट, ६.२१–३५) और विवाह के मास, दिन और लग्न बताता है। इस साइट का कुण्डली मिलान उन्हीं श्लोकों पर आधारित है।" }],
          links: [{ href: "/kundli/match/", t: { en: "Kundli matching", hi: "कुण्डली मिलान" } }] },
        { id: "saptapadi", t: { en: "The seven steps (saptapadi)", hi: "सप्तपदी" }, verse: [
          { sa: "इष एकपदी ऊर्जे द्विपदी रायस्पोषाय त्रिपदी मायोभव्याय चतुष्पदी प्रजाभ्यः पञ्चपदी ऋतुभ्यः षट्पदी सखा सप्तपदी भव सा मामनुव्रता भव पुत्रान्विन्दावहै बहूंस्ते सन्तु जरदष्टयः ॥",
            m: { en: "‘For sap with one step, for juice with two steps, for thriving of wealth with three steps, for comfort with four steps, for offspring with five steps, for the seasons with six steps. Be friend with seven steps. So be thou devoted to me. Let us acquire many sons who may reach old age!’", hi: "‘अन्न के लिए एक पद, बल के लिए दो पद, धन की वृद्धि के लिए तीन पद, सुख के लिए चार पद, सन्तान के लिए पाँच पद, ऋतुओं के लिए छह पद। सात पदों से मेरी सखा बन। इस प्रकार मेरे अनुकूल व्रतवाली हो। हम अनेक पुत्र पाएँ, जो वृद्धावस्था तक जिएँ।’" },
            src: S("Ashvalayana Grihya Sutra 1.7.19; English tr. Oldenberg", "आश्वलायन गृह्यसूत्र १.७.१९", U.ashv1) },
          { sa: "एकमिषे द्वे ऊर्जे त्रीणि रायस्पोषाय चत्वारि मायोभवाय पञ्च पशुभ्यः षड् ऋतुभ्यः सखे सप्तपदा भव सा मामनुव्रता भव ॥",
            m: { en: "Paraskara’s form: ‘One for sap, two for juice, three for the prospering of wealth, four for comfort, five for cattle, six for the seasons. Friend! be with seven steps (united to me). So be thou devoted to me.’", hi: "पारस्कर का पाठ: ‘एक अन्न के लिए, दो बल के लिए, तीन धन की वृद्धि के लिए, चार सुख के लिए, पाँच पशुओं के लिए, छह ऋतुओं के लिए। हे सखी, सात पदों से मेरी बन। इस प्रकार मेरे अनुकूल व्रतवाली हो।’" },
            src: S("Paraskara Grihya Sutra 1.8.1; English tr. Oldenberg", "पारस्कर गृह्यसूत्र १.८.१", U.paraskara) }] },
        { id: "complete", t: { en: "When the marriage is complete", hi: "विवाह कब पूर्ण होता है" }, verse: [
          { sa: "पाणिग्रहणिका मन्त्रा नियतं दारलक्षणम् ।\nतेषां निष्ठा तु विज्ञेया विद्वद्भिः सप्तमे पदे ॥",
            m: { en: "‘The nuptial texts are a certain proof (that a maiden has been made a lawful) wife; but the learned should know that they (and the marriage-ceremony) are complete with the seventh step.’", hi: "‘पाणिग्रहण के मन्त्र पत्नी होने का निश्चित लक्षण हैं; पर विद्वान जानें कि उनकी पूर्णता सातवें पद पर होती है।’" },
            src: S("Manusmriti 8.227; English tr. Bühler (SBE 25)", "मनुस्मृति ८.२२७", U.manu8) }] },
        { id: "hand", t: { en: "Taking the hand", hi: "पाणिग्रहण" }, verse: [
          { sa: "गृभ्णामि ते सौभगत्वाय हस्तं मया पत्या जरदष्टिर्यथासः ।",
            m: { en: "‘I take thy hand for happiness, that with me, thy husband, thou mayst reach old age.’ The groom says it as he takes her hand (Ashvalayana 1.7.3).", hi: "‘सौभाग्य के लिए मैं तेरा हाथ पकड़ता हूँ, ताकि मुझ पति के साथ तू वृद्धावस्था तक जिए।’ वर इसे वधू का हाथ पकड़ते समय कहता है (आश्वलायन १.७.३)।" },
            src: S("Rigveda 10.85.36", "ऋग्वेद १०.८५.३६", U.rv1085) }] }
      ],
      antyeshti: [
        { id: "cremation", t: { en: "The cremation", hi: "दाह-संस्कार" }, p: [
          { en: "A place is chosen to the south-east or south-west, sloping south, with herbs and from which water runs off; the hair, beard, body hair and nails of the dead are cut; there is plenty of sacrificial grass and butter (Ashvalayana 4.1.6–19). One who kept the sacred fires is burned with them (4.4.1–5).", hi: "दक्षिण-पूर्व या दक्षिण-पश्चिम में, दक्षिण की ओर ढलानवाला, वनस्पतियों से युक्त स्थान चुना जाता है, जहाँ से जल बह जाए; मृत के केश, दाढ़ी, रोम और नख काटे जाते हैं; कुश और घी पर्याप्त रखे जाते हैं (आश्वलायन ४.१.६–१९)। अग्निहोत्री का दाह उसकी अग्नियों से होता है (४.४.१–५)।" }],
          verse: [{ sa: "प्रेहि प्रेहि पथिभिः पूर्व्येभिर्यत्रा नः पूर्वे पितरः परेयुः ।",
            m: { en: "‘Go forth, go forth on the ancient paths by which our fathers of old went.’ Said while the body burns (Ashvalayana 4.4.6).", hi: "‘जा, जा, उन प्राचीन मार्गों से जिनसे हमारे पूर्वज पितर गए।’ यह दाह के समय कहा जाता है (आश्वलायन ४.४.६)।" },
            src: S("Rigveda 10.14.7", "ऋग्वेद १०.१४.७", U.rv1014) }] },
        { id: "after", t: { en: "After the cremation", hi: "दाह के बाद" }, p: [
          { en: "The mourners say ‘These living ones have separated from the dead’ (Rigveda 10.18.3), turn and go away without looking back, bathe in standing water and offer water to the dead (Ashvalayana 4.4.9–10). The bones are gathered after the tenth tithi, on an odd tithi of the dark fortnight, by elders of an odd number, and placed in an urn (4.5.1–3). A rite of peace for the household follows, with verses of Rigveda 10.18 such as ‘Arise to long life, choosing old age’ (4.6).", hi: "शोक करनेवाले ‘ये जीवित मृत से अलग हुए’ (ऋग्वेद १०.१८.३) कहकर, बिना पीछे देखे लौटते हैं, ठहरे जल में स्नान करके मृत को जलांजलि देते हैं (आश्वलायन ४.४.९–१०)। दसवीं तिथि के बाद, कृष्ण पक्ष की विषम तिथि को, विषम संख्या के वृद्ध अस्थियाँ चुनकर कलश में रखते हैं (४.५.१–३)। फिर घर के लिए शान्ति-कर्म होता है, ऋग्वेद १०.१८ के मन्त्रों से, जैसे ‘दीर्घ आयु के लिए उठो, वृद्धावस्था चुनते हुए’ (४.६)।" }] },
        { id: "today", t: { en: "Today", hi: "आज" }, p: [
          { en: "Cremation is usually within a day of death; a son or close relative lights the pyre; the ashes are later immersed in a river, often the Ganga at Haridwar, Prayagraj or Varanasi; the days of mourning close with the rites of the tenth to thirteenth day and a meal for family and Brahmins (popular practice, varying by family and region). Abroad, the cremation is at a crematorium, and many families carry the ashes to India or immerse them in the sea or a river where the law allows (popular practice).", hi: "दाह प्रायः मृत्यु के एक दिन के भीतर होता है; पुत्र या निकट सम्बन्धी मुखाग्नि देता है; अस्थियाँ बाद में नदी में विसर्जित होती हैं, प्रायः हरिद्वार, प्रयागराज या वाराणसी में गंगा में; शोक के दिन दसवें से तेरहवें दिन के कर्मों और परिवार व ब्राह्मणों के भोजन से पूरे होते हैं (लोक-प्रचलित, परिवार और क्षेत्र के अनुसार भिन्न)। विदेश में दाह शवदाह-गृह में होता है, और अनेक परिवार अस्थियाँ भारत ले जाते हैं या जहाँ कानून अनुमति दे वहाँ समुद्र या नदी में विसर्जित करते हैं (लोक-प्रचलित)।" }] },
        { id: "shraddha", t: { en: "The shraddhas that follow", hi: "बाद के श्राद्ध" }, p: [
          { en: "After the first days come the monthly shraddhas of the first year, the sapindikarana that joins the dead to the ancestors, and then the annual shraddha on the tithi of death every year, and the Pitru Paksha shraddha each autumn. The Nirnaya Sindhu and Dharmasindhu set out when each is done; the shraddha date finder on this site works out the annual and Pitru Paksha days by their rules.", hi: "पहले दिनों के बाद पहले वर्ष के मासिक श्राद्ध, मृत को पितरों से मिलानेवाला सपिण्डीकरण, फिर हर वर्ष मृत्यु-तिथि पर वार्षिक श्राद्ध, और हर शरद् में पितृपक्ष का श्राद्ध होता है। निर्णयसिन्धु और धर्मसिन्धु बताते हैं कि हर एक कब हो; इस साइट का श्राद्ध-तिथि उपकरण उन्हीं के नियमों से वार्षिक और पितृपक्ष के दिन निकालता है।" }] }
      ]
    }
  };
})();
