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

  window.TIRTHAS = P;

  /* ---------------- circuits ---------------- */
  window.TIRTHA_SETS = [
    { id: "jyotirlinga", god: "shiva", t: { en: "Dvadasha Jyotirlinga", hi: "द्वादश ज्योतिर्लिंग" }, sub: { en: "The twelve lingas of light", hi: "शिव के बारह ज्योतिर्मय लिंग" },
      intro: { en: "Twelve places where, the Shiva Purana says, Shiva is present as a linga of light (jyotirlinga). The Purana lists them in one passage and then gives a chapter, or two, to the story of each.",
               hi: "बारह स्थान जहाँ, शिव पुराण के अनुसार, शिव ज्योतिर्लिंग रूप में विराजमान हैं। पुराण एक ही प्रसंग में इनकी सूची देता है और फिर हर एक की कथा के लिए एक या दो अध्याय।" },
      verse: "jl-shivapurana", texts: ["jl-stotram"],
      places: ["somnath", "mallikarjuna", "mahakaleshwar", "omkareshwar", "kedarnath", "bhimashankar", "vishwanath", "trimbakeshwar", "vaidyanath", "nageshwar", "rameswaram", "grishneshwar"],
      recite: ["lingashtakam", "shiv-panchakshara-stotram", "rudrashtakam", "bilvashtakam", "shiva-mahimna-stotram", "shiv-chalisa", "om-jai-shiv-omkara"],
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
      sources: [] }
  ];
})();
