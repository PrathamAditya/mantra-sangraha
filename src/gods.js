/* Deity profiles: iconography, festivals, offerings, and stories retold briefly with the book they come from.
   Stories are short retellings (not translations); the citation says where the full account is found. */
window.GOD_PROFILES = {
  ganesha: {
    color: "#ea580c", color2: "#facc15", glyph: "ग",
    about: { en: "Elephant-headed son of Shiva and Parvati, lord of the ganas, remover of obstacles and patron of learning. Every puja, wedding and new venture begins with him.",
             hi: "शिव-पार्वती के गजमुख पुत्र, गणों के स्वामी, विघ्नहर्ता और विद्या के संरक्षक। हर पूजा, विवाह और नए कार्य का आरम्भ उन्हीं से होता है।" },
    look: [
      { k: { en: "Vahana", hi: "वाहन" }, v: { en: "Mushika, the mouse", hi: "मूषक" } },
      { k: { en: "Holds", hi: "धारण" }, v: { en: "Goad (ankusha), noose (pasha), broken tusk, modak", hi: "अंकुश, पाश, टूटा दाँत, मोदक" } },
      { k: { en: "Consorts", hi: "पत्नी" }, v: { en: "Riddhi and Siddhi (north Indian tradition)", hi: "ऋद्धि और सिद्धि (उत्तर भारतीय परम्परा)" } },
      { k: { en: "Abode", hi: "धाम" }, v: { en: "Mount Kailash", hi: "कैलाश पर्वत" } }
    ],
    day: { en: "Wednesday", hi: "बुधवार" },
    festivals: [{ en: "Ganesh Chaturthi", hi: "गणेश चतुर्थी" }, { en: "Sankashti Chaturthi (monthly)", hi: "संकष्टी चतुर्थी (मासिक)" }],
    offerings: { en: "Modak, durva grass, red hibiscus, sindoor", hi: "मोदक, दूर्वा, लाल गुड़हल, सिन्दूर" },
    stories: [
      { t: { en: "The guardian at the door", hi: "द्वार का रक्षक" },
        d: { en: "Parvati shaped a boy from the turmeric paste of her bath and set him to guard her door. When Shiva returned, the boy would not let him pass, and in the battle that followed Shiva cut off his head. To console Parvati, Shiva restored the boy with the head of an elephant, made him chief of his ganas, and decreed that he would be worshipped before every other god.",
             hi: "पार्वतीजी ने स्नान के उबटन से एक बालक बनाकर उसे द्वार की रक्षा पर बैठाया। शिवजी लौटे तो बालक ने उन्हें भीतर नहीं जाने दिया, और युद्ध में शिवजी ने उसका सिर काट दिया। पार्वतीजी को शान्त करने के लिए शिवजी ने बालक को गज का मुख देकर जीवित किया, उसे गणों का अधिपति बनाया और वर दिया कि सब देवताओं से पहले उसकी पूजा होगी।" },
        src: { en: "Shiva Purana, Rudra Samhita (Kumara Khanda)", hi: "शिव पुराण, रुद्र संहिता (कुमार खण्ड)" } },
      { t: { en: "Around the world in seven steps", hi: "माता-पिता ही संसार" },
        d: { en: "To decide which son should marry first, Shiva and Parvati asked them to circle the earth. Kartikeya flew off on his peacock. Ganesha simply walked seven times around his parents, explaining that the scriptures call one’s parents the whole world. Delighted, they declared him the winner.",
             hi: "कौन पुत्र पहले विवाह करे, यह तय करने के लिए शिव-पार्वती ने दोनों से पृथ्वी की परिक्रमा करने को कहा। कार्तिकेय मयूर पर उड़ चले। गणेशजी ने माता-पिता की सात परिक्रमा करके कहा कि शास्त्रों में माता-पिता को ही सम्पूर्ण संसार कहा गया है। प्रसन्न होकर उन्होंने गणेश को विजयी घोषित किया।" },
        src: { en: "Shiva Purana, Rudra Samhita (Kumara Khanda)", hi: "शिव पुराण, रुद्र संहिता (कुमार खण्ड)" } },
      { t: { en: "The scribe of the Mahabharata", hi: "महाभारत के लेखक" },
        d: { en: "Vyasa needed someone to write down the Mahabharata as he composed it. Ganesha agreed on one condition: Vyasa must never pause. Vyasa replied that Ganesha must understand every verse before writing it, and slipped in knotty verses whenever he needed time to think.",
             hi: "व्यासजी को महाभारत लिखने के लिए किसी की आवश्यकता थी। गणेशजी इस शर्त पर तैयार हुए कि व्यास बोलते समय कभी रुकेंगे नहीं। व्यासजी ने कहा कि गणेश हर श्लोक समझकर ही लिखेंगे, और सोचने का समय चाहिए होने पर वे कठिन श्लोक बोल देते थे।" },
        src: { en: "Mahabharata, Adi Parva (in some recensions)", hi: "महाभारत, आदि पर्व (कुछ पाठों में)" } },
      { t: { en: "Krishna's answer before the war", hi: "युद्ध से पहले कृष्ण का उत्तर" },
        d: { en: "Before the war, the Pandavas asked Krishna which god to worship so that their work would succeed without obstacles. Krishna told Yudhishthira to worship Ganesha on Bhadrapada Shukla Chaturthi: bathe in the morning, make an image as one can afford, and worship at midday with the sixteen offerings, twenty-one blades of durva and twenty-one modakas.",
             hi: "युद्ध से पहले पाण्डवों ने कृष्ण से पूछा कि किस देवता की पूजा करें कि कार्य निर्विघ्न सिद्ध हो। कृष्ण ने युधिष्ठिर से कहा कि भाद्रपद शुक्ल चतुर्थी को गणेश की पूजा करें: सुबह स्नान करें, सामर्थ्य के अनुसार प्रतिमा बनाएँ, और मध्याह्न में षोडशोपचार, इक्कीस दूर्वा और इक्कीस मोदकों से पूजा करें।" },
        src: { en: "Vrataraja of Vishvanatha (1897 print), Siddhivinayaka vrata katha, credited there to the Skanda Purana; not found in a printed Skanda Purana", hi: "विश्वनाथ का व्रतराज (१८९७ संस्करण), सिद्धिविनायक व्रत कथा, जिसे वहाँ स्कन्द पुराण का बताया गया है; मुद्रित स्कन्द पुराण में यह नहीं मिली" } }
    ]
  },
  shiva: {
    color: "#334155", color2: "#38bdf8", glyph: "शि",
    about: { en: "Mahadeva: the ascetic of Kailash and the cosmic dancer, destroyer of ignorance, most often worshipped as the Linga. Both the fiercest and the most easily pleased of gods (Bholenath).",
             hi: "महादेव, कैलाशवासी तपस्वी और नटराज, अज्ञान का संहार करनेवाले, प्रायः लिंग रूप में पूजित। सबसे उग्र भी और सबसे शीघ्र प्रसन्न होनेवाले भी (भोलेनाथ)।" },
    look: [
      { k: { en: "Vahana", hi: "वाहन" }, v: { en: "Nandi, the bull", hi: "नन्दी (वृषभ)" } },
      { k: { en: "Holds", hi: "धारण" }, v: { en: "Trident (trishul), damaru drum; crescent moon and Ganga in his matted hair; serpent Vasuki at his throat", hi: "त्रिशूल, डमरू; जटा में चन्द्रमा और गंगा; कण्ठ में वासुकि नाग" } },
      { k: { en: "Consort", hi: "पत्नी" }, v: { en: "Parvati", hi: "पार्वती" } },
      { k: { en: "Abode", hi: "धाम" }, v: { en: "Mount Kailash; Kashi", hi: "कैलाश; काशी" } }
    ],
    day: { en: "Monday", hi: "सोमवार" },
    festivals: [{ en: "Maha Shivratri", hi: "महाशिवरात्रि" }, { en: "Shravan Mondays", hi: "श्रावण सोमवार" }, { en: "Pradosh (twice monthly)", hi: "प्रदोष (मास में दो बार)" }],
    offerings: { en: "Bel leaves, water and milk abhishek, dhatura, white flowers, vibhuti", hi: "बेलपत्र, जल व दुग्ध अभिषेक, धतूरा, श्वेत पुष्प, भस्म" },
    stories: [
      { t: { en: "Neelkanth, the blue throat", hi: "नीलकण्ठ" },
        d: { en: "When gods and asuras churned the ocean of milk for nectar, the first thing to rise was halahala, a poison that began to burn the three worlds. At the gods’ prayer Shiva drank it; Parvati held his throat so it would not go down, and it stayed there, turning his throat blue.",
             hi: "जब देवताओं और असुरों ने अमृत के लिए क्षीरसागर का मन्थन किया तो सबसे पहले हलाहल विष निकला, जो तीनों लोकों को जलाने लगा। देवताओं की प्रार्थना पर शिवजी ने उसे पी लिया; पार्वतीजी ने उनका कण्ठ थाम लिया ताकि विष नीचे न उतरे, और वह कण्ठ में ठहरकर उसे नीला कर गया।" },
        src: { en: "Bhagavata Purana, Book 8, ch. 7", hi: "श्रीमद्भागवत पुराण, स्कन्ध ८, अध्याय ७" } },
      { t: { en: "Catching the Ganga", hi: "गंगावतरण" },
        d: { en: "King Bhagiratha’s penance brought the heavenly Ganga down to earth to free his ancestors’ souls, but her fall would have shattered the earth. Shiva caught her in his matted locks and released her gently in streams.",
             hi: "राजा भगीरथ की तपस्या से स्वर्ग की गंगा अपने पूर्वजों के उद्धार के लिए पृथ्वी पर उतरने को तैयार हुईं, पर उनका वेग पृथ्वी को तोड़ देता। शिवजी ने उन्हें अपनी जटाओं में थाम लिया और धीरे-धीरे धाराओं में छोड़ा।" },
        src: { en: "Valmiki Ramayana, Bala Kanda", hi: "वाल्मीकि रामायण, बालकाण्ड" } },
      { t: { en: "The pillar of fire", hi: "ज्योतिर्लिंग का प्राकट्य" },
        d: { en: "Brahma and Vishnu argued over who was greater. A boundless pillar of fire appeared between them. Vishnu, as a boar, dug down to find its base; Brahma, as a swan, flew up to find its top. Neither succeeded. Vishnu admitted it; Brahma did not. Shiva emerged from the pillar, the first Linga.",
             hi: "ब्रह्मा और विष्णु में श्रेष्ठता पर विवाद हुआ। तभी उनके बीच अनन्त अग्नि-स्तम्भ प्रकट हुआ। विष्णु वराह बनकर उसका मूल खोजने नीचे गए, ब्रह्मा हंस बनकर शिखर खोजने ऊपर। दोनों असफल रहे, विष्णु ने यह मान लिया, ब्रह्मा ने नहीं। उस स्तम्भ से शिव प्रकट हुए, यही प्रथम लिंग है।" },
        src: { en: "Shiva Purana, Vidyeshvara Samhita", hi: "शिव पुराण, विद्येश्वर संहिता" } },
      { t: { en: "Sati at Daksha's sacrifice", hi: "दक्ष यज्ञ में सती" },
        d: { en: "Daksha held a great sacrifice and invited the gods, but not Shiva. Sati went to her father's house with Shiva's attendants. Her mother and sisters welcomed her, but Daksha would not speak to her, and there was no offering for Shiva in the sacrifice. Sati rebuked her father before the assembly, then sat facing north and, meditating on Shiva's lotus feet within her, gave up her body in a blazing fire born of her own yoga. The worlds roared in astonishment at her voluntary death.",
             hi: "दक्ष ने एक बड़ा यज्ञ किया और देवताओं को बुलाया, पर शिव को नहीं। सती शिव के अनुचरों के साथ पिता के घर गईं। माता और बहनों ने उनका स्वागत किया, पर दक्ष ने उनसे बात नहीं की, और यज्ञ में शिव के लिए कोई आहुति नहीं थी। सती ने सभा के सामने पिता को फटकारा, फिर उत्तर दिशा की ओर बैठकर, भीतर शिव के चरणकमलों का ध्यान करते हुए, अपने योग की अग्नि में शरीर त्याग दिया। उनके स्वेच्छा-मरण पर तीनों लोकों में हाहाकार हो गया।" },
        src: { en: "Bhagavata Purana, Book 4, ch. 4", hi: "श्रीमद्भागवत पुराण, स्कन्ध ४, अध्याय ४" } }
    ]
  },
  vishnu: {
    color: "#1d4ed8", color2: "#fbbf24", glyph: "वि",
    about: { en: "The preserver, who rests on the serpent Shesha in the ocean of milk and descends as an avatar whenever dharma declines (Gita 4.7–8).",
             hi: "पालनकर्ता, जो क्षीरसागर में शेषनाग पर शयन करते हैं और धर्म की हानि होने पर अवतार लेते हैं (गीता ४.७–८)।" },
    look: [
      { k: { en: "Vahana", hi: "वाहन" }, v: { en: "Garuda, the eagle", hi: "गरुड़" } },
      { k: { en: "Holds", hi: "धारण" }, v: { en: "Sudarshana discus, Panchajanya conch, Kaumodaki mace, lotus", hi: "सुदर्शन चक्र, पांचजन्य शंख, कौमोदकी गदा, पद्म" } },
      { k: { en: "Consort", hi: "पत्नी" }, v: { en: "Lakshmi", hi: "लक्ष्मी" } },
      { k: { en: "Abode", hi: "धाम" }, v: { en: "Vaikuntha; the ocean of milk", hi: "वैकुण्ठ; क्षीरसागर" } }
    ],
    day: { en: "Thursday", hi: "गुरुवार" },
    festivals: [{ en: "Ekadashi (twice monthly)", hi: "एकादशी (मास में दो बार)" }, { en: "Dev Uthani Ekadashi", hi: "देवउठनी एकादशी" }, { en: "Vaikuntha Ekadashi", hi: "वैकुण्ठ एकादशी" }],
    offerings: { en: "Tulsi leaves, yellow flowers, panchamrit, banana", hi: "तुलसीदल, पीले पुष्प, पंचामृत, केला" },
    stories: [
      { t: { en: "Three steps of Vamana", hi: "वामन के तीन पग" },
        d: { en: "The generous asura king Bali had conquered the three worlds. Vishnu came to his sacrifice as Vamana, a dwarf brahmin boy, and asked for just three steps of land. Granted it, he grew to cosmic size. One step covered the earth, the second the heavens, and Bali offered his own head for the third.",
             hi: "दानी असुरराज बलि ने तीनों लोक जीत लिए थे। विष्णु वामन नामक बटु ब्राह्मण बनकर उसके यज्ञ में पहुँचे और केवल तीन पग भूमि माँगी। मिलते ही वे विराट हो गए, एक पग में पृथ्वी, दूसरे में स्वर्ग नाप लिया, और तीसरे पग के लिए बलि ने अपना सिर आगे कर दिया।" },
        src: { en: "Bhagavata Purana, Book 8, ch. 18–22", hi: "श्रीमद्भागवत पुराण, स्कन्ध ८, अध्याय १८–२२" } },
      { t: { en: "Gajendra’s cry", hi: "गजेन्द्र मोक्ष" },
        d: { en: "An elephant king, seized in a lake by a crocodile, struggled for a thousand years until his strength was gone. Lifting a lotus in his trunk, he called on the Supreme with a hymn of surrender. Vishnu came at once on Garuda and freed him with his discus.",
             hi: "सरोवर में ग्राह द्वारा पकड़ा गया गजराज वर्षों संघर्ष करता रहा, जब तक उसका बल समाप्त न हो गया। तब सूँड में कमल उठाकर उसने परमात्मा को समर्पण की स्तुति से पुकारा। विष्णु तुरन्त गरुड़ पर आए और चक्र से उसे मुक्त किया।" },
        src: { en: "Bhagavata Purana, Book 8, ch. 2–4", hi: "श्रीमद्भागवत पुराण, स्कन्ध ८, अध्याय २–४" } }
    ],
    avatars: { en: ["Matsya (fish)", "Kurma (tortoise)", "Varaha (boar)", "Narasimha (man-lion)", "Vamana (dwarf)", "Parashurama", "Rama", "Krishna", "Buddha / Balarama", "Kalki (to come)"],
               hi: ["मत्स्य", "कूर्म", "वराह", "नृसिंह", "वामन", "परशुराम", "राम", "कृष्ण", "बुद्ध / बलराम", "कल्कि (भविष्य)"] },
    avatarStories: [
      { t: { en: "Matsya, the fish who saved Satyavrata", hi: "मत्स्य अवतार और सत्यव्रत" },
        d: { en: "King Satyavrata, doing tapasya by the Kritamala river, sheltered a small fish that begged for protection. It grew too big for jug, well, lake and sea, and he understood it was Vishnu. The fish warned that within seven days the three worlds would be under water, and told him to load a boat with herbs, seeds and the seven sages, and tie it with the serpent Vasuki to the fish's horn. When the deluge came, Matsya pulled the boat to safety and taught Satyavrata the spiritual science; Satyavrata later became Vaivasvata Manu. Vishnu as Matsya had earlier killed the demon Hayagriva and saved the Vedas.",
             hi: "कृतमाला नदी के तट पर तपस्या करते राजा सत्यव्रत ने शरण माँगने वाली छोटी मछली को आश्रय दिया। वह घड़े, कुएँ, सरोवर और समुद्र के लिए भी बड़ी हो गई, और राजा ने समझा कि यह विष्णु हैं। मछली ने बताया कि सात दिन में तीनों लोक जल में डूब जाएँगे, और नौका में जड़ी-बूटियाँ, बीज और सप्तऋषियों सहित चढ़कर वासुकि से उसे सींग से बाँधने को कहा। प्रलय आने पर मत्स्य ने नौका को खींचकर बचाया और सत्यव्रत को आत्मविद्या पढ़ाई; सत्यव्रत बाद में वैवस्वत मनु हुए। विष्णु ने मत्स्य रूप में पहले दैत्य हयग्रीव का वध करके वेद भी बचाए थे।" },
        src: { en: "Bhagavata Purana, Book 8, ch. 24 (also 1.3.15)", hi: "श्रीमद्भागवत पुराण, स्कन्ध ८, अध्याय २४ (और १.३.१५)" } },
      { t: { en: "Kurma, who bore the churning mountain", hi: "कूर्म अवतार और मन्दर मंथन" },
        d: { en: "To churn the ocean of milk for nectar, gods and demons wrapped the serpent Vasuki around Mandara mountain and pulled both ways. But the mountain had no support and sank into the water. Vishnu entered it as a great tortoise and lifted Mandara onto his back, where it rested like an island while the churning went on. The first thing the ocean gave up was the halahala poison, which Shiva drank to save the worlds.",
             hi: "अमृत के लिए क्षीरसागर के मंथन में देवताओं और असुरों ने मन्दर पर्वत के चारों ओर वासुकि नाग लपेटकर दोनों ओर से खींचा। पर पर्वत को आधार न मिलने से वह जल में डूब गया। विष्णु विशाल कूर्म के रूप में आए और मन्दराचल को अपनी पीठ पर उठा लिया; वह द्वीप की तरह उस पर टिका रहा और मंथन चलता रहा। सागर ने पहले हलाहल विष दिया, जिसे संसार की रक्षा के लिए शिव ने पिया।" },
        src: { en: "Bhagavata Purana, Book 8, ch. 7", hi: "श्रीमद्भागवत पुराण, स्कन्ध ८, अध्याय ७" } },
      { t: { en: "Varaha, who lifted the earth", hi: "वराह अवतार और पृथ्वी का उद्धार" },
        d: { en: "After Brahma's creation began, the earth had gone down into the ocean. As Manu asked where living beings were to dwell, a thumb-sized form came out of Brahma's nostril and grew huge in the sky. Roaring like a mountain, Lord Boar dove into the water, found the earth, lifted it on his white tusks, killed the demon Hiranyaksha who fought him there, and set the earth afloat on the waters again.",
             hi: "ब्रह्मा की सृष्टि के बाद पृथ्वी सागर में डूब गई थी। मनु ने पूछा कि जीव कहाँ रहेंगे, तभी ब्रह्मा की नासिका से अँगूठे जितना छोटा वराहरूप प्रकट हुआ और देखते-देखते आकाश में विशाल हो गया। पर्वत-सी गर्जना करते वराह भगवान जल में कूदे, पृथ्वी को खोजा, श्वेत दंतों पर उठाया, वहाँ लड़ने आए दैत्य हिरण्याक्ष का वध किया, और पृथ्वी को फिर जल पर स्थिर कर दिया।" },
        src: { en: "Bhagavata Purana, Book 3, ch. 13", hi: "श्रीमद्भागवत पुराण, स्कन्ध ३, अध्याय १३" } },
      { t: { en: "Narasimha, the man-lion", hi: "नृसिंह अवतार" },
        d: { en: "Bhagavata Purana 1.3.18 says the Lord appeared as Narasimha and split the body of Hiranyakashipu with his nails. His full story is on his own page.",
             hi: "भागवत पुराण १.३.१८ कहता है कि भगवान नृसिंह के रूप में प्रकट हुए और अपने नखों से हिरण्यकशिपु के शरीर को चीर दिया। उनकी पूरी कथा उनके अपने पृष्ठ पर है।" },
        src: { en: "Bhagavata Purana 1.3.18; full story on the Narasimha page", hi: "श्रीमद्भागवत पुराण १.३.१८; पूरी कथा नृसिंह पृष्ठ पर" },
        href: "/gods/narasimha/" },
      { t: { en: "Vamana, the dwarf", hi: "वामन अवतार" },
        d: { en: "Bhagavata Purana 1.3.19 says the Lord took the form of a dwarf brahmin and visited Bali's sacrifice, asking only three steps of land. His story is told below, in Stories.",
             hi: "भागवत पुराण १.३.१९ कहता है कि भगवान वामन, बटु ब्राह्मण के रूप में, बलि के यज्ञ में पहुँचे और केवल तीन पग भूमि माँगी। उनकी कथा नीचे, कथाओं में, दी है।" },
        src: { en: "Bhagavata Purana 1.3.19; story below", hi: "श्रीमद्भागवत पुराण १.३.१९; कथा नीचे" },
        href: "#stories" },
      { t: { en: "Parashurama, son of Jamadagni", hi: "परशुराम अवतार" },
        d: { en: "When Kartavirya Arjuna's sons killed the sage Jamadagni to avenge their father, Parashurama took up his axe, destroyed Kartavirya's sons at Mahishmati, and then, because oppressive kshatriyas kept troubling the earth, removed the kshatriyas from the face of the earth twenty-one times. He later revived his father by sacrifice; Jamadagni joined the seven sages, and Parashurama lives on Mahendra mountain.",
             hi: "जब कार्तवीर्यार्जुन के पुत्रों ने अपने पिता की हत्या का बदला लेने के लिए ऋषि जमदग्नि का वध कर दिया, तो परशुराम ने अपना फरसा उठाया, माहिष्मती में कार्तवीर्य के पुत्रों का संहार किया, और फिर, क्योंकि उत्पीड़क क्षत्रिय बार-बार पृथ्वी को सताते रहे, क्षत्रियों को पृथ्वी से इक्कीस बार हटाया। बाद में उन्होंने यज्ञ द्वारा अपने पिता को पुनर्जीवित किया; जमदग्नि सप्तऋषियों में सम्मिलित हुए, और परशुराम महेन्द्र पर्वत पर निवास करते हैं।" },
        src: { en: "Bhagavata Purana, Book 9, ch. 16 (also 1.3.20)", hi: "श्रीमद्भागवत पुराण, स्कन्ध ९, अध्याय १६ (और १.३.२०)" } },
      { t: { en: "Rama", hi: "राम अवतार" },
        d: { en: "Bhagavata Purana 1.3.22 says the Lord appeared as King Rama, crossed the ocean with superhuman power and killed Ravana on the far shore. His story is on his own page.",
             hi: "भागवत पुराण १.३.२२ कहता है कि भगवान राजा राम के रूप में प्रकट हुए, अलौकिक शक्ति से समुद्र पार किया और उस पार के राजा रावण का वध किया। उनकी कथा उनके अपने पृष्ठ पर है।" },
        src: { en: "Bhagavata Purana 1.3.22; full story on the Rama page", hi: "श्रीमद्भागवत पुराण १.३.२२; पूरी कथा राम पृष्ठ पर" },
        href: "/gods/rama/" },
      { t: { en: "Krishna", hi: "कृष्ण अवतार" },
        d: { en: "Bhagavata Purana 1.3.23 names Balarama and Krishna together in the Yadu dynasty, removing the burden of the world. Krishna's stories and the Gita are on his own pages.",
             hi: "भागवत पुराण १.३.२३ यदुकुल में बलराम और कृष्ण को एक साथ नाम देता है, जिन्होंने संसार का भार हटाया। कृष्ण की कथाएँ और गीता उनके अपने पृष्ठों पर हैं।" },
        src: { en: "Bhagavata Purana 1.3.23; stories on the Krishna page", hi: "श्रीमद्भागवत पुराण १.३.२३; कथाएँ कृष्ण पृष्ठ पर" },
        href: "/gods/krishna/" },
      { t: { en: "The ninth place: Buddha or Balarama", hi: "नौवाँ स्थान: बुद्ध या बलराम" },
        d: { en: "Bhagavata Purana 1.3.23 names Balarama and Krishna together as the nineteenth and twentieth incarnations in the Yadu dynasty. Verse 1.3.24 then says that at the beginning of Kali-yuga the Lord will appear as Buddha, son of Anjana, in Gaya province. Popular Dashavatara lists place Buddha ninth, while other lists place Balarama there; both names stand on this page so neither tradition is silently dropped.",
             hi: "भागवत पुराण १.३.२३ बलराम और कृष्ण को यदुकुल में उन्नीसवें और बीसवें अवतार बताता है। श्लोक १.३.२४ कहता है कि कलियुग के आरम्भ में भगवान बुद्ध के रूप में, अञ्जना के पुत्र होकर, गया प्रदेश में प्रकट होंगे। प्रचलित दशावतार सूचियों में बुद्ध नौवें स्थान पर हैं, कुछ अन्य सूचियों में बलराम; इसलिए इस पृष्ठ पर दोनों नाम हैं, ताकि कोई परम्परा चुपचाप छूट न जाए।" },
        src: { en: "Bhagavata Purana 1.3.23–24", hi: "श्रीमद्भागवत पुराण १.३.२३–२४" } },
      { t: { en: "Kalki, who is to come", hi: "कल्कि अवतार, जो आने वाले हैं" },
        d: { en: "Bhagavata Purana 1.3.25 says that at the junction of the yugas the Lord will take birth as the Kalki incarnation, son of Vishnuyasha, when almost all the rulers of the earth will have degenerated into plunderers. Kalki has no past story to tell; this card records only what the text says is to come.",
             hi: "भागवत पुराण १.३.२५ कहता है कि युगों के संधि-काल में भगवान कल्कि अवतार के रूप में, विष्णुयशा के पुत्र होकर, जन्म लेंगे, जब पृथ्वी के लगभग सभी शासक लुटेरे बन चुके होंगे। कल्कि की कोई भूतकालीन कथा नहीं है; यह कार्ड केवल वही बताता है जो ग्रन्थ आने वाले के बारे में कहता है।" },
        src: { en: "Bhagavata Purana 1.3.25", hi: "श्रीमद्भागवत पुराण १.३.२५" } }
    ]
  },
  krishna: {
    color: "#1e3a8a", color2: "#22d3ee", glyph: "कृ",
    about: { en: "The eighth avatar of Vishnu: the butter-stealing child of Gokul, the flute-player of Vrindavan, and the friend and charioteer who taught Arjuna the Bhagavad Gita.",
             hi: "विष्णु के आठवें अवतार, गोकुल के माखनचोर, वृन्दावन के बंसीवाले, और वह सखा-सारथी जिन्होंने अर्जुन को भगवद्गीता का उपदेश दिया।" },
    look: [
      { k: { en: "Holds", hi: "धारण" }, v: { en: "Flute; peacock feather in his crown; yellow pitambar", hi: "बाँसुरी; मुकुट में मोरपंख; पीताम्बर" } },
      { k: { en: "Beloved", hi: "प्रिया / पत्नी" }, v: { en: "Radha; Rukmini", hi: "राधा; रुक्मिणी" } },
      { k: { en: "Places", hi: "धाम" }, v: { en: "Mathura, Vrindavan, Dwarka", hi: "मथुरा, वृन्दावन, द्वारका" } }
    ],
    day: { en: "Wednesday (in some traditions)", hi: "बुधवार (कुछ परम्पराओं में)" },
    festivals: [{ en: "Janmashtami", hi: "जन्माष्टमी" }, { en: "Holi", hi: "होली" }, { en: "Govardhan Puja", hi: "गोवर्धन पूजा" }, { en: "Gita Jayanti", hi: "गीता जयन्ती" }],
    offerings: { en: "Makhan-mishri, tulsi, milk sweets, flute", hi: "माखन-मिश्री, तुलसी, दूध की मिठाई, बाँसुरी" },
    stories: [
      { t: { en: "Damodara, tied with a rope", hi: "दामोदर लीला" },
        d: { en: "Yashoda caught little Krishna breaking a butter pot and tried to tie him to a mortar, but every rope she brought fell two fingers short. Only when she was exhausted did he let himself be bound, and so he is called Damodara, ‘the one with a rope around his belly’.",
             hi: "यशोदा ने नन्हे कृष्ण को दही का मटका फोड़ते पकड़ा और ऊखल से बाँधना चाहा, पर हर रस्सी दो अंगुल छोटी पड़ गई। माँ के थक जाने पर ही उन्होंने स्वयं को बँधने दिया, इसीलिए वे ‘दामोदर’ कहलाए, जिनके उदर पर रस्सी बँधी।" },
        src: { en: "Bhagavata Purana, Book 10, ch. 9", hi: "श्रीमद्भागवत पुराण, स्कन्ध १०, अध्याय ९" } },
      { t: { en: "Lifting Govardhan", hi: "गोवर्धन धारण" },
        d: { en: "Krishna persuaded the people of Vraja to worship Govardhan hill instead of Indra. The angry Indra sent seven days of storm. Krishna lifted the whole hill on his little finger and sheltered every family and cow beneath it until Indra gave up.",
             hi: "कृष्ण ने व्रजवासियों को इन्द्र के बदले गोवर्धन पर्वत की पूजा के लिए मनाया। क्रोधित इन्द्र ने सात दिन तक मूसलाधार वर्षा कराई। कृष्ण ने पूरा पर्वत अपनी छोटी अंगुली पर उठा लिया और सब परिवारों और गायों को उसके नीचे शरण दी, जब तक इन्द्र ने हार न मान ली।" },
        src: { en: "Bhagavata Purana, Book 10, ch. 24–25", hi: "श्रीमद्भागवत पुराण, स्कन्ध १०, अध्याय २४–२५" } },
      { t: { en: "The song on the battlefield", hi: "रणभूमि में गीता" },
        d: { en: "At Kurukshetra, seeing his teachers and kinsmen on the other side, Arjuna put down his bow. His charioteer Krishna answered with the Bhagavad Gita, teaching duty without attachment, the undying Self and devotion, and finally revealed his universal form.",
             hi: "कुरुक्षेत्र में सामने अपने गुरुओं और स्वजनों को देखकर अर्जुन ने धनुष रख दिया। सारथी कृष्ण ने उसके विषाद का उत्तर भगवद्गीता से दिया, अनासक्त कर्म, अविनाशी आत्मा और भक्ति, और अन्त में अपना विश्वरूप दिखाया।" },
        src: { en: "Mahabharata, Bhishma Parva, ch. 25–42", hi: "महाभारत, भीष्म पर्व, अध्याय २५–४२" } }
    ]
  },
  rama: {
    color: "#15803d", color2: "#fbbf24", glyph: "रा",
    about: { en: "Prince of Ayodhya and seventh avatar of Vishnu, the ideal of dharma, called Maryada Purushottam. His story is the Ramayana, told by Valmiki in Sanskrit and by Tulsidas in Awadhi.",
             hi: "अयोध्या के राजकुमार और विष्णु के सातवें अवतार, धर्म के आदर्श, मर्यादा पुरुषोत्तम। उनकी कथा रामायण है, जिसे वाल्मीकि ने संस्कृत में और तुलसीदास ने अवधी में कहा।" },
    look: [
      { k: { en: "Holds", hi: "धारण" }, v: { en: "The bow Kodanda and arrows", hi: "कोदण्ड धनुष और बाण" } },
      { k: { en: "Consort", hi: "पत्नी" }, v: { en: "Sita", hi: "सीता" } },
      { k: { en: "With him", hi: "साथ में" }, v: { en: "Lakshmana, and Hanuman at his feet", hi: "लक्ष्मण, और चरणों में हनुमान" } },
      { k: { en: "Abode", hi: "धाम" }, v: { en: "Ayodhya", hi: "अयोध्या" } }
    ],
    day: { en: "—", hi: "—" },
    festivals: [{ en: "Ram Navami", hi: "रामनवमी" }, { en: "Vijayadashami (Dussehra)", hi: "विजयादशमी (दशहरा)" }, { en: "Diwali, for his return to Ayodhya", hi: "दीपावली, अयोध्या वापसी" }],
    offerings: { en: "Tulsi, fruits, panchamrit; writing ‘Ram’ (Ram-naam lekhan)", hi: "तुलसी, फल, पंचामृत; राम-नाम लेखन" },
    stories: [
      { t: { en: "Shabari’s wait", hi: "शबरी की प्रतीक्षा" },
        d: { en: "The forest-dwelling ascetic Shabari, disciple of sage Matanga, waited years for Rama, gathering fruits every day. When at last he came she welcomed and fed him; Rama honoured her devotion above all learning. (The famous detail that she tasted each berry first comes from later devotional retellings.)",
             hi: "मतंग ऋषि की शिष्या, वनवासिनी शबरी वर्षों तक प्रतिदिन फल चुनकर श्रीराम की प्रतीक्षा करती रहीं। अन्त में राम आए तो उन्होंने आदर से उन्हें फल खिलाए; राम ने उनकी भक्ति को सब विद्या से ऊपर माना। (जूठे बेर का प्रसंग बाद की भक्ति-परम्परा में आता है।)" },
        src: { en: "Valmiki Ramayana, Aranya Kanda; Ramcharitmanas, Aranya Kanda", hi: "वाल्मीकि रामायण, अरण्यकाण्ड; रामचरितमानस, अरण्यकाण्ड" } },
      { t: { en: "The bridge of stones", hi: "रामसेतु" },
        d: { en: "To reach Lanka, the vanara engineer Nala led the army in building a bridge across the sea from rocks and trees in five days. In popular tradition, stones bearing Rama’s name floated.",
             hi: "लंका पहुँचने के लिए वानर शिल्पी नल के नेतृत्व में सेना ने पाँच दिनों में चट्टानों और वृक्षों से समुद्र पर सेतु बनाया। लोक-परम्परा में राम-नाम लिखे पत्थर तैरने लगे।" },
        src: { en: "Valmiki Ramayana, Yuddha Kanda", hi: "वाल्मीकि रामायण, युद्धकाण्ड" } }
    ]
  },
  hanuman: {
    color: "#dc2626", color2: "#fb923c", glyph: "ह",
    about: { en: "Son of the Wind and Anjana, and Rama’s greatest devotee, known for strength, wisdom and humility. Believed to be chiranjeevi (immortal), present wherever Rama’s name is sung.",
             hi: "पवनपुत्र, अंजनीनन्दन, श्रीराम के परम भक्त, बल, बुद्धि और विनम्रता एक साथ। चिरंजीवी माने जाते हैं, जहाँ भी राम-नाम गाया जाए वहाँ उपस्थित।" },
    look: [
      { k: { en: "Holds", hi: "धारण" }, v: { en: "Mace (gada); often carrying the Dronagiri mountain", hi: "गदा; प्रायः द्रोणगिरि पर्वत उठाए हुए" } },
      { k: { en: "Parents", hi: "माता-पिता" }, v: { en: "Anjana and Kesari; spiritual son of Vayu", hi: "अंजना और केसरी; पवनदेव के पुत्र" } },
      { k: { en: "Colour", hi: "वर्ण" }, v: { en: "Orange sindoor", hi: "केसरिया सिन्दूर" } }
    ],
    day: { en: "Tuesday and Saturday", hi: "मंगलवार और शनिवार" },
    festivals: [{ en: "Hanuman Jayanti", hi: "हनुमान जयन्ती" }],
    offerings: { en: "Sindoor with jasmine oil, boondi laddoo, red flowers, betel leaf", hi: "चमेली के तेल में सिन्दूर (चोला), बूँदी के लड्डू, लाल पुष्प, पान" },
    stories: [
      { t: { en: "The sun as a fruit", hi: "सूर्य को फल समझना" },
        d: { en: "As a newborn, Hanuman saw the rising sun and leapt into the sky to eat it, thinking it a ripe fruit. Indra struck him on the jaw (hanu) with his thunderbolt, hence the name Hanuman. The angry Wind withdrew from the world until the gods blessed the child with boons.",
             hi: "जन्म के कुछ समय बाद हनुमानजी ने उगते सूर्य को पका फल समझा और उसे खाने आकाश में कूद पड़े। इन्द्र ने वज्र से उनकी हनु (ठोड़ी) पर प्रहार किया, इसीलिए नाम हनुमान पड़ा। क्रोधित पवनदेव ने संसार से वायु रोक ली, तब देवताओं ने बालक को अनेक वर दिए।" },
        src: { en: "Valmiki Ramayana, Kishkindha Kanda (Jambavan’s account)", hi: "वाल्मीकि रामायण, किष्किन्धाकाण्ड (जाम्बवान का वर्णन)" } },
      { t: { en: "The leap to Lanka", hi: "समुद्र-लंघन" },
        d: { en: "Reminded of his forgotten powers by Jambavan, Hanuman grew huge on Mount Mahendra and leapt a hundred yojanas across the sea, found Sita in the Ashoka grove, gave her Rama’s ring, and set Lanka ablaze with his burning tail.",
             hi: "जाम्बवान के स्मरण कराने पर हनुमानजी महेन्द्र पर्वत पर विशाल हुए और सौ योजन समुद्र लाँघ गए। अशोक वाटिका में सीताजी को ढूँढ़कर उन्हें राम की मुद्रिका दी और अपनी जलती पूँछ से लंका जला दी।" },
        src: { en: "Valmiki Ramayana, Sundara Kanda", hi: "वाल्मीकि रामायण, सुन्दरकाण्ड" } },
      { t: { en: "The mountain of herbs", hi: "संजीवनी" },
        d: { en: "When Lakshmana fell, the physician Sushena named healing herbs on a Himalayan mountain. Unable to tell the herbs apart, Hanuman carried the whole peak to Lanka before dawn.",
             hi: "लक्ष्मण के मूर्छित होने पर वैद्य सुषेण ने हिमालय के एक पर्वत पर उगनेवाली औषधियाँ बताईं। औषधि पहचान न पाने पर हनुमानजी पूरा शिखर ही उठाकर भोर से पहले लंका ले आए।" },
        src: { en: "Valmiki Ramayana, Yuddha Kanda", hi: "वाल्मीकि रामायण, युद्धकाण्ड" } }
    ]
  },
  lakshmi: {
    color: "#db2777", color2: "#fbbf24", glyph: "ल",
    about: { en: "Goddess of prosperity, beauty and good fortune, consort of Vishnu. She rose from the churning ocean seated on a lotus, and is worshipped in eight forms as Ashta-Lakshmi.",
             hi: "समृद्धि, सौन्दर्य और सौभाग्य की देवी, विष्णुप्रिया। वे समुद्र-मन्थन से कमल पर विराजमान प्रकट हुईं, और अष्टलक्ष्मी के आठ रूपों में पूजी जाती हैं।" },
    look: [
      { k: { en: "Seat", hi: "आसन" }, v: { en: "A pink lotus; elephants pour water over her (Gaja-Lakshmi)", hi: "गुलाबी कमल; गज उन पर जल-अभिषेक करते हैं (गजलक्ष्मी)" } },
      { k: { en: "Vahana", hi: "वाहन" }, v: { en: "Owl (in eastern India)", hi: "उल्लू (पूर्वी भारत में)" } },
      { k: { en: "Consort", hi: "पति" }, v: { en: "Vishnu", hi: "विष्णु" } }
    ],
    day: { en: "Friday", hi: "शुक्रवार" },
    festivals: [{ en: "Diwali Lakshmi Puja", hi: "दीपावली लक्ष्मी पूजा" }, { en: "Sharad Purnima (Kojagari)", hi: "शरद पूर्णिमा (कोजागरी)" }, { en: "Varalakshmi Vratam", hi: "वरलक्ष्मी व्रत" }],
    offerings: { en: "Lotus, kheer, rice, coins, a clean and lit home", hi: "कमल, खीर, अक्षत, सिक्के, स्वच्छ और प्रकाशित घर" },
    stories: [
      { t: { en: "Born of the ocean", hi: "समुद्र से प्राकट्य" },
        d: { en: "Among the treasures that rose from the churning of the ocean came Shri herself, radiant on a lotus. The elephants of the quarters bathed her, the ocean gave her garments and jewels, and she chose Vishnu, placing the garland of victory around his neck.",
             hi: "समुद्र-मन्थन से निकले रत्नों के बीच स्वयं श्री कमल पर दीप्तिमान प्रकट हुईं। दिग्गजों ने उनका अभिषेक किया, समुद्र ने वस्त्र और आभूषण दिए, और उन्होंने विष्णु का वरण कर उनके गले में वरमाला डाली।" },
        src: { en: "Bhagavata Purana, Book 8, ch. 8", hi: "श्रीमद्भागवत पुराण, स्कन्ध ८, अध्याय ८" } },
      { t: { en: "When Lakshmi left Indra", hi: "जब लक्ष्मी ने इन्द्र को छोड़ा" },
        d: { en: "Durvasa came upon a fragrant garland culled from the trees of heaven. When Indra passed on his elephant Airavata, the sage threw the garland to him. Indra hung it on the elephant's brow, and the elephant drew it down with his trunk and threw it on the ground. Durvasa cursed him: the garland was the dwelling of Shri, and for setting it aside his rule over the three worlds would fall. With Shri gone the gods lost strength and were oppressed by the Danavas, until Vishnu counselled the churning of the ocean, from which Shri rose again.",
             hi: "दुर्वासा को स्वर्गीय वृक्षों के सुगन्धित फूलों की माला मिली थी। जब इन्द्र अपने हाथी ऐरावत पर आए, तो ऋषि ने माला उन्हें फेंक दी। इन्द्र ने उसे हाथी के माथे पर टाँग दिया, और हाथी ने सूँड़ से खींचकर नीचे गिरा दिया। दुर्वासा ने शाप दिया: यह माला श्री का निवास थी, और इसका अनादर करने से इन्द्र का तीनों लोकों का राज्य नष्ट होगा। श्री के जाने से देवता निर्बल हो गए और दानवों ने उन्हें दबाया, तब विष्णु ने समुद्र-मन्थन का उपाय बताया, जिससे श्री फिर प्रकट हुईं।" },
        src: { en: "Vishnu Purana, Book 1, ch. 9", hi: "विष्णु पुराण, प्रथम अंश, अध्याय ९" } }
    ],
    forms: { en: ["Adi Lakshmi", "Dhana Lakshmi (wealth)", "Dhanya Lakshmi (grain)", "Gaja Lakshmi", "Santana Lakshmi (children)", "Veera Lakshmi (courage)", "Vijaya Lakshmi (victory)", "Vidya Lakshmi (knowledge)"],
             hi: ["आदि लक्ष्मी", "धन लक्ष्मी", "धान्य लक्ष्मी", "गज लक्ष्मी", "सन्तान लक्ष्मी", "वीर लक्ष्मी", "विजय लक्ष्मी", "विद्या लक्ष्मी"] }
  },
  durga: {
    color: "#b91c1c", color2: "#f59e0b", glyph: "दु",
    about: { en: "The invincible Mother, born from the combined radiance of all the gods to destroy the buffalo-demon Mahishasura. Worshipped in nine forms over the nine nights of Navratri.",
             hi: "अजेय माँ, जो महिषासुर का वध करने के लिए सब देवताओं के सम्मिलित तेज से प्रकट हुईं। नवरात्रि की नौ रातों में नौ रूपों में पूजी जाती हैं।" },
    look: [
      { k: { en: "Vahana", hi: "वाहन" }, v: { en: "Lion (or tiger)", hi: "सिंह (या व्याघ्र)" } },
      { k: { en: "Holds", hi: "धारण" }, v: { en: "Trident from Shiva, discus from Vishnu, thunderbolt from Indra, bow, sword, conch and lotus: the gods’ own weapons", hi: "शिव का त्रिशूल, विष्णु का चक्र, इन्द्र का वज्र, धनुष, खड्ग, शंख, कमल, देवताओं के ही अस्त्र" } },
      { k: { en: "Abode", hi: "धाम" }, v: { en: "The Vindhya and Himalaya mountains", hi: "विन्ध्याचल और हिमालय" } }
    ],
    day: { en: "Friday / Tuesday", hi: "शुक्रवार / मंगलवार" },
    festivals: [{ en: "Sharad & Chaitra Navratri", hi: "शारदीय व चैत्र नवरात्रि" }, { en: "Durga Puja", hi: "दुर्गा पूजा" }, { en: "Vijayadashami", hi: "विजयादशमी" }],
    offerings: { en: "Red chunari, red hibiscus, coconut, halwa-chana for kanya pujan", hi: "लाल चुनरी, लाल गुड़हल, नारियल, कन्या पूजन के लिए हलवा-चना" },
    stories: [
      { t: { en: "Born of the gods’ fire", hi: "देवताओं के तेज से जन्म" },
        d: { en: "Mahishasura had driven the gods from heaven. Their anger poured out as light from Brahma, Vishnu, Shiva and all the gods, merging into one blazing Goddess. Each gave her his weapon; Himavan gave the lion. She destroyed Mahishasura’s armies and finally the demon himself as he emerged from his buffalo form.",
             hi: "महिषासुर ने देवताओं को स्वर्ग से निकाल दिया था। उनके क्रोध से ब्रह्मा, विष्णु, शिव और सब देवताओं के मुख से तेज निकला और एक ज्योतिर्मयी देवी के रूप में एक हो गया। हर देवता ने अपना अस्त्र दिया; हिमवान ने सिंह दिया। देवी ने महिषासुर की सेना और अन्त में भैंसे के रूप से निकलते महिषासुर का संहार किया।" },
        src: { en: "Devi Mahatmya (Markandeya Purana), ch. 2–3", hi: "देवी माहात्म्य (मार्कण्डेय पुराण), अध्याय २–३" } },
      { t: { en: "Raktabija", hi: "रक्तबीज" },
        d: { en: "The demon Raktabija had a boon: every drop of his blood that touched the ground became another Raktabija. Kali spread her tongue across the battlefield and drank every drop, until he fell.",
             hi: "रक्तबीज को वर था कि उसके रक्त की हर बूँद भूमि पर गिरते ही नया रक्तबीज बन जाएगी। काली ने रणभूमि में अपनी जिह्वा फैलाकर हर बूँद पी ली, जब तक वह गिर न पड़ा।" },
        src: { en: "Devi Mahatmya, ch. 8", hi: "देवी माहात्म्य, अध्याय ८" } },
      { t: { en: "Shumbha, the last asura", hi: "शुम्भ का वध" },
        d: { en: "Shumbha and Nishumbha had driven the gods from heaven. When Nishumbha fell, Shumbha accused the Goddess of fighting with the strength of others. She answered: 'I am alone here; who is second to me?' The Shaktis, Brahmani and the rest, entered her body, leaving Ambika alone. The two fought with weapons and then hand to hand, and she killed Shumbha with her spear.",
             hi: "शुम्भ और निशुम्भ ने देवताओं को स्वर्ग से निकाल दिया था। निशुम्भ के गिरने पर शुम्भ ने देवी पर आरोप लगाया कि वे दूसरों के बल पर लड़ रही हैं। देवी ने उत्तर दिया: ‘मैं यहाँ अकेली हूँ; मेरा दूसरा कौन है?’ ब्रह्माणी आदि शक्तियाँ उनके शरीर में समा गईं और अम्बिका अकेली रह गईं। दोनों शस्त्रों से और फिर हाथों से लड़े, और देवी ने शूल से शुम्भ का वध किया।" },
        src: { en: "Devi Mahatmya, ch. 10", hi: "देवी माहात्म्य, अध्याय १०" } }
    ],
    forms: { en: ["Shailaputri", "Brahmacharini", "Chandraghanta", "Kushmanda", "Skandamata", "Katyayani", "Kalaratri", "Mahagauri", "Siddhidatri"],
             hi: ["शैलपुत्री", "ब्रह्मचारिणी", "चन्द्रघण्टा", "कूष्माण्डा", "स्कन्दमाता", "कात्यायनी", "कालरात्रि", "महागौरी", "सिद्धिदात्री"] }
  },
  saraswati: {
    color: "#ca8a04", color2: "#fde68a", glyph: "स",
    about: { en: "Goddess of knowledge, music, art and speech. In the Rigveda she is a mighty river; later she becomes Vak, the Word itself, seated on a white lotus with the veena.",
             hi: "ज्ञान, संगीत, कला और वाणी की देवी। ऋग्वेद में वे एक महान नदी हैं; बाद में वे स्वयं वाक्, शब्द, बनकर श्वेत कमल पर वीणा लिए विराजती हैं।" },
    look: [
      { k: { en: "Vahana", hi: "वाहन" }, v: { en: "Swan (hamsa); sometimes peacock", hi: "हंस; कभी मयूर" } },
      { k: { en: "Holds", hi: "धारण" }, v: { en: "Veena, book (the Vedas), crystal mala, water pot", hi: "वीणा, पुस्तक (वेद), स्फटिक माला, कमण्डलु" } },
      { k: { en: "Consort", hi: "पति" }, v: { en: "Brahma", hi: "ब्रह्मा" } }
    ],
    day: { en: "Thursday (in some traditions)", hi: "गुरुवार (कुछ परम्पराओं में)" },
    festivals: [{ en: "Vasant Panchami", hi: "वसन्त पंचमी" }, { en: "Saraswati Puja on Navratri’s 7th–9th days (south India)", hi: "नवरात्रि के ७वें–९वें दिन सरस्वती पूजा (दक्षिण भारत)" }],
    offerings: { en: "White and yellow flowers, yellow sweets; books and instruments placed before her", hi: "श्वेत और पीले पुष्प, पीली मिठाई; पुस्तकें और वाद्य उनके सामने रखे जाते हैं" },
    stories: [
      { t: { en: "The river that became the Word", hi: "नदी से वाग्देवी" },
        d: { en: "The Rigveda praises Sarasvati as ‘best of mothers, best of rivers, best of goddesses’ (2.41.16). The river along which the Vedic rishis chanted came to be revered as the goddess of the chants themselves, of speech, learning and inspiration.",
             hi: "ऋग्वेद सरस्वती की स्तुति ‘अम्बितमे नदीतमे देवितमे’, माताओं, नदियों और देवियों में श्रेष्ठ, कहकर करता है (२.४१.१६)। जिस नदी के तट पर वैदिक ऋषि मन्त्र गाते थे, वही आगे चलकर स्वयं उन मन्त्रों की, वाणी, विद्या और प्रेरणा की, देवी के रूप में पूजित हुई।" },
        src: { en: "Rigveda 2.41.16; 6.61", hi: "ऋग्वेद २.४१.१६; ६.६१" } }
    ]
  },
  kali: {
    color: "#111827", color2: "#ef4444", glyph: "का",
    about: { en: "The dark, fierce form of the Mother who destroys evil and ego; her name means time (kala). Terrifying to demons and tender to devotees, and especially worshipped in Bengal.",
             hi: "माँ का श्याम, उग्र रूप जो बुराई और अहंकार का नाश करता है, स्वयं काल। असुरों के लिए भयंकर, भक्तों के लिए वात्सल्यमयी, विशेषकर बंगाल में।" },
    look: [
      { k: { en: "Holds", hi: "धारण" }, v: { en: "Sword and a severed head; gestures of fearlessness and boon", hi: "खड्ग और कटा मुण्ड; अभय और वर मुद्रा" } },
      { k: { en: "Wears", hi: "धारण" }, v: { en: "Garland of heads, skirt of arms", hi: "मुण्डमाला, भुजाओं की करधनी" } },
      { k: { en: "Consort", hi: "पति" }, v: { en: "Shiva (Mahakala)", hi: "शिव (महाकाल)" } }
    ],
    day: { en: "Saturday / Tuesday", hi: "शनिवार / मंगलवार" },
    festivals: [{ en: "Kali Puja (Diwali night, Bengal)", hi: "काली पूजा (दीपावली की रात, बंगाल)" }],
    offerings: { en: "Red hibiscus garland, sweets, lamps", hi: "लाल गुड़हल की माला, मिठाई, दीप" },
    stories: [
      { t: { en: "Chamunda", hi: "चामुण्डा" },
        d: { en: "When the generals Chanda and Munda attacked the Goddess, her face darkened with anger and Kali sprang from her forehead, gaunt and roaring, wearing a garland of skulls. She slew both, and the Goddess named her Chamunda.",
             hi: "जब चण्ड और मुण्ड ने देवी पर आक्रमण किया तो क्रोध से उनका मुख श्याम हो गया और उनके ललाट से काली प्रकट हुईं, कृशकाय, गर्जन करती, मुण्डमाला पहने। उन्होंने दोनों का वध किया और देवी ने उन्हें चामुण्डा नाम दिया।" },
        src: { en: "Devi Mahatmya, ch. 7", hi: "देवी माहात्म्य, अध्याय ७" } },
      { t: { en: "The Goddess deludes Madhu and Kaitabha", hi: "देवी ने मधु और कैटभ को मोहा" },
        d: { en: "At the end of a kalpa, two asuras born from the ear-wax of the sleeping Vishnu rose to kill Brahma on his lotus. Brahma praised the Goddess Yoganidra, dwelling in Vishnu's eyes, to wake him and delude the two. She went to Vishnu, he woke, and fought them for five thousand years with his arms alone. Deluded by the Goddess's Mahamaya, the asuras offered him a boon. Vishnu asked only that they be slain by him. Seeing the whole world covered with water, they begged to be killed where the earth was not flooded; Vishnu laid them across his lap and cut off their heads with his discus.",
             hi: "कल्प के अन्त में, सोते हुए विष्णु के कर्णमल से उत्पन्न दो असुर कमल पर स्थित ब्रह्मा को मारने उठे। ब्रह्मा ने विष्णु के नेत्रों में स्थित योगनिद्रा देवी की स्तुति की, ताकि वे विष्णु को जगाएँ और दोनों को मोहें। देवी विष्णु के पास गईं, वे जागे, और पाँच हज़ार वर्ष तक केवल भुजाओं से दोनों से लड़े। देवी की महामाया से मोहित असुरों ने वर देने को कहा। विष्णु ने केवल यही माँगा कि वे उनके हाथों मारे जाएँ। सारा जगत जल से ढका देखकर उन्होंने कहा कि जहाँ भूमि जल में न डूबी हो वहाँ मारें; विष्णु ने उन्हें अपनी गोद पर रखकर चक्र से उनके सिर काट दिए।" },
        src: { en: "Devi Mahatmya, ch. 1", hi: "देवी माहात्म्य, अध्याय १" } }
    ]
  },
  surya: {
    color: "#d97706", color2: "#fde047", glyph: "सू",
    about: { en: "The Sun, the visible god and source of light, life and time, worshipped since the Rigveda with the Gayatri and with water offered at dawn.",
             hi: "सूर्य, प्रत्यक्ष देवता, प्रकाश, जीवन और काल के स्रोत, ऋग्वेद काल से गायत्री और प्रातःकालीन अर्घ्य से पूजित।" },
    look: [
      { k: { en: "Chariot", hi: "रथ" }, v: { en: "One wheel, seven horses, driven by Aruna", hi: "एक चक्र, सात अश्व, सारथी अरुण" } },
      { k: { en: "Holds", hi: "धारण" }, v: { en: "Two lotuses", hi: "दो कमल" } },
      { k: { en: "Family", hi: "परिवार" }, v: { en: "Consorts Sanjna and Chhaya; children include Yama, Yamuna, Shani and Karna", hi: "पत्नियाँ संज्ञा और छाया; सन्तानों में यम, यमुना, शनि और कर्ण" } }
    ],
    day: { en: "Sunday", hi: "रविवार" },
    festivals: [{ en: "Makar Sankranti", hi: "मकर संक्रान्ति" }, { en: "Chhath", hi: "छठ" }, { en: "Ratha Saptami", hi: "रथ सप्तमी" }],
    offerings: { en: "Water arghya at sunrise, red flowers, jaggery, wheat", hi: "सूर्योदय पर जल-अर्घ्य, लाल पुष्प, गुड़, गेहूँ" },
    stories: [
      { t: { en: "Agastya’s secret", hi: "अगस्त्य का उपदेश" },
        d: { en: "Exhausted before the final battle with Ravana, Rama stood lost in thought. Sage Agastya came to the battlefield and taught him the Aditya Hridayam, praising the Sun as all the gods in one. Rama recited it three times, regained his strength and won.",
             hi: "रावण से अन्तिम युद्ध से पहले थके हुए राम चिन्ता में खड़े थे। महर्षि अगस्त्य रणभूमि में आए और उन्हें आदित्यहृदय सिखाया, जिसमें सूर्य को सब देवताओं का स्वरूप कहा गया है। राम ने तीन बार उसका जप किया, बल पाया और विजयी हुए।" },
        src: { en: "Valmiki Ramayana, Yuddha Kanda", hi: "वाल्मीकि रामायण, युद्धकाण्ड" } },
      { t: { en: "The first hearer of the Gita", hi: "गीता के प्रथम श्रोता" },
        d: { en: "Krishna says in the Gita that he taught this imperishable yoga to Vivasvan, the Sun. Vivasvan spoke it to Manu, and Manu to Ikshvaku. Lost over the long ages that followed, he says, he teaches that same ancient yoga again to Arjuna.",
             hi: "कृष्ण गीता में कहते हैं कि उन्होंने यह अविनाशी योग विवस्वान (सूर्य) को बताया था। विवस्वान ने मनु से कहा, मनु ने इक्ष्वाकु से। लम्बे काल में वह ज्ञान लुप्त हो गया, इसलिए कृष्ण कहते हैं कि वही पुरातन योग वे अर्जुन को फिर बता रहे हैं।" },
        src: { en: "Bhagavad Gita 4.1–3", hi: "भगवद्गीता ४.१–३" } }
    ]
  },
  gayatri: {
    color: "#c2410c", color2: "#fcd34d", glyph: "गा",
    about: { en: "The Gayatri mantra personified as Vedamata, mother of the Vedas. The mantra (Rigveda 3.62.10) was seen by sage Vishvamitra and is recited at the three sandhyas.",
             hi: "गायत्री मन्त्र का साकार रूप, वेदमाता। यह मन्त्र (ऋग्वेद ३.६२.१०) विश्वामित्र ऋषि ने देखा था और तीनों सन्ध्याओं में जपा जाता है।" },
    look: [
      { k: { en: "Form", hi: "रूप" }, v: { en: "Five faces, ten arms, seated on a lotus", hi: "पाँच मुख, दस भुजाएँ, कमलासन" } },
      { k: { en: "Vahana", hi: "वाहन" }, v: { en: "Swan", hi: "हंस" } }
    ],
    day: { en: "Daily, at sunrise, noon and sunset", hi: "प्रतिदिन, प्रातः, मध्याह्न, सायं" },
    festivals: [{ en: "Gayatri Jayanti", hi: "गायत्री जयन्ती" }],
    offerings: { en: "Water arghya, yellow flowers, japa on a mala", hi: "जल-अर्घ्य, पीले पुष्प, माला पर जप" },
    stories: [
      { t: { en: "The king who became a seer", hi: "राजर्षि से ब्रह्मर्षि" },
        d: { en: "Vishvamitra was born a king. After his clash with sage Vasishtha he gave up his throne for fierce penance, and was finally acknowledged a brahmarshi. The Gayatri is the mantra of the third mandala of the Rigveda, the mandala of the Vishvamitra family.",
             hi: "विश्वामित्र जन्म से राजा थे। वसिष्ठ ऋषि से संघर्ष के बाद उन्होंने राज्य छोड़कर कठोर तप किया और अन्ततः ब्रह्मर्षि माने गए। गायत्री ऋग्वेद के तीसरे मण्डल का मन्त्र है, जो विश्वामित्र कुल का मण्डल है।" },
        src: { en: "Valmiki Ramayana, Bala Kanda; Rigveda, Mandala 3", hi: "वाल्मीकि रामायण, बालकाण्ड; ऋग्वेद, मण्डल ३" } }
    ]
  },
  kartikeya: {
    color: "#be123c", color2: "#22c55e", glyph: "का",
    about: { en: "Skanda, Murugan, Subrahmanya: the young commander of the gods’ army, son of Shiva and Parvati. Especially worshipped in Tamil Nadu, where his six great shrines stand.",
             hi: "स्कन्द, मुरुगन, सुब्रह्मण्य, देवसेना के युवा सेनापति, शिव-पार्वती के पुत्र। तमिलनाडु में विशेष रूप से प्रिय, जहाँ उनके छह प्रमुख धाम हैं।" },
    look: [
      { k: { en: "Vahana", hi: "वाहन" }, v: { en: "Peacock (Paravani)", hi: "मयूर (परवाणी)" } },
      { k: { en: "Holds", hi: "धारण" }, v: { en: "The Vel (spear) given by Parvati", hi: "पार्वती द्वारा दिया गया वेल (शक्ति)" } },
      { k: { en: "Consorts", hi: "पत्नियाँ" }, v: { en: "Valli and Devasena", hi: "वल्ली और देवसेना" } },
      { k: { en: "Form", hi: "रूप" }, v: { en: "Six faces (Shanmukha)", hi: "छह मुख (षण्मुख)" } }
    ],
    day: { en: "Tuesday", hi: "मंगलवार" },
    festivals: [{ en: "Skanda Shashti", hi: "स्कन्द षष्ठी" }, { en: "Thaipusam", hi: "थाईपूसम" }],
    offerings: { en: "Kavadi, milk, red flowers, panchamritam", hi: "कावड़ी, दूध, लाल पुष्प, पंचामृत" },
    stories: [
      { t: { en: "Born to defeat Taraka", hi: "तारकासुर-वध के लिए जन्म" },
        d: { en: "The demon Taraka could be killed only by a son of Shiva. Shiva’s fiery seed was carried by Agni and Ganga to a forest of reeds (sharavana), where the child was born and nursed by the six Krittika stars, so he grew six faces and is called Kartikeya. Still a youth, he led the gods and slew Taraka.",
             hi: "तारकासुर का वध केवल शिवपुत्र कर सकता था। शिव के तेज को अग्नि और गंगा ने सरकण्डों के वन (शरवण) तक पहुँचाया, जहाँ बालक जन्मा और छह कृत्तिकाओं ने उसका पालन किया, इसलिए वह षण्मुख और कार्तिकेय कहलाया। किशोरावस्था में ही उसने देवसेना का नेतृत्व कर तारक का वध किया।" },
        src: { en: "Shiva Purana, Rudra Samhita; Kalidasa’s Kumarasambhava", hi: "शिव पुराण, रुद्र संहिता; कालिदास का कुमारसम्भव" } }
    ]
  },
  narasimha: {
    color: "#b45309", color2: "#f97316", glyph: "नृ",
    about: { en: "The man-lion avatar of Vishnu, who burst from a pillar to protect the child-devotee Prahlada. The protector of those who take refuge.",
             hi: "विष्णु का नरसिंह अवतार, जो बालभक्त प्रह्लाद की रक्षा के लिए खम्भे से प्रकट हुए, शरणागतों के उग्र रक्षक।" },
    look: [
      { k: { en: "Form", hi: "रूप" }, v: { en: "Lion’s head and claws on a human body", hi: "मानव शरीर पर सिंह का मुख और नख" } },
      { k: { en: "Consort", hi: "पत्नी" }, v: { en: "Lakshmi (as Lakshmi-Narasimha)", hi: "लक्ष्मी (लक्ष्मी-नृसिंह)" } }
    ],
    day: { en: "—", hi: "—" },
    festivals: [{ en: "Narasimha Jayanti", hi: "नृसिंह जयन्ती" }, { en: "Holi (Holika Dahan recalls Prahlada)", hi: "होली (होलिका दहन प्रह्लाद की स्मृति)" }],
    offerings: { en: "Panakam (jaggery water), tulsi", hi: "पानकम (गुड़ का शरबत), तुलसी" },
    stories: [
      { t: { en: "Neither man nor beast", hi: "न नर, न पशु" },
        d: { en: "Hiranyakashipu had a boon that he could be killed by neither man nor beast, by day nor night, indoors nor outdoors, on earth nor in the sky, by no weapon. When he struck a pillar mocking his son Prahlada’s faith, Vishnu burst out as Narasimha, half man and half lion, and at dusk, on the threshold, held him on his lap and tore him with his claws.",
             hi: "हिरण्यकशिपु को वर था कि उसे न नर मार सके न पशु, न दिन में न रात में, न भीतर न बाहर, न पृथ्वी पर न आकाश में, न किसी अस्त्र से। जब उसने पुत्र प्रह्लाद की आस्था का उपहास करते हुए खम्भे पर प्रहार किया, तो विष्णु नरसिंह, आधे नर, आधे सिंह, बनकर प्रकट हुए, और सन्ध्या के समय, देहरी पर, उसे अपनी गोद में रखकर नखों से उसका वध किया।" },
        src: { en: "Bhagavata Purana, Book 7, ch. 8", hi: "श्रीमद्भागवत पुराण, स्कन्ध ७, अध्याय ८" } },
      { t: { en: "The attempts that failed", hi: "असफल प्रयास" },
        d: { en: "Before the pillar incident, Hiranyakashipu had his servants try every means of killing his son. They struck Prahlada, sitting in meditation, with tridents, and the weapons had no effect on him. He was put under elephants' feet and among serpents, thrown from a hill, given poison, starved, exposed to cold, wind, fire and water, and crushed under heavy stones. None of it harmed the sinless boy, and his father was left anxious, not knowing what to do next.",
             hi: "खम्भे की घटना से पहले हिरण्यकशिपु ने पुत्र को मारने के सब उपाय करवाए। ध्यान में बैठे प्रह्लाद पर त्रिशूलों से प्रहार हुआ, पर अस्त्रों का उन पर कोई प्रभाव न हुआ। उन्हें हाथियों के पैरों तले और सर्पों के बीच डाला गया, पर्वत से फेंका गया, विष दिया गया, भूखा रखा गया, ठण्ड, वायु, अग्नि और जल का सामना कराया गया, और भारी पत्थरों से कुचलने का प्रयत्न हुआ। निष्पाप बालक को किसी से हानि न हुई, और पिता चिन्तित रह गया कि अब क्या करे।" },
        src: { en: "Bhagavata Purana, Book 7, ch. 5 (7.5.39–44)", hi: "श्रीमद्भागवत पुराण, स्कन्ध ७, अध्याय ५ (७.५.३९–४४)" } }
    ]
  },
  shani: {
    color: "#1e293b", color2: "#6366f1", glyph: "श",
    about: { en: "Lord of the planet Saturn and son of Surya and Chhaya: the slow, strict judge who gives each person the fruit of their karma. Feared, but believed to reward honesty and patience.",
             hi: "शनि ग्रह के स्वामी, सूर्य और छाया के पुत्र, धीमी चाल वाले कठोर न्यायाधीश, जो सबको कर्म का फल देते हैं। भय तो है, पर ईमानदारी और धैर्य का फल भी वही देते हैं।" },
    look: [
      { k: { en: "Vahana", hi: "वाहन" }, v: { en: "Crow (sometimes vulture or buffalo)", hi: "कौआ (कभी गिद्ध या भैंसा)" } },
      { k: { en: "Colour", hi: "वर्ण" }, v: { en: "Dark blue / black", hi: "नीला / श्याम" } },
      { k: { en: "Holds", hi: "धारण" }, v: { en: "Bow, arrow, trident", hi: "धनुष, बाण, त्रिशूल" } }
    ],
    day: { en: "Saturday", hi: "शनिवार" },
    festivals: [{ en: "Shani Jayanti", hi: "शनि जयन्ती" }],
    offerings: { en: "Mustard oil, black sesame, urad dal, iron, blue/black cloth; lamp under a peepal tree", hi: "सरसों का तेल, काले तिल, उड़द, लोहा, नीला/काला वस्त्र; पीपल के नीचे दीप" },
    stories: [
      { t: { en: "Shani’s glance", hi: "शनि की दृष्टि" },
        d: { en: "Cursed so that his gaze would harm whatever it fell on, Shani kept his eyes lowered at baby Ganesha’s naming celebration. Parvati insisted that he look; when he did, the child’s head was lost. In this telling, that is how Ganesha came to have an elephant’s head.",
             hi: "शाप के कारण शनि की दृष्टि जिस पर पड़ती, उसका अनिष्ट होता; इसलिए बालक गणेश के उत्सव में वे दृष्टि नीची किए रहे। पार्वतीजी के आग्रह पर उन्होंने देखा तो बालक का सिर अलग हो गया, इस कथा के अनुसार इसी कारण गणेशजी को गज का मुख मिला।" },
        src: { en: "Brahmavaivarta Purana, Ganapati Khanda (also retold in the Ganesh Chalisa)", hi: "ब्रह्मवैवर्त पुराण, गणपति खण्ड (गणेश चालीसा में भी वर्णित)" } },
      { t: { en: "The son of the shadow", hi: "छाया-पुत्र शनि" },
        d: { en: "Sanjna, wife of Surya, could not endure his splendour. She left her own shadow, Chhaya, in her place and went to her father's house, and then, as a mare, to the Northern Kurus, where she practised austerities. Surya, taking Chhaya for Sanjna, had by her Savarni Manu, Shani, who became the planet Saturn, and Tapati. When Chhaya cursed Yama, Surya understood the deception.",
             hi: "सूर्य की पत्नी संज्ञा उनके तेज को सहन न कर सकीं। उन्होंने अपनी छाया, छाया को, अपने स्थान पर रखकर पिता के घर चली गईं, और फिर घोड़ी के रूप में उत्तर कुरु जाकर वहाँ तप किया। सूर्य ने छाया को ही संज्ञा समझकर उनसे सावर्णि मनु, शनि, जो शनि ग्रह बने, और तपती को जन्म दिया। जब छाया ने यम को शाप दिया, तो सूर्य को छल समझ में आया।" },
        src: { en: "Markandeya Purana 77 and 106", hi: "मार्कण्डेय पुराण ७७ और १०६" } }
    ]
  },
  brahma: {
    color: "#a16207", color2: "#f87171", glyph: "ब्र",
    about: { en: "The creator, born on the lotus that grows from Vishnu’s navel. His four faces recite the four Vedas. Rarely worshipped in temples; Pushkar in Rajasthan is the best-known exception.",
             hi: "सृष्टिकर्ता, जो विष्णु की नाभि से निकले कमल पर उत्पन्न हुए। उनके चार मुख चारों वेदों का पाठ करते हैं। मन्दिरों में कम पूजे जाते हैं, राजस्थान का पुष्कर सबसे प्रसिद्ध अपवाद है।" },
    look: [
      { k: { en: "Vahana", hi: "वाहन" }, v: { en: "Swan", hi: "हंस" } },
      { k: { en: "Holds", hi: "धारण" }, v: { en: "Vedas, water pot, rosary, sacrificial ladle", hi: "वेद, कमण्डलु, अक्षमाला, स्रुवा" } },
      { k: { en: "Consort", hi: "पत्नी" }, v: { en: "Saraswati", hi: "सरस्वती" } }
    ],
    day: { en: "—", hi: "—" },
    festivals: [{ en: "Pushkar Kartik Purnima fair", hi: "पुष्कर कार्तिक पूर्णिमा मेला" }],
    offerings: { en: "Flowers, milk, sweets", hi: "पुष्प, दूध, मिठाई" },
    stories: [
      { t: { en: "Why Brahma has few temples", hi: "ब्रह्मा के मन्दिर कम क्यों" },
        d: { en: "In the contest of the pillar of fire (see Shiva), Brahma claimed falsely that he had seen its top, with the ketaki flower as his witness. Shiva declared that Brahma would not be widely worshipped, and that the ketaki would not be offered to him.",
             hi: "अग्नि-स्तम्भ की कथा में (देखें शिव) ब्रह्मा ने केतकी पुष्प को साक्षी बनाकर झूठ कहा कि उन्होंने उसका शिखर देख लिया है। तब शिव ने कहा कि ब्रह्मा की व्यापक पूजा नहीं होगी और केतकी उन्हें अर्पित नहीं की जाएगी।" },
        src: { en: "Shiva Purana, Vidyeshvara Samhita", hi: "शिव पुराण, विद्येश्वर संहिता" } },
      { t: { en: "Two syllables from the water", hi: "जल से दो अक्षर" },
        d: { en: "Brahma, born on the lotus from Vishnu's navel, could not find the source of his seat or the way to create. In the water he heard two joined syllables spoken twice. Searching, he found no one, so he sat firmly on the lotus and did penance for a thousand years. Pleased, the Lord showed him Vaikuntha and his own form, shook hands with him as a friend, and taught him how creation is done; that knowledge Brahma later told to his son Narada.",
             hi: "विष्णु की नाभि से निकले कमल पर उत्पन्न ब्रह्मा अपने आसन का मूल और सृष्टि की विधि न जान सके। जल में उन्होंने दो जुड़े अक्षर दो बार सुने। ढूँढने पर कोई न मिला, तो वे कमल पर दृढ़ बैठकर सहस्र वर्ष तप करने लगे। प्रसन्न होकर भगवान ने उन्हें वैकुण्ठ और अपना स्वरूप दिखाया, मित्र की तरह हाथ मिलाया, और सृष्टि-विद्या दी; वही ज्ञान ब्रह्मा ने बाद में अपने पुत्र नारद को बताया।" },
        src: { en: "Bhagavata Purana, Book 2, ch. 9", hi: "श्रीमद्भागवत पुराण, स्कन्ध २, अध्याय ९" } }
    ]
  },
  guru: {
    color: "#9a3412", color2: "#fdba74", glyph: "गु",
    about: { en: "The teacher who removes darkness (gu = darkness, ru = remover). Honoured above the gods in many traditions; Guru Purnima is also Vyasa Purnima, after Ved Vyasa.",
             hi: "अन्धकार को दूर करनेवाले शिक्षक (गु = अन्धकार, रु = निवारक)। अनेक परम्पराओं में देवताओं से ऊपर सम्मानित; गुरु पूर्णिमा को वेदव्यास के नाम पर व्यास पूर्णिमा भी कहते हैं।" },
    look: [
      { k: { en: "Archetypes", hi: "आदर्श" }, v: { en: "Dakshinamurti (Shiva as silent teacher), Ved Vyasa, Adi Shankaracharya", hi: "दक्षिणामूर्ति (मौन गुरु शिव), वेदव्यास, आदि शंकराचार्य" } }
    ],
    day: { en: "Thursday (Guruvar)", hi: "गुरुवार" },
    festivals: [{ en: "Guru Purnima (Vyasa Purnima)", hi: "गुरु पूर्णिमा (व्यास पूर्णिमा)" }],
    offerings: { en: "Flowers, fruit, touching the feet, service (seva)", hi: "पुष्प, फल, चरण-स्पर्श, सेवा" },
    stories: [
      { t: { en: "Aruni at the dyke", hi: "आरुणि की गुरुभक्ति" },
        d: { en: "Sage Dhaumya sent his student Aruni to stop water breaking through a field’s embankment. Unable to block it any other way, Aruni lay down in the breach himself all night. Finding him there, the teacher blessed him, and all the Vedas shone in his mind without study.",
             hi: "महर्षि धौम्य ने शिष्य आरुणि को खेत की टूटी मेड़ से बहता पानी रोकने भेजा। और कोई उपाय न मिलने पर आरुणि रात भर स्वयं मेड़ में लेटे रहे। गुरु ने उन्हें वहाँ पाकर आशीर्वाद दिया, और बिना पढ़े ही सारे वेद उनके मन में प्रकाशित हो गए।" },
        src: { en: "Mahabharata, Adi Parva (Paushya Parva)", hi: "महाभारत, आदि पर्व (पौष्य पर्व)" } },
      { t: { en: "Dattatreya, teacher of kings", hi: "दत्तात्रेय, राजाओं के गुरु" },
        d: { en: "Dattatreya was born to the sage Atri and Anasuya, who had prayed for such a son. The Bhagavata counts him among Vishnu's incarnations and says he spoke on transcendence, the science of the Self, to Alarka, Prahlada and Yadu.",
             hi: "दत्तात्रेय महर्षि अत्रि और माता अनुसूया के पुत्र थे, जिन्होंने ऐसे पुत्र की प्रार्थना की थी। भागवत उन्हें विष्णु के अवतारों में गिनता है और कहता है कि उन्होंने अलर्क, प्रह्लाद, यदु आदि को आत्मविद्या का उपदेश दिया।" },
        src: { en: "Bhagavata Purana 1.3.11", hi: "श्रीमद्भागवत पुराण १.३.११" } }
    ]
  },
  navagraha: {
    color: "#4338ca", color2: "#f59e0b", glyph: "ग्र",
    about: { en: "The nine ‘grahas’ (seizers) of Indian astronomy and astrology: Surya, Chandra, Mangal, Budh, Guru (Brihaspati), Shukra, Shani, and the shadow-planets Rahu and Ketu.",
             hi: "भारतीय ज्योतिष के नौ ग्रह: सूर्य, चन्द्र, मंगल, बुध, गुरु (बृहस्पति), शुक्र, शनि, और छाया ग्रह राहु और केतु।" },
    look: [
      { k: { en: "Days", hi: "वार" }, v: { en: "Sun–Sunday, Moon–Monday, Mars–Tuesday, Mercury–Wednesday, Jupiter–Thursday, Venus–Friday, Saturn–Saturday", hi: "सूर्य–रविवार, चन्द्र–सोमवार, मंगल–मंगलवार, बुध–बुधवार, गुरु–गुरुवार, शुक्र–शुक्रवार, शनि–शनिवार" } }
    ],
    day: { en: "Each graha rules a weekday", hi: "हर ग्रह एक वार का स्वामी" },
    festivals: [{ en: "Grahan (eclipse) observances", hi: "ग्रहण के नियम" }],
    offerings: { en: "Nine grains (navadhanya), nine-coloured cloths", hi: "नवधान्य, नौ रंगों के वस्त्र" },
    stories: [
      { t: { en: "How Rahu and Ketu were born", hi: "राहु-केतु की उत्पत्ति" },
        d: { en: "As Vishnu, in the form of Mohini, served the nectar to the gods, the asura Svarbhanu slipped into their line. Sun and Moon recognised him; Vishnu’s discus cut off his head, but he had already tasted the nectar. His immortal head became Rahu and his body Ketu, who ever since chase the Sun and Moon to cause eclipses.",
             hi: "जब मोहिनी रूप में विष्णु देवताओं को अमृत बाँट रहे थे, तब असुर स्वर्भानु देवताओं की पंक्ति में बैठ गया। सूर्य और चन्द्र ने उसे पहचान लिया; विष्णु के चक्र ने उसका सिर काट दिया, पर वह अमृत चख चुका था। उसका अमर सिर राहु और धड़ केतु बना, जो तब से सूर्य-चन्द्र का पीछा कर ग्रहण लगाते हैं।" },
        src: { en: "Bhagavata Purana, Book 8, ch. 9", hi: "श्रीमद्भागवत पुराण, स्कन्ध ८, अध्याय ९" } }
    ]
  },
  ganga: {
    color: "#0e7490", color2: "#67e8f9", glyph: "गं",
    about: { en: "The holy river as goddess, who descended from heaven to purify the earth. A dip in her waters at Haridwar, Prayag or Varanasi is believed to wash away sins.",
             hi: "देवी रूप में पवित्र नदी, जो पृथ्वी को पावन करने स्वर्ग से उतरीं। हरिद्वार, प्रयाग या वाराणसी में उनके जल में स्नान से पाप धुलने की मान्यता है।" },
    look: [
      { k: { en: "Vahana", hi: "वाहन" }, v: { en: "Makara (a crocodile-like water creature)", hi: "मकर" } },
      { k: { en: "Holds", hi: "धारण" }, v: { en: "Water pot, lotus", hi: "कलश, कमल" } }
    ],
    day: { en: "—", hi: "—" },
    festivals: [{ en: "Ganga Dussehra", hi: "गंगा दशहरा" }, { en: "Ganga Saptami", hi: "गंगा सप्तमी" }, { en: "Kumbh Mela", hi: "कुम्भ मेला" }],
    offerings: { en: "Floating lamps (deep-daan), flowers", hi: "दीपदान, पुष्प" },
    stories: [
      { t: { en: "Bhagiratha’s penance", hi: "भगीरथ का तप" },
        d: { en: "The sixty thousand sons of King Sagara were burnt to ash by sage Kapila. Only the waters of the heavenly Ganga could free their souls. Generations later, their descendant Bhagiratha’s penance brought her down (Shiva broke her fall), and she followed his chariot to the sea, purifying the ashes. Hence she is also called Bhagirathi.",
             hi: "राजा सगर के साठ हज़ार पुत्र कपिल मुनि के तेज से भस्म हो गए। केवल स्वर्ग की गंगा का जल ही उनका उद्धार कर सकता था। कई पीढ़ियों बाद उनके वंशज भगीरथ के तप से गंगा उतरीं, शिव ने उनका वेग थामा, और भगीरथ के रथ के पीछे-पीछे समुद्र तक जाकर भस्म को पावन किया। इसीलिए वे भागीरथी भी कहलाती हैं।" },
        src: { en: "Valmiki Ramayana, Bala Kanda", hi: "वाल्मीकि रामायण, बालकाण्ड" } },
      { t: { en: "Ganga and the eight Vasus", hi: "गंगा और आठ वसु" },
        d: { en: "King Shantanu met a radiant woman on the Ganga's bank and married her on one condition: whatever she did, he must not question her. She bore eight sons and, as each was born, threw him into the river, saying this was for his good, and the king said nothing. When the eighth was about to be thrown, Shantanu stopped her. She revealed herself as Ganga, daughter of Jahnu: the children were the eight Vasus, cursed by Vasishtha to be born as men, and she had agreed to free each of them at birth; one son, in whom the Vasus all shared, was to live, and she left that child with the king to rear, as Devavrata.",
             hi: "राजा शान्तनु गंगातट पर एक तेजस्विनी स्त्री से मिले और उनसे विवाह किया, एक शर्त पर: वे जो भी करें, राजा उनसे प्रश्न न करें। उनके आठ पुत्र हुए, और हर पुत्र के जन्मते ही वे उसे नदी में डाल देतीं, कहते हुए कि यह उसके भले के लिए है, और राजा कुछ न कहते। जब आठवें पुत्र को डालने चलीं तो शान्तनु ने उन्हें रोक दिया। उन्होंने स्वयं को जह्नु की पुत्री गंगा बताया: बच्चे आठ वसु थे, जिन्हें वसिष्ठ ने मनुष्य के रूप में जन्म लेने का शाप दिया था, और उन्होंने जन्म के समय ही हर एक को मुक्त करने का वचन दिया था; एक पुत्र, जिसमें सब वसुओं का अंश था, जीवित रहना था, और वह बालक वे राजा के पास देवव्रत के नाम से पालने के लिए छोड़ गईं।" },
        src: { en: "Mahabharata, Adi Parva, Sambhava Parva (sections 96–100)", hi: "महाभारत, आदि पर्व, सम्भव पर्व (खण्ड ९६–१००)" } }
    ]
  },
  universal: {
    color: "#c2410c", color2: "#fbbf24", glyph: "ॐ",
    about: { en: "Prayers that belong to no single deity: Om, the Vedic peace chants, and the Upanishads on the one reality behind all names.",
             hi: "वे प्रार्थनाएँ जो किसी एक देवता की नहीं, ॐ, वैदिक शान्ति पाठ, और सब नामों के पीछे की एक सत्ता पर उपनिषदों का चिन्तन।" },
    look: [{ k: { en: "Symbol", hi: "प्रतीक" }, v: { en: "ॐ: A, U, M and the silence after", hi: "ॐ, अ, उ, म और उसके बाद का मौन" } }],
    day: { en: "Every day", hi: "प्रतिदिन" },
    festivals: [],
    offerings: { en: "Silence, attention, a lamp", hi: "मौन, ध्यान, एक दीप" },
    stories: [
      { t: { en: "The four quarters of Om", hi: "ॐ के चार पाद" },
        d: { en: "The Mandukya Upanishad teaches that A is the waking state, U the dream state and M deep sleep. The silence after the syllable is Turiya, the fourth: pure consciousness underlying all three.",
             hi: "माण्डूक्य उपनिषद् कहता है कि ‘अ’ जाग्रत अवस्था है, ‘उ’ स्वप्न, ‘म’ सुषुप्ति, और ॐ के बाद का मौन तुरीय है, वह शुद्ध चेतना जो तीनों के मूल में है।" },
        src: { en: "Mandukya Upanishad", hi: "माण्डूक्य उपनिषद्" } }
    ]
  }
};
