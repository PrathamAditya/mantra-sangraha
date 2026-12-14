/* Mantra Sangraha, data
   Texts are widely-used traditional verses/mantras. Regional variants exist;
   please verify with your family tradition or guru before formal use. */

window.GODS = {
  ganesha:   { en: "Ganesha Ji", hi: "गणेश जी",     tag: { en: "Remover of obstacles", hi: "विघ्नहर्ता" }, alias: "ganpati ganapati vinayaka vighnaharta bappa gajanan ekdant" },
  shiva:     { en: "Shiva Ji", hi: "शिव जी",      tag: { en: "The auspicious one, Mahadev", hi: "कल्याणकारी महादेव" }, alias: "mahadev mahadeva shankar shambhu bholenath rudra neelkanth" },
  vishnu:    { en: "Vishnu Ji", hi: "विष्णु जी",    tag: { en: "The preserver", hi: "पालनकर्ता" }, alias: "narayana narayan hari vasudeva venkatesh balaji" },
  krishna:   { en: "Krishna Ji", hi: "कृष्ण जी",     tag: { en: "The divine cowherd", hi: "गोपाल, गोविन्द" }, alias: "krsna govinda gopal kanha kanhaiya madhav murari" },
  rama:      { en: "Rama Ji", hi: "राम जी",       tag: { en: "Maryada Purushottam", hi: "मर्यादा पुरुषोत्तम" }, alias: "raghunath ramachandra siyaram sitaram raghav" },
  hanuman:   { en: "Hanuman Ji", hi: "हनुमान जी",    tag: { en: "Devotee of Rama, giver of strength", hi: "रामभक्त, बलदाता" }, alias: "bajrangbali maruti anjaneya pavanputra mahavir sankatmochan" },
  lakshmi:   { en: "Lakshmi Ji", hi: "लक्ष्मी जी",   tag: { en: "Goddess of prosperity", hi: "समृद्धि की देवी" }, alias: "laxmi mahalakshmi shri diwali" },
  durga:     { en: "Durga Ji", hi: "दुर्गा जी",    tag: { en: "The Divine Mother, protector", hi: "आदिशक्ति, रक्षक माँ" }, alias: "devi ambe amba mata maa shakti navratri chamunda bhavani sherawali" },
  saraswati: { en: "Saraswati Ji", hi: "सरस्वती जी",   tag: { en: "Goddess of knowledge and arts", hi: "विद्या और कला की देवी" }, alias: "sharada vagdevi veena vasant panchami" },
  kali:      { en: "Kali Ji", hi: "काली जी",      tag: { en: "Fierce form of the Mother", hi: "माँ का उग्र रूप" }, alias: "kalika bhadrakali shyama" },
  surya:     { en: "Surya Ji", hi: "सूर्य जी",     tag: { en: "The Sun god", hi: "सूर्यदेव" }, alias: "aditya savita bhaskar ravi diwakar sun" },
  gayatri:   { en: "Gayatri Ji", hi: "गायत्री जी",   tag: { en: "Mother of the Vedas", hi: "वेदमाता" }, alias: "savitri vedmata" },
  kartikeya: { en: "Kartikeya Ji", hi: "कार्तिकेय जी", tag: { en: "Commander of the gods (Murugan)", hi: "देवसेनापति (मुरुगन)" }, alias: "murugan skanda subramanya subrahmanya kumara shanmukha guha kartik" },
  narasimha: { en: "Narasimha Ji", hi: "नृसिंह जी",    tag: { en: "Man-lion avatar of Vishnu", hi: "विष्णु का नृसिंह अवतार" }, alias: "narsingh narasingha nrisimha" },
  shani:     { en: "Shani Ji", hi: "शनि जी",       tag: { en: "Lord of Saturn", hi: "शनिदेव" }, alias: "shanaishchara shanidev saturn sade sati" },
  brahma:    { en: "Brahma Ji", hi: "ब्रह्मा जी",    tag: { en: "The creator", hi: "सृष्टिकर्ता" }, alias: "chaturmukha" },
  guru:      { en: "Guru Ji", hi: "गुरु जी",      tag: { en: "The teacher", hi: "गुरु-वन्दना" }, alias: "guru purnima teacher" },
  navagraha: { en: "Navagraha", hi: "नवग्रह",   tag: { en: "The nine planets", hi: "नौ ग्रह" }, alias: "nine planets graha rahu ketu mangal budh guru shukra chandra" },
  ganga:     { en: "Ganga Ji", hi: "गंगा जी",      tag: { en: "Mother Ganga, the holy river", hi: "पतितपावनी माँ गंगा" }, alias: "gange ganges river haridwar varanasi" },
  universal: { en: "Om & Shanti", hi: "ॐ व शान्ति", tag: { en: "Universal prayers for peace", hi: "सर्वकल्याण की प्रार्थनाएँ" }, alias: "om aum omkar shanti peace universal vedic upanishad" }
};

window.TAGS = {
  obstacles: { en: "Removing obstacles", hi: "विघ्न निवारण" },
  protection:{ en: "Protection",         hi: "रक्षा" },
  wealth:    { en: "Prosperity",         hi: "समृद्धि" },
  knowledge: { en: "Knowledge & study",  hi: "विद्या" },
  health:    { en: "Health & long life", hi: "स्वास्थ्य" },
  peace:     { en: "Peace",              hi: "शान्ति" },
  devotion:  { en: "Devotion",           hi: "भक्ति" },
  strength:  { en: "Strength & courage", hi: "बल व साहस" },
  planets:   { en: "Planets (Graha)",    hi: "ग्रह शान्ति" },
  daily:     { en: "Daily / morning",    hi: "दैनिक पाठ" }
};

// extra search words per purpose (not displayed)
window.TAG_KW = {
  obstacles: "obstacle problem difficulty hurdle success new beginning start vighna बाधा समस्या सफलता शुभारम्भ",
  protection:"protect fear evil eye nazar enemy enemies safety danger surakshya भय शत्रु बुरी नज़र सुरक्षा",
  wealth:    "wealth money rich riches abundance fortune dhan paisa business career job धन पैसा दौलत व्यापार नौकरी",
  knowledge: "exam exams study student students education school learning memory intelligence buddhi vidya परीक्षा पढ़ाई छात्र बुद्धि ज्ञान",
  health:    "heal healing disease illness sick recovery cure roga arogya longevity रोग आरोग्य उपचार दीर्घायु",
  peace:     "calm stress anxiety meditation sleep relax shanti mind मानसिक तनाव ध्यान सुकून",
  devotion:  "bhakti love worship puja pooja kirtan bhajan प्रेम पूजा भजन उपासना",
  strength:  "courage power brave bravery confidence willpower शक्ति हिम्मत आत्मविश्वास वीरता",
  planets:   "graha navagraha astrology jyotish saturn sun dosha ग्रह नवग्रह ज्योतिष दोष",
  daily:     "morning evening everyday daily aarti arti routine प्रातः सुबह शाम आरती"
};

window.TYPES = {
  beej:    { en: "Beej mantra",   hi: "बीज मन्त्र" },
  mantra:  { en: "Mantra",        hi: "मन्त्र" },
  gayatri: { en: "Gayatri",       hi: "गायत्री मन्त्र" },
  shloka:  { en: "Shloka / verse", hi: "श्लोक" },
  chalisa: { en: "Chalisa verse", hi: "चालीसा" }
};

(function () {
  const L = [];
  // M(id, god, type, tags, titleEn, titleHi, sanskrit, roman, meaningEn, meaningHi, useEn, useHi)
  const M = (id, god, type, tags, tEn, tHi, sa, rom, mEn, mHi, uEn, uHi) =>
    L.push({ id, god, type, tags: tags.split(" "), t: { en: tEn, hi: tHi }, sa, rom, m: { en: mEn, hi: mHi }, u: { en: uEn, hi: uHi } });

  /* ---------------- GANESHA ---------------- */
  M("ganesha-om-gam", "ganesha", "beej", "obstacles knowledge daily",
    "Om Gam Ganapataye Namah", "ॐ गं गणपतये नमः",
    "ॐ गं गणपतये नमः ॥",
    "Om Gam Ganapataye Namah",
    "Salutations to Lord Ganapati. “Gam” is Ganesha’s beej (seed) syllable.",
    "भगवान गणपति को नमस्कार। “गं” गणेशजी का बीज अक्षर है।",
    "Chanted at the start of any new work, study or journey to remove obstacles.",
    "किसी भी नए कार्य, पढ़ाई या यात्रा से पहले विघ्न दूर करने के लिए जपा जाता है।");

  M("ganesha-vakratunda", "ganesha", "shloka", "obstacles daily",
    "Vakratunda Mahakaya", "वक्रतुण्ड महाकाय",
    "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥",
    "Vakratunda Mahakaya Suryakoti Samaprabha\nNirvighnam Kuru Me Deva Sarvakaryeshu Sarvada",
    "O Lord with the curved trunk and mighty body, whose brilliance equals a million suns: make all my undertakings free of obstacles, always.",
    "हे वक्रतुण्ड, विशाल देहवाले, करोड़ सूर्यों के समान तेजस्वी देव! मेरे सभी कार्य सदा बिना विघ्न के पूरे करें।",
    "A very popular prayer before beginning any task.",
    "किसी भी कार्य को आरम्भ करने से पहले की अत्यन्त प्रचलित प्रार्थना।");

  M("ganesha-gajananam", "ganesha", "shloka", "obstacles peace",
    "Gajananam Bhootaganadi Sevitam", "गजाननं भूतगणादि सेवितम्",
    "गजाननं भूतगणादिसेवितं कपित्थजम्बूफलसारभक्षितम् ।\nउमासुतं शोकविनाशकारकं नमामि विघ्नेश्वरपादपङ्कजम् ॥",
    "Gajananam Bhootaganadi Sevitam Kapittha Jambu Phala Sara Bhakshitam\nUmasutam Shoka Vinasha Karanam Namami Vighneshwara Pada Pankajam",
    "I bow to the lotus feet of Vighneshwara, the elephant-faced son of Uma, served by hosts of spirits, who relishes the essence of wood-apple and rose-apple, and who destroys sorrow.",
    "भूतगणों से सेवित, कैथ और जामुन का सार ग्रहण करनेवाले, शोक का नाश करनेवाले, उमापुत्र गजानन विघ्नेश्वर के चरणकमलों को मैं प्रणाम करता हूँ।",
    "Recited in Ganesh puja and Ganesh Chaturthi.",
    "गणेश पूजा और गणेश चतुर्थी में पढ़ा जाता है।");

  M("ganesha-shuklambaradharam", "ganesha", "shloka", "obstacles daily",
    "Shuklambaradharam", "शुक्लाम्बरधरं",
    "शुक्लाम्बरधरं विष्णुं शशिवर्णं चतुर्भुजम् ।\nप्रसन्नवदनं ध्यायेत् सर्वविघ्नोपशान्तये ॥",
    "Shuklambaradharam Vishnum Shashivarnam Chaturbhujam\nPrasanna Vadanam Dhyayet Sarva Vighnopashantaye",
    "One should meditate on the all-pervading one, clad in white, moon-hued, four-armed and serene-faced, for the calming of all obstacles. (“Vishnu” here is read as “all-pervading”; the verse also opens the Vishnu Sahasranama.)",
    "श्वेत वस्त्रधारी, चन्द्रमा के समान वर्णवाले, चार भुजाओंवाले, प्रसन्न मुखवाले सर्वव्यापी देव का सब विघ्नों की शान्ति के लिए ध्यान करना चाहिए। (यहाँ “विष्णु” का अर्थ “सर्वव्यापी” लिया जाता है; यह श्लोक विष्णु सहस्रनाम के आरम्भ में भी आता है।)",
    "Chanted at the beginning of rituals, prayers and recitals.",
    "पूजा-पाठ और अनुष्ठानों के आरम्भ में पढ़ा जाता है।");

  M("ganesha-gayatri", "ganesha", "gayatri", "obstacles knowledge",
    "Ganesha Gayatri", "गणेश गायत्री",
    "ॐ एकदन्ताय विद्महे वक्रतुण्डाय धीमहि ।\nतन्नो दन्तिः प्रचोदयात् ॥",
    "Om Ekadantaya Vidmahe Vakratundaya Dhimahi\nTanno Dantih Prachodayat",
    "We know the one-tusked Lord; we meditate on the curved-trunked one. May that tusked Lord inspire and guide us.",
    "हम एकदन्त को जानते हैं, वक्रतुण्ड का ध्यान करते हैं। वे दन्ती (गणेश) हमारी बुद्धि को प्रेरित करें।",
    "For clarity of mind and success in studies.",
    "बुद्धि की स्पष्टता और विद्या में सफलता के लिए।");

  /* ---------------- SHIVA ---------------- */
  M("shiva-om-namah-shivaya", "shiva", "mantra", "peace strength devotion daily",
    "Om Namah Shivaya", "ॐ नमः शिवाय",
    "ॐ नमः शिवाय ॥",
    "Om Namah Shivaya",
    "I bow to Shiva. This is the five-syllable (Panchakshari) mantra: Na-Mah-Shi-Va-Ya.",
    "मैं शिव को नमन करता हूँ। यह पंचाक्षरी मन्त्र है: न-मः-शि-वा-य।",
    "The most widely chanted Shiva mantra, for peace, focus and inner strength.",
    "शिव का सबसे प्रचलित मन्त्र, शान्ति, एकाग्रता और आन्तरिक बल के लिए।");

  M("shiva-mahamrityunjaya", "shiva", "mantra", "health protection peace",
    "Maha Mrityunjaya Mantra", "महामृत्युंजय मन्त्र",
    "ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् ।\nउर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात् ॥",
    "Om Tryambakam Yajamahe Sugandhim Pushtivardhanam\nUrvarukamiva Bandhanan Mrityor Mukshiya Mamritat",
    "We worship the three-eyed Lord, fragrant and nourisher of all. As a ripe cucumber is freed from its vine, may he free us from the bondage of death, but not from immortality.",
    "हम त्रिनेत्रधारी, सुगन्धित और सबको पुष्ट करनेवाले शिव की आराधना करते हैं। जैसे पका खीरा बेल से अपने-आप छूट जाता है, वैसे ही वे हमें मृत्यु के बन्धन से मुक्त करें, अमरत्व से नहीं।",
    "From the Rigveda (7.59.12). Chanted for health, recovery and protection.",
    "ऋग्वेद (७.५९.१२) से। स्वास्थ्य, रोगमुक्ति और रक्षा के लिए जपा जाता है।");

  M("shiva-om-namo-bhagavate-rudraya", "shiva", "mantra", "strength protection",
    "Om Namo Bhagavate Rudraya", "ॐ नमो भगवते रुद्राय",
    "ॐ नमो भगवते रुद्राय ॥",
    "Om Namo Bhagavate Rudraya",
    "Salutations to Lord Rudra, the fierce and compassionate form of Shiva.",
    "भगवान रुद्र को नमस्कार, जो शिव का उग्र एवं करुणामय रूप हैं।",
    "A Rudra invocation for strength and protection.",
    "बल और रक्षा के लिए रुद्र की उपासना का मन्त्र।");

  M("shiva-karpura-gauram", "shiva", "shloka", "devotion peace daily",
    "Karpura Gauram", "कर्पूरगौरं करुणावतारं",
    "कर्पूरगौरं करुणावतारं संसारसारं भुजगेन्द्रहारम् ।\nसदा वसन्तं हृदयारविन्दे भवं भवानीसहितं नमामि ॥",
    "Karpura Gauram Karunavataram Samsarasaram Bhujagendraharam\nSada Vasantam Hridayaravinde Bhavam Bhavani Sahitam Namami",
    "I bow to Shiva, camphor-white, the embodiment of compassion, the essence of existence, with the king of serpents as his garland, who ever dwells in the lotus of the heart together with Bhavani (Parvati).",
    "मैं उन शिव को नमन करता हूँ जो कर्पूर के समान गौर हैं, करुणा के अवतार हैं, संसार के सार हैं, सर्पराज को हार रूप में धारण करते हैं, और भवानी सहित सदा हृदयकमल में निवास करते हैं।",
    "Sung at the end of aarti.",
    "आरती के अन्त में गाया जाता है।");

  M("shiva-gayatri", "shiva", "gayatri", "peace knowledge",
    "Shiva Gayatri", "शिव गायत्री",
    "ॐ तत्पुरुषाय विद्महे महादेवाय धीमहि ।\nतन्नो रुद्रः प्रचोदयात् ॥",
    "Om Tatpurushaya Vidmahe Mahadevaya Dhimahi\nTanno Rudrah Prachodayat",
    "We know the Supreme Being; we meditate on Mahadeva. May Rudra inspire and guide us.",
    "हम परम पुरुष को जानते हैं, महादेव का ध्यान करते हैं। रुद्र हमें प्रेरित करें।",
    "A meditative Shiva mantra.",
    "शिव का ध्यानपरक मन्त्र।");

  M("shiva-panchakshara-stotram", "shiva", "shloka", "devotion peace",
    "Nageshwara Haraya (Panchakshara Stotram)", "नागेन्द्रहाराय (पञ्चाक्षर स्तोत्र)",
    "नागेन्द्रहाराय त्रिलोचनाय भस्माङ्गरागाय महेश्वराय ।\nनित्याय शुद्धाय दिगम्बराय तस्मै न काराय नमः शिवाय ॥",
    "Nagendraharaya Trilochanaya Bhasmangaragaya Maheshwaraya\nNityaya Shuddhaya Digambaraya Tasmai Na Karaya Namah Shivaya",
    "Salutations to Shiva, whose garland is the king of serpents, the three-eyed, smeared with sacred ash, the great Lord, eternal, pure and sky-clad: to him whose syllable is “Na”.",
    "सर्पराज का हार धारण करनेवाले, त्रिनेत्र, भस्म लगाए हुए, महेश्वर, नित्य, शुद्ध, दिगम्बर उन शिव को, जिनका अक्षर “न” है, नमस्कार।",
    "First verse of the Shiva Panchakshara Stotram by Adi Shankaracharya.",
    "आदि शंकराचार्य रचित शिव पञ्चाक्षर स्तोत्र का प्रथम श्लोक।");

  /* ---------------- VISHNU ---------------- */
  M("vishnu-om-namo-bhagavate-vasudevaya", "vishnu", "mantra", "peace devotion daily",
    "Om Namo Bhagavate Vasudevaya", "ॐ नमो भगवते वासुदेवाय",
    "ॐ नमो भगवते वासुदेवाय ॥",
    "Om Namo Bhagavate Vasudevaya",
    "Salutations to Lord Vasudeva, the all-pervading Lord. (The twelve-syllable Dvadashakshari mantra.)",
    "सर्वव्यापी भगवान वासुदेव को नमस्कार। (द्वादशाक्षरी मन्त्र)",
    "A core Vaishnava mantra for devotion and calm.",
    "भक्ति और शान्ति के लिए वैष्णव परम्परा का प्रमुख मन्त्र।");

  M("vishnu-om-namo-narayanaya", "vishnu", "mantra", "peace devotion protection",
    "Om Namo Narayanaya", "ॐ नमो नारायणाय",
    "ॐ नमो नारायणाय ॥",
    "Om Namo Narayanaya",
    "Salutations to Narayana, the refuge of all beings. (The eight-syllable Ashtakshari mantra.)",
    "सब प्राणियों के आश्रय नारायण को नमस्कार। (अष्टाक्षरी मन्त्र)",
    "For protection, devotion and peace of mind.",
    "रक्षा, भक्ति और मन की शान्ति के लिए।");

  M("vishnu-shantakaram", "vishnu", "shloka", "peace devotion daily",
    "Shantakaram Bhujagashayanam", "शान्ताकारं भुजगशयनं",
    "शान्ताकारं भुजगशयनं पद्मनाभं सुरेशं\nविश्वाधारं गगनसदृशं मेघवर्णं शुभाङ्गम् ।\nलक्ष्मीकान्तं कमलनयनं योगिभिर्ध्यानगम्यं\nवन्दे विष्णुं भवभयहरं सर्वलोकैकनाथम् ॥",
    "Shantakaram Bhujagashayanam Padmanabham Suresham\nVishwadharam Gagana Sadrisham Megha Varnam Shubhangam\nLakshmikantam Kamalanayanam Yogibhir Dhyanagamyam\nVande Vishnum Bhavabhaya Haram Sarvalokaika Natham",
    "I bow to Vishnu: peaceful in form, reclining on the serpent, lotus in his navel, Lord of the gods, support of the universe, vast as the sky, cloud-hued, of auspicious limbs, beloved of Lakshmi, lotus-eyed, reached by yogis in meditation, remover of the fear of worldly life, the one Lord of all worlds.",
    "मैं उन विष्णु की वन्दना करता हूँ जो शान्त स्वरूप हैं, शेषनाग पर शयन करते हैं, जिनकी नाभि में कमल है, जो देवताओं के स्वामी, विश्व के आधार, आकाश के समान व्यापक, मेघ के समान वर्णवाले, सुन्दर अंगोंवाले, लक्ष्मीपति, कमलनयन हैं, जो योगियों को ध्यान से प्राप्त होते हैं, संसार के भय को हरनेवाले और सब लोकों के एकमात्र स्वामी हैं।",
    "A morning prayer to Vishnu.",
    "विष्णु की प्रातःकालीन प्रार्थना।");

  M("vishnu-gayatri", "vishnu", "gayatri", "peace knowledge",
    "Vishnu Gayatri", "विष्णु गायत्री",
    "ॐ नारायणाय विद्महे वासुदेवाय धीमहि ।\nतन्नो विष्णुः प्रचोदयात् ॥",
    "Om Narayanaya Vidmahe Vasudevaya Dhimahi\nTanno Vishnuh Prachodayat",
    "We know Narayana; we meditate on Vasudeva. May Vishnu inspire and guide us.",
    "हम नारायण को जानते हैं, वासुदेव का ध्यान करते हैं। विष्णु हमें प्रेरित करें।",
    "A meditative Vishnu mantra.",
    "विष्णु का ध्यानपरक मन्त्र।");

  /* ---------------- KRISHNA ---------------- */
  M("krishna-hare-krishna", "krishna", "mantra", "devotion peace daily",
    "Hare Krishna Maha Mantra", "हरे कृष्ण महामन्त्र",
    "हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे ।\nहरे राम हरे राम राम राम हरे हरे ॥",
    "Hare Krishna Hare Krishna Krishna Krishna Hare Hare\nHare Rama Hare Rama Rama Rama Hare Hare",
    "A call to the Lord: “Hare” (Hari, the remover of sorrow), “Krishna” (the all-attractive) and “Rama” (the source of bliss). Engage me in your loving service.",
    "प्रभु को पुकार: “हरे” (हरि, दुःखहर्ता), “कृष्ण” (सर्वाकर्षक) और “राम” (आनन्द के स्रोत), मुझे अपनी प्रेममयी सेवा में लगाइए।",
    "Chanted as kirtan and on a japa mala (108 beads).",
    "कीर्तन और माला (१०८ मनके) पर जपा जाता है।");

  M("krishna-govindaya", "krishna", "mantra", "devotion protection",
    "Krishnaya Vasudevaya Haraye Paramatmane", "कृष्णाय वासुदेवाय हरये परमात्मने",
    "ॐ कृष्णाय वासुदेवाय हरये परमात्मने ।\nप्रणतः क्लेशनाशाय गोविन्दाय नमो नमः ॥",
    "Om Krishnaya Vasudevaya Haraye Paramatmane\nPranatah Klesha Nashaya Govindaya Namo Namah",
    "Salutations again and again to Govinda (Krishna, son of Vasudeva, Hari, the Supreme Self), who destroys the afflictions of those who bow to him.",
    "कृष्ण, वासुदेव, हरि, परमात्मा, गोविन्द को बार-बार नमस्कार, जो शरण में आए हुए भक्तों के क्लेश का नाश करते हैं।",
    "A prayer for relief from troubles.",
    "कष्टों से मुक्ति की प्रार्थना।");

  M("krishna-kleem", "krishna", "beej", "devotion",
    "Kleem Krishnaya Namah", "क्लीं कृष्णाय नमः",
    "क्लीं कृष्णाय नमः ॥",
    "Kleem Krishnaya Namah",
    "Salutations to Krishna. “Kleem” is the beej syllable of attraction and divine love.",
    "कृष्ण को नमस्कार। “क्लीं” आकर्षण और दिव्य प्रेम का बीज अक्षर है।",
    "A short mantra for japa and devotion.",
    "जप और भक्ति के लिए संक्षिप्त मन्त्र।");

  M("krishna-gayatri", "krishna", "gayatri", "devotion knowledge",
    "Krishna Gayatri", "कृष्ण गायत्री",
    "ॐ देवकीनन्दनाय विद्महे वासुदेवाय धीमहि ।\nतन्नः कृष्णः प्रचोदयात् ॥",
    "Om Devakinandanaya Vidmahe Vasudevaya Dhimahi\nTannah Krishnah Prachodayat",
    "We know the son of Devaki; we meditate on Vasudeva’s son. May Krishna inspire and guide us.",
    "हम देवकीनन्दन को जानते हैं, वासुदेव-पुत्र का ध्यान करते हैं। श्रीकृष्ण हमें प्रेरित करें।",
    "A meditative Krishna mantra.",
    "कृष्ण का ध्यानपरक मन्त्र।");

  M("krishna-mookam-karoti", "krishna", "shloka", "devotion strength",
    "Mookam Karoti Vachalam", "मूकं करोति वाचालं",
    "मूकं करोति वाचालं पङ्गुं लङ्घयते गिरिम् ।\nयत्कृपा तमहं वन्दे परमानन्दमाधवम् ॥",
    "Mookam Karoti Vachalam Pangum Langhayate Girim\nYat Kripa Tamaham Vande Parama Ananda Madhavam",
    "I bow to Madhava, the embodiment of supreme bliss, whose grace makes the mute eloquent and enables the lame to cross mountains.",
    "मैं उन परमानन्दस्वरूप माधव की वन्दना करता हूँ, जिनकी कृपा से गूँगा वाचाल हो जाता है और लँगड़ा पर्वत लाँघ जाता है।",
    "A verse of surrender and trust in divine grace.",
    "ईश्वर की कृपा में विश्वास और समर्पण का श्लोक।");

  /* ---------------- RAMA ---------------- */
  M("rama-shri-ram-jai-ram", "rama", "mantra", "devotion peace daily",
    "Shri Ram Jai Ram Jai Jai Ram", "श्री राम जय राम जय जय राम",
    "श्री राम जय राम जय जय राम ॥",
    "Shri Ram Jai Ram Jai Jai Ram",
    "Glory and victory to Lord Rama. (The thirteen-syllable Taraka mantra.)",
    "भगवान श्रीराम की जय हो। (तेरह अक्षरों का तारक मन्त्र)",
    "A simple and beloved chant for japa and kirtan.",
    "जप और कीर्तन के लिए सरल एवं प्रिय मन्त्र।");

  M("rama-om-shri-ramaya-namah", "rama", "mantra", "devotion protection",
    "Om Shri Ramaya Namah", "ॐ श्री रामाय नमः",
    "ॐ श्री रामाय नमः ॥",
    "Om Shri Ramaya Namah",
    "Salutations to Shri Rama.",
    "श्रीराम को नमस्कार।",
    "For devotion and steadiness of mind.",
    "भक्ति और मन की स्थिरता के लिए।");

  M("rama-rama-rameti", "rama", "shloka", "devotion peace",
    "Rama Rameti Rameti", "राम रामेति रामेति",
    "राम रामेति रामेति रमे रामे मनोरमे ।\nसहस्रनाम तत्तुल्यं रामनाम वरानने ॥",
    "Rama Rameti Rameti Rame Rame Manorame\nSahasranama Tattulyam Rama Nama Varanane",
    "Lord Shiva says to Parvati: “I rejoice in Rama, Rama, Rama. O lovely one, the name ‘Rama’ equals a thousand names (of Vishnu).”",
    "शिवजी पार्वती से कहते हैं: “हे सुमुखी! मैं ‘राम-राम-राम’ जपकर राम में ही रमण करता हूँ। राम नाम विष्णु के सहस्र नामों के समान है।”",
    "Said to give the merit of the Vishnu Sahasranama in a single chant.",
    "मान्यता है कि इसका एक पाठ विष्णु सहस्रनाम के पाठ के समान फल देता है।");

  M("rama-ramchandra-kripalu", "rama", "shloka", "devotion",
    "Shri Ramachandra Kripalu Bhaju Mana", "श्री रामचन्द्र कृपालु भजु मन",
    "श्रीरामचन्द्र कृपालु भजु मन हरण भवभय दारुणं ।\nनवकंज लोचन कंजमुख कर कंज पद कंजारुणं ॥",
    "Shri Ramachandra Kripalu Bhaju Mana Haran Bhava Bhaya Darunam\nNava Kanja Lochana Kanja Mukha Kara Kanja Pada Kanjarunam",
    "O mind, worship the merciful Shri Ramachandra, remover of the dreadful fear of worldly existence, whose eyes, face, hands and feet are like fresh lotuses, with a dawn-red glow.",
    "हे मन! कृपालु श्रीरामचन्द्र का भजन कर, जो संसार के भयंकर भय को हरनेवाले हैं, जिनके नेत्र, मुख, हाथ और चरण नवीन कमल के समान और अरुण आभावाले हैं।",
    "Opening lines of Tulsidas’s Shri Ram Stuti.",
    "तुलसीदासजी की श्रीराम स्तुति की आरम्भिक पंक्तियाँ।");

  M("rama-apadamapahartaram", "rama", "shloka", "protection wealth",
    "Apadamapahartaram", "आपदामपहर्तारं",
    "आपदामपहर्तारं दातारं सर्वसम्पदाम् ।\nलोकाभिरामं श्रीरामं भूयो भूयो नमाम्यहम् ॥",
    "Apadam Apahartaram Dataram Sarva Sampadam\nLokabhiramam Shriramam Bhuyo Bhuyo Namamyaham",
    "I bow again and again to Shri Rama: remover of calamities, giver of all prosperity, the delight of the world.",
    "आपत्तियों को हरनेवाले, सब सम्पदाओं के दाता, लोकप्रिय श्रीराम को मैं बार-बार प्रणाम करता हूँ।",
    "From the Rama Raksha Stotra; recited for protection.",
    "रामरक्षा स्तोत्र से; रक्षा के लिए पढ़ा जाता है।");

  M("rama-gayatri", "rama", "gayatri", "devotion knowledge",
    "Rama Gayatri", "राम गायत्री",
    "ॐ दाशरथये विद्महे सीतावल्लभाय धीमहि ।\nतन्नो रामः प्रचोदयात् ॥",
    "Om Dasharathaye Vidmahe Sita Vallabhaya Dhimahi\nTanno Ramah Prachodayat",
    "We know the son of Dasharatha; we meditate on the beloved of Sita. May Rama inspire and guide us.",
    "हम दशरथपुत्र को जानते हैं, सीतापति का ध्यान करते हैं। श्रीराम हमें प्रेरित करें।",
    "A meditative Rama mantra.",
    "राम का ध्यानपरक मन्त्र।");

  /* ---------------- HANUMAN ---------------- */
  M("hanuman-om-hanumate-namah", "hanuman", "mantra", "strength protection daily",
    "Om Hanumate Namah", "ॐ हनुमते नमः",
    "ॐ हनुमते नमः ॥",
    "Om Hanumate Namah",
    "Salutations to Hanuman.",
    "हनुमानजी को नमस्कार।",
    "Chanted for courage, strength and protection, especially on Tuesdays and Saturdays.",
    "साहस, बल और रक्षा के लिए, विशेषकर मंगलवार और शनिवार को जपा जाता है।");

  M("hanuman-manojavam", "hanuman", "shloka", "strength devotion protection",
    "Manojavam Marutatulyavegam", "मनोजवं मारुततुल्यवेगं",
    "मनोजवं मारुततुल्यवेगं जितेन्द्रियं बुद्धिमतां वरिष्ठम् ।\nवातात्मजं वानरयूथमुख्यं श्रीरामदूतं शरणं प्रपद्ये ॥",
    "Manojavam Marutatulyavegam Jitendriyam Buddhimatam Varishtham\nVatatmajam Vanarayutha Mukhyam Shri Ramadutam Sharanam Prapadye",
    "I take refuge in the messenger of Shri Rama: swift as the mind, speedy as the wind, master of his senses, foremost among the wise, son of the Wind, chief of the vanara host.",
    "मैं श्रीराम के उन दूत की शरण लेता हूँ जो मन के समान तीव्र, पवन के समान वेगवान, जितेन्द्रिय, बुद्धिमानों में श्रेष्ठ, पवनपुत्र और वानर-सेना के प्रमुख हैं।",
    "A well-known Hanuman stuti, used before Sundarkand.",
    "हनुमानजी की प्रसिद्ध स्तुति; सुन्दरकाण्ड से पहले भी पढ़ी जाती है।");

  M("hanuman-atulita-baladhamam", "hanuman", "shloka", "strength devotion",
    "Atulita Baladhamam", "अतुलितबलधामं",
    "अतुलितबलधामं हेमशैलाभदेहं दनुजवनकृशानुं ज्ञानिनामग्रगण्यम् ।\nसकलगुणनिधानं वानराणामधीशं रघुपतिप्रियभक्तं वातजातं नमामि ॥",
    "Atulita Bala Dhamam Hema Shailabha Deham Danuja Vana Krishanum Jnaninam Agragaanyam\nSakala Guna Nidhanam Vanaranam Adhisham Raghupati Priya Bhaktam Vatajatam Namami",
    "I bow to the son of the Wind: abode of incomparable strength, with a body shining like a golden mountain, a fire to the forest of demons, foremost among the wise, treasury of all virtues, lord of the vanaras, and beloved devotee of Raghupati (Rama).",
    "मैं उन पवनपुत्र को नमन करता हूँ जो अतुलनीय बल के धाम हैं, स्वर्ण-पर्वत के समान कान्तिमान देहवाले हैं, दैत्यरूपी वन के लिए अग्नि हैं, ज्ञानियों में अग्रगण्य हैं, सब गुणों के भण्डार, वानरों के स्वामी और रघुपति के प्रिय भक्त हैं।",
    "From the Shri Ramcharitmanas (Sundarkand invocation).",
    "श्रीरामचरितमानस (सुन्दरकाण्ड वन्दना) से।");

  M("hanuman-chalisa-opening", "hanuman", "chalisa", "strength knowledge devotion",
    "Hanuman Chalisa (opening)", "हनुमान चालीसा (आरम्भ)",
    "जय हनुमान ज्ञान गुन सागर ।\nजय कपीस तिहुँ लोक उजागर ॥\nरामदूत अतुलित बल धामा ।\nअंजनि-पुत्र पवनसुत नामा ॥",
    "Jai Hanuman Gyan Gun Sagar\nJai Kapis Tihun Lok Ujagar\nRamdoot Atulit Bal Dhama\nAnjani-putra Pavansut Nama",
    "Victory to Hanuman, ocean of wisdom and virtue! Victory to the lord of monkeys, who illumines the three worlds! Messenger of Rama, abode of matchless strength, known as Anjani’s son and the Wind’s son.",
    "ज्ञान और गुणों के सागर हनुमान की जय! तीनों लोकों को प्रकाशित करनेवाले कपीश्वर की जय! रामदूत, अतुल बल के धाम, अंजनिपुत्र और पवनसुत नाम से विख्यात।",
    "Opening verses of Tulsidas’s Hanuman Chalisa.",
    "तुलसीदासजी की हनुमान चालीसा की आरम्भिक चौपाइयाँ।");

  M("hanuman-buddhiheen", "hanuman", "chalisa", "strength knowledge",
    "Buddhiheen Tanu Janike", "बुद्धिहीन तनु जानिके",
    "बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार ।\nबल बुधि बिद्या देहु मोहि, हरहु कलेस बिकार ॥",
    "Buddhiheen Tanu Janike Sumiron Pavan-Kumar\nBal Buddhi Vidya Dehu Mohi Harahu Kalesh Bikar",
    "Knowing myself to be lacking in wisdom, I remember you, O son of the Wind. Grant me strength, intelligence and knowledge, and remove my afflictions and flaws.",
    "अपने को बुद्धिहीन जानकर, हे पवनकुमार! मैं आपका स्मरण करता हूँ। मुझे बल, बुद्धि और विद्या दीजिए तथा मेरे क्लेश और विकार हर लीजिए।",
    "The closing doha of the Chalisa’s opening; popular with students.",
    "चालीसा के आरम्भिक दोहे की पंक्तियाँ; विद्यार्थियों में लोकप्रिय।");

  M("hanuman-gayatri", "hanuman", "gayatri", "strength knowledge",
    "Hanuman Gayatri", "हनुमान गायत्री",
    "ॐ आञ्जनेयाय विद्महे वायुपुत्राय धीमहि ।\nतन्नो हनुमत् प्रचोदयात् ॥",
    "Om Anjaneyaya Vidmahe Vayuputraya Dhimahi\nTanno Hanumat Prachodayat",
    "We know Anjaneya; we meditate on the son of Vayu. May Hanuman inspire and guide us.",
    "हम आञ्जनेय को जानते हैं, वायुपुत्र का ध्यान करते हैं। हनुमान हमें प्रेरित करें।",
    "A meditative Hanuman mantra.",
    "हनुमान का ध्यानपरक मन्त्र।");

  /* ---------------- LAKSHMI ---------------- */
  M("lakshmi-beej", "lakshmi", "beej", "wealth",
    "Mahalakshmi Beej Mantra", "महालक्ष्मी बीज मन्त्र",
    "ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद ।\nश्रीं ह्रीं श्रीं ॐ महालक्ष्म्यै नमः ॥",
    "Om Shreem Hreem Shreem Kamale Kamalalaye Prasida Prasida\nShreem Hreem Shreem Om Mahalakshmyai Namah",
    "Om, Shreem Hreem Shreem. O lotus-seated Goddess who dwells in the lotus, be gracious, be gracious. Salutations to Mahalakshmi.",
    "ॐ, श्रीं ह्रीं श्रीं, हे कमल पर विराजमान, कमलवासिनी देवी! प्रसन्न हों, प्रसन्न हों। महालक्ष्मी को नमस्कार।",
    "Chanted for prosperity and well-being, especially on Fridays and Diwali.",
    "समृद्धि और कल्याण के लिए, विशेषकर शुक्रवार और दीपावली पर जपा जाता है।");

  M("lakshmi-gayatri", "lakshmi", "gayatri", "wealth",
    "Lakshmi Gayatri", "लक्ष्मी गायत्री",
    "ॐ महालक्ष्म्यै च विद्महे विष्णुपत्न्यै च धीमहि ।\nतन्नो लक्ष्मीः प्रचोदयात् ॥",
    "Om Mahalakshmyai Cha Vidmahe Vishnupatnyai Cha Dhimahi\nTanno Lakshmih Prachodayat",
    "We know Mahalakshmi; we meditate on the consort of Vishnu. May Lakshmi inspire and guide us.",
    "हम महालक्ष्मी को जानते हैं, विष्णुपत्नी का ध्यान करते हैं। लक्ष्मीजी हमें प्रेरित करें।",
    "A meditative Lakshmi mantra.",
    "लक्ष्मी का ध्यानपरक मन्त्र।");

  M("lakshmi-ya-devi", "lakshmi", "shloka", "wealth devotion",
    "Ya Devi Sarvabhuteshu Lakshmi Rupena", "या देवी सर्वभूतेषु लक्ष्मीरूपेण",
    "या देवी सर्वभूतेषु लक्ष्मीरूपेण संस्थिता ।\nनमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥",
    "Ya Devi Sarvabhuteshu Lakshmi Rupena Samsthita\nNamastasyai Namastasyai Namastasyai Namo Namah",
    "To the Goddess who dwells in all beings in the form of Lakshmi (prosperity): salutations to her, again and again.",
    "जो देवी सब प्राणियों में लक्ष्मी (समृद्धि) रूप से स्थित हैं, उन्हें बार-बार नमस्कार है।",
    "A variation of the Devi Stuti from the Devi Mahatmya.",
    "देवी माहात्म्य की देवी-स्तुति का एक रूप।");

  M("lakshmi-namastestu-mahamaye", "lakshmi", "shloka", "wealth devotion",
    "Namastestu Mahamaye", "नमस्तेऽस्तु महामाये",
    "नमस्तेऽस्तु महामाये श्रीपीठे सुरपूजिते ।\nशङ्खचक्रगदाहस्ते महालक्ष्मि नमोऽस्तु ते ॥",
    "Namastestu Mahamaye Shripithe Surapujite\nShankha Chakra Gada Haste Mahalakshmi Namostu Te",
    "Salutations to you, O Mahamaya, seated on the throne of prosperity, worshipped by the gods, with conch, discus and mace in hand. O Mahalakshmi, I bow to you.",
    "हे महामाये! श्रीपीठ पर विराजमान, देवताओं से पूजित, हाथों में शंख, चक्र और गदा धारण करनेवाली महालक्ष्मी! आपको नमस्कार है।",
    "First verse of the Mahalakshmi Ashtakam.",
    "महालक्ष्मी अष्टक का प्रथम श्लोक।");

  /* ---------------- DURGA ---------------- */
  M("durga-ya-devi-shakti", "durga", "shloka", "strength protection devotion",
    "Ya Devi Sarvabhuteshu Shakti Rupena", "या देवी सर्वभूतेषु शक्तिरूपेण",
    "या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता ।\nनमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥",
    "Ya Devi Sarvabhuteshu Shakti Rupena Samsthita\nNamastasyai Namastasyai Namastasyai Namo Namah",
    "To the Goddess who dwells in all beings in the form of power (Shakti): salutations to her, again and again.",
    "जो देवी सब प्राणियों में शक्ति रूप से स्थित हैं, उन्हें बार-बार नमस्कार है।",
    "From the Devi Mahatmya (Durga Saptashati); recited especially in Navratri.",
    "देवी माहात्म्य (दुर्गा सप्तशती) से; विशेषकर नवरात्रि में पढ़ा जाता है।");

  M("durga-navarna", "durga", "mantra", "protection strength knowledge wealth",
    "Navarna Mantra", "नवार्ण मन्त्र",
    "ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे ॥",
    "Om Aim Hreem Kleem Chamundayai Vichche",
    "An invocation of Chamunda, the combined power of Saraswati, Lakshmi and Kali, whose seed syllables are Aim, Hreem and Kleem.",
    "चामुण्डा देवी का आवाहन, जो सरस्वती, लक्ष्मी और काली की संयुक्त शक्ति हैं; ऐं, ह्रीं और क्लीं इनके बीज अक्षर हैं।",
    "The nine-syllable core mantra of Devi worship, chanted in Navratri.",
    "देवी उपासना का नौ अक्षरों का मूल मन्त्र; नवरात्रि में जपा जाता है।");

  M("durga-sarvamangala", "durga", "shloka", "protection peace devotion",
    "Sarvamangala Mangalye", "सर्वमङ्गलमाङ्गल्ये",
    "सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके ।\nशरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते ॥",
    "Sarva Mangala Mangalye Shive Sarvartha Sadhike\nSharanye Tryambake Gauri Narayani Namostu Te",
    "O auspiciousness of all that is auspicious, consort of Shiva, accomplisher of every aim, giver of refuge, three-eyed Gauri, Narayani: salutations to you.",
    "हे समस्त मंगलों की मंगलरूपा, शिवा, सब अर्थों को सिद्ध करनेवाली, शरण देनेवाली, त्रिनेत्री गौरी, नारायणी! आपको नमस्कार है।",
    "From the Devi Mahatmya; a prayer for well-being.",
    "देवी माहात्म्य से; कल्याण की प्रार्थना।");

  M("durga-sarvaswarupe", "durga", "shloka", "protection",
    "Sarvaswarupe Sarveshe", "सर्वस्वरूपे सर्वेशे",
    "सर्वस्वरूपे सर्वेशे सर्वशक्तिसमन्विते ।\nभयेभ्यस्त्राहि नो देवि दुर्गे देवि नमोऽस्तु ते ॥",
    "Sarva Swarupe Sarvesha Sarva Shakti Samanvite\nBhayebhyas Trahi No Devi Durge Devi Namostu Te",
    "O Goddess who is all forms, Lord of all, endowed with all powers, protect us from all fears. O Goddess Durga, salutations to you.",
    "हे सर्वरूपा, सबकी स्वामिनी, सब शक्तियों से सम्पन्न देवी दुर्गे! हमें सब भयों से बचाइए। आपको नमस्कार है।",
    "From the Devi Mahatmya; for protection from fear.",
    "देवी माहात्म्य से; भय से रक्षा के लिए।");

  M("durga-om-dum", "durga", "beej", "protection strength",
    "Om Dum Durgayai Namah", "ॐ दुं दुर्गायै नमः",
    "ॐ दुं दुर्गायै नमः ॥",
    "Om Dum Durgayai Namah",
    "Salutations to Durga. “Dum” is her beej syllable.",
    "दुर्गा को नमस्कार। “दुं” उनका बीज अक्षर है।",
    "A short mantra for japa, for protection and strength.",
    "रक्षा और शक्ति के लिए जप का संक्षिप्त मन्त्र।");

  M("durga-gayatri", "durga", "gayatri", "protection strength",
    "Durga Gayatri", "दुर्गा गायत्री",
    "ॐ गिरिजायै च विद्महे शिवप्रियायै च धीमहि ।\nतन्नो दुर्गिः प्रचोदयात् ॥",
    "Om Girijayai Cha Vidmahe Shivapriyayai Cha Dhimahi\nTanno Durgih Prachodayat",
    "We know Girija (daughter of the mountain); we meditate on the beloved of Shiva. May Durga inspire and guide us.",
    "हम गिरिजा को जानते हैं, शिवप्रिया का ध्यान करते हैं। दुर्गा हमें प्रेरित करें।",
    "A meditative Durga mantra.",
    "दुर्गा का ध्यानपरक मन्त्र।");

  M("durga-jayanti-mangala", "durga", "shloka", "protection devotion",
    "Jayanti Mangala Kali", "जयन्ती मङ्गला काली",
    "जयन्ती मङ्गला काली भद्रकाली कपालिनी ।\nदुर्गा क्षमा शिवा धात्री स्वाहा स्वधा नमोऽस्तु ते ॥",
    "Jayanti Mangala Kali Bhadrakali Kapalini\nDurga Kshama Shiva Dhatri Svaha Svadha Namostu Te",
    "A string of the Goddess’s names (Jayanti, Mangala, Kali, Bhadrakali, Kapalini, Durga, Kshama, Shiva, Dhatri, Svaha, Svadha): salutations to you.",
    "देवी के नामों की माला: जयन्ती, मङ्गला, काली, भद्रकाली, कपालिनी, दुर्गा, क्षमा, शिवा, धात्री, स्वाहा, स्वधा; आपको नमस्कार है।",
    "From the Siddha Kunjika / Argala stotra tradition.",
    "सिद्धकुञ्जिका / अर्गला स्तोत्र की परम्परा से।");

  /* ---------------- SARASWATI ---------------- */
  M("saraswati-ya-kundendu", "saraswati", "shloka", "knowledge devotion daily",
    "Ya Kundendu Tusharahara Dhavala", "या कुन्देन्दुतुषारहारधवला",
    "या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता\nया वीणावरदण्डमण्डितकरा या श्वेतपद्मासना ।\nया ब्रह्माच्युतशङ्करप्रभृतिभिर्देवैः सदा वन्दिता\nसा मां पातु सरस्वती भगवती निःशेषजाड्यापहा ॥",
    "Ya Kundendu Tushara Hara Dhavala Ya Shubhra Vastravrita\nYa Veena Vara Danda Mandita Kara Ya Shveta Padmasana\nYa Brahmachyuta Shankara Prabhritibhir Devaih Sada Vandita\nSa Mam Patu Saraswati Bhagavati Nihshesha Jadyapaha",
    "May Goddess Saraswati protect me: she who is white as jasmine, moon and snow-garland, clad in pure white, whose hands are adorned with the veena and the boon-giving staff, seated on a white lotus, ever worshipped by Brahma, Vishnu, Shankara and the gods, and who removes all dullness and ignorance.",
    "वे भगवती सरस्वती मेरी रक्षा करें, जो कुन्द, चन्द्रमा और हिम के हार के समान श्वेत हैं, शुभ्र वस्त्र धारण किए हैं, जिनके हाथ वीणा और वरदण्ड से सुशोभित हैं, जो श्वेत कमल पर विराजमान हैं, ब्रह्मा, विष्णु, शंकर आदि देवताओं से सदा वन्दित हैं और सम्पूर्ण जड़ता को हरनेवाली हैं।",
    "The most popular Saraswati prayer; recited by students, especially on Vasant Panchami.",
    "सरस्वती की सबसे प्रसिद्ध प्रार्थना; विद्यार्थी, विशेषकर वसन्त पंचमी पर, पढ़ते हैं।");

  M("saraswati-namastubhyam", "saraswati", "shloka", "knowledge daily",
    "Saraswati Namastubhyam", "सरस्वती नमस्तुभ्यं",
    "सरस्वति नमस्तुभ्यं वरदे कामरूपिणि ।\nविद्यारम्भं करिष्यामि सिद्धिर्भवतु मे सदा ॥",
    "Saraswati Namastubhyam Varade Kamarupini\nVidyarambham Karishyami Siddhir Bhavatu Me Sada",
    "Salutations to you, Saraswati, giver of boons, fulfiller of wishes. I begin my studies; may I always find success.",
    "हे वरदायिनी, इच्छानुरूप रूप धारण करनेवाली सरस्वती! आपको नमस्कार। मैं विद्या का आरम्भ करता हूँ, मुझे सदा सिद्धि प्राप्त हो।",
    "Recited before starting study or a new lesson.",
    "पढ़ाई या नया पाठ आरम्भ करने से पहले पढ़ा जाता है।");

  M("saraswati-om-aim", "saraswati", "beej", "knowledge",
    "Om Aim Saraswatyai Namah", "ॐ ऐं सरस्वत्यै नमः",
    "ॐ ऐं सरस्वत्यै नमः ॥",
    "Om Aim Saraswatyai Namah",
    "Salutations to Saraswati. “Aim” is her beej syllable.",
    "सरस्वती को नमस्कार। “ऐं” उनका बीज अक्षर है।",
    "A short mantra for learning, speech and creativity.",
    "विद्या, वाणी और रचनात्मकता के लिए संक्षिप्त मन्त्र।");

  M("saraswati-gayatri", "saraswati", "gayatri", "knowledge",
    "Saraswati Gayatri", "सरस्वती गायत्री",
    "ॐ वाग्देव्यै च विद्महे कामराजाय धीमहि ।\nतन्नो देवी प्रचोदयात् ॥",
    "Om Vagdevyai Cha Vidmahe Kamarajaya Dhimahi\nTanno Devi Prachodayat",
    "We know the Goddess of Speech; we meditate on the fulfiller of wishes. May the Goddess inspire and guide us.",
    "हम वाग्देवी को जानते हैं, इच्छाओं को पूर्ण करनेवाली का ध्यान करते हैं। देवी हमें प्रेरित करें।",
    "A meditative Saraswati mantra.",
    "सरस्वती का ध्यानपरक मन्त्र।");

  /* ---------------- KALI ---------------- */
  M("kali-om-kreem", "kali", "beej", "protection strength",
    "Om Kreem Kalikayai Namah", "ॐ क्रीं कालिकायै नमः",
    "ॐ क्रीं कालिकायै नमः ॥",
    "Om Kreem Kalikayai Namah",
    "Salutations to Kali. “Kreem” is her beej syllable.",
    "काली को नमस्कार। “क्रीं” उनका बीज अक्षर है।",
    "For courage and protection from fear and negativity.",
    "साहस तथा भय और नकारात्मकता से रक्षा के लिए।");

  M("kali-gayatri", "kali", "gayatri", "protection strength",
    "Kali Gayatri", "काली गायत्री",
    "ॐ कालिकायै विद्महे श्मशानवासिन्यै धीमहि ।\nतन्नो अघोरा प्रचोदयात् ॥",
    "Om Kalikayai Vidmahe Shmashanavasinyai Dhimahi\nTanno Aghora Prachodayat",
    "We know Kalika; we meditate on the dweller of the cremation ground. May the fearless (Aghora) Goddess inspire and guide us.",
    "हम कालिका को जानते हैं, श्मशानवासिनी का ध्यान करते हैं। अघोरा देवी हमें प्रेरित करें।",
    "A meditative Kali mantra.",
    "काली का ध्यानपरक मन्त्र।");

  /* ---------------- SURYA ---------------- */
  M("surya-om-suryaya-namah", "surya", "mantra", "health strength daily planets",
    "Om Suryaya Namah", "ॐ सूर्याय नमः",
    "ॐ सूर्याय नमः ॥",
    "Om Suryaya Namah",
    "Salutations to Surya, the Sun god.",
    "सूर्यदेव को नमस्कार।",
    "Chanted at sunrise and during Surya Namaskar, for health and vitality.",
    "सूर्योदय और सूर्य नमस्कार के समय स्वास्थ्य और ऊर्जा के लिए जपा जाता है।");

  M("surya-japakusuma", "surya", "shloka", "health planets daily",
    "Japakusuma Sankasham", "जपाकुसुमसङ्काशं",
    "जपाकुसुमसङ्काशं काश्यपेयं महाद्युतिम् ।\nतमोऽरिं सर्वपापघ्नं प्रणतोऽस्मि दिवाकरम् ॥",
    "Japakusuma Sankasham Kashyapeyam Mahadyutim\nTamoarim Sarvapapaghnam Pranatosmi Divakaram",
    "I bow to Divakara (the Sun), red like the hibiscus flower, son of Kashyapa, of great radiance, enemy of darkness and destroyer of all sins.",
    "मैं उन दिवाकर को प्रणाम करता हूँ जो जपाकुसुम के समान लाल हैं, कश्यप-पुत्र हैं, महान तेजस्वी हैं, अन्धकार के शत्रु और सब पापों के नाशक हैं।",
    "The Surya verse of the Navagraha Stotra.",
    "नवग्रह स्तोत्र का सूर्य श्लोक।");

  M("surya-beej", "surya", "beej", "health strength planets",
    "Surya Beej Mantra", "सूर्य बीज मन्त्र",
    "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः ॥",
    "Om Hraam Hreem Hraum Sah Suryaya Namah",
    "Salutations to Surya with his seed syllables Hraam, Hreem, Hraum.",
    "बीज अक्षरों ह्रां, ह्रीं, ह्रौं सहित सूर्यदेव को नमस्कार।",
    "Chanted for health, confidence and Sun-related planetary peace.",
    "स्वास्थ्य, आत्मविश्वास और सूर्य ग्रह की शान्ति के लिए।");

  M("surya-gayatri", "surya", "gayatri", "health knowledge",
    "Surya Gayatri", "सूर्य गायत्री",
    "ॐ भास्कराय विद्महे महाद्युतिकराय धीमहि ।\nतन्नो आदित्यः प्रचोदयात् ॥",
    "Om Bhaskaraya Vidmahe Mahadyutikaraya Dhimahi\nTanno Adityah Prachodayat",
    "We know Bhaskara, the maker of light; we meditate on the great radiance-giver. May Aditya (the Sun) inspire and guide us.",
    "हम भास्कर को जानते हैं, महान तेज देनेवाले का ध्यान करते हैं। आदित्य हमें प्रेरित करें।",
    "A meditative Surya mantra.",
    "सूर्य का ध्यानपरक मन्त्र।");

  /* ---------------- GAYATRI ---------------- */
  M("gayatri-mantra", "gayatri", "gayatri", "knowledge peace daily",
    "Gayatri Mantra", "गायत्री मन्त्र",
    "ॐ भूर्भुवः स्वः ।\nतत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि ।\nधियो यो नः प्रचोदयात् ॥",
    "Om Bhur Bhuvah Svah\nTat Savitur Varenyam Bhargo Devasya Dhimahi\nDhiyo Yo Nah Prachodayat",
    "We meditate on the glorious splendour of the divine Savitr (the Sun, the Creator); may he inspire our intellect.",
    "हम उन सविता देव के श्रेष्ठ तेज का ध्यान करते हैं, वे हमारी बुद्धि को प्रेरित करें।",
    "From the Rigveda (3.62.10). Chanted at sunrise, noon and sunset.",
    "ऋग्वेद (३.६२.१०) से। प्रातः, मध्याह्न और सायं जपा जाता है।");

  M("gayatri-om-gayatryai-namah", "gayatri", "mantra", "knowledge devotion",
    "Om Gayatryai Namah", "ॐ गायत्र्यै नमः",
    "ॐ गायत्र्यै नमः ॥",
    "Om Gayatryai Namah",
    "Salutations to Goddess Gayatri.",
    "माँ गायत्री को नमस्कार।",
    "A short salutation to Gayatri Devi.",
    "गायत्री देवी को संक्षिप्त प्रणाम।");

  /* ---------------- KARTIKEYA ---------------- */
  M("kartikeya-saravana", "kartikeya", "mantra", "strength protection devotion",
    "Om Saravanabhavaya Namah", "ॐ शरवणभवाय नमः",
    "ॐ शरवणभवाय नमः ॥",
    "Om Saravanabhavaya Namah",
    "Salutations to the one born in the Saravana (reed) lake: Lord Kartikeya, also called Murugan. (The six-syllable Shadakshara mantra.)",
    "शरवण (सरकण्डों के सरोवर) में जन्मे भगवान कार्तिकेय / मुरुगन को नमस्कार। (षडाक्षर मन्त्र)",
    "A popular Murugan mantra for courage and success.",
    "साहस और सफलता के लिए प्रचलित मुरुगन मन्त्र।");

  M("kartikeya-subrahmanyaya", "kartikeya", "mantra", "strength devotion",
    "Om Subrahmanyaya Namah", "ॐ सुब्रह्मण्याय नमः",
    "ॐ सुब्रह्मण्याय नमः ॥",
    "Om Subrahmanyaya Namah",
    "Salutations to Subrahmanya, the one dear to the learned and the holy.",
    "ज्ञानियों और ब्राह्मणों के प्रिय सुब्रह्मण्य को नमस्कार।",
    "Chanted for strength and spiritual progress.",
    "बल और आध्यात्मिक उन्नति के लिए।");

  M("kartikeya-gayatri", "kartikeya", "gayatri", "strength knowledge",
    "Kartikeya Gayatri", "कार्तिकेय गायत्री",
    "ॐ तत्पुरुषाय विद्महे महासेनाय धीमहि ।\nतन्नः षण्मुखः प्रचोदयात् ॥",
    "Om Tatpurushaya Vidmahe Mahasenaya Dhimahi\nTannah Shanmukhah Prachodayat",
    "We know the Supreme Being; we meditate on the great commander. May the six-faced Lord inspire and guide us.",
    "हम परम पुरुष को जानते हैं, महासेनापति का ध्यान करते हैं। षण्मुख हमें प्रेरित करें।",
    "A meditative Kartikeya mantra.",
    "कार्तिकेय का ध्यानपरक मन्त्र।");

  M("kartikeya-shadananam", "kartikeya", "shloka", "protection devotion",
    "Shadananam Kunkuma Raktavarnam", "षडाननं कुङ्कुमरक्तवर्णं",
    "षडाननं कुङ्कुमरक्तवर्णं महामतिं दिव्यमयूरवाहनम् ।\nरुद्रस्य सूनुं सुरसैन्यनाथं गुहं सदाहं शरणं प्रपद्ये ॥",
    "Shadananam Kunkuma Rakta Varnam Mahamatim Divya Mayura Vahanam\nRudrasya Sunum Sura Sainya Natham Guham Sadaham Sharanam Prapadye",
    "I always take refuge in Guha (Kartikeya): six-faced, saffron-red in colour, of great wisdom, riding the divine peacock, son of Rudra, commander of the gods’ army.",
    "मैं सदा गुह (कार्तिकेय) की शरण लेता हूँ, जो छह मुखवाले, कुंकुम के समान लाल वर्णवाले, महाबुद्धिमान, दिव्य मयूर पर सवार, रुद्र के पुत्र और देवसेना के नायक हैं।",
    "A traditional dhyana shloka for Kartikeya.",
    "कार्तिकेय का पारम्परिक ध्यान श्लोक।");

  /* ---------------- NARASIMHA ---------------- */
  M("narasimha-ugram-viram", "narasimha", "shloka", "protection strength",
    "Ugram Viram Maha Vishnum", "उग्रं वीरं महाविष्णुं",
    "उग्रं वीरं महाविष्णुं ज्वलन्तं सर्वतोमुखम् ।\nनृसिंहं भीषणं भद्रं मृत्युमृत्युं नमाम्यहम् ॥",
    "Ugram Viram Maha Vishnum Jvalantam Sarvato Mukham\nNrisimham Bhishanam Bhadram Mrityu Mrityum Namamyaham",
    "I bow to Narasimha: fierce, heroic, the great Vishnu, blazing, facing every direction, terrible yet auspicious, the death of death itself.",
    "मैं उन नृसिंह को नमन करता हूँ जो उग्र, वीर, महाविष्णु, प्रज्वलित, सब ओर मुखवाले, भयंकर होते हुए भी कल्याणकारी और मृत्यु की भी मृत्यु हैं।",
    "A well-known Narasimha mantra for protection from fear and enemies.",
    "भय और शत्रुओं से रक्षा के लिए प्रसिद्ध नृसिंह मन्त्र।");

  M("narasimha-om-namo", "narasimha", "mantra", "protection strength",
    "Om Namo Narasimhaya", "ॐ नमो नृसिंहाय",
    "ॐ नमो नृसिंहाय ॥",
    "Om Namo Narasimhaya",
    "Salutations to Lord Narasimha.",
    "भगवान नृसिंह को नमस्कार।",
    "For courage and protection.",
    "साहस और रक्षा के लिए।");

  /* ---------------- SHANI ---------------- */
  M("shani-om-sham", "shani", "beej", "planets protection",
    "Om Sham Shanaishcharaya Namah", "ॐ शं शनैश्चराय नमः",
    "ॐ शं शनैश्चराय नमः ॥",
    "Om Sham Shanaishcharaya Namah",
    "Salutations to Shanaishchara (Shani), the slow-moving Lord of Saturn.",
    "धीमी गति से चलनेवाले शनैश्चर (शनिदेव) को नमस्कार।",
    "Chanted on Saturdays for Saturn’s peace.",
    "शनिवार को शनि ग्रह की शान्ति के लिए जपा जाता है।");

  M("shani-beej", "shani", "beej", "planets",
    "Shani Beej Mantra", "शनि बीज मन्त्र",
    "ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः ॥",
    "Om Praam Preem Praum Sah Shanaishcharaya Namah",
    "Salutations to Shani with his seed syllables Praam, Preem, Praum.",
    "बीज अक्षरों प्रां, प्रीं, प्रौं सहित शनिदेव को नमस्कार।",
    "The traditional Shani beej mantra.",
    "शनि का पारम्परिक बीज मन्त्र।");

  M("shani-neelanjana", "shani", "shloka", "planets protection",
    "Neelanjana Samabhasam", "नीलाञ्जनसमाभासं",
    "नीलाञ्जनसमाभासं रविपुत्रं यमाग्रजम् ।\nछायामार्तण्डसम्भूतं तं नमामि शनैश्चरम् ॥",
    "Neelanjana Samabhasam Raviputram Yamagrajam\nChhaya Martanda Sambhutam Tam Namami Shanaishcharam",
    "I bow to Shanaishchara: dark as blue collyrium, son of the Sun, elder brother of Yama, born of Chhaya and Martanda.",
    "मैं उन शनैश्चर को नमन करता हूँ जो नीले अंजन के समान आभावाले, सूर्यपुत्र, यम के बड़े भाई और छाया तथा मार्तण्ड से उत्पन्न हैं।",
    "The Shani verse of the Navagraha Stotra.",
    "नवग्रह स्तोत्र का शनि श्लोक।");

  /* ---------------- BRAHMA ---------------- */
  M("brahma-om-brahmane-namah", "brahma", "mantra", "knowledge peace",
    "Om Brahmane Namah", "ॐ ब्रह्मणे नमः",
    "ॐ ब्रह्मणे नमः ॥",
    "Om Brahmane Namah",
    "Salutations to Brahma, the creator.",
    "सृष्टिकर्ता ब्रह्मा को नमस्कार।",
    "A simple salutation to Brahma.",
    "ब्रह्मा को सरल प्रणाम।");

  M("brahma-gayatri", "brahma", "gayatri", "knowledge",
    "Brahma Gayatri", "ब्रह्मा गायत्री",
    "ॐ चतुर्मुखाय विद्महे हंसारूढाय धीमहि ।\nतन्नो ब्रह्मा प्रचोदयात् ॥",
    "Om Chaturmukhaya Vidmahe Hamsarudhaya Dhimahi\nTanno Brahma Prachodayat",
    "We know the four-faced one; we meditate on him who rides the swan. May Brahma inspire and guide us.",
    "हम चतुर्मुख को जानते हैं, हंसवाहन का ध्यान करते हैं। ब्रह्मा हमें प्रेरित करें।",
    "A meditative Brahma mantra.",
    "ब्रह्मा का ध्यानपरक मन्त्र।");

  /* ---------------- GURU ---------------- */
  M("guru-gurur-brahma", "guru", "shloka", "knowledge devotion daily",
    "Gurur Brahma Gurur Vishnu", "गुरुर्ब्रह्मा गुरुर्विष्णुः",
    "गुरुर्ब्रह्मा गुरुर्विष्णुः गुरुर्देवो महेश्वरः ।\nगुरुः साक्षात् परं ब्रह्म तस्मै श्रीगुरवे नमः ॥",
    "Gurur Brahma Gurur Vishnuh Gurur Devo Maheshwarah\nGuruh Sakshat Param Brahma Tasmai Shri Gurave Namah",
    "The Guru is Brahma, the Guru is Vishnu, the Guru is Lord Maheshwara (Shiva). The Guru is verily the Supreme Brahman. Salutations to that revered Guru.",
    "गुरु ही ब्रह्मा हैं, गुरु ही विष्णु हैं, गुरु ही महेश्वर हैं। गुरु साक्षात् परब्रह्म हैं, उन श्रीगुरु को नमस्कार।",
    "Recited on Guru Purnima and before beginning study.",
    "गुरु पूर्णिमा पर और पढ़ाई आरम्भ करने से पहले पढ़ा जाता है।");

  M("guru-akhanda-mandalakaram", "guru", "shloka", "knowledge devotion",
    "Akhanda Mandalakaram", "अखण्डमण्डलाकारं",
    "अखण्डमण्डलाकारं व्याप्तं येन चराचरम् ।\nतत्पदं दर्शितं येन तस्मै श्रीगुरवे नमः ॥",
    "Akhanda Mandalakaram Vyaptam Yena Characharam\nTat Padam Darshitam Yena Tasmai Shri Gurave Namah",
    "Salutations to the Guru who showed me that state which pervades the whole indivisible universe, moving and unmoving.",
    "उन श्रीगुरु को नमस्कार जिन्होंने उस परम पद का दर्शन कराया जो सम्पूर्ण अखण्ड चराचर जगत में व्याप्त है।",
    "A verse of gratitude to the teacher.",
    "गुरु के प्रति कृतज्ञता का श्लोक।");

  /* ---------------- UNIVERSAL ---------------- */
  M("universal-om", "universal", "beej", "peace daily",
    "Om (Aum)", "ॐ (ओंकार)",
    "ॐ ॥",
    "Om (Aum)",
    "The primordial sound, the essence of all mantras, representing the Absolute.",
    "आदि नाद, सब मन्त्रों का सार, जो परब्रह्म का प्रतीक है।",
    "Chanted at the start of prayer and meditation, usually 3 or 108 times.",
    "प्रार्थना और ध्यान के आरम्भ में, प्रायः ३ या १०८ बार जपा जाता है।");

  M("universal-asato-ma", "universal", "shloka", "peace knowledge daily",
    "Asato Ma Sadgamaya", "असतो मा सद्गमय",
    "ॐ असतो मा सद्गमय ।\nतमसो मा ज्योतिर्गमय ।\nमृत्योर्मा अमृतं गमय ॥\nॐ शान्तिः शान्तिः शान्तिः ॥",
    "Om Asato Ma Sadgamaya\nTamaso Ma Jyotir Gamaya\nMrityor Ma Amritam Gamaya\nOm Shantih Shantih Shantih",
    "Lead me from untruth to truth, from darkness to light, from death to immortality. Om, peace, peace, peace.",
    "मुझे असत्य से सत्य की ओर, अन्धकार से प्रकाश की ओर, मृत्यु से अमरता की ओर ले चलिए। ॐ शान्ति, शान्ति, शान्ति।",
    "From the Brihadaranyaka Upanishad (1.3.28).",
    "बृहदारण्यक उपनिषद् (१.३.२८) से।");

  M("universal-sarve-bhavantu", "universal", "shloka", "peace health",
    "Sarve Bhavantu Sukhinah", "सर्वे भवन्तु सुखिनः",
    "सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः ।\nसर्वे भद्राणि पश्यन्तु मा कश्चिद्दुःखभाग्भवेत् ॥\nॐ शान्तिः शान्तिः शान्तिः ॥",
    "Sarve Bhavantu Sukhinah Sarve Santu Niramayah\nSarve Bhadrani Pashyantu Ma Kashchid Duhkha Bhag Bhavet\nOm Shantih Shantih Shantih",
    "May all be happy, may all be free from illness, may all see what is good, may no one suffer. Om, peace, peace, peace.",
    "सब सुखी हों, सब निरोगी हों, सब शुभ देखें, कोई भी दुःख का भागी न बने। ॐ शान्ति, शान्ति, शान्ति।",
    "A prayer for the well-being of all.",
    "सबके कल्याण की प्रार्थना।");

  M("universal-saha-navavatu", "universal", "shloka", "peace knowledge",
    "Saha Navavatu", "सह नाववतु",
    "ॐ सह नाववतु ।\nसह नौ भुनक्तु ।\nसह वीर्यं करवावहै ।\nतेजस्वि नावधीतमस्तु मा विद्विषावहै ॥\nॐ शान्तिः शान्तिः शान्तिः ॥",
    "Om Saha Navavatu\nSaha Nau Bhunaktu\nSaha Viryam Karavavahai\nTejasvi Navadhitamastu Ma Vidvishavahai\nOm Shantih Shantih Shantih",
    "May he protect us both (teacher and student); may he nourish us both; may we work together with vigour; may our learning be brilliant; may we never quarrel. Om, peace, peace, peace.",
    "वे हम दोनों (गुरु और शिष्य) की साथ-साथ रक्षा करें, साथ-साथ पालन करें, हम साथ मिलकर पराक्रम करें, हमारा पढ़ा हुआ तेजस्वी हो, हम आपस में द्वेष न करें। ॐ शान्ति, शान्ति, शान्ति।",
    "A Shanti mantra of the Krishna Yajurveda (Taittiriya Upanishad), recited before study.",
    "कृष्ण यजुर्वेद (तैत्तिरीय उपनिषद्) का शान्ति मन्त्र; अध्ययन से पहले पढ़ा जाता है।");

  M("universal-purnamadah", "universal", "shloka", "peace knowledge",
    "Purnamadah Purnamidam", "पूर्णमदः पूर्णमिदं",
    "ॐ पूर्णमदः पूर्णमिदं पूर्णात्पूर्णमुदच्यते ।\nपूर्णस्य पूर्णमादाय पूर्णमेवावशिष्यते ॥\nॐ शान्तिः शान्तिः शान्तिः ॥",
    "Om Purnamadah Purnamidam Purnat Purnam Udachyate\nPurnasya Purnamadaya Purnam Evavashishyate\nOm Shantih Shantih Shantih",
    "That is whole; this is whole; from the whole the whole arises. Taking the whole from the whole, the whole alone remains. Om, peace, peace, peace.",
    "वह पूर्ण है, यह पूर्ण है; पूर्ण से पूर्ण की उत्पत्ति होती है। पूर्ण में से पूर्ण को निकाल लेने पर भी पूर्ण ही शेष रहता है। ॐ शान्ति, शान्ति, शान्ति।",
    "The Shanti mantra of the Isha Upanishad.",
    "ईशावास्य उपनिषद् का शान्ति मन्त्र।");

  M("universal-lokah-samastah", "universal", "mantra", "peace",
    "Lokah Samastah Sukhino Bhavantu", "लोकाः समस्ताः सुखिनो भवन्तु",
    "लोकाः समस्ताः सुखिनो भवन्तु ॥",
    "Lokah Samastah Sukhino Bhavantu",
    "May all beings in all the worlds be happy and free.",
    "सभी लोकों के सब प्राणी सुखी और स्वतन्त्र हों।",
    "A short universal prayer for the happiness of all.",
    "सबके सुख की संक्षिप्त सार्वभौमिक प्रार्थना।");

  window.MANTRAS = L;
})();
