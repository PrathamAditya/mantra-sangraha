/* Tirtha: the great pilgrimage circuits, the verses that list them, and what to recite there.
   Used by pages/tirtha.mjs (route /tirtha/). Loaded at build time only.

   Rules followed here (AGENTS.md rule 5): every list comes from a verse or text that was read on Sanskrit Wikisource
   (or from an official source where the list is a modern one), and each place's scriptural association names the
   chapter it was read in. Identifications of modern sites, festivals and seasons come from official (government or
   temple) pages, linked. What could not be sourced is left out. Coordinates: English Wikipedia / Wikidata (P625),
   rounded to 3 decimals. Translations of the verses are our own.

   window.TIRTHA_TEXTS  verses rendered on the pages: { id, t, src, url, note, v: [{ x, n, tr }] }
   window.TIRTHAS       places: { id: { n, form, where, region, ll, llsrc, assoc, src, url, fest, season, recite, alt } }
   window.TIRTHA_SETS   circuits, in page order: { id, t, sub, intro, verse, texts, places, recite, notes, order, sources } */
(function () {
  const WS = "https://sa.wikisource.org/wiki/";
  const SP = (n) => WS + "शिवपुराणम्/संहिता_४_(कोटिरुद्रसंहिता)/अध्यायः_" + n;   // Shiva Purana, Koti Rudra Samhita, chapter n (Devanagari, 2 digits)
  const krs = (ch, en, hi) => ({ en: `Shiva Purana, Koti Rudra Samhita, ch. ${ch}${en ? ", " + en : ""}`, hi: `शिव पुराण, कोटिरुद्र संहिता, अध्याय ${ch}${hi ? ", " + hi : ""}` });
  const MW = "https://www.sanskrit-lexicon.uni-koeln.de/scans/MWScan/2020/web/webtc/indexcaller.php";

  /* ---------------- texts ---------------- */
  window.TIRTHA_TEXTS = [
    { id: "mbh-tirthaphala", t: { en: "Who gains the fruit of a tirtha", hi: "तीर्थ का फल किसे मिलता है" },
      src: { en: "Mahabharata, Aranyaka (Vana) Parva, ch. 80, verses 9 and 17 (Pulastya to Bhishma; Wikisource numbering)", hi: "महाभारत, आरण्यक (वन) पर्व, अध्याय ८०, श्लोक ९ और १७ (पुलस्त्य का भीष्म को उपदेश; विकिस्रोत की गणना)" },
      url: WS + "महाभारतम्-03-आरण्यकपर्व-080",
      v: [
        { n: 9, x: "यस्य हस्तौ च पादौ च मनश्चैव सुसंयतम् ।\nविद्या तपश्च कीर्तिश्च स तीर्थफलमश्नुते ॥",
          tr: { en: "One whose hands, feet and mind are well restrained, who has learning, austerity and a good name, gains the fruit of the tirtha.",
                hi: "जिसके हाथ, पैर और मन भली-भाँति संयम में हैं, और जिसके पास विद्या, तप और कीर्ति है, वही तीर्थ का फल पाता है।" } },
        { n: 17, x: "ऋषीणां परमं गुह्यमिदं भरतसत्तम ।\nतीर्थाभिगमनं पुण्यं यज्ञैरपि विशिष्यते ॥",
          tr: { en: "This is the great secret of the sages, best of the Bharatas: going to the tirthas is a merit greater even than sacrifices. (The verses before it explain why: sacrifices need wealth, a pilgrimage can be made by the poor.)",
                hi: "हे भरतश्रेष्ठ, यह ऋषियों का परम रहस्य है: तीर्थयात्रा का पुण्य यज्ञों से भी बढ़कर है। (इससे पहले के श्लोक कारण बताते हैं: यज्ञ के लिए धन चाहिए, तीर्थयात्रा निर्धन भी कर सकता है।)" } }
      ] },
    { id: "kashi-manasa", t: { en: "The tirthas of the mind", hi: "मानस तीर्थ" },
      src: { en: "Skanda Purana, Kashi Khanda, ch. 6, verses 30–32 (Agastya to Lopamudra)", hi: "स्कन्द पुराण, काशी खण्ड, अध्याय ६, श्लोक ३०–३२ (अगस्त्य का लोपामुद्रा को उत्तर)" },
      url: WS + "स्कन्दपुराणम्/खण्डः_४_(काशीखण्डः)/अध्यायः_००६",
      v: [
        { n: 30, x: "सत्यं तीर्थं क्षमा तीर्थं तीर्थमिन्द्रियनिग्रहः ।\nसर्वभूतदयातीर्थं तीर्थमार्जवमेव च ॥",
          tr: { en: "Truth is a tirtha, forgiveness is a tirtha, mastery of the senses is a tirtha; kindness to all beings is a tirtha, and so is straightforwardness.",
                hi: "सत्य तीर्थ है, क्षमा तीर्थ है, इन्द्रियों का संयम तीर्थ है; सब प्राणियों पर दया तीर्थ है, और सरलता भी तीर्थ है।" } },
        { n: 31, x: "दानं तीर्थं दमस्तीर्थं संतोषस्तीर्थमुच्यते ।\nब्रह्मचर्यं परं तीर्थं तीर्थं च प्रियवादिता ॥",
          tr: { en: "Giving is a tirtha, self-control is a tirtha, contentment is called a tirtha; continence is the highest tirtha, and kind speech is a tirtha.",
                hi: "दान तीर्थ है, दम तीर्थ है, सन्तोष तीर्थ कहा जाता है; ब्रह्मचर्य परम तीर्थ है, और प्रिय बोलना भी तीर्थ है।" } },
        { n: 32, x: "ज्ञानं तीर्थं धृतिस्तीर्थं तपस्तीर्थमुदाहृतम् ।\nतीर्थानामपि तत्तीर्थं विशुद्धिर्मनसः परा ॥",
          tr: { en: "Knowledge, steadiness and austerity are called tirthas. But the tirtha of all tirthas is the complete purity of the mind.",
                hi: "ज्ञान, धृति और तप तीर्थ कहे गए हैं। पर सब तीर्थों का भी तीर्थ मन की परम शुद्धि है।" } }
      ] },
    { id: "snana-avahana", t: { en: "At the bath: calling the rivers into the water", hi: "स्नान के समय नदियों का आवाहन" },
      src: { en: "Narada Purana, Purva Bhaga, ch. 27, verses 33–35 (the daily bath)", hi: "नारद पुराण, पूर्व भाग, अध्याय २७, श्लोक ३३–३५ (नित्य स्नान की विधि)" },
      url: WS + "नारदपुराणम्-_पूर्वार्धः/अध्यायः_२७",
      v: [
        { n: 33, x: "गंगे च यमुने चैव गोदावरि सरस्वति ।\nनर्मदे सिंधुकावेरि जलेऽस्मिन्सन्निधिं कुरु ॥",
          tr: { en: "O Ganga and Yamuna, Godavari and Sarasvati, Narmada, Sindhu and Kaveri: be present in this water.",
                hi: "हे गंगा, यमुना, गोदावरी, सरस्वती, नर्मदा, सिन्धु और कावेरी, इस जल में उपस्थित होओ।" } },
        { n: 34, x: "पुष्कराद्यानि तीर्थानि गंगाद्याः सरितस्तथा ।\nआगच्छंतु महाभागाः स्नानकाले सदा मम ॥",
          tr: { en: "May the tirthas beginning with Pushkara and the rivers beginning with the Ganga, all blessed, come to me whenever I bathe.",
                hi: "पुष्कर आदि तीर्थ और गंगा आदि महाभाग नदियाँ मेरे स्नान के समय सदा पधारें।" } },
        { n: 35, x: "अयोध्या मथुरा माया काशीं कांची ह्यवंतिका ।\nपुरी द्वारावती ज्ञेया सप्तैता मोक्षदायिकाः ॥",
          tr: { en: "Ayodhya, Mathura, Maya, Kashi, Kanchi, Avantika and the city of Dvaravati: know these seven as givers of liberation.",
                hi: "अयोध्या, मथुरा, माया, काशी, कांची, अवन्तिका और द्वारावती पुरी: इन सात को मोक्ष देनेवाली जानो।" } }
      ] },
    { id: "jl-shivapurana", t: { en: "The twelve Jyotirlingas, from the Shiva Purana", hi: "शिव पुराण से बारह ज्योतिर्लिंग" },
      src: { en: "Shiva Purana, Koti Rudra Samhita, ch. 1, verses 21–24 (Suta to the sages)", hi: "शिव पुराण, कोटिरुद्र संहिता, अध्याय १, श्लोक २१–२४ (सूत का ऋषियों को उत्तर)" },
      url: SP("०१"),
      note: { en: "The same names, recited with small differences of wording, are widely known as the Dvadasha Jyotirlinga Smaranam. This is the text as printed in the Shiva Purana on Sanskrit Wikisource.",
              hi: "यही नाम कुछ शब्द-भेद के साथ द्वादश ज्योतिर्लिंग स्मरण के रूप में प्रसिद्ध हैं। यहाँ संस्कृत विकिस्रोत पर शिव पुराण का पाठ दिया गया है।" },
      v: [
        { n: 21, x: "सौराष्ट्रे सोमनाथं च श्रीशैले मल्लिकार्जुनम् ।\nउज्जयिन्यां महाकालमोंकारे परमेश्वरम् ॥",
          tr: { en: "Somanatha in Saurashtra and Mallikarjuna on Shrishaila; Mahakala in Ujjayini, and Parameshvara at Omkara;",
                hi: "सौराष्ट्र में सोमनाथ और श्रीशैल पर मल्लिकार्जुन; उज्जयिनी में महाकाल और ओंकार में परमेश्वर;" } },
        { n: 22, x: "केदारं हिमवत्पृष्ठे डाकिन्यां भीमशंकरम् ।\nवाराणस्यां च विश्वेशं त्र्यम्बकं गौतमीतटे ॥",
          tr: { en: "Kedara on the heights of the Himalaya and Bhimashankara in Dakini; Vishvesha in Varanasi, and Tryambaka on the bank of the Gautami;",
                hi: "हिमालय के शिखर पर केदार और डाकिनी में भीमशंकर; वाराणसी में विश्वेश और गौतमी के तट पर त्र्यम्बक;" } },
        { n: 23, x: "वैद्यनाथं चिताभूमौ नागेशं दारुकावने ।\nसेतुबंधे च रामेशं घुश्मेशं च शिवालये ॥",
          tr: { en: "Vaidyanatha in Chitabhumi and Nagesha in the Daruka forest; Ramesha at Setubandha, and Ghushmesha at Shivalaya.",
                hi: "चिताभूमि में वैद्यनाथ और दारुकावन में नागेश; सेतुबन्ध में रामेश और शिवालय में घुश्मेश।" } },
        { n: 24, x: "द्वादशैतानि नामानि प्रातरुत्थाय यः पठेत् ।\nसर्वपापविनिर्मुक्तः सर्वसिद्धिफलं लभेत् ॥",
          tr: { en: "Whoever rises at dawn and recites these twelve names is freed from every sin and gains the fruit of every accomplishment.",
                hi: "जो प्रातः उठकर इन बारह नामों का पाठ करता है, वह सब पापों से मुक्त होकर सब सिद्धियों का फल पाता है।" } }
      ] },
    { id: "jl-stotram", t: { en: "Dvadasha Jyotirlinga Stotram", hi: "द्वादशज्योतिर्लिङ्गस्तोत्रम्" },
      src: { en: "Brihat Stotra Ratnakara, part 1 (1953), pp. 246–249; author not given", hi: "बृहत्स्तोत्ररत्नाकर, प्रथम भाग (१९५३), पृ. २४६–२४९; रचयिता का नाम नहीं दिया गया" },
      url: WS + "द्वादशज्योतिर्लिङ्गस्तोत्रम्",
      note: { en: "A longer hymn, one verse for each Jyotirlinga, in the order of the printed book. The text follows the 1953 print, checked against the page scans. Its verses also say where each linga stands, which matters for the places whose identification is disputed (verses 5, 6 and 10).",
              hi: "एक लम्बा स्तोत्र, हर ज्योतिर्लिंग के लिए एक श्लोक, छपी पुस्तक के क्रम में। पाठ १९५३ के मुद्रण के अनुसार है, पृष्ठों की प्रतिलिपि से मिलाया गया। इसके श्लोक यह भी बताते हैं कि हर लिंग कहाँ है, जो विवादित स्थानों के लिए महत्त्वपूर्ण है (श्लोक ५, ६ और १०)।" },
      v: [
        { n: 1, x: "सौराष्ट्रदेशे विदशेऽतिरम्ये\nज्योतिर्मयं चन्द्रकलावतंसम् ।\nभक्तिप्रदानाय कृपावतीर्णं\nतं सोमनाथं शरणं प्रपद्ये ॥ १ ॥",
          tr: { en: "In the lovely land of Saurashtra, radiant, wearing the crescent moon as his crown, he came down in compassion to grant devotion: I take refuge in that Somanatha.",
                hi: "अति रमणीय सौराष्ट्र देश में, ज्योतिर्मय, चन्द्रकला को मुकुट की तरह धारण करनेवाले, भक्ति देने के लिए कृपा करके प्रकट हुए उन सोमनाथ की मैं शरण लेता हूँ।" } },
        { n: 2, x: "श्रीशैलसङ्गे विबुधातिसङ्गे\nतुलाद्रितुङ्गेऽपि मुदा वसन्तम् ।\nतमर्जुनं मल्लिकपूर्वमेकं\nनमामि संसारसमुद्रसेतुम् ॥ २ ॥",
          tr: { en: "He lives gladly on the high peak of Shrishaila, where the gods gather: I bow to that one Arjuna whose name begins with Mallika, the bridge across the ocean of worldly life.",
                hi: "देवताओं से घिरे श्रीशैल के ऊँचे शिखर पर जो आनन्द से रहते हैं, संसार-सागर के सेतु उन एक मल्लिकार्जुन को मैं नमस्कार करता हूँ।" } },
        { n: 3, x: "अवन्तिकायां विहितावतारं\nमुक्तिप्रदानाय च सज्जनानाम् ।\nअकालमृत्योः परिरक्षणार्थं\nवन्दे महाकालमहासुरेशम् ॥ ३ ॥",
          tr: { en: "He took form in Avantika to give liberation to the good and to guard them from untimely death: I worship Mahakala, the great lord of the gods.",
                hi: "सज्जनों को मुक्ति देने और अकाल मृत्यु से उनकी रक्षा करने के लिए जिन्होंने अवन्तिका में अवतार लिया, देवों के महान् स्वामी उन महाकाल की मैं वन्दना करता हूँ।" } },
        { n: 4, x: "कावेरिकानर्मदयोः पवित्रे\nसमागमे सज्जनतारणाय ।\nसदैव मान्धातृपुरे वसन्त-\nमोङ्कारमीशं शिवमेकमीडे ॥ ४ ॥",
          tr: { en: "At the holy meeting of the Kaveri and the Narmada he lives for ever in Mandhatripura, to carry the good across: I praise Omkara, the one Lord Shiva.",
                hi: "कावेरी और नर्मदा के पवित्र संगम पर, सज्जनों को पार लगाने के लिए मान्धाता-पुर में सदा रहनेवाले एक ईश्वर ओंकार शिव की मैं स्तुति करता हूँ।" } },
        { n: 5, x: "पूर्वोत्तरे प्रज्वलिकानिधाने\nसदा वसन्तं गिरिजासमेतम् ।\nसुरासुराराधितपादपद्मं\nश्रीवैद्यनाथं तमहं नमामि ॥ ५ ॥",
          tr: { en: "In the north-east, in the abode of the blazing fires, he lives for ever with Girija; gods and asuras worship his lotus feet: I bow to that Shri Vaidyanatha.",
                hi: "पूर्वोत्तर में प्रज्वलिका-निधान में गिरिजा सहित सदा रहनेवाले, जिनके चरण-कमलों की देव और असुर आराधना करते हैं, उन श्री वैद्यनाथ को मैं नमस्कार करता हूँ।" } },
        { n: 6, x: "याम्ये सदङ्गे नगरेऽतिरम्ये\nविभूषिताङ्गं विविधैश्च भोगैः ।\nसद्भक्तिमुक्तिप्रदमीशमेकं\nश्रीनागनाथं शरणं प्रपद्ये ॥ ६ ॥",
          tr: { en: "In the south, in the lovely town of Sadanga, adorned with many offerings, the one Lord who gives true devotion and liberation: I take refuge in Shri Naganatha.",
                hi: "दक्षिण में अति रमणीय सदंग नगर में, अनेक भोगों से सजे, सच्ची भक्ति और मुक्ति देनेवाले एक ईश्वर श्री नागनाथ की मैं शरण लेता हूँ।" } },
        { n: 7, x: "महाद्रिपार्श्वे च तटे रमन्तं\nसम्पूज्यमानं सततं मुनीन्द्रैः ।\nसुरासुरैर्यक्षमहोरगाद्यैः\nकेदारमीशं शिवमेकमीडे ॥ ७ ॥",
          tr: { en: "He delights on the flank of the great mountain, by the river bank, worshipped always by the great sages, by gods, asuras, yakshas and great serpents: I praise Kedara, the one Lord Shiva.",
                hi: "महान् पर्वत के पार्श्व में नदी-तट पर रमण करनेवाले, श्रेष्ठ मुनियों, देवों, असुरों, यक्षों और महानागों से सदा पूजित एक ईश्वर केदार शिव की मैं स्तुति करता हूँ।" } },
        { n: 8, x: "सह्याद्रिशीर्षे विमले वसन्तं\nगोदावरीतीरपवित्रदेशे ।\nयद्दर्शनात्पातकमाशु नाशं\nप्रयाति तं त्र्यम्बकमीशमीडे ॥ ८ ॥",
          tr: { en: "He lives on the clear summit of the Sahyadri, in the holy land on the bank of the Godavari; at the sight of him sin is quickly destroyed: I praise that Lord Tryambaka.",
                hi: "सह्याद्रि के निर्मल शिखर पर, गोदावरी के तट की पवित्र भूमि में रहनेवाले, जिनके दर्शन से पाप शीघ्र नष्ट होता है, उन ईश्वर त्र्यम्बक की मैं स्तुति करता हूँ।" } },
        { n: 9, x: "सुताम्रपर्णीजलराशियोगे\nनिबध्य सेतुं विशिखैरसंख्यैः ।\nश्रीरामचन्द्रेण समर्पितं तं\nरामेश्वराख्यं नियतं नमामि ॥ ९ ॥",
          tr: { en: "Where the Tamraparni meets the ocean, Shri Ramachandra built a bridge with countless arrows and installed him: I bow always to the one called Rameshvara.",
                hi: "जहाँ ताम्रपर्णी समुद्र से मिलती है, वहाँ असंख्य बाणों से सेतु बाँधकर श्री रामचन्द्र ने जिनकी स्थापना की, उन रामेश्वर को मैं सदा नमस्कार करता हूँ।" } },
        { n: 10, x: "यो डाकिनीशाकिनिकासमाजै-\nर्निषेव्यमाणः पिशिताशनैश्च ।\nसदैव भीमादिपदप्रसिद्धः\nतं शङ्करं भक्तहितं नमामि ॥ १० ॥",
          tr: { en: "He is attended by hosts of dakinis and shakinis and by flesh-eating spirits, and is always known by the name that begins with Bhima: I bow to that Shankara, who looks after his devotees.",
                hi: "डाकिनियों और शाकिनियों के समूह तथा मांसभक्षी प्राणी जिनकी सेवा करते हैं, जो सदा ‘भीम’ से आरम्भ होनेवाले नाम से प्रसिद्ध हैं, भक्तों का हित करनेवाले उन शंकर को मैं नमस्कार करता हूँ।" } },
        { n: 11, x: "सानन्दमानन्दवने वसन्त-\nमानन्दकन्दं हतपापवृन्दम् ।\nवाराणसीनाथमनाथनाथं\nश्रीविश्वनाथं शरणं प्रपद्ये ॥ ११ ॥",
          tr: { en: "He lives in joy in the Forest of Bliss, the root of bliss, the destroyer of all sins, lord of Varanasi and protector of the unprotected: I take refuge in Shri Vishvanatha.",
                hi: "आनन्दवन में आनन्द से रहनेवाले, आनन्द के मूल, पापों के समूह का नाश करनेवाले, वाराणसी के स्वामी, अनाथों के नाथ श्री विश्वनाथ की मैं शरण लेता हूँ।" } },
        { n: 12, x: "इलापुरे रम्यविशालकेऽस्मि-\nन्समुल्लसन्तं च जगद्वरेण्यम् ।\nनित्यं महोदारतरस्वभावं\nघृष्णेश्वराख्यं शरणं प्रपद्ये ॥ १२ ॥",
          tr: { en: "He shines in this lovely, spacious Ilapura, the most worthy in the world, by nature ever most generous: I take refuge in the one called Ghrishneshvara.",
                hi: "इस रमणीय, विशाल इलापुर में शोभित, जगत् में सबसे वरणीय, स्वभाव से सदा अत्यन्त उदार घृष्णेश्वर की मैं शरण लेता हूँ।" } },
        { n: 13, x: "ज्योतिर्मयद्वादशलिङ्गकानां\nशिवात्मनां प्रोक्तमिदं क्रमेण ।\nस्तोत्रं पठित्वा मनुजाऽतिभक्त्या\nफलं तदालोक्यनिशं भजेच्च ॥ १३ ॥",
          tr: { en: "This hymn names in order the twelve radiant lingas, which are Shiva himself. One who recites it with great devotion gains the fruit of seeing them.",
                hi: "यह स्तोत्र शिवस्वरूप बारह ज्योतिर्मय लिंगों को क्रम से कहता है। जो मनुष्य इसे अत्यन्त भक्ति से पढ़ता है, वह उनके दर्शन का फल पाता है।" } }
      ] },
    { id: "saptapuri-garuda", t: { en: "The seven cities that give liberation", hi: "मोक्ष देनेवाली सात पुरियाँ" },
      src: { en: "Garuda Purana, Preta (Dharma) Khanda, ch. 38, verses 4–6 (Vishnu to Garuda)", hi: "गरुड पुराण, प्रेत (धर्म) खण्ड, अध्याय ३८, श्लोक ४–६ (विष्णु का गरुड को उत्तर)" },
      url: WS + "गरुडपुराणम्/प्रेतकाण्डः_(धर्मकाण्डः)/अध्यायः_३८",
      note: { en: "The verse is found in several texts with small changes of wording: the Garuda Purana again at 2.49.114, the Narada Purana (Purva Bhaga 27.35, in the bath rite), and the Kashi Khanda of the Skanda Purana (23.7, in another order). The commonly recited form ends “purī dvāravatī caiva”.",
              hi: "यह श्लोक कई ग्रन्थों में थोड़े शब्द-भेद से मिलता है: गरुड पुराण में फिर २.४९.११४ पर, नारद पुराण (पूर्व भाग २७.३५, स्नान-विधि में), और स्कन्द पुराण के काशी खण्ड (२३.७, दूसरे क्रम में)। प्रचलित पाठ का अन्त ‘पुरी द्वारवती चैव’ है।" },
      v: [
        { n: "4–5", x: "मानुष्यं भारते वर्षे त्रयोदशसु जातिषु ।\nतत्प्राप्य म्रियते क्षेत्रे पुनर्जन्म न विद्यते ॥",
          tr: { en: "Having gained a human birth in Bharata-varsha, one who dies in these holy places is not born again:",
                hi: "भारतवर्ष में मनुष्य-जन्म पाकर जो इन क्षेत्रों में देह त्यागता है, उसका पुनर्जन्म नहीं होता:" } },
        { n: "5–6", x: "अयोध्या मथुरा माया काशी काञ्ची अवन्तिका ।\nपुरी द्वारवती ज्ञेया सप्तैता मोक्षदायिकाः ॥",
          tr: { en: "Ayodhya, Mathura, Maya, Kashi, Kanchi, Avantika and the city of Dvaravati: know these seven as givers of liberation.",
                hi: "अयोध्या, मथुरा, माया, काशी, कांची, अवन्तिका और द्वारवती पुरी: इन सात को मोक्ष देनेवाली जानो।" } }
      ] },
    { id: "shaktipitha-stotram", t: { en: "Ashtadasha Shakti Peetha Stotram", hi: "अष्टादशशक्तिपीठस्तोत्रम्" },
      src: { en: "Sanskrit Wikisource (no author or edition given; popularly attributed to Adi Shankaracharya: popular tradition)", hi: "संस्कृत विकिस्रोत (रचयिता या संस्करण का उल्लेख नहीं; लोक में आदि शंकराचार्य की रचना मानी जाती है: लोक-परम्परा)" },
      url: WS + "अष्टादशशक्तिपीठस्तोत्रम्",
      v: [
        { n: 1, x: "लङ्कायां शाङ्करी देवी कामाक्षी काञ्चिकापुरे ।\nप्रद्युम्ने शृङ्खलादेवी चामुण्डी क्रौञ्चपट्टणे ॥ १ ॥",
          tr: { en: "Shankari Devi in Lanka, Kamakshi in Kanchi, Shrinkhala Devi at Pradyumna, Chamundi at Krauncha-pattana;",
                hi: "लंका में शांकरी देवी, कांचीपुर में कामाक्षी, प्रद्युम्न में शृंखला देवी, क्रौंचपट्टन में चामुण्डी;" } },
        { n: 2, x: "अलम्पुरे जोगुलाम्बा श्रीशैले भ्रमराम्बिका ।\nकोल्हापुरे महालक्ष्मी माहूर्ये एकवीरिका ॥ २ ॥",
          tr: { en: "Jogulamba at Alampura, Bhramarambika on Shrishaila, Mahalakshmi at Kolhapura, Ekavirika at Mahurya;",
                hi: "अलमपुर में जोगुलाम्बा, श्रीशैल पर भ्रमराम्बिका, कोल्हापुर में महालक्ष्मी, माहूर में एकवीरा;" } },
        { n: 3, x: "उज्जयिन्यां महाकाली पीठिक्यां पुरुहूतिका ।\nओढ्यायां गिरिजादेवी माणिक्या दक्षवाटके ॥ ३ ॥",
          tr: { en: "Mahakali in Ujjayini, Puruhutika at Pithika, Girija Devi in Odhya, Manikya at Dakshavataka;",
                hi: "उज्जयिनी में महाकाली, पीठिका में पुरुहूतिका, ओढ्या (ओड्र) में गिरिजा देवी, दक्षवाटक में माणिक्या;" } },
        { n: 4, x: "हरिक्षेत्रे कामरूपा प्रयागे माधवेश्वरी ।\nज्वालायां वैष्णवी देवी गया माङ्गल्यगौरिका ॥ ४ ॥",
          tr: { en: "Kamarupa at Harikshetra, Madhaveshvari at Prayaga, Vaishnavi Devi at Jvala, Mangalyagaurika at Gaya;",
                hi: "हरिक्षेत्र में कामरूपा, प्रयाग में माधवेश्वरी, ज्वाला में वैष्णवी देवी, गया में मांगल्यगौरी;" } },
        { n: 5, x: "वारणस्यां विशालाक्षी काश्मीरेषु सरस्वती ।\nअष्टादश सुपीठानि योगिनामपि दुर्लभम् ॥ ५ ॥",
          tr: { en: "Vishalakshi in Varanasi, Sarasvati in Kashmir. These eighteen great seats are hard to reach even for yogis.",
                hi: "वाराणसी में विशालाक्षी, कश्मीर में सरस्वती। ये अठारह श्रेष्ठ पीठ योगियों के लिए भी दुर्लभ हैं।" } },
        { n: 6, x: "सायङ्काले पठेन्नित्यं सर्वशत्रुविनाशनम् ।\nसर्वरोगहरं दिव्यं सर्वसम्पत्करं शुभम् ॥ ६ ॥",
          tr: { en: "Recite it every evening: it destroys all enemies, removes all illness, and brings every good fortune.",
                hi: "इसे नित्य सायंकाल पढ़ें: यह सब शत्रुओं का नाश करता है, सब रोग हरता है और सब प्रकार की सम्पत्ति और मंगल देता है।" } }
      ] }
  ];

  /* ---------------- places ----------------
     region: n north, w west, c central, e east, s south, x outside India (used for the region list on /tirtha/) */
  const P = {};
  const add = (id, o) => { P[id] = Object.assign({ id, fest: null, season: null, recite: [], alt: null }, o); };

  // Dvadasha Jyotirlinga, in the order of Shiva Purana, Koti Rudra Samhita 1.21-23
  add("somnath", { n: { en: "Somnath", hi: "सोमनाथ" }, form: { en: "Shiva as Someshvara, lord of Soma, the Moon", hi: "सोमेश्वर: सोम (चन्द्रमा) के स्वामी शिव" },
    where: { en: "Prabhas Patan, Gujarat", hi: "प्रभास पाटन, गुजरात" }, region: "w", ll: [20.888, 70.401], llsrc: "Somnath Temple",
    assoc: { en: "Daksha cursed the Moon to waste away. On the advice of Brahma the Moon worshipped Shiva at Prabhasa and was relieved of the curse, and Shiva stayed there as Someshvara.",
             hi: "दक्ष ने चन्द्रमा को क्षीण होने का शाप दिया। ब्रह्मा के कहने पर चन्द्रमा ने प्रभास में शिव की आराधना की और शाप से मुक्ति पाई; शिव वहाँ सोमेश्वर नाम से स्थित हुए।" },
    src: krs(14), url: SP("१४") });
  add("mallikarjuna", { n: { en: "Mallikarjuna", hi: "मल्लिकार्जुन" }, form: { en: "Shiva as Mallikarjuna, with Parvati", hi: "मल्लिकार्जुन शिव, पार्वती सहित" },
    where: { en: "Srisailam, Andhra Pradesh", hi: "श्रीशैलम्, आन्ध्र प्रदेश" }, region: "s", ll: [16.074, 78.868], llsrc: "Mallikarjuna Temple, Srisailam",
    assoc: { en: "Hurt that Ganesha was married first, Kumara (Kartikeya) went away to the Krauncha mountain. Shiva and Parvati followed him there and stayed in the form of light; the text adds that Shiva visits him on new-moon days and Parvati on full-moon days.",
             hi: "गणेश का विवाह पहले होने से आहत कुमार (कार्तिकेय) क्रौंच पर्वत पर चले गए। शिव और पार्वती उनके पीछे वहाँ गए और ज्योति-रूप में स्थित हुए; ग्रन्थ के अनुसार अमावस्या को शिव और पूर्णिमा को पार्वती उनसे मिलने जाते हैं।" },
    src: krs(15), url: SP("१५") });
  add("mahakaleshwar", { n: { en: "Mahakaleshwar", hi: "महाकालेश्वर" }, form: { en: "Shiva as Mahakala, lord of time", hi: "महाकाल: काल के भी स्वामी शिव" },
    where: { en: "Ujjain, Madhya Pradesh", hi: "उज्जैन, मध्य प्रदेश" }, region: "c", ll: [23.183, 75.768], llsrc: "Mahakaleshwar Jyotirlinga", city: "ujjain",
    assoc: { en: "In Avanti, the demon Dushana attacked the four devout sons of the brahmin Vedapriya. Shiva rose from the earth, destroyed him and remained there as Mahakala. Chapter 17 adds the story of King Chandrasena and the cowherd boy Shrikara.",
             hi: "अवन्ती में दूषण नामक असुर ने ब्राह्मण वेदप्रिय के चार भक्त पुत्रों पर आक्रमण किया। शिव धरती से प्रकट हुए, उसका संहार किया और वहीं महाकाल नाम से स्थित हुए। अध्याय १७ में राजा चन्द्रसेन और ग्वाले बालक श्रीकर की कथा है।" },
    src: krs("16–17"), url: SP("१६") });
  add("omkareshwar", { n: { en: "Omkareshwar", hi: "ओंकारेश्वर" }, form: { en: "Shiva as Omkara and as Parameshvara (Amaleshvara)", hi: "ओंकार और परमेश्वर (अमलेश्वर) रूप में शिव" },
    where: { en: "Mandhata island on the Narmada, Madhya Pradesh", hi: "नर्मदा में मान्धाता द्वीप, मध्य प्रदेश" }, region: "c", ll: [22.246, 76.151], llsrc: "Omkareshwar Temple",
    assoc: { en: "The Vindhya mountain worshipped Shiva here. At the request of the gods Shiva stayed, and the one linga became two: Omkara, in the sacred syllable, and Parameshvara, in the earthen linga.",
             hi: "विन्ध्य पर्वत ने यहाँ शिव की आराधना की। देवताओं की प्रार्थना पर शिव यहीं रहे, और एक ही लिंग दो हुआ: प्रणव में ओंकार और पार्थिव लिंग में परमेश्वर।" },
    src: krs(18, "verses 21–23", "श्लोक २१–२३"), url: SP("१८") });
  add("kedarnath", { n: { en: "Kedarnath", hi: "केदारनाथ" }, form: { en: "Shiva as Kedareshvara", hi: "केदारेश्वर शिव" },
    where: { en: "Rudraprayag district, Uttarakhand (Himalaya)", hi: "रुद्रप्रयाग ज़िला, उत्तराखण्ड (हिमालय)" }, region: "n", ll: [30.733, 79.067], llsrc: "Kedarnath Temple (Wikidata Q866014)",
    assoc: { en: "Nara and Narayana, forms of Vishnu, did penance and worshipped Shiva. At their request Shiva stayed at Kedara in the snows, in his own form, as Kedareshvara.",
             hi: "विष्णु के अवतार नर और नारायण ने तप करके शिव की पूजा की। उनकी प्रार्थना पर शिव हिमालय में केदार में अपने ही रूप में केदारेश्वर नाम से स्थित हुए।" },
    src: krs(19, "verses 5–9", "श्लोक ५–९"), url: SP("१९") });
  add("bhimashankar", { n: { en: "Bhimashankar", hi: "भीमाशंकर" }, form: { en: "Shiva as Bhimashankara", hi: "भीमशंकर शिव" },
    where: { en: "Location disputed: see the two claims below", hi: "स्थान विवादित: नीचे दोनों दावे देखें" }, region: "w", ll: null, llsrc: "",
    assoc: { en: "Bhima, son of Kumbhakarna, oppressed the world and imprisoned King Sudakshina of Kamarupa, a devotee of Shiva. Shiva appeared from the king’s earthen linga, destroyed Bhima and stayed there as Bhimashankara. The text places the descent “in the land called Kamarupa” (20.2) and says Bhima lived with his mother “on the Sahya mountain” (20.5).",
             hi: "कुम्भकर्ण के पुत्र भीम ने संसार को सताया और शिवभक्त कामरूप-नरेश सुदक्षिण को बन्दी बना लिया। राजा के पार्थिव लिंग से शिव प्रकट हुए, भीम का संहार किया और वहीं भीमशंकर नाम से स्थित हुए। ग्रन्थ अवतरण ‘कामरूप नामक देश में’ (२०.२) बताता है और कहता है कि भीम अपनी माता के साथ ‘सह्य पर्वत पर’ रहता था (२०.५)।" },
    src: krs("20–21"), url: SP("२०") });
  add("vishwanath", { n: { en: "Kashi Vishwanath", hi: "काशी विश्वनाथ" }, form: { en: "Shiva as Vishveshvara, lord of the universe", hi: "विश्वेश्वर: विश्व के स्वामी शिव" },
    where: { en: "Varanasi, Uttar Pradesh", hi: "वाराणसी, उत्तर प्रदेश" }, region: "n", ll: [25.311, 83.011], llsrc: "Kashi Vishwanath Temple", city: "kashi",
    assoc: { en: "The two chapters tell how Rudra came to Kashi and the greatness of the Vishveshvara linga. Kashi is also called Avimukta, “never forsaken”: the Avimukteshvara linga “stays in Kashi always” (ch. 22).",
             hi: "दोनों अध्याय रुद्र के काशी आगमन और विश्वेश्वर लिंग की महिमा बताते हैं। काशी को अविमुक्त भी कहते हैं, ‘जिसे कभी छोड़ा नहीं गया’: अविमुक्तेश्वर लिंग ‘काशी में सदा रहता है’ (अध्याय २२)।" },
    src: krs("22–23"), url: SP("२२") });
  add("trimbakeshwar", { n: { en: "Trimbakeshwar", hi: "त्र्यम्बकेश्वर" }, form: { en: "Shiva as Tryambaka, the three-eyed", hi: "त्र्यम्बक: त्रिनेत्र शिव" },
    where: { en: "Trimbak, Nashik district, Maharashtra", hi: "त्र्यम्बक, नासिक ज़िला, महाराष्ट्र" }, region: "w", ll: [19.932, 73.531], llsrc: "Trimbakeshwar Temple", city: "nashik",
    assoc: { en: "The sage Gautama, wrongly blamed for killing a cow, did penance. Shiva gave him the Ganga, who flowed here as the Gautami, and stayed beside her as Tryambaka.",
             hi: "गौ-हत्या का झूठा दोष लगने पर गौतम ऋषि ने तप किया। शिव ने उन्हें गंगा दी, जो यहाँ गौतमी नाम से बहीं, और शिव उनके पास त्र्यम्बक रूप में स्थित हुए।" },
    src: krs("24–27", "esp. 26.133", "विशेषतः २६.१३३"), url: SP("२६") });
  add("vaidyanath", { n: { en: "Vaidyanath", hi: "वैद्यनाथ" }, form: { en: "Shiva as Vaidyanatha, lord of physicians", hi: "वैद्यनाथ: वैद्यों के स्वामी शिव" },
    where: { en: "Location disputed: see the claims below", hi: "स्थान विवादित: नीचे दावे देखें" }, region: "e", ll: null, llsrc: "",
    assoc: { en: "Ravana did penance south of the Himalaya and won the linga, on the condition that wherever he set it down it would stay. On the way home he handed it to a cowherd, who could not hold its weight and put it on the ground. It stayed there and became Vaidyanatha.",
             hi: "रावण ने हिमालय के दक्षिण में तप करके लिंग पाया, इस शर्त पर कि वह जहाँ भूमि पर रखा जाएगा, वहीं स्थिर हो जाएगा। घर लौटते समय उसने लिंग एक ग्वाले को दिया, जो उसका भार न सह सका और उसने उसे भूमि पर रख दिया। लिंग वहीं स्थित होकर वैद्यनाथ कहलाया।" },
    src: krs(28, "verses 3–20", "श्लोक ३–२०"), url: SP("२८") });
  add("nageshwar", { n: { en: "Nageshwar", hi: "नागेश्वर" }, form: { en: "Shiva as Nageshvara, with the goddess Nageshvari", hi: "नागेश्वर शिव, नागेश्वरी देवी सहित" },
    where: { en: "Location disputed: see the claims below", hi: "स्थान विवादित: नीचे दावे देखें" }, region: "w", ll: null, llsrc: "",
    assoc: { en: "The demoness Daruka and her husband Daruka terrorised the forest named after her, which the text places “on the western sea” (29.7). Shiva protected his devotee, the merchant Supriya, destroyed the demons and stayed there as Nageshvara.",
             hi: "दारुका राक्षसी और उसके पति दारुक ने उसके नाम के वन में आतंक मचाया, जिसे ग्रन्थ ‘पश्चिमी समुद्र पर’ बताता है (२९.७)। शिव ने अपने भक्त वैश्य सुप्रिय की रक्षा की, राक्षसों का नाश किया और वहीं नागेश्वर नाम से स्थित हुए।" },
    src: krs("29–30"), url: SP("२९") });
  add("rameswaram", { n: { en: "Rameswaram", hi: "रामेश्वरम्" }, form: { en: "Shiva as Rameshvara, worshipped by Rama", hi: "रामेश्वर: श्रीराम द्वारा पूजित शिव" },
    where: { en: "Rameswaram island, Tamil Nadu", hi: "रामेश्वरम् द्वीप, तमिलनाडु" }, region: "s", ll: [9.288, 79.317], llsrc: "Ramanathaswamy Temple",
    assoc: { en: "Before crossing to Lanka, Rama made and worshipped a linga by the sea. Shiva appeared and, at Rama’s request, stayed there as Rameshvara.",
             hi: "लंका जाने से पहले श्रीराम ने समुद्र-तट पर लिंग बनाकर उसकी पूजा की। शिव प्रकट हुए और श्रीराम की प्रार्थना पर रामेश्वर नाम से वहीं स्थित हुए।" },
    src: krs(31), url: SP("३१") });
  add("grishneshwar", { n: { en: "Grishneshwar", hi: "घृष्णेश्वर" }, form: { en: "Shiva as Ghushmeshvara (Ghrishneshvara)", hi: "घुश्मेश्वर (घृष्णेश्वर) शिव" },
    where: { en: "Verul, near Ellora, Maharashtra", hi: "वेरुळ, एलोरा के पास, महाराष्ट्र" }, region: "w", ll: [20.025, 75.170], llsrc: "Ghrishneshwar Temple",
    assoc: { en: "Near a mountain called Deva in the south (32.2), the devout Ghushma made 101 earthen lingas every day and set them in a lake. When her jealous co-wife killed her son, she did not break her worship; Shiva restored the boy and stayed there as Ghushmesha.",
             hi: "दक्षिण दिशा में देव नामक पर्वत के पास (३२.२) भक्त घुश्मा प्रतिदिन एक सौ एक पार्थिव लिंग बनाकर सरोवर में विसर्जित करती थी। ईर्ष्यालु सौत ने उसके पुत्र को मार डाला, फिर भी उसने पूजा नहीं छोड़ी; शिव ने बालक को जीवित किया और वहीं घुश्मेश नाम से स्थित हुए।" },
    src: krs("32–33"), url: SP("३२") });

  // Sapta Puri: the seven cities (whole cities, so the coordinates are the city's)
  add("ayodhya", { n: { en: "Ayodhya", hi: "अयोध्या" }, form: { en: "Rama’s city", hi: "श्रीराम की नगरी" },
    where: { en: "Ayodhya, Uttar Pradesh, on the Sarayu", hi: "अयोध्या, उत्तर प्रदेश, सरयू तट पर" }, region: "n", ll: [26.799, 82.204], llsrc: "Ayodhya",
    assoc: { en: "Capital of Kosala and of Rama’s line; the Valmiki Ramayana describes the city at the start of the Bala Kanda (sarga 5).", hi: "कोसल और रघुवंश की राजधानी; वाल्मीकि रामायण बालकाण्ड के आरम्भ (सर्ग ५) में इस नगरी का वर्णन करती है।" },
    src: { en: "Valmiki Ramayana, Bala Kanda 5; Monier-Williams, Sanskrit-English Dictionary (1899), s.v. ayodhyā", hi: "वाल्मीकि रामायण, बालकाण्ड ५; मोनियर-विलियम्स संस्कृत-अंग्रेज़ी कोश (१८९९), ‘अयोध्या’" }, url: WS + "रामायणम्/बालकाण्डम्/सर्गः_५" });
  add("mathura", { n: { en: "Mathura", hi: "मथुरा" }, form: { en: "Krishna’s birthplace", hi: "श्रीकृष्ण की जन्मभूमि" },
    where: { en: "Mathura, Uttar Pradesh, on the Yamuna", hi: "मथुरा, उत्तर प्रदेश, यमुना तट पर" }, region: "n", ll: [27.492, 77.674], llsrc: "Mathura",
    assoc: { en: "Capital of the Yadavas, “where Bhagavan Hari is ever present”; Krishna is born here in the chapters that follow.", hi: "यादवों की राजधानी, ‘जहाँ भगवान् हरि नित्य सन्निहित हैं’; आगे के अध्यायों में यहीं श्रीकृष्ण का जन्म होता है।" },
    src: { en: "Bhagavata Purana 10.1.27–28", hi: "श्रीमद्भागवत पुराण १०.१.२७–२८" }, url: WS + "श्रीमद्भागवतपुराणम्/स्कन्धः_१०/पूर्वार्धः/अध्यायः_१" });
  add("haridwar", { n: { en: "Maya (Haridwar)", hi: "माया (हरिद्वार)" }, form: { en: "Gangadvara, the door of the Ganga", hi: "गंगाद्वार: गंगा का द्वार" },
    where: { en: "Haridwar, Uttarakhand, on the Ganga", hi: "हरिद्वार, उत्तराखण्ड, गंगा तट पर" }, region: "n", ll: [29.945, 78.163], llsrc: "Haridwar",
    assoc: { en: "Where the Ganga leaves the hills for the plains; the Mahabharata calls it Gangadvara. The district administration notes that Haridwar is also known as Mayapuri, Kapila and Gangadwar.", hi: "जहाँ गंगा पहाड़ों से मैदान में उतरती हैं; महाभारत इसे गंगाद्वार कहता है। ज़िला प्रशासन के अनुसार हरिद्वार को मायापुरी, कपिला और गंगाद्वार भी कहते हैं।" },
    src: { en: "Monier-Williams (1899), s.v. gaṅgā-dvāra, p. 341; Haridwar district, Government of Uttarakhand", hi: "मोनियर-विलियम्स (१८९९), ‘गंगाद्वार’, पृ. ३४१; हरिद्वार ज़िला, उत्तराखण्ड सरकार" }, url: "https://haridwar.nic.in/history/" });
  add("kashi", { n: { en: "Kashi (Varanasi)", hi: "काशी (वाराणसी)" }, form: { en: "Shiva’s city", hi: "शिव की नगरी" },
    where: { en: "Varanasi, Uttar Pradesh, on the Ganga", hi: "वाराणसी, उत्तर प्रदेश, गंगा तट पर" }, region: "n", ll: [25.319, 83.013], llsrc: "Varanasi",
    assoc: { en: "The whole Kashi Khanda of the Skanda Purana is given to this city; its Jyotirlinga is Vishveshvara.", hi: "स्कन्द पुराण का पूरा काशी खण्ड इसी नगरी को समर्पित है; यहाँ का ज्योतिर्लिंग विश्वेश्वर है।" },
    src: { en: "Skanda Purana, Kashi Khanda; Shiva Purana, Koti Rudra Samhita 22–23", hi: "स्कन्द पुराण, काशी खण्ड; शिव पुराण, कोटिरुद्र संहिता २२–२३" }, url: WS + "स्कन्दपुराणम्/खण्डः_४_(काशीखण्डः)" });
  add("kanchi", { n: { en: "Kanchi (Kanchipuram)", hi: "कांची (कांचीपुरम्)" }, form: { en: "City of temples to Shiva, Vishnu and Kamakshi", hi: "शिव, विष्णु और कामाक्षी के मन्दिरों की नगरी" },
    where: { en: "Kanchipuram, Tamil Nadu", hi: "कांचीपुरम्, तमिलनाडु" }, region: "s", ll: [12.832, 79.704], llsrc: "Kanchipuram",
    assoc: { en: "Monier-Williams records Kanchi as one of the seven sacred cities; the Ashtadasha Shakti Peetha Stotram names it as the seat of Kamakshi.", hi: "मोनियर-विलियम्स कोश कांची को सात पवित्र नगरियों में गिनता है; अष्टादश शक्तिपीठ स्तोत्र इसे कामाक्षी का पीठ बताता है।" },
    src: { en: "Monier-Williams (1899), s.v. kāñcī, p. 268; Ashtadasha Shakti Peetha Stotram 1", hi: "मोनियर-विलियम्स (१८९९), ‘कांची’, पृ. २६८; अष्टादश शक्तिपीठ स्तोत्र १" }, url: WS + "अष्टादशशक्तिपीठस्तोत्रम्" });
  add("ujjain", { n: { en: "Avantika (Ujjain)", hi: "अवन्तिका (उज्जैन)" }, form: { en: "City of Mahakala", hi: "महाकाल की नगरी" },
    where: { en: "Ujjain, Madhya Pradesh, on the Shipra", hi: "उज्जैन, मध्य प्रदेश, क्षिप्रा तट पर" }, region: "c", ll: [23.170, 75.790], llsrc: "Ujjain",
    assoc: { en: "Avanti or Ujjayini, where Shiva stands as Mahakala; the Avanti Khanda of the Skanda Purana is given to it.", hi: "अवन्ती या उज्जयिनी, जहाँ शिव महाकाल रूप में स्थित हैं; स्कन्द पुराण का अवन्ती खण्ड इसी को समर्पित है।" },
    src: { en: "Shiva Purana, Koti Rudra Samhita 16–17; Monier-Williams (1899), s.v. avantikā", hi: "शिव पुराण, कोटिरुद्र संहिता १६–१७; मोनियर-विलियम्स (१८९९), ‘अवन्तिका’" }, url: SP("१६") });
  add("dwarka", { n: { en: "Dvaravati (Dwarka)", hi: "द्वारवती (द्वारका)" }, form: { en: "Krishna’s capital", hi: "श्रीकृष्ण की राजधानी" },
    where: { en: "Dwarka, Gujarat, on the Arabian Sea", hi: "द्वारका, गुजरात, अरब सागर तट पर" }, region: "w", ll: [22.246, 68.967], llsrc: "Dwarka",
    assoc: { en: "Dvaravati, the capital of Krishna in the Mahabharata and the Harivamsha.", hi: "द्वारवती, महाभारत और हरिवंश में श्रीकृष्ण की राजधानी।" },
    src: { en: "Monier-Williams (1899), s.v. dvāra-vatī, p. 504 (citing the Mahabharata and Harivamsha)", hi: "मोनियर-विलियम्स (१८९९), ‘द्वारवती’, पृ. ५०४ (महाभारत और हरिवंश के सन्दर्भ सहित)" }, url: MW });

  // Char Dham and the Himalayan Chota Char Dham (Rameswaram and Kedarnath are the Jyotirlinga entries above)
  add("badrinath", { n: { en: "Badrinath", hi: "बदरीनाथ" }, form: { en: "Vishnu as Badri-Narayana", hi: "बदरी-नारायण रूप में विष्णु" },
    where: { en: "Chamoli district, Uttarakhand, on the Alaknanda", hi: "चमोली ज़िला, उत्तराखण्ड, अलकनन्दा तट पर" }, region: "n", ll: [30.745, 79.491], llsrc: "Badrinath Temple",
    assoc: { en: "Before leaving the world, Krishna sends Uddhava to “my ashram called Badari”, to bathe there and behold the Alakananda.", hi: "पृथ्वी छोड़ने से पहले श्रीकृष्ण उद्धव को ‘बदरी नामक मेरे आश्रम’ भेजते हैं, वहाँ स्नान करने और अलकनन्दा के दर्शन के लिए।" },
    src: { en: "Bhagavata Purana 11.29.41–42; the Skanda Purana has a Badarikashrama Mahatmya (Vaishnava Khanda)", hi: "श्रीमद्भागवत पुराण ११.२९.४१–४२; स्कन्द पुराण में बदरिकाश्रम माहात्म्य है (वैष्णव खण्ड)" },
    url: WS + "श्रीमद्भागवतपुराणम्/स्कन्धः_११/अध्यायः_२९", recite: ["vishnu-sahasranama", "achyutashtakam", "om-jai-jagdish-hare"] });
  add("dwarkadhish", { n: { en: "Dwarkadhish, Dwarka", hi: "द्वारकाधीश, द्वारका" }, form: { en: "Krishna as Dwarkadhish, king of Dwarka", hi: "द्वारका के राजा श्रीकृष्ण" },
    where: { en: "Dwarka, Gujarat", hi: "द्वारका, गुजरात" }, region: "w", ll: [22.238, 68.968], llsrc: "Dwarkadhish Temple", city: "dwarka",
    assoc: { en: "Dvaravati, the capital of Krishna in the Mahabharata and the Harivamsha.", hi: "द्वारवती, महाभारत और हरिवंश में श्रीकृष्ण की राजधानी।" },
    src: { en: "Monier-Williams (1899), s.v. dvāra-vatī, p. 504", hi: "मोनियर-विलियम्स (१८९९), ‘द्वारवती’, पृ. ५०४" }, url: MW, recite: ["madhurashtakam", "aarti-kunj-bihari"] });
  add("puri", { n: { en: "Jagannath, Puri", hi: "जगन्नाथ, पुरी" }, form: { en: "Vishnu as Jagannatha, with Balabhadra and Subhadra", hi: "जगन्नाथ रूप में विष्णु, बलभद्र और सुभद्रा सहित" },
    where: { en: "Puri, Odisha, on the Bay of Bengal", hi: "पुरी, ओडिशा, बंगाल की खाड़ी के तट पर" }, region: "e", ll: [19.805, 85.818], llsrc: "Jagannath Temple, Puri",
    assoc: { en: "The Purushottama Kshetra Mahatmya of the Skanda Purana is given to this place and to King Indradyumna; it says that here Janardana “has taken a body made of wood” (19.54).", hi: "स्कन्द पुराण का पुरुषोत्तम क्षेत्र माहात्म्य इसी स्थान और राजा इन्द्रद्युम्न को समर्पित है; उसके अनुसार यहाँ जनार्दन ने ‘दारुमय देह’ धारण किया है (१९.५४)।" },
    src: { en: "Skanda Purana, Vaishnava Khanda, Purushottama Kshetra Mahatmya, ch. 19–20", hi: "स्कन्द पुराण, वैष्णव खण्ड, पुरुषोत्तम क्षेत्र माहात्म्य, अध्याय १९–२०" },
    url: WS + "स्कन्दपुराणम्/खण्डः_२_(वैष्णवखण्डः)/पुरुषोत्तमजगन्नाथमाहात्म्यम्/अध्यायः_१९", recite: ["achyutashtakam", "vishnu-sahasranama"] });
  add("yamunotri", { n: { en: "Yamunotri", hi: "यमुनोत्री" }, form: { en: "The goddess Yamuna, at the source of the river", hi: "देवी यमुना, नदी के उद्गम पर" },
    where: { en: "Uttarkashi district, Uttarakhand", hi: "उत्तरकाशी ज़िला, उत्तराखण्ड" }, region: "n", ll: [31.017, 78.450], llsrc: "Yamunotri Temple", assoc: null });
  add("gangotri", { n: { en: "Gangotri", hi: "गंगोत्री" }, form: { en: "The goddess Ganga, near the source of the Bhagirathi", hi: "देवी गंगा, भागीरथी के उद्गम के पास" },
    where: { en: "Uttarkashi district, Uttarakhand", hi: "उत्तरकाशी ज़िला, उत्तराखण्ड" }, region: "n", ll: [30.994, 78.941], llsrc: "Gangotri",
    assoc: { en: "King Bhagiratha’s penance brings the Ganga down from heaven; Shiva receives her on his head and she follows Bhagiratha’s chariot. The river is called Bhagirathi after him.", hi: "राजा भगीरथ के तप से गंगा स्वर्ग से उतरती हैं; शिव उन्हें अपने सिर पर धारण करते हैं और वे भगीरथ के रथ के पीछे चलती हैं। उन्हीं के नाम पर नदी भागीरथी कहलाती है।" },
    src: { en: "Valmiki Ramayana, Bala Kanda 42–44 (the name Bhagirathi: 44)", hi: "वाल्मीकि रामायण, बालकाण्ड ४२–४४ (भागीरथी नाम: ४४)" }, url: WS + "रामायणम्/बालकाण्डम्/सर्गः_४३", recite: ["om-jai-gange-mata"] });

  // seasons of the two Himalayan dhams run by the temple committee (BKTC)
  P.kedarnath.season = { en: "The shrine closes on the first day of Kartik (October–November) and reopens in Vaishakh (April–May), on a date the temple committee announces in advance.", hi: "मन्दिर कार्तिक के पहले दिन (अक्टूबर–नवम्बर) बन्द होता है और वैशाख (अप्रैल–मई) में फिर खुलता है; तिथि मन्दिर समिति पहले से घोषित करती है।",
    src: { en: "Shri Badarinath-Shri Kedarnath Temple Committee", hi: "श्री बदरीनाथ-श्री केदारनाथ मन्दिर समिति" }, url: "https://badrinath-kedarnath.gov.in/AboutUs/shri-kedarnath.aspx" };
  P.badrinath.season = { en: "Open from April or May to November.", hi: "अप्रैल या मई से नवम्बर तक खुला रहता है।",
    src: { en: "Shri Badarinath-Shri Kedarnath Temple Committee", hi: "श्री बदरीनाथ-श्री केदारनाथ मन्दिर समिति" }, url: "https://badrinath-kedarnath.gov.in/AboutUs/shri-badrinath.aspx" };

  // Kumbh Mela: the four sites. Rules as published by the Government of India's Kumbh site; nothing is computed here.
  const KG = { en: "Kumbh Mela, Government of India / Uttar Pradesh (kumbh.gov.in), Astrological significance", hi: "कुम्भ मेला की आधिकारिक साइट, ज्योतिषीय महत्त्व" }, KGU = "https://kumbh.gov.in/en/astrologicalsignificance";
  const NT = { en: "Nashik-Trimbakeshwar Kumbh Mela Authority, Government of Maharashtra", hi: "नासिक-त्र्यम्बकेश्वर कुम्भ मेला प्राधिकरण, महाराष्ट्र सरकार" }, NTU = "https://simhasthamahakumbh.maharashtra.gov.in/what-is-the-kumbh-mela";
  const when = (en, hi, src = KG, url = KGU) => ({ k: { en: "When it is held", hi: "कब होता है" }, v: { en, hi }, src, url });
  const river = (en, hi) => ({ k: { en: "River", hi: "नदी" }, v: { en, hi } });
  add("kumbh-prayagraj", { n: { en: "Prayagraj (Prayaga)", hi: "प्रयागराज (प्रयाग)" }, form: { en: "The confluence of the Ganga and the Yamuna", hi: "गंगा और यमुना का संगम" },
    where: { en: "Prayagraj, Uttar Pradesh", hi: "प्रयागराज, उत्तर प्रदेश" }, region: "n", ll: [25.436, 81.846], llsrc: "Prayagraj (city)",
    assoc: { en: "Pulastya tells Bhishma that Prayaga is spoken of as greater than all tirthas (Mahabharata). The Matsya Purana says that in the month of Magha countless tirthas and rivers come to the confluence of the Ganga and the Yamuna, and that three days’ bathing there in Magha equals the gift of a hundred thousand cows.",
             hi: "पुलस्त्य भीष्म से कहते हैं कि प्रयाग को सब तीर्थों से बढ़कर कहा जाता है (महाभारत)। मत्स्य पुराण कहता है कि माघ मास में असंख्य तीर्थ और नदियाँ गंगा-यमुना के संगम पर आती हैं, और माघ में वहाँ तीन दिन के स्नान का फल एक लाख गौओं के दान के बराबर है।" },
    src: { en: "Mahabharata, Aranyaka Parva 83.79; Matsya Purana 107.7–8", hi: "महाभारत, आरण्यक पर्व ८३.७९; मत्स्य पुराण १०७.७–८" }, url: WS + "मत्स्यपुराणम्/अध्यायः_१०७",
    extra: [river("Ganga and Yamuna, at their confluence", "गंगा और यमुना, संगम पर"),
      when("When the Sun is in Capricorn (Makara) and Jupiter in Taurus (Vrishabha). The same page gives a second rule: Jupiter in Aries with the Sun and Moon in Capricorn, on the new moon.", "जब सूर्य मकर में और बृहस्पति वृषभ में हों। यही पृष्ठ दूसरा नियम भी देता है: बृहस्पति मेष में और सूर्य-चन्द्र मकर में, अमावस्या के दिन।")] });
  add("kumbh-haridwar", { n: { en: "Haridwar", hi: "हरिद्वार" }, form: { en: "Gangadvara, where the Ganga enters the plains", hi: "गंगाद्वार, जहाँ गंगा मैदान में उतरती हैं" },
    where: { en: "Har Ki Pauri, Haridwar, Uttarakhand", hi: "हर की पौड़ी, हरिद्वार, उत्तराखण्ड" }, region: "n", ll: [29.957, 78.171], llsrc: "Har Ki Pauri", city: "haridwar", assoc: null,
    extra: [river("Ganga", "गंगा"), when("When Jupiter is in Aquarius (Kumbha) and the Sun enters Aries (Mesha).", "जब बृहस्पति कुम्भ में हों और सूर्य मेष में प्रवेश करें।")] });
  add("kumbh-ujjain", { n: { en: "Ujjain (Simhastha)", hi: "उज्जैन (सिंहस्थ)" }, form: { en: "On the Shipra, in Mahakala’s city", hi: "क्षिप्रा तट पर, महाकाल की नगरी में" },
    where: { en: "Ujjain, Madhya Pradesh", hi: "उज्जैन, मध्य प्रदेश" }, region: "c", ll: [23.170, 75.790], llsrc: "Ujjain (city)", city: "ujjain", assoc: null,
    extra: [river("Shipra (Kshipra)", "क्षिप्रा"), when("When Jupiter is in Leo (Simha) and the Sun enters Aries (Mesha). A second rule: Jupiter in Libra, with the Sun and Moon together on Kartika Amavasya.", "जब बृहस्पति सिंह में हों और सूर्य मेष में प्रवेश करें। दूसरा नियम: बृहस्पति तुला में, और कार्तिक अमावस्या को सूर्य-चन्द्र साथ हों।")] });
  add("kumbh-nashik", { n: { en: "Nashik and Trimbakeshwar (Simhastha)", hi: "नासिक और त्र्यम्बकेश्वर (सिंहस्थ)" }, form: { en: "On the Godavari, called the Gautami", hi: "गोदावरी तट पर, जिसे गौतमी कहते हैं" },
    where: { en: "Ramkund (Ramtirth), Nashik, and Kushavarta, Trimbakeshwar, Maharashtra", hi: "रामकुण्ड (रामतीर्थ), नासिक, और कुशावर्त, त्र्यम्बकेश्वर, महाराष्ट्र" }, region: "w", ll: [19.997, 73.790], llsrc: "Nashik (city)", city: "nashik",
    assoc: { en: "After Shiva gives the Ganga to Gautama as the Gautami, the Shiva Purana says: “From that day, when Jupiter is in Leo, all the tirthas, holy places and gods come here”, and with them Pushkara and the other lakes and the Ganga and the other rivers.",
             hi: "शिव जब गौतम को गौतमी रूप में गंगा देते हैं, तब शिव पुराण कहता है: ‘उसी दिन से, जब बृहस्पति सिंह राशि में होते हैं, सब तीर्थ, क्षेत्र और देवता यहाँ आते हैं’, और उनके साथ पुष्कर आदि सरोवर तथा गंगा आदि नदियाँ।" },
    src: krs(26, "verses 50–52", "श्लोक ५०–५२"), url: SP("२६"),
    extra: [river("Godavari", "गोदावरी"), when("When Jupiter moves into Leo (Simha). A second rule: Jupiter, the Sun and the Moon in Cancer on the new moon.", "जब बृहस्पति सिंह में प्रवेश करें। दूसरा नियम: अमावस्या को बृहस्पति, सूर्य और चन्द्र कर्क में हों।"),
      { k: { en: "Note", hi: "टिप्पणी" }, v: { en: "The Nashik-Trimbakeshwar authority gives the rule as Jupiter and the Sun in Leo.", hi: "नासिक-त्र्यम्बकेश्वर प्राधिकरण नियम को ‘बृहस्पति और सूर्य सिंह में’ बताता है।" }, src: NT, url: NTU }] });

  // Ashtadasha Shakti Peetha: the stotram names the place and the goddess. A modern site is given only where an official
  // (government or temple) page identifies it; otherwise the site is left unidentified (region "u").
  const DB = WS + "देवीभागवतपुराणम्/स्कन्धः_०७/अध्यायः_३०";
  const off = (en, hi, src, url) => ({ k: { en: "Official source", hi: "आधिकारिक स्रोत" }, v: { en, hi }, src, url });
  const dbp = (v, en, hi) => ({ assoc: { en, hi }, src: { en: `Devi Bhagavata Purana 7.30.${v}`, hi: `देवीभागवत पुराण ७.३०.${v}` }, url: DB });
  const STV = (n) => ({ en: `Named in verse ${n} of the stotram.`, hi: `स्तोत्र के श्लोक ${n} में नाम।` });
  const sp = (id, o) => add(id, Object.assign({ assoc: null, recite: [] }, o));
  sp("sp-lanka", { n: { en: "Shankari, Lanka", hi: "शांकरी, लंका" }, form: STV(1),
    where: { en: "Lanka (Sri Lanka). The shrine is not identified here: no official source was found.", hi: "लंका (श्रीलंका)। मन्दिर यहाँ निश्चित नहीं किया गया: कोई आधिकारिक स्रोत नहीं मिला।" }, region: "x", ll: null });
  sp("sp-kanchi", { n: { en: "Kamakshi, Kanchi", hi: "कामाक्षी, कांची" }, form: STV(1),
    where: { en: "Kamakshi Amman temple, Kanchipuram, Tamil Nadu", hi: "कामाक्षी अम्मन मन्दिर, कांचीपुरम्, तमिलनाडु" }, region: "s", ll: [12.841, 79.703], llsrc: "Kamakshi Amman Temple", city: "kanchi",
    fest: { en: "Navaratri, in September or October, is the most significant festival.", hi: "नवरात्र, सितम्बर या अक्टूबर में, सबसे प्रमुख पर्व है।", src: { en: "Incredible India (Ministry of Tourism): Kamatchi Amman Temple", hi: "इनक्रेडिबल इंडिया (पर्यटन मन्त्रालय): कामाक्षी अम्मन मन्दिर" }, url: "https://www.incredibleindia.gov.in/en/tamil-nadu/kanchipuram/kamatchi-amman-temple" } });
  sp("sp-pradyumna", { n: { en: "Shrinkhala, Pradyumna", hi: "शृंखला, प्रद्युम्न" }, form: STV(1),
    where: { en: "Not identified here: no official or textual source was found for the site.", hi: "यहाँ निश्चित नहीं: स्थल के लिए कोई आधिकारिक या ग्रन्थीय स्रोत नहीं मिला।" }, region: "u", ll: null });
  sp("sp-krauncha", { n: { en: "Chamundi, Krauncha-pattana", hi: "चामुण्डी, क्रौंचपट्टन" }, form: STV(1),
    where: { en: "Not identified here: no official source was found that names a modern site for Krauncha-pattana.", hi: "यहाँ निश्चित नहीं: क्रौंचपट्टन का आधुनिक स्थल बतानेवाला कोई आधिकारिक स्रोत नहीं मिला।" }, region: "u", ll: null });
  sp("sp-alampur", { n: { en: "Jogulamba, Alampura", hi: "जोगुलाम्बा, अलमपुर" }, form: STV(2),
    where: { en: "Jogulamba temple, Alampur, Telangana", hi: "जोगुलाम्बा मन्दिर, अलमपुर, तेलंगाना" }, region: "s", ll: [15.877, 78.132], llsrc: "Jogulamba Temple, Alampur",
    extra: [off("Telangana Tourism: “the 5th Shakti Peeta among 18 shakti peetams”.", "तेलंगाना पर्यटन: ‘१८ शक्तिपीठों में पाँचवाँ’।", { en: "Telangana Tourism, Alampur Jogulamba Temple (archived 2022)", hi: "तेलंगाना पर्यटन, अलमपुर जोगुलाम्बा मन्दिर (२०२२ की प्रति)" }, "http://web.archive.org/web/20220728203014/https://telanganatourism.gov.in/partials/destinations/divine-destinations/mahabubnagar/alampur-jogulamba-temple.html")] });
  sp("sp-srisailam", { n: { en: "Bhramarambika, Shrishaila", hi: "भ्रमराम्बिका, श्रीशैल" }, form: STV(2),
    where: { en: "Bhramaramba shrine, Mallikarjuna temple, Srisailam, Andhra Pradesh", hi: "भ्रमराम्बा मन्दिर, मल्लिकार्जुन मन्दिर परिसर, श्रीशैलम्, आन्ध्र प्रदेश" }, region: "s", ll: [16.074, 78.868], llsrc: "Mallikarjuna Temple, Srisailam", city: "mallikarjuna",
    ...dbp(61, "The Devi Bhagavata’s list of 108 seats names the goddess at Shrishaila as Madhavi.", "देवीभागवत की १०८ पीठों की सूची श्रीशैल पर देवी को माधवी कहती है।"),
    extra: [off("Utsav portal (Ministry of Tourism), from the temple: “among the 18 Maha Shakti Peethas, the 6th is Sri Bhramaramba Devi temple”.", "उत्सव पोर्टल (पर्यटन मन्त्रालय), मन्दिर की ओर से: ‘१८ महाशक्तिपीठों में छठा श्री भ्रमराम्बा देवी मन्दिर है’।", { en: "Utsav (Ministry of Tourism): Srisailam temple", hi: "उत्सव (पर्यटन मन्त्रालय): श्रीशैलम् मन्दिर" }, "https://utsav.gov.in/view-darshan/srisailam-temple")],
    fest: { en: "The Maha Shivaratri Brahmotsavam, eleven days in the month of Magha.", hi: "महाशिवरात्रि ब्रह्मोत्सव, माघ मास में ग्यारह दिन।", src: { en: "Utsav: Srisailam Maha Shivaratri Brahmotsavalu", hi: "उत्सव: श्रीशैलम् महाशिवरात्रि ब्रह्मोत्सव" }, url: "https://utsav.gov.in/view-event/srisailam-maha-sivaratri-bramhostavalu" } });
  sp("sp-kolhapur", { n: { en: "Mahalakshmi, Kolhapura", hi: "महालक्ष्मी, कोल्हापुर" }, form: STV(2),
    where: { en: "Mahalakshmi (Ambabai) temple, Kolhapur, Maharashtra", hi: "महालक्ष्मी (अम्बाबाई) मन्दिर, कोल्हापुर, महाराष्ट्र" }, region: "w", ll: [16.700, 74.233], llsrc: "Mahalakshmi Temple, Kolhapur",
    extra: [off("Maharashtra Tourism: “one of the revered Shakti Peethas”.", "महाराष्ट्र पर्यटन: ‘पूज्य शक्तिपीठों में से एक’।", { en: "Maharashtra Tourism: Mahalaxmi temple", hi: "महाराष्ट्र पर्यटन: महालक्ष्मी मन्दिर" }, "https://maharashtratourism.gov.in/temple/mahalaxmi/")],
    fest: { en: "Navaratri is the most celebrated festival.", hi: "नवरात्र सबसे धूमधाम से मनाया जानेवाला पर्व है।", src: { en: "Maharashtra Tourism: Mahalaxmi temple", hi: "महाराष्ट्र पर्यटन: महालक्ष्मी मन्दिर" }, url: "https://maharashtratourism.gov.in/temple/mahalaxmi/" },
    recite: ["kanakadhara-stotram", "lakshmi-namastestu-mahamaye", "om-jai-lakshmi-mata"] });
  sp("sp-mahur", { n: { en: "Ekavirika, Mahurya", hi: "एकवीरा, माहूर" }, form: STV(2),
    where: { en: "Renuka Devi temple, Mahur, Nanded district, Maharashtra (the official pages name the goddess Renuka)", hi: "रेणुका देवी मन्दिर, माहूर, नांदेड़ ज़िला, महाराष्ट्र (आधिकारिक पृष्ठ देवी को रेणुका कहते हैं)" }, region: "w", ll: [19.848, 77.924], llsrc: "Mahur, Maharashtra (town)",
    extra: [off("Nanded district: “considered to be one of the Shaktipith of Maharashtra”.", "नांदेड़ ज़िला प्रशासन: ‘महाराष्ट्र के शक्तिपीठों में से एक माना जाता है’।", { en: "Nanded district, Government of Maharashtra: Mahur Gadh", hi: "नांदेड़ ज़िला, महाराष्ट्र सरकार: माहूरगढ़" }, "https://nanded.gov.in/tourist-place/mahur-gadh/")],
    fest: { en: "A large fair in honour of Renuka Devi every year on Dasara.", hi: "हर वर्ष दशहरे पर रेणुका देवी के सम्मान में बड़ा मेला।", src: { en: "Nanded district: Mahur Gadh", hi: "नांदेड़ ज़िला: माहूरगढ़" }, url: "https://nanded.gov.in/tourist-place/mahur-gadh/" } });
  sp("sp-ujjain", { n: { en: "Mahakali, Ujjayini", hi: "महाकाली, उज्जयिनी" }, form: STV(3),
    where: { en: "Ujjain, Madhya Pradesh (the dot marks the city). Which temple is meant is disputed; Madhya Pradesh Tourism calls the Harsiddhi temple one of the two Shakti Peethas of the state.", hi: "उज्जैन, मध्य प्रदेश (बिन्दु नगर का है)। कौन-सा मन्दिर अभिप्रेत है, इस पर मतभेद है; मध्य प्रदेश पर्यटन हरसिद्धि मन्दिर को राज्य के दो शक्तिपीठों में से एक कहता है।" }, region: "c", ll: [23.170, 75.790], llsrc: "Ujjain (city)", city: "ujjain",
    extra: [off("Madhya Pradesh Tourism: “the Harsiddhi temple is one of the two revered Shakti Peethas of Madhya Pradesh”.", "मध्य प्रदेश पर्यटन: ‘हरसिद्धि मन्दिर मध्य प्रदेश के दो पूज्य शक्तिपीठों में से एक है’।", { en: "Madhya Pradesh Tourism: Harsiddhi temple", hi: "मध्य प्रदेश पर्यटन: हरसिद्धि मन्दिर" }, "https://www.mptourism.com/harsiddhi-temple-shakti-peetha-in-Ujjain.html")] });
  sp("sp-pithapuram", { n: { en: "Puruhutika, Pithika", hi: "पुरुहूतिका, पीठिका" }, form: STV(3),
    where: { en: "Kukkuteswara temple, Pithapuram, Kakinada district, Andhra Pradesh", hi: "कुक्कुटेश्वर मन्दिर, पिठापुरम्, काकीनाडा ज़िला, आन्ध्र प्रदेश" }, region: "s", ll: [17.107, 82.243], llsrc: "Kukkuteswara Temple",
    extra: [off("Utsav portal, from the temple: “the 10th Sakthi Peetham of the 18 Shakti Peethas”.", "उत्सव पोर्टल, मन्दिर की ओर से: ‘१८ शक्तिपीठों में दसवाँ’।", { en: "Utsav (Ministry of Tourism): Puruhutika Devi Navaratri", hi: "उत्सव (पर्यटन मन्त्रालय): पुरुहूतिका देवी नवरात्र" }, "https://utsav.gov.in/view-event/shri-puruhutika-devi-ammavari-navaratri-ustavalu-padagaya-pitapuram-kakinada-district-1")],
    fest: { en: "Navaratri, the major festival of the temple.", hi: "नवरात्र, इस मन्दिर का प्रमुख पर्व।", src: { en: "Utsav: Puruhutika Devi Navaratri", hi: "उत्सव: पुरुहूतिका देवी नवरात्र" }, url: "https://utsav.gov.in/view-event/shri-puruhutika-devi-ammavari-navaratri-ustavalu-padagaya-pitapuram-kakinada-district-1" } });
  sp("sp-odhya", { n: { en: "Girija, Odhya", hi: "गिरिजा, ओढ्या" }, form: STV(3),
    where: { en: "Biraja temple, Jajpur, Odisha: the district administration says Jajpur “is also known as Viraja Kshetra or Biraja Peetha”. No official source names the stotram’s Girija here.", hi: "बिरजा मन्दिर, जाजपुर, ओडिशा: ज़िला प्रशासन के अनुसार जाजपुर ‘विरजा क्षेत्र या बिरजा पीठ’ भी कहलाता है। कोई आधिकारिक स्रोत यहाँ स्तोत्र की गिरिजा का नाम नहीं लेता।" }, region: "e", ll: [20.834, 86.338], llsrc: "Biraja Temple",
    extra: [off("Jajpur district, Government of Odisha: Biraja Kshetra.", "जाजपुर ज़िला, ओडिशा सरकार: बिरजा क्षेत्र।", { en: "Jajpur district: Biraja Khetra", hi: "जाजपुर ज़िला: बिरजा क्षेत्र" }, "https://jajpur.odisha.gov.in/en/tourism/tourist-places/biraja-khetra")] });
  sp("sp-draksharamam", { n: { en: "Manikya, Dakshavataka", hi: "माणिक्या, दक्षवाटक" }, form: STV(3),
    where: { en: "Manikyamba, in the Bhimeswara Swamy temple, Draksharamam, Andhra Pradesh", hi: "माणिक्याम्बा, भीमेश्वर स्वामी मन्दिर, द्राक्षारामम्, आन्ध्र प्रदेश" }, region: "s", ll: [16.793, 82.064], llsrc: "Draksharamam",
    extra: [off("East Godavari district: “out of these eighteen Sri Manikyamba of Draksharama is the Twelfth”.", "पूर्वी गोदावरी ज़िला: ‘इन अठारह में द्राक्षाराम की श्री माणिक्याम्बा बारहवीं हैं’।", { en: "East Godavari district, Government of Andhra Pradesh: Draksharamam", hi: "पूर्वी गोदावरी ज़िला, आन्ध्र प्रदेश सरकार: द्राक्षारामम्" }, "https://eastgodavari.ap.gov.in/?p=8103")],
    fest: { en: "Devi Navaratri, the month of Kartika, Dhanurmasa, Maha Shivaratri and the Kalyanam.", hi: "देवी नवरात्र, कार्तिक मास, धनुर्मास, महाशिवरात्रि और कल्याणोत्सव।", src: { en: "East Godavari district: Draksharamam", hi: "पूर्वी गोदावरी ज़िला: द्राक्षारामम्" }, url: "https://eastgodavari.ap.gov.in/?p=8103" } });
  sp("sp-kamakhya", { n: { en: "Kamarupa, Harikshetra", hi: "कामरूपा, हरिक्षेत्र" }, form: STV(4),
    where: { en: "Kamakhya temple, Nilachal hill, Guwahati, Assam", hi: "कामाख्या मन्दिर, नीलाचल पर्वत, गुवाहाटी, असम" }, region: "e", ll: [26.166, 91.706], llsrc: "Kamakhya Temple",
    extra: [off("Assam Tourism: “the most sacred and oldest of the 51 shaktipeeths”.", "असम पर्यटन: ‘५१ शक्तिपीठों में सबसे पवित्र और प्राचीन’।", { en: "Assam Tourism: Kamakhya Temple", hi: "असम पर्यटन: कामाख्या मन्दिर" }, "https://assamtourism.gov.in/Kamakhya-Temple.php")],
    fest: { en: "The annual Ambubachi Mela.", hi: "वार्षिक अम्बुबाची मेला।", src: { en: "Assam Tourism: Kamakhya Temple", hi: "असम पर्यटन: कामाख्या मन्दिर" }, url: "https://assamtourism.gov.in/Kamakhya-Temple.php" } });
  sp("sp-prayag", { n: { en: "Madhaveshvari, Prayaga", hi: "माधवेश्वरी, प्रयाग" }, form: STV(4),
    where: { en: "Prayagraj, Uttar Pradesh (the dot marks the city). The temple is not identified here: no official source was found.", hi: "प्रयागराज, उत्तर प्रदेश (बिन्दु नगर का है)। मन्दिर यहाँ निश्चित नहीं: कोई आधिकारिक स्रोत नहीं मिला।" }, region: "n", ll: [25.436, 81.846], llsrc: "Prayagraj (city)", city: "kumbh-prayagraj",
    ...dbp(56, "The Devi Bhagavata’s list of 108 seats names the goddess at Prayaga as Lalita.", "देवीभागवत की १०८ पीठों की सूची प्रयाग में देवी को ललिता कहती है।") });
  sp("sp-jwala", { n: { en: "Vaishnavi, Jvala", hi: "वैष्णवी, ज्वाला" }, form: STV(4),
    where: { en: "Jawalamukhi temple, Kangra district, Himachal Pradesh", hi: "ज्वालामुखी मन्दिर, कांगड़ा ज़िला, हिमाचल प्रदेश" }, region: "n", ll: [31.875, 76.324], llsrc: "Jwalamukhi temple, Himachal Pradesh",
    extra: [off("Kangra district: “one of the most revered 51 Shakti Peethas in India”.", "कांगड़ा ज़िला प्रशासन: ‘भारत के ५१ शक्तिपीठों में सबसे पूज्य में से एक’।", { en: "Kangra district, Government of Himachal Pradesh: Shri Jawalamukhi Mata temple", hi: "कांगड़ा ज़िला, हिमाचल प्रदेश सरकार: श्री ज्वालामुखी माता मन्दिर" }, "https://hpkangra.nic.in/tourist-place/shri-jawalamukhi-mata-temple/")],
    fest: { en: "Navaratri, when crowds and special pujas are at their peak.", hi: "नवरात्र, जब भीड़ और विशेष पूजाएँ सबसे अधिक होती हैं।", src: { en: "Kangra district: Shri Jawalamukhi Mata temple", hi: "कांगड़ा ज़िला: श्री ज्वालामुखी माता मन्दिर" }, url: "https://hpkangra.nic.in/tourist-place/shri-jawalamukhi-mata-temple/" } });
  sp("sp-gaya", { n: { en: "Mangalyagaurika, Gaya", hi: "मांगल्यगौरी, गया" }, form: STV(4),
    where: { en: "Mangla Gauri temple, Gaya, Bihar", hi: "मंगला गौरी मन्दिर, गया, बिहार" }, region: "e", ll: [24.775, 85.002], llsrc: "Mangla Gauri Temple",
    ...dbp(64, "The Devi Bhagavata’s list names the goddess at Gaya as Mangala.", "देवीभागवत की सूची गया में देवी को मंगला कहती है।"),
    extra: [off("Bihar Tourism: “one of the eighteen Maha Shakti Peethas”.", "बिहार पर्यटन: ‘अठारह महाशक्तिपीठों में से एक’।", { en: "Bihar Tourism: Mangala Gauri", hi: "बिहार पर्यटन: मंगला गौरी" }, "https://tourism.bihar.gov.in/en/destinations/gaya/mangala-gauri")] });
  sp("sp-varanasi", { n: { en: "Vishalakshi, Varanasi", hi: "विशालाक्षी, वाराणसी" }, form: STV(5),
    where: { en: "Vishalakshi temple, Varanasi, Uttar Pradesh", hi: "विशालाक्षी मन्दिर, वाराणसी, उत्तर प्रदेश" }, region: "n", ll: [25.309, 83.011], llsrc: "Vishalakshi Temple", city: "kashi",
    ...dbp(55, "The Devi Bhagavata’s list begins with this seat: “Vishalakshi in Varanasi”.", "देवीभागवत की सूची इसी पीठ से आरम्भ होती है: ‘वाराणसी में विशालाक्षी’।"),
    extra: [off("Incredible India: “associated with the Shakti Peeths, sacred sites linked to Goddess Sati”.", "इनक्रेडिबल इंडिया: ‘शक्तिपीठों से जुड़ा, जो देवी सती से सम्बद्ध पवित्र स्थल हैं’।", { en: "Incredible India (Ministry of Tourism): Vishalakshi Temple", hi: "इनक्रेडिबल इंडिया (पर्यटन मन्त्रालय): विशालाक्षी मन्दिर" }, "https://www.incredibleindia.gov.in/en/uttar-pradesh/varanasi/vishalakshi-temple")],
    fest: { en: "Navaratri.", hi: "नवरात्र।", src: { en: "Incredible India: Vishalakshi Temple", hi: "इनक्रेडिबल इंडिया: विशालाक्षी मन्दिर" }, url: "https://www.incredibleindia.gov.in/en/uttar-pradesh/varanasi/vishalakshi-temple" } });
  sp("sp-kashmir", { n: { en: "Sarasvati, Kashmira", hi: "सरस्वती, कश्मीर" }, form: STV(5),
    where: { en: "Sharada Peeth, a ruined temple at Sharda in the Neelum valley, Kashmir, on the Pakistan-administered side of the Line of Control. A Maa Sharda Devi temple at Kupwara, Jammu and Kashmir, was inaugurated in March 2023.", hi: "शारदा पीठ, नीलम घाटी में शारदा गाँव का खण्डहर मन्दिर, कश्मीर, नियन्त्रण रेखा के पार पाकिस्तान के प्रशासन वाले भाग में। कुपवाड़ा, जम्मू और कश्मीर में माँ शारदा देवी मन्दिर का उद्घाटन मार्च २०२३ में हुआ।" }, region: "n", ll: [34.792, 74.190], llsrc: "Sharada Peeth (Wikidata Q3765487)",
    ...dbp(77, "The Devi Bhagavata’s list names the goddess in Kashmir as Medha.", "देवीभागवत की सूची कश्मीर में देवी को मेधा कहती है।"),
    extra: [off("Press Information Bureau (Ministry of Home Affairs), 22 March 2023: Sharda Peeth “is one of the Mahashakti Peeths”.", "पत्र सूचना कार्यालय (गृह मन्त्रालय), २२ मार्च २०२३: शारदा पीठ ‘महाशक्तिपीठों में से एक है’।", { en: "PIB: Maa Sharda Devi Temple at Kupwara inaugurated", hi: "पत्र सूचना कार्यालय: कुपवाड़ा में माँ शारदा देवी मन्दिर का उद्घाटन" }, "https://pib.gov.in/PressReleasePage.aspx?PRID=1909532")],
    recite: ["saraswati-vandana", "om-jai-saraswati-mata"] });

  // the three disputed Jyotirlingas: each temple's own claim, from an official (government or temple-trust) page
  const claim = (t, url) => ({ t, url });
  P.vaidyanath.alt = [
    { id: "deoghar", n: { en: "Baidyanath Dham", hi: "बैद्यनाथ धाम" }, where: { en: "Deoghar, Jharkhand", hi: "देवघर, झारखण्ड" }, ll: [24.492, 86.700], llsrc: "Baidyanath Temple",
      basis: { en: "Deoghar district: “one of the twelve Jyotirlinga in India”.", hi: "देवघर ज़िला प्रशासन: ‘भारत के बारह ज्योतिर्लिंगों में से एक’।" },
      claim: claim({ en: "Deoghar district, Government of Jharkhand", hi: "देवघर ज़िला, झारखण्ड सरकार" }, "https://deoghar.nic.in/tourist-place/baidyanath-temple/") },
    { id: "parli", n: { en: "Vaijnath temple", hi: "वैजनाथ मन्दिर" }, where: { en: "Parli, Beed district, Maharashtra", hi: "परली, बीड ज़िला, महाराष्ट्र" }, ll: [18.843, 76.535], llsrc: "Shri Vaijnath Temple",
      basis: { en: "Maharashtra Tourism: “one of India’s most revered Jyotirlingas”. The verse as popularly recited reads “paralyāṃ vaijanāthaṃ ca” (Vaijanatha at Parli) where the Shiva Purana has “chitabhumau”.", hi: "महाराष्ट्र पर्यटन: ‘भारत के सबसे पूज्य ज्योतिर्लिंगों में से एक’। प्रचलित पाठ में शिव पुराण के ‘चिताभूमौ’ के स्थान पर ‘परल्यां वैजनाथं च’ (परली में वैजनाथ) है।" },
      claim: claim({ en: "Maharashtra Tourism: Parli Vaijnath", hi: "महाराष्ट्र पर्यटन: परली वैजनाथ" }, "https://maharashtratourism.gov.in/temple/parli-vaijnath/"),
      claim2: claim({ en: "The popular verse, Sanskrit Wikisource (no edition named)", hi: "प्रचलित श्लोक, संस्कृत विकिस्रोत (संस्करण का उल्लेख नहीं)" }, WS + "ज्योतिर्लिङ्गम्") },
    { id: "baijnath", n: { en: "Baijnath temple", hi: "बैजनाथ मन्दिर" }, where: { en: "Baijnath, Kangra district, Himachal Pradesh", hi: "बैजनाथ, कांगड़ा ज़िला, हिमाचल प्रदेश" }, ll: [32.050, 76.650], llsrc: "Baijnath, Himachal Pradesh (town)",
      basis: { en: "Himachal Tourism: the temple “houses a divine Linga which is counted as one of the 12 Jyotirlingas”.", hi: "हिमाचल पर्यटन: मन्दिर में ‘एक दिव्य लिंग है जिसकी गणना १२ ज्योतिर्लिंगों में होती है’।" },
      claim: claim({ en: "Himachal Pradesh Tourism: temples", hi: "हिमाचल प्रदेश पर्यटन: मन्दिर" }, "https://himachaltourism.gov.in/destination/temples/") }
  ];
  P.nageshwar.alt = [
    { id: "aundha", n: { en: "Aundha Nagnath", hi: "औंढा नागनाथ" }, where: { en: "Aundha, Hingoli district, Maharashtra", hi: "औंढा, हिंगोली ज़िला, महाराष्ट्र" }, ll: [19.537, 77.042], llsrc: "Aundha Nagnath Temple",
      basis: { en: "Hingoli district: “considered to be the Eighth (adya), of the 12 jyotirlingas”. The longer stotram (verse 6) places Naganatha “in the south, in the town of Sadanga”.", hi: "हिंगोली ज़िला प्रशासन: ‘१२ ज्योतिर्लिंगों में आठवाँ (आद्य) माना जाता है’। लम्बा स्तोत्र (श्लोक ६) नागनाथ को ‘दक्षिण में सदंग नगर में’ बताता है।" },
      claim: claim({ en: "Hingoli district, Government of Maharashtra: Aundha Nagnath", hi: "हिंगोली ज़िला, महाराष्ट्र सरकार: औंढा नागनाथ" }, "https://hingoli.nic.in/en/tourist-place/aundha-nagnath/") },
    { id: "dwarka", n: { en: "Nageshwar temple", hi: "नागेश्वर मन्दिर" }, where: { en: "near Dwarka, Gujarat", hi: "द्वारका के पास, गुजरात" }, ll: [22.336, 69.087], llsrc: "Nageshwar Jyotirlinga",
      basis: { en: "Devbhumi Dwarka district: “one of the 12 swayambhu (self-existent) jyothirlingas” and “Nageshwar was believed to be known as ‘Darukavana’”. The Shiva Purana places the Daruka forest by the western sea (29.7).", hi: "देवभूमि द्वारका ज़िला प्रशासन: ‘१२ स्वयम्भू ज्योतिर्लिंगों में से एक’ और ‘नागेश्वर को दारुकावन माना जाता था’। शिव पुराण दारुकावन को पश्चिमी समुद्र के तट पर बताता है (२९.७)।" },
      claim: claim({ en: "Devbhumi Dwarka district, Government of Gujarat: Nageshwar temple", hi: "देवभूमि द्वारका ज़िला, गुजरात सरकार: नागेश्वर मन्दिर" }, "https://devbhumidwarka.nic.in/tourist-place/nageshwar-temple/") },
    { id: "jageshwar", n: { en: "Jageshwar Dham", hi: "जागेश्वर धाम" }, where: { en: "Jageshwar, Almora district, Uttarakhand", hi: "जागेश्वर, अल्मोड़ा ज़िला, उत्तराखण्ड" }, ll: [29.637, 79.855], llsrc: "Jageshwar",
      basis: { en: "The temple trust: Jageshwar Dham “is known as one of Jyotirlinga (Astham Jyotirlingas - Nagesham Darukavane)”.", hi: "मन्दिर प्रबन्धन समिति: जागेश्वर धाम ‘ज्योतिर्लिंगों में से एक (आठवाँ ज्योतिर्लिंग, नागेशं दारुकावने)’ माना जाता है।" },
      claim: claim({ en: "Jageshwar Mandir Prabandhan Samiti, Almora (official portal, archived Dec 2023)", hi: "जागेश्वर मन्दिर प्रबन्धन समिति, अल्मोड़ा (आधिकारिक पोर्टल, दिसम्बर २०२३ की प्रति)" }, "https://web.archive.org/web/20231210015553/https://jageshwar-jyotirlinga.uk.gov.in/") }
  ];
  P.bhimashankar.alt = [
    { id: "assam", n: { en: "Bhimashankar near Guwahati", hi: "गुवाहाटी के पास भीमाशंकर" }, where: { en: "Kamrup, Assam (the official page does not name the village, so no dot is drawn)", hi: "कामरूप, असम (आधिकारिक पृष्ठ गाँव का नाम नहीं देता, इसलिए बिन्दु नहीं बनाया गया)" }, ll: null,
      basis: { en: "Assam Tourism lists a “Bhimshankar Jyotir Linga which is believed to be one of the 12 places” where Shiva appeared as a pillar of light. The Shiva Purana places the descent in Kamarupa (20.2).", hi: "असम पर्यटन ‘भीमशंकर ज्योतिर्लिंग’ का उल्लेख करता है, ‘जिसे उन १२ स्थानों में से एक माना जाता है’ जहाँ शिव ज्योति-स्तम्भ के रूप में प्रकट हुए। शिव पुराण अवतरण कामरूप में बताता है (२०.२)।" },
      claim: claim({ en: "Assam Tourism, circuit page (archived April 2025)", hi: "असम पर्यटन, यात्रा-पथ पृष्ठ (अप्रैल २०२५ की प्रति)" }, "https://web.archive.org/web/20250418190246/https://tourism.assam.gov.in/portlet-sub-innerpage/circuit2") },
    { id: "pune", n: { en: "Bhimashankar temple", hi: "भीमाशंकर मन्दिर" }, where: { en: "Bhimashankar, Pune district, Maharashtra (Sahyadri)", hi: "भीमाशंकर, पुणे ज़िला, महाराष्ट्र (सह्याद्रि)" }, ll: [19.072, 73.536], llsrc: "Bhimashankar Temple",
      basis: { en: "Maharashtra Tourism: “one of the twelve revered Jyotirlingas of Lord Shiva”. The Shiva Purana says the demon Bhima lived on the Sahya mountain (20.5).", hi: "महाराष्ट्र पर्यटन: ‘भगवान् शिव के बारह पूज्य ज्योतिर्लिंगों में से एक’। शिव पुराण कहता है कि भीम असुर सह्य पर्वत पर रहता था (२०.५)।" },
      claim: claim({ en: "Maharashtra Tourism: Bhimashankar", hi: "महाराष्ट्र पर्यटन: भीमाशंकर" }, "https://maharashtratourism.gov.in/temple/bhimashankar/") }
  ];

  // Ashtavinayak: the eight Ganesha shrines of Maharashtra, in the order of the yatra given by Maharashtra Tourism
  const MT = (pl) => `https://maharashtratourism.gov.in/ashtavinayak/${pl}/`, MTL = "https://maharashtratourism.gov.in/wp-content/uploads/2024/07/MH-Leaflet-Ashta-Vinayak-Slides.pdf";
  const gfest = (pl, en, hi) => ({ en, hi, src: { en: "Maharashtra Tourism", hi: "महाराष्ट्र पर्यटन" }, url: MT(pl) });
  const AV = ["ganapati-atharvashirsha", "sankatnashan-ganesh-stotram"];
  add("av-morgaon", { n: { en: "Morgaon", hi: "मोरगाँव" }, form: { en: "Ganesha as Mayureshvara (Moreshvar), riding the peacock", hi: "मयूरेश्वर (मोरेश्वर) गणेश" },
    where: { en: "Morgaon, Pune district, Maharashtra", hi: "मोरगाँव, पुणे ज़िला, महाराष्ट्र" }, region: "w", ll: [18.276, 74.321], llsrc: "Ganesha Temple, Morgaon", assoc: null,
    extra: [{ k: { en: "Scripture cited", hi: "उद्धृत ग्रन्थ" }, v: { en: "The temple trust says the eight forms of Ganesha described in the Mudgala Purana are installed here (not checked against the text).", hi: "मन्दिर न्यास के अनुसार मुद्गल पुराण में वर्णित गणेश के आठ रूप यहाँ स्थापित हैं (ग्रन्थ से मिलान नहीं किया गया)।" },
      src: { en: "Chinchwad Devasthan Trust: Sri Mayureshwar temple", hi: "चिंचवड देवस्थान ट्रस्ट: श्री मयूरेश्वर मन्दिर" }, url: "https://morgaon.chinchwaddeosthan.org/sri-k%e1%b9%a3etra-morgaon/about-sri-mayureshwar-temple/?lang=en" }],
    fest: gfest("morgaon", "Ganesh Chaturthi, in Bhadrapada (August–September), is the grandest festival.", "भाद्रपद (अगस्त–सितम्बर) की गणेश चतुर्थी सबसे बड़ा पर्व है।"), recite: AV });
  add("av-siddhatek", { n: { en: "Siddhatek", hi: "सिद्धटेक" }, form: { en: "Ganesha as Siddhivinayaka", hi: "सिद्धिविनायक गणेश" },
    where: { en: "Siddhatek, Ahmednagar (Ahilyanagar) district, Maharashtra", hi: "सिद्धटेक, अहमदनगर (अहिल्यानगर) ज़िला, महाराष्ट्र" }, region: "w", ll: [18.444, 74.726], llsrc: "Siddhivinayak Temple, Siddhatek", assoc: null,
    fest: gfest("siddhatek", "Ganesh Chaturthi, and Ganesh Jayanti in the month of Magha.", "गणेश चतुर्थी, और माघ मास में गणेश जयन्ती।"), recite: AV });
  add("av-pali", { n: { en: "Pali", hi: "पाली" }, form: { en: "Ganesha as Ballaleshvara", hi: "बल्लालेश्वर गणेश" },
    where: { en: "Pali, Raigad district, Maharashtra", hi: "पाली, रायगढ़ ज़िला, महाराष्ट्र" }, region: "w", ll: [18.536, 73.224], llsrc: "Ballaleshwar Pali", assoc: null,
    fest: gfest("pali", "Ganesh Chaturthi, and the Maghi Utsav in Magha (January–February).", "गणेश चतुर्थी, और माघ (जनवरी–फ़रवरी) में माघी उत्सव।"), recite: AV });
  add("av-mahad", { n: { en: "Mahad", hi: "महड" }, form: { en: "Ganesha as Varadavinayaka", hi: "वरदविनायक गणेश" },
    where: { en: "Mahad, Raigad district, Maharashtra (no checked coordinates)", hi: "महड, रायगढ़ ज़िला, महाराष्ट्र (जाँचे हुए निर्देशांक उपलब्ध नहीं)" }, region: "w", ll: null, assoc: null,
    fest: gfest("mahad", "Ganesh Chaturthi, in Bhadrapada (August–September), is the most significant festival.", "भाद्रपद (अगस्त–सितम्बर) की गणेश चतुर्थी सबसे प्रमुख पर्व है।"), recite: AV });
  add("av-theur", { n: { en: "Theur", hi: "थेऊर" }, form: { en: "Ganesha as Chintamani", hi: "चिन्तामणि गणेश" },
    where: { en: "Theur, Pune district, Maharashtra", hi: "थेऊर, पुणे ज़िला, महाराष्ट्र" }, region: "w", ll: [18.524, 74.046], llsrc: "Chintamani Temple, Theur", assoc: null,
    fest: { en: "The Dvara-yatra, from Bhadrapada Shuddha Pratipada to Chaturthi, and Magha Shuddha Chaturthi.", hi: "द्वारयात्रा, भाद्रपद शुक्ल प्रतिपदा से चतुर्थी तक, और माघ शुक्ल चतुर्थी।", src: { en: "Chinchwad Devasthan Trust: Theur festivals", hi: "चिंचवड देवस्थान ट्रस्ट: थेऊर के उत्सव" }, url: "https://theur.chinchwaddeosthan.org/festivals/?lang=en" }, recite: AV });
  add("av-lenyadri", { n: { en: "Lenyadri", hi: "लेण्याद्रि" }, form: { en: "Ganesha as Girijatmaja, son of Girija (Parvati), in a rock-cut cave", hi: "गिरिजात्मज गणेश (गिरिजा-पुत्र), शैलकृत गुफा में" },
    where: { en: "Lenyadri, near Junnar, Pune district, Maharashtra", hi: "लेण्याद्रि, जुन्नर के पास, पुणे ज़िला, महाराष्ट्र" }, region: "w", ll: [19.243, 73.886], llsrc: "Lenyadri", assoc: null,
    extra: [{ k: { en: "Scripture cited", hi: "उद्धृत ग्रन्थ" }, v: { en: "Maharashtra Tourism says Lenyadri is “mentioned in the Ganesha Purana and Sthala Purana” (not checked against the text). The Archaeological Survey of India notes that the local sthala purana calls the site Lenyadri.", hi: "महाराष्ट्र पर्यटन के अनुसार लेण्याद्रि का ‘गणेश पुराण और स्थल पुराण में उल्लेख’ है (ग्रन्थ से मिलान नहीं किया गया)। भारतीय पुरातत्व सर्वेक्षण के अनुसार स्थानीय स्थल पुराण इसे लेण्याद्रि कहता है।" },
      src: { en: "Maharashtra Tourism, Ashtavinayak leaflet (2024)", hi: "महाराष्ट्र पर्यटन, अष्टविनायक पत्रक (२०२४)" }, url: MTL }],
    fest: gfest("lenyadri", "Ganesh Chaturthi is the most important festival.", "गणेश चतुर्थी सबसे महत्त्वपूर्ण पर्व है।"), recite: AV });
  add("av-ozar", { n: { en: "Ozar", hi: "ओझर" }, form: { en: "Ganesha as Vighneshvara", hi: "विघ्नेश्वर गणेश" },
    where: { en: "Ozar, Pune district, Maharashtra", hi: "ओझर, पुणे ज़िला, महाराष्ट्र" }, region: "w", ll: [19.188, 73.960], llsrc: "Vigneshwara Temple, Ozar", assoc: null,
    fest: gfest("ozar", "Ganesh Chaturthi, in August or September, is the most significant festival.", "अगस्त या सितम्बर की गणेश चतुर्थी सबसे प्रमुख पर्व है।"), recite: AV });
  add("av-ranjangaon", { n: { en: "Ranjangaon", hi: "रांजणगाँव" }, form: { en: "Ganesha as Mahaganapati", hi: "महागणपति" },
    where: { en: "Ranjangaon, Pune district, Maharashtra", hi: "रांजणगाँव, पुणे ज़िला, महाराष्ट्र" }, region: "w", ll: [18.750, 74.233], llsrc: "Ranjangaon Ganpati", assoc: null,
    fest: gfest("ranjangaon", "Ganesh Chaturthi is the most celebrated festival.", "गणेश चतुर्थी सबसे धूमधाम से मनाया जानेवाला पर्व है।"), recite: AV });

  // Panch Kedar (temple-committee tradition; Kedarnath is the Jyotirlinga entry above)
  const BK = { en: "Shri Badarinath-Shri Kedarnath Temple Committee: Shri Kedarnath", hi: "श्री बदरीनाथ-श्री केदारनाथ मन्दिर समिति: श्री केदारनाथ" }, BKU = "https://badrinath-kedarnath.gov.in/AboutUs/shri-kedarnath.aspx";
  const pk = (id, n, part, ll, llsrc) => add(id, { n, form: { en: "Shiva", hi: "शिव" }, where: { en: "Garhwal Himalaya, Uttarakhand", hi: "गढ़वाल हिमालय, उत्तराखण्ड" }, region: "n", ll, llsrc,
    assoc: part, assocK: { en: "Temple tradition", hi: "मन्दिर-परम्परा" }, src: BK, url: BKU, recite: ["lingashtakam", "rudrashtakam"] });
  pk("pk-tungnath", { en: "Tungnath", hi: "तुंगनाथ" }, { en: "Where the arms of Shiva appeared", hi: "जहाँ शिव की भुजाएँ प्रकट हुईं" }, [30.489, 79.215], "Tungnath");
  pk("pk-rudranath", { en: "Rudranath", hi: "रुद्रनाथ" }, { en: "Where the face of Shiva appeared", hi: "जहाँ शिव का मुख प्रकट हुआ" }, [30.533, 79.333], "Rudranath");
  pk("pk-madhyamaheshwar", { en: "Madhyamaheshwar", hi: "मध्यमहेश्वर" }, { en: "Where the belly of Shiva appeared", hi: "जहाँ शिव का उदर प्रकट हुआ" }, [30.637, 79.216], "Madhyamaheshwar");
  pk("pk-kalpeshwar", { en: "Kalpeshwar", hi: "कल्पेश्वर" }, { en: "Where the locks of hair and the head of Shiva appeared", hi: "जहाँ शिव की जटाएँ और सिर प्रकट हुए" }, [30.577, 79.423], "Kalpeshwar");

  window.TIRTHAS = P;

  /* ---------------- circuits ---------------- */
  window.TIRTHA_SETS = [
    { id: "jyotirlinga", god: "shiva", t: { en: "Dvadasha Jyotirlinga", hi: "द्वादश ज्योतिर्लिंग" }, sub: { en: "The twelve lingas of light", hi: "शिव के बारह ज्योतिर्मय लिंग" },
      intro: { en: "Twelve places where, the Shiva Purana says, Shiva is present as a linga of light (jyotirlinga). The Purana lists them in one passage and then gives a chapter, or two, to the story of each.",
               hi: "बारह स्थान जहाँ, शिव पुराण के अनुसार, शिव ज्योतिर्लिंग रूप में विराजमान हैं। पुराण एक ही प्रसंग में इनकी सूची देता है और फिर हर एक की कथा के लिए एक या दो अध्याय।" },
      verse: "jl-shivapurana", texts: ["jl-stotram"],
      places: ["somnath", "mallikarjuna", "mahakaleshwar", "omkareshwar", "kedarnath", "bhimashankar", "vishwanath", "trimbakeshwar", "vaidyanath", "nageshwar", "rameswaram", "grishneshwar"],
      // the first three ids are texts another branch may add; ids the site does not have are skipped at build time
      recite: ["dvadasha-jyotirlinga-stotram", "dwadasha-jyotirlinga-stotram", "jyotirlinga-stotram", "lingashtakam", "shiv-panchakshara-stotram", "rudrashtakam", "bilvashtakam", "shiva-mahimna-stotram", "shiv-chalisa", "om-jai-shiv-omkara"],
      notes: [
        { en: "The order above is that of the Shiva Purana list. The longer stotram gives a different order, and the popular recited version differs again; no order is prescribed for visiting them.",
          hi: "ऊपर का क्रम शिव पुराण की सूची का है। लम्बा स्तोत्र दूसरा क्रम देता है और प्रचलित पाठ फिर अलग; दर्शन के लिए कोई क्रम निर्धारित नहीं है।" },
        { en: "Three of the twelve are claimed by more than one temple. The texts are quoted next to each claim; this page does not choose between them.",
          hi: "बारह में से तीन पर एक से अधिक मन्दिरों का दावा है। हर दावे के साथ ग्रन्थों के वचन दिए गए हैं; यह पृष्ठ उनमें से किसी एक को नहीं चुनता।" }
      ],
      sources: [] },
    { id: "sapta-puri", god: "vishnu", t: { en: "Sapta Puri", hi: "सप्तपुरी" }, sub: { en: "The seven cities that give liberation", hi: "मोक्ष देनेवाली सात नगरियाँ" },
      intro: { en: "Seven ancient cities named together in a verse found in the Garuda Purana and other texts. Unlike the other circuits, these are whole cities, not single temples.",
               hi: "सात प्राचीन नगरियाँ, जिनके नाम गरुड पुराण और अन्य ग्रन्थों के एक श्लोक में साथ आते हैं। दूसरी यात्राओं के विपरीत, ये एक-एक मन्दिर नहीं, पूरी नगरियाँ हैं।" },
      verse: "saptapuri-garuda", cardVerse: 1, texts: [],
      places: ["ayodhya", "mathura", "haridwar", "kashi", "kanchi", "ujjain", "dwarka"],
      recite: ["ram-raksha-stotram", "madhurashtakam", "om-jai-gange-mata", "kalabhairava-ashtakam", "annapurna-stotram"],
      notes: [
        { en: "Kalabhairava Ashtakam and Annapurna Stotram name Kashi in their own verses (“Kashika-puradhinatha”, “Kashi-puradhishvari”).", hi: "कालभैरवाष्टक और अन्नपूर्णा स्तोत्र अपने ही श्लोकों में काशी का नाम लेते हैं (‘काशिकापुराधिनाथ’, ‘काशीपुराधीश्वरी’)।" }
      ],
      sources: [] },
    { id: "shakti-peetha", god: "durga", t: { en: "Ashtadasha Shakti Peetha", hi: "अष्टादश शक्तिपीठ" }, sub: { en: "The eighteen great seats of the Goddess", hi: "देवी के अठारह महापीठ" },
      intro: { en: "A short stotram, to be recited in the evening, names each one by its place and the form of the Goddess there.", hi: "सायंकाल पढ़ा जानेवाला एक छोटा स्तोत्र हर पीठ का नाम उसके स्थान और वहाँ की देवी के साथ देता है।" },
      verse: "shaktipitha-stotram", cardVerse: 0, kw: "shakti peeth shaktipeeth shakti peetha 18 shakti peethas ashtadasha 51 shakti peeth sati kamakhya jwalamukhi vishalakshi शक्तिपीठ अष्टादश शक्तिपीठ १८ शक्तिपीठ ५१ शक्तिपीठ सती कामाख्या ज्वालामुखी विशालाक्षी",
      lead: [
        { en: "Lists of the Shakti Peethas differ from text to text. The Devi Bhagavata Purana (7.30.55–84) names 108 seats with the form of the Goddess at each, and calls them “the seats that are parts of the body of Sati Devi” (7.30.85). The Pithanirnaya, which says it is a section of the Tantrachudamani, describes 51. This page gives the eighteen of the stotram and does not attempt a list of 51.", hi: "शक्तिपीठों की सूचियाँ ग्रन्थ-ग्रन्थ में भिन्न हैं। देवीभागवत पुराण (७.३०.५५–८४) १०८ पीठों के नाम हर स्थान की देवी सहित देता है और उन्हें ‘सती देवी के अंग-स्वरूप पीठ’ कहता है (७.३०.८५)। पीठनिर्णय, जो स्वयं को तन्त्रचूडामणि का अंश बताता है, ५१ पीठों का वर्णन करता है। यह पृष्ठ स्तोत्र के अठारह पीठ देता है और ५१ की कोई सूची नहीं बनाता।" },
        { en: "The stotram gives only the place and the goddess. Where a government or temple source identifies the modern site, it is given with that source. Where none was found, the site is left unidentified.", hi: "स्तोत्र केवल स्थान और देवी का नाम देता है। जहाँ किसी सरकारी या मन्दिर-स्रोत ने आधुनिक स्थल बताया है, वहाँ वह स्रोत सहित दिया गया है। जहाँ कोई स्रोत नहीं मिला, वहाँ स्थल अनिश्चित छोड़ा गया है।" },
        { en: "On the pilgrimage itself, the Devi Bhagavata says one should go to these seats following the rules of yatra, offer tarpana and shraddha to the ancestors, and do a great puja of the Goddess (7.30.87–88).", hi: "यात्रा के विषय में देवीभागवत कहता है कि इन पीठों पर यात्रा-विधि से जाएँ, पितरों का तर्पण और श्राद्ध करें, और भगवती की महापूजा करें (७.३०.८७–८८)।" }
      ],
      places: ["sp-lanka", "sp-kanchi", "sp-pradyumna", "sp-krauncha", "sp-alampur", "sp-srisailam", "sp-kolhapur", "sp-mahur", "sp-ujjain", "sp-pithapuram", "sp-odhya", "sp-draksharamam", "sp-kamakhya", "sp-prayag", "sp-jwala", "sp-gaya", "sp-varanasi", "sp-kashmir"],
      placesTitle: { en: "The 18 seats, in the order of the stotram", hi: "अठारह पीठ, स्तोत्र के क्रम से" },
      recite: ["ashtadasha-shakti-peetha-stotram", "mahishasura-mardini", "devi-aparadha-kshamapana", "bhavani-ashtakam", "ya-devi-stuti", "durga-chalisa", "jai-ambe-gauri"],
      notes: [],
      sources: [
        { t: { en: "Devi Bhagavata Purana 7.30 (Devipitha-varnana), Sanskrit Wikisource", hi: "देवीभागवत पुराण ७.३० (देवीपीठ-वर्णन), संस्कृत विकिस्रोत" }, url: DB },
        { t: { en: "D. C. Sircar, The Śākta Pīṭhas (1948; book edition 1950), on the 51 seats of the Pithanirnaya / Tantrachudamani and the 108 of the Devi Bhagavata", hi: "डी. सी. सरकार, द शाक्त पीठज़ (१९४८; पुस्तक १९५०), पीठनिर्णय/तन्त्रचूडामणि के ५१ और देवीभागवत के १०८ पीठों पर" }, url: "https://archive.org/details/in.ernet.dli.2015.367514" }
      ] },
    { id: "ashtavinayak", god: "ganesha", t: { en: "Ashtavinayak", hi: "अष्टविनायक" }, sub: { en: "The eight Ganesha shrines of Maharashtra", hi: "महाराष्ट्र के आठ गणेश-धाम" },
      intro: { en: "Eight temples of Ganesha in the Pune, Ahmednagar (Ahilyanagar) and Raigad districts. The yatra starts and ends at Morgaon and usually takes three days.", hi: "पुणे, अहमदनगर (अहिल्यानगर) और रायगढ़ ज़िलों में गणेश के आठ मन्दिर। यात्रा मोरगाँव से आरम्भ होकर वहीं समाप्त होती है और प्रायः तीन दिन लेती है।" },
      verse: null, kw: "ashtavinayak ashtavinayaka yatra ganpati maharashtra morgaon siddhatek pali mahad theur lenyadri ozar ranjangaon अष्टविनायक गणपति मोरगाँव सिद्धटेक पाली महड थेऊर लेण्याद्रि ओझर रांजणगाँव",
      lead: [{ en: "No Purana verse that lists the eight together was found. The scriptures that the temples and Maharashtra Tourism cite are noted under each place, with who cites them.", hi: "आठों को एक साथ गिनानेवाला कोई पुराण-श्लोक नहीं मिला। मन्दिर और महाराष्ट्र पर्यटन जिन ग्रन्थों का उल्लेख करते हैं, वे हर स्थान के साथ, उद्धृत करनेवाले के नाम सहित, दिए गए हैं।" }],
      order: { en: "Morgaon, Siddhatek, Pali, Mahad, Theur, Lenyadri, Ozar, Ranjangaon, and back to Morgaon: the yatra “starts and ends at Morgaon and typically spans three days and 2 nights”.", hi: "मोरगाँव, सिद्धटेक, पाली, महड, थेऊर, लेण्याद्रि, ओझर, रांजणगाँव, और फिर मोरगाँव: यात्रा ‘मोरगाँव से आरम्भ होकर वहीं समाप्त होती है और प्रायः तीन दिन, दो रात लेती है’।",
        src: { en: "Maharashtra Tourism, Ashtavinayak leaflet (2024)", hi: "महाराष्ट्र पर्यटन, अष्टविनायक पत्रक (२०२४)" }, url: "https://maharashtratourism.gov.in/wp-content/uploads/2024/07/MH-Leaflet-Ashta-Vinayak-Slides.pdf" },
      places: ["av-morgaon", "av-siddhatek", "av-pali", "av-mahad", "av-theur", "av-lenyadri", "av-ozar", "av-ranjangaon"], placesTitle: { en: "The eight, in the order of the yatra", hi: "आठों धाम, यात्रा के क्रम से" },
      recite: ["ganapati-atharvashirsha", "sankatnashan-ganesh-stotram", "ganesha-pancharatnam", "ganesh-chalisa", "jai-ganesh-deva", "ganesha-vakratunda"],
      notes: [], sources: [] },
    { id: "panch-kedar", god: "shiva", t: { en: "Panch Kedar", hi: "पंचकेदार" }, sub: { en: "Five Shiva temples of the Garhwal Himalaya", hi: "गढ़वाल हिमालय के पाँच शिव-मन्दिर" },
      intro: { en: "Kedarnath, Tungnath, Rudranath, Madhyamaheshwar and Kalpeshwar, in Uttarakhand.", hi: "उत्तराखण्ड में केदारनाथ, तुंगनाथ, रुद्रनाथ, मध्यमहेश्वर और कल्पेश्वर।" },
      verse: null, kw: "panch kedar panchkedar tungnath rudranath madhyamaheshwar madmaheshwar kalpeshwar kedarnath पंचकेदार पंच केदार तुंगनाथ रुद्रनाथ मध्यमहेश्वर कल्पेश्वर",
      lead: [{ en: "The temple committee gives the legend: after the Kurukshetra war the Pandavas sought Shiva to be freed of the sin of killing their kin. He eluded them, took the form of a bull at Kedarnath and dived into the ground, leaving his hump at Kedarnath; the other parts of his body appeared at the four other places. This is the temple tradition as published by the committee; no Purana chapter was checked for it.", hi: "मन्दिर समिति यह कथा देती है: कुरुक्षेत्र युद्ध के बाद पाण्डव स्वजनों के वध के पाप से मुक्ति के लिए शिव को खोजने लगे। शिव उनसे बचते रहे, केदारनाथ में बैल का रूप लेकर धरती में समा गए और केदारनाथ में उनका कूबड़ रह गया; उनके शरीर के अन्य भाग चार अन्य स्थानों पर प्रकट हुए। यह समिति द्वारा प्रकाशित मन्दिर-परम्परा है; इसके लिए किसी पुराण-अध्याय से मिलान नहीं किया गया।" }],
      places: ["kedarnath", "pk-tungnath", "pk-rudranath", "pk-madhyamaheshwar", "pk-kalpeshwar"],
      recite: ["lingashtakam", "rudrashtakam", "shiv-panchakshara-stotram", "shiva-mahimna-stotram"],
      notes: [], sources: [{ t: BK, url: BKU }] },
    { id: "char-dham", god: "vishnu", t: { en: "Char Dham", hi: "चार धाम" }, sub: { en: "Four abodes at the four edges of India", hi: "भारत के चारों छोरों पर चार धाम" },
      intro: { en: "Badrinath in the north, Puri in the east, Rameswaram in the south and Dwarka in the west.", hi: "उत्तर में बदरीनाथ, पूर्व में पुरी, दक्षिण में रामेश्वरम् और पश्चिम में द्वारका।" },
      verse: null, kw: "char dham chardham four dhams badrinath dwarka puri rameswaram shankaracharya math चार धाम बदरीनाथ द्वारका पुरी रामेश्वरम् शंकराचार्य मठ",
      lead: [
        { en: "No Purana verse that names these four together was found. The grouping is a tradition: the Government of India’s and Gujarat’s tourism departments name the four together as the Char Dham.", hi: "इन चारों के नाम एक साथ देनेवाला कोई पुराण-श्लोक नहीं मिला। यह समूह परम्परा से है: भारत सरकार और गुजरात के पर्यटन विभाग चारों को साथ में चार धाम कहते हैं।" },
        { en: "By tradition the four are linked with Adi Shankaracharya. The Sringeri Sharada Peetham says he founded four monasteries (amnaya peethas) in the four directions, three of them at the dhams, and that he entrusted the worship at the Ramanathaswamy temple in Rameswaram to Maharashtrian brahmins. The temple committee says Badrinath is “believed to be established” by him.", hi: "परम्परा से ये चारों आदि शंकराचार्य से जुड़े हैं। श्रृंगेरी शारदा पीठ के अनुसार उन्होंने चारों दिशाओं में चार मठ (आम्नाय पीठ) स्थापित किए, जिनमें से तीन धामों पर हैं, और रामेश्वरम् के रामनाथस्वामी मन्दिर की पूजा महाराष्ट्रीय ब्राह्मणों को सौंपी। मन्दिर समिति के अनुसार बदरीनाथ की स्थापना उन्हीं के द्वारा ‘मानी जाती है’।" }
      ],
      places: ["badrinath", "puri", "rameswaram", "dwarkadhish"], placesTitle: { en: "The four dhams, by direction", hi: "चारों धाम, दिशा के क्रम से" },
      recite: ["vishnu-sahasranama", "achyutashtakam", "om-jai-jagdish-hare", "madhurashtakam", "ram-raksha-stotram", "lingashtakam"],
      notes: [{ en: "They are listed here by direction. No order for visiting them was found in the sources.", hi: "यहाँ इन्हें दिशा के क्रम से दिया गया है। स्रोतों में दर्शन का कोई क्रम नहीं मिला।" }],
      after: [{ id: "mathas", t: { en: "The four amnaya peethas of Adi Shankaracharya", hi: "आदि शंकराचार्य के चार आम्नाय पीठ" },
        p: [{ en: "As listed by the Sringeri Sharada Peetham:", hi: "श्रृंगेरी शारदा पीठ के अनुसार:" }],
        table: { head: [{ en: "Direction", hi: "दिशा" }, { en: "Peetha", hi: "पीठ" }, { en: "Place", hi: "स्थान" }],
          rows: [[{ en: "North (Uttaramnaya)", hi: "उत्तर (उत्तराम्नाय)" }, { en: "Jyotir Peetham (Jyotirmath)", hi: "ज्योतिष्पीठ (ज्योतिर्मठ)" }, { en: "Badrinath (Jyotirdhama), Uttarakhand", hi: "बदरीनाथ (ज्योतिर्धाम), उत्तराखण्ड" }],
            [{ en: "East (Purvamnaya)", hi: "पूर्व (पूर्वाम्नाय)" }, { en: "Govardhana Peetham", hi: "गोवर्धन पीठ" }, { en: "Puri, Odisha", hi: "पुरी, ओडिशा" }],
            [{ en: "South (Dakshinamnaya)", hi: "दक्षिण (दक्षिणाम्नाय)" }, { en: "Sringeri Sharada Peetham", hi: "श्रृंगेरी शारदा पीठ" }, { en: "Sringeri, Karnataka", hi: "श्रृंगेरी, कर्नाटक" }],
            [{ en: "West (Paschimamnaya)", hi: "पश्चिम (पश्चिमाम्नाय)" }, { en: "Kalika Peetham (Dwaraka Math)", hi: "कालिका पीठ (द्वारका मठ)" }, { en: "Dwarka, Gujarat", hi: "द्वारका, गुजरात" }]] },
        src: { en: "Sringeri Sharada Peetham, Amnaya Peethams (official site, archived 26 Nov 2026)", hi: "श्रृंगेरी शारदा पीठ, आम्नाय पीठ (आधिकारिक साइट, २६ नवम्बर २०२६ की प्रति)" }, url: "http://web.archive.org/web/20261126024156/https://www.sringeri.net/history/amnaya-peethams" }],
      sources: [
        { t: { en: "Incredible India (Ministry of Tourism): Sri Jagannath Temple, Puri", hi: "इनक्रेडिबल इंडिया (पर्यटन मन्त्रालय): श्री जगन्नाथ मन्दिर, पुरी" }, url: "https://www.incredibleindia.gov.in/en/odisha/puri/sri-jagannath-temple" },
        { t: { en: "Gujarat Tourism: Dwarkadhish Temple", hi: "गुजरात पर्यटन: द्वारकाधीश मन्दिर" }, url: "https://gujarattourism.com/saurashtra/devbhoomi-dwarka/dwarkadhish-temple.html" },
        { t: { en: "Sringeri Sharada Peetham: Sri Adi Shankaracharya (archived 21 Nov 2026)", hi: "श्रृंगेरी शारदा पीठ: श्री आदि शंकराचार्य (२१ नवम्बर २०२६ की प्रति)" }, url: "http://web.archive.org/web/20261121025817/https://www.sringeri.net/history/sri-adi-shankaracharya" },
        { t: { en: "Shri Badarinath-Shri Kedarnath Temple Committee", hi: "श्री बदरीनाथ-श्री केदारनाथ मन्दिर समिति" }, url: "https://badrinath-kedarnath.gov.in/" }
      ] },
    { id: "chota-char-dham", god: "shiva", t: { en: "Chota Char Dham", hi: "छोटा चार धाम" }, sub: { en: "The four Himalayan shrines of Uttarakhand", hi: "उत्तराखण्ड के चार हिमालयी धाम" },
      intro: { en: "Yamunotri, Gangotri, Kedarnath and Badrinath, in the Garhwal Himalaya. The temples close for the winter.", hi: "गढ़वाल हिमालय में यमुनोत्री, गंगोत्री, केदारनाथ और बदरीनाथ। शीतकाल में मन्दिर बन्द रहते हैं।" },
      verse: null, kw: "chota char dham uttarakhand char dham yatra yamunotri gangotri kedarnath badrinath registration छोटा चार धाम उत्तराखण्ड चारधाम यात्रा यमुनोत्री गंगोत्री केदारनाथ बदरीनाथ",
      order: { en: "Yamunotri, the westernmost shrine, is traditionally the starting point. From there the yatra moves from west to east: Gangotri, Kedarnath, Badrinath.", hi: "सबसे पश्चिमी धाम यमुनोत्री परम्परा से यात्रा का आरम्भ है। वहाँ से यात्रा पश्चिम से पूर्व की ओर चलती है: गंगोत्री, केदारनाथ, बदरीनाथ।",
        src: { en: "Uttarakhand Tourism, “Faith sees no fear at Yamunotri”", hi: "उत्तराखण्ड पर्यटन, यमुनोत्री पर लेख" }, url: "https://uttarakhandtourism.gov.in/blogs/faith-sees-no-fear-at-yamunotri" },
      places: ["yamunotri", "gangotri", "kedarnath", "badrinath"],
      recite: ["om-jai-gange-mata", "lingashtakam", "rudrashtakam", "vishnu-sahasranama", "achyutashtakam"],
      notes: [{ en: "Registration is compulsory for the Char Dham yatra of Uttarakhand. See the pilgrim’s checklist for the official portals.", hi: "उत्तराखण्ड की चारधाम यात्रा के लिए पंजीकरण अनिवार्य है। आधिकारिक पोर्टल के लिए यात्री-सूची देखें।" }],
      after: [{ id: "dates-2026", t: { en: "Opening and closing in 2026", hi: "२०२६ में कपाट खुलने और बन्द होने की तिथियाँ" },
        p: [{ en: "The dates are fixed afresh each year. Badrinath’s opening date is announced on Vasant Panchami at the royal court in Narendra Nagar. For 2026, as reported by All India Radio:", hi: "तिथियाँ हर वर्ष नए सिरे से तय होती हैं। बदरीनाथ के कपाट खुलने की तिथि वसन्त पंचमी पर नरेन्द्र नगर के राज दरबार में घोषित होती है। २०२६ के लिए, आकाशवाणी के अनुसार:" }],
        table: { head: [{ en: "Dham", hi: "धाम" }, { en: "Opened", hi: "कपाट खुले" }, { en: "Closed for winter", hi: "शीतकाल के लिए बन्द" }],
          rows: [[{ en: "Yamunotri", hi: "यमुनोत्री" }, { en: "not found", hi: "नहीं मिला" }, { en: "11 November, Bhai Dooj", hi: "११ नवम्बर, भाई दूज" }],
            [{ en: "Gangotri", hi: "गंगोत्री" }, { en: "not found", hi: "नहीं मिला" }, { en: "10 November, Annakut", hi: "१० नवम्बर, अन्नकूट" }],
            [{ en: "Kedarnath", hi: "केदारनाथ" }, { en: "22 April", hi: "२२ अप्रैल" }, { en: "11 November, Bhai Dooj", hi: "११ नवम्बर, भाई दूज" }],
            [{ en: "Badrinath", hi: "बदरीनाथ" }, { en: "23 April", hi: "२३ अप्रैल" }, { en: "16 November", hi: "१६ नवम्बर" }]] },
        links: [
          { t: { en: "All India Radio: Badrinath opening date announced (23 Jan 2026)", hi: "आकाशवाणी: बदरीनाथ के कपाट खुलने की तिथि घोषित (२३ जनवरी २०२६)" }, url: "https://newsonair.gov.in/hi/%e0%a4%89%e0%a4%a4%e0%a5%8d%e0%a4%a4%e0%a4%b0%e0%a4%be%e0%a4%96%e0%a4%82%e0%a4%a1-%e0%a4%95%e0%a5%87-%e0%a4%9a%e0%a4%ae%e0%a5%8b%e0%a4%b2%e0%a5%80-%e0%a4%ae%e0%a5%87%e0%a4%82-%e0%a4%b8%e0%a5%8d/" },
          { t: { en: "All India Radio: Kedarnath to open on 22 April (15 Feb 2026)", hi: "आकाशवाणी: केदारनाथ २२ अप्रैल को खुलेगा (१५ फ़रवरी २०२६)" }, url: "https://www.newsonair.gov.in/uttarakhand-kedarnath-temple-will-be-opened-on-april-22" },
          { t: { en: "All India Radio: Kedarnath and Yamunotri close for winter (11 Nov 2026)", hi: "आकाशवाणी: केदारनाथ और यमुनोत्री शीतकाल के लिए बन्द (११ नवम्बर २०२६)" }, url: "https://newsonair.gov.in/kedarnath-and-yamunotri-dhams-to-close-for-winter-today/" },
          { t: { en: "All India Radio: Gangotri closed on Annakut (11 Nov 2026)", hi: "आकाशवाणी: गंगोत्री अन्नकूट पर बन्द (११ नवम्बर २०२६)" }, url: "https://newsonair.gov.in/hi/the-doors-of-kedarnath-and-yamunotri-shrines-will-be-closed-for-the-winter/" },
          { t: { en: "All India Radio: Badrinath closes, Char Dham yatra ends (17 Nov 2026)", hi: "आकाशवाणी: बदरीनाथ के कपाट बन्द, चारधाम यात्रा सम्पन्न (१७ नवम्बर २०२६)" }, url: "https://newsonair.gov.in/hi/chardham-yatra-concludes-in-uttarakhand-badrinath-shrine-closes-for-winter/" }] }],
      sources: [{ t: { en: "Incredible India: On the road to divinity from Haridwar (“usually traversed from the west to east”)", hi: "इनक्रेडिबल इंडिया: हरिद्वार से चारधाम (‘प्रायः पश्चिम से पूर्व’)" }, url: "https://www.incredibleindia.gov.in/en/uttarakhand/haridwar/on-the-road-to-divinity-from-haridwar" }] },
    { id: "kumbh", god: "ganga", t: { en: "Kumbh Mela", hi: "कुम्भ मेला" }, sub: { en: "The great bathing festival at four river sites", hi: "चार नदी-तीर्थों पर स्नान का महापर्व" },
      intro: { en: "Held in turn at Prayagraj, Haridwar, Ujjain and Nashik-Trimbakeshwar, each time Jupiter and the Sun stand in the signs set for that place.", hi: "प्रयागराज, हरिद्वार, उज्जैन और नासिक-त्र्यम्बकेश्वर में बारी-बारी से, जब बृहस्पति और सूर्य उस स्थान के लिए निश्चित राशियों में हों।" },
      verse: null, kw: "kumbh mela kumbh maha kumbh ardh kumbh simhastha prayagraj haridwar ujjain nashik trimbakeshwar 2027 कुम्भ कुंभ महाकुम्भ अर्धकुम्भ सिंहस्थ प्रयागराज हरिद्वार उज्जैन नासिक",
      lead: [
        { en: "The rule for each site is given below as published by the official Kumbh website. No Purana verse that states the Kumbh rule itself could be found in the texts on Sanskrit Wikisource. The Shiva Purana does say that all the tirthas come to the Gautami (Godavari) when Jupiter is in Leo, which is the Simhastha of Nashik and Trimbakeshwar.", hi: "हर स्थान का नियम नीचे आधिकारिक कुम्भ वेबसाइट के अनुसार दिया गया है। संस्कृत विकिस्रोत के ग्रन्थों में कुम्भ का नियम बतानेवाला कोई पुराण-श्लोक नहीं मिला। शिव पुराण यह अवश्य कहता है कि बृहस्पति के सिंह में होने पर सब तीर्थ गौतमी (गोदावरी) पर आते हैं; यही नासिक-त्र्यम्बकेश्वर का सिंहस्थ है।" },
        { en: "The signs are those of the Indian (sidereal) zodiac used in the panchang. This site does not compute future Kumbh dates; only dates published by an official body are listed.", hi: "राशियाँ पंचांग की भारतीय (निरयण) राशियाँ हैं। यह साइट आगे के कुम्भ की तिथियाँ स्वयं नहीं निकालती; केवल आधिकारिक संस्थाओं की प्रकाशित तिथियाँ दी गई हैं।" }
      ],
      places: ["kumbh-prayagraj", "kumbh-haridwar", "kumbh-ujjain", "kumbh-nashik"], placesTitle: { en: "The four sites", hi: "चार स्थान" },
      recite: ["om-jai-gange-mata", "lingashtakam", "vishnu-sahasranama"],
      reciteNote: { en: "Texts on this site for the Ganga and for Shiva and Vishnu, worshipped at these sites. No text is prescribed for the Kumbh in the sources above.", hi: "गंगा, और इन स्थानों पर पूजित शिव और विष्णु के, इस साइट पर उपलब्ध पाठ। ऊपर के स्रोतों में कुम्भ के लिए कोई पाठ निर्धारित नहीं है।" },
      after: [{ id: "dates", t: { en: "Dates published by official bodies", hi: "आधिकारिक संस्थाओं द्वारा प्रकाशित तिथियाँ" },
        table: { head: [{ en: "Mela", hi: "मेला" }, { en: "Dates", hi: "तिथियाँ" }],
          rows: [[{ en: "Maha Kumbh, Prayagraj, 2025 (held)", hi: "महाकुम्भ, प्रयागराज, २०२५ (सम्पन्न)" }, { en: "13 January to 26 February 2025 (Paush Purnima to Maha Shivaratri)", hi: "१३ जनवरी से २६ फ़रवरी २०२५ (पौष पूर्णिमा से महाशिवरात्रि)" }],
            [{ en: "Simhastha, Nashik-Trimbakeshwar, 2027", hi: "सिंहस्थ, नासिक-त्र्यम्बकेश्वर, २०२७" }, { en: "Flag raised 31 October 2026, when Jupiter entered Leo; main mela 15 June to 30 September 2027; Amrut Snans 2 August, 31 August and 11 September 2027 (Ramtirth, Nashik) and 12 September 2027 (Kushavarta, Trimbakeshwar); flag lowered 24 July 2028", hi: "ध्वजारोहण ३१ अक्टूबर २०२६, जब बृहस्पति सिंह में आए; मुख्य मेला १५ जून से ३० सितम्बर २०२७; अमृत स्नान २ अगस्त, ३१ अगस्त और ११ सितम्बर २०२७ (रामतीर्थ, नासिक) तथा १२ सितम्बर २०२७ (कुशावर्त, त्र्यम्बकेश्वर); ध्वजावतरण २४ जुलाई २०२८" }],
            [{ en: "Haridwar 2027, Ujjain 2028", hi: "हरिद्वार २०२७, उज्जैन २०२८" }, { en: "No dates found on an official site yet", hi: "अभी किसी आधिकारिक साइट पर तिथियाँ नहीं मिलीं" }]] },
        links: [
          { t: { en: "kumbh.gov.in: Maha Kumbh 2025 bathing dates", hi: "कुम्भ मेला की आधिकारिक साइट: महाकुम्भ २०२५ स्नान तिथियाँ" }, url: "https://kumbh.gov.in/en/bathingdates" },
          { t: { en: "Nashik-Trimbakeshwar Simhastha 2027: questions and answers (official)", hi: "नासिक-त्र्यम्बकेश्वर सिंहस्थ २०२७: प्रश्नोत्तर (आधिकारिक)" }, url: "https://simhasthamahakumbh.maharashtra.gov.in/faqs" }] },
        { id: "unesco", t: { en: "World heritage", hi: "विश्व धरोहर" }, p: [{ en: "UNESCO inscribed the Kumbh Mela in 2017 on the Representative List of the Intangible Cultural Heritage of Humanity, describing it as held at Allahabad (Prayagraj), Haridwar, Ujjain and Nashik by rotation.", hi: "यूनेस्को ने २०१७ में कुम्भ मेले को मानवता की अमूर्त सांस्कृतिक धरोहर की प्रतिनिधि सूची में शामिल किया, यह बताते हुए कि यह प्रयागराज, हरिद्वार, उज्जैन और नासिक में बारी-बारी से होता है।" }],
          src: { en: "UNESCO Intangible Cultural Heritage: Kumbh Mela", hi: "यूनेस्को अमूर्त सांस्कृतिक धरोहर: कुम्भ मेला" }, url: "https://ich.unesco.org/en/RL/kumbh-mela-01258" }],
      sources: [{ t: { en: "Press Information Bureau: Maha Kumbh 2025, 13 January to 26 February", hi: "पत्र सूचना कार्यालय: महाकुम्भ २०२५, १३ जनवरी से २६ फ़रवरी" }, url: "https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2106476&reg=48&lang=2" }] }
  ];

  /* ---------------- pilgrim's checklist: official links only ---------------- */
  window.TIRTHA_CHECKLIST = {
    intro: { en: "Registrations and official websites, as stated by the official sites themselves (read on 5 December 2026). Rules change every year, so check the official site before you travel.", hi: "पंजीकरण और आधिकारिक वेबसाइटें, जैसा आधिकारिक साइटें स्वयं बताती हैं (५ दिसम्बर २०२६ को पढ़ा गया)। नियम हर वर्ष बदलते हैं, इसलिए यात्रा से पहले आधिकारिक साइट देख लें।" },
    items: [
      { id: "char-dham", t: { en: "Char Dham yatra, Uttarakhand", hi: "चारधाम यात्रा, उत्तराखण्ड" },
        p: [{ en: "Registration is compulsory for the Char Dham (Yamunotri, Gangotri, Kedarnath, Badrinath) and Hemkund Sahib yatra. Keep the registration certificate ready at the verification points.", hi: "चारधाम (यमुनोत्री, गंगोत्री, केदारनाथ, बदरीनाथ) और हेमकुण्ड साहिब यात्रा के लिए पंजीकरण अनिवार्य है। जाँच-स्थलों पर पंजीकरण प्रमाणपत्र तैयार रखें।" },
          { en: "Helicopter tickets for Kedarnath are sold only through IRCTC, says the temple committee.", hi: "मन्दिर समिति के अनुसार केदारनाथ के हेलिकॉप्टर टिकट केवल आईआरसीटीसी से मिलते हैं।" },
          { en: "The temples close in winter: see the Chota Char Dham page for the season and the 2026 dates.", hi: "शीतकाल में मन्दिर बन्द रहते हैं: मौसम और २०२६ की तिथियों के लिए छोटा चार धाम पृष्ठ देखें।" }],
        links: [{ t: { en: "Registration portal (Uttarakhand Tourism Development Board)", hi: "पंजीकरण पोर्टल (उत्तराखण्ड पर्यटन विकास परिषद)" }, url: "https://registrationandtouristcare.uk.gov.in/" },
          { t: { en: "Shri Badarinath-Shri Kedarnath Temple Committee", hi: "श्री बदरीनाथ-श्री केदारनाथ मन्दिर समिति" }, url: "https://badrinath-kedarnath.gov.in/" },
          { t: { en: "Kedarnath helicopter booking (IRCTC)", hi: "केदारनाथ हेलिकॉप्टर बुकिंग (आईआरसीटीसी)" }, url: "https://heliyatra.irctc.co.in/" }] },
      { id: "amarnath", t: { en: "Shri Amarnath Ji yatra, Jammu and Kashmir", hi: "श्री अमरनाथ जी यात्रा, जम्मू और कश्मीर" },
        p: [{ en: "The Shrine Board asks every pilgrim to get a Compulsory Health Certificate from an authorised doctor, to register through the official process, and to carry the permit and a valid photo identity card. Registration, RFID, medical and age rules are notified for each yatra year.", hi: "श्राइन बोर्ड हर यात्री से अधिकृत डॉक्टर का अनिवार्य स्वास्थ्य प्रमाणपत्र लेने, आधिकारिक प्रक्रिया से पंजीकरण करने और परमिट तथा वैध फ़ोटो पहचान-पत्र साथ रखने को कहता है। पंजीकरण, आरएफ़आईडी, चिकित्सा और आयु के नियम हर यात्रा-वर्ष के लिए अधिसूचित होते हैं।" }],
        links: [{ t: { en: "Shri Amarnathji Shrine Board: information and tips", hi: "श्री अमरनाथजी श्राइन बोर्ड: जानकारी" }, url: "https://jksasb.nic.in/information_tips.html" },
          { t: { en: "Yatra permit registration (Shrine Board)", hi: "यात्रा परमिट पंजीकरण (श्राइन बोर्ड)" }, url: "https://jksasb.nic.in/onlineservices/index.html" }] },
      { id: "kumbh", t: { en: "Kumbh Mela", hi: "कुम्भ मेला" },
        p: [{ en: "The next Simhastha is at Nashik and Trimbakeshwar in 2027; its authority publishes the snan calendar and advisories.", hi: "अगला सिंहस्थ २०२७ में नासिक और त्र्यम्बकेश्वर में है; उसका प्राधिकरण स्नान-तिथियाँ और सूचनाएँ प्रकाशित करता है।" }],
        links: [{ t: { en: "Nashik-Trimbakeshwar Simhastha Kumbh Mela 2027 (Government of Maharashtra)", hi: "नासिक-त्र्यम्बकेश्वर सिंहस्थ कुम्भ मेला २०२७ (महाराष्ट्र सरकार)" }, url: "https://simhasthamahakumbh.maharashtra.gov.in/" },
          { t: { en: "Kumbh Mela, Prayagraj (official site)", hi: "कुम्भ मेला, प्रयागराज (आधिकारिक साइट)" }, url: "https://kumbh.gov.in/" }] }
    ],
    foot: { en: "This page lists only what the official sites say. It is not travel or medical advice.", hi: "यह पृष्ठ केवल वही बताता है जो आधिकारिक साइटें कहती हैं। यह यात्रा या चिकित्सा सलाह नहीं है।" }
  };
})();
