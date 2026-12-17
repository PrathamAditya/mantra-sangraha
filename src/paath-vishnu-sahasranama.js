/* Vishnu Sahasranama: source check and full credit (17 December 2026).

   The hymn is already on the site (id "vishnu-sahasranama", from src/texts.js, copied from Sanskrit
   Wikisource), so it is not added a second time: this file attaches the checked credit to that record.
   Witnesses compared: Sanskrit Wikisource (the stotra, the wording copied), Sanskrit Wikisource
   Mahabharata Anushasana 254, Project Gutenberg eBook 9000, and the Adyar 1927 print. See credit.how
   for the verse count, the 1000-name count, the six readings checked in print, and what was not checked. */
(function () {
  var t = window.TEXTS.find(function (x) { return x.id === "vishnu-sahasranama"; });
  if (!t) return;
  t.credit = {
    author: {
      en: "Vyasa (traditional attribution, as author of the Mahabharata, Anushasana Parva); spoken by Bhishma to Yudhishthira in the text",
      hi: "व्यास (महाभारत, अनुशासन पर्व के रचयिता के रूप में, परम्परा से माना गया); पाठ में भीष्म युधिष्ठिर से कहते हैं"
    },
    text: [{
      en: "Sanskrit Wikisource, ‘विष्णुसहस्रनामस्तोत्रम्‌’, revision 413443",
      hi: "संस्कृत विकिस्रोत, ‘विष्णुसहस्रनामस्तोत्रम्‌’, संशोधन ४१३४४३",
      url: "https://sa.wikisource.org/wiki/%E0%A4%B5%E0%A4%BF%E0%A4%B7%E0%A5%8D%E0%A4%A3%E0%A5%81%E0%A4%B8%E0%A4%B9%E0%A4%B8%E0%A5%8D%E0%A4%B0%E0%A4%A8%E0%A4%BE%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%8B%E0%A4%A4%E0%A5%8D%E0%A4%B0%E0%A4%AE%E0%A5%8D%E2%80%8C",
      lic: "CC BY-SA 4.0 (transcription); the work is public domain"
    }],
    checked: [{
      en: "Sanskrit Wikisource, ‘महाभारतम्-13-अनुशासनपर्व-254’, the hymn as the Mahabharata itself carries it (its verses 16–122): an independent witness, compared verse by verse",
      hi: "संस्कृत विकिस्रोत, ‘महाभारतम्-१३-अनुशासनपर्व-२५४’, महाभारत का अपना पाठ (उसके श्लोक १६–१२२): स्वतंत्र साक्ष्य, श्लोक-दर-श्लोक मिलाया गया",
      url: "https://sa.wikisource.org/wiki/%E0%A4%AE%E0%A4%B9%E0%A4%BE%E0%A4%AD%E0%A4%BE%E0%A4%B0%E0%A4%A4%E0%A4%AE%E0%A5%8D-13-%E0%A4%85%E0%A4%A8%E0%A5%81%E0%A4%B6%E0%A4%BE%E0%A4%B8%E0%A4%A8%E0%A4%AA%E0%A4%B0%E0%A5%8D%E0%A4%B5-254",
      lic: "CC BY-SA 4.0 (transcription); the work is public domain"
    }, {
      en: "Project Gutenberg, ‘Sri Vishnu Sahasranaamam’ (eBook 9000), a public-domain Sanskrit text in roman transliteration: a second independent transcription of the stotra, compared verse by verse",
      hi: "प्रोजेक्ट गुटेनबर्ग, ‘श्री विष्णु सहस्रनामम्’ (ई-पुस्तक ९०००), रोमन लिपि में सार्वजनिक-अधिकार संस्कृत पाठ: स्तोत्र का दूसरा स्वतंत्र प्रतिलेखन, श्लोक-दर-श्लोक मिलाया गया",
      url: "https://www.gutenberg.org/ebooks/9000",
      lic: "Public domain (Project Gutenberg text)"
    }, {
      en: "Adyar 1927 print, Vishnu Sahasranama with the Bhasya of Sankaracharya, translated by R. Ananthakrishna Sastry (Theosophical Publishing House): its translation numbers the names 1–1000, and six disputed readings were checked in it (see how)",
      hi: "अड्यार १९२७ का मुद्रित संस्करण, शंकराचार्य-भाष्य सहित विष्णुसहस्रनाम, आर. अनंतकृष्ण शास्त्री का अंग्रेज़ी अनुवाद (थियोसोफिकल पब्लिशिंग हाउस): उसके अनुवाद में नाम १–१००० गिने गए हैं, और छह विवादित पाठ उसी में जाँचे गए (देखिए कैसे)",
      url: "https://archive.org/details/Vishnu.Sahasranama.with.the.Bhasya.of.Sankaracharya",
      lic: "Public Domain Mark 1.0 (archive.org item)"
    }, {
      en: "Vani Vilas 1910 print, Works of Sri Sankaracharya vol. 13 (Sahasranama and Sanatsujatiya, with Shankara’s bhashya): opened; its OCR is too rough to collate, so it settled no reading",
      hi: "वाणी विलास १९१० का मुद्रित संस्करण, शंकर ग्रंथावली खंड १३ (सहस्रनाम और सनत्सुजातीय, शंकर-भाष्य सहित): देखा गया; उसका ओसीआर इतना ख़राब है कि मिलान नहीं हो सका, इसलिए उससे कोई पाठ तय नहीं हुआ",
      url: "https://archive.org/details/CompleteWorksOfSriSankaracharyaIn20Volumes1910Edition",
      lic: "The item’s metadata says CC BY 3.0; the 1910 edition is public domain"
    }],
    how: {
      en: "Verse count: this text has 108 verses of names (the stotra’s 107 name verses plus the closing verse ‘सर्वप्रहरणायुध ॐ नम इति वनमाली…’); the Mahabharata prints its 107 verses (16–122) and the closing line separately. The count of 1000 names is the traditional one, is stated by the text itself (फलश्रुति: ‘नाम्नां सहस्रं दिव्यानामशेषेण प्रकीर्तितम्’), and is the numbering of the names in the Adyar translation (1–1000). All 107 name verses were compared with the Mahabharata text and with the Gutenberg stotra: the order of the names agrees throughout; with spacing and verse numbers set aside, 52 verses are the same as the Mahabharata, and 31 the same as Gutenberg once its roman spelling is folded; the other differences are spelling or single-word variants that the witnesses do not settle among themselves, and there the reading of the copied page was kept. Six places where the other witnesses agreed against this text were checked in the Adyar edition, which agrees with this text: 108 ‘असम्मित’ (it notes the variant ‘सम्मित’), 560 ‘आनन्दी’ (variant ‘नन्दी’), 774 ‘अनिवृत्तात्मा’, 811 ‘पावन’ (or ‘पवन’), 865 ‘अनियम’ (variant ‘नियम’) and 951 ‘अधाता’. No name was changed. Not proof-read against a printed page name by name, and no English meaning is shown: Ganguli’s public-domain translation gives the names in running prose by groups of names, not verse by verse, so it could not be attached to these 108 verses without an alignment that has not been checked.",
      hi: "श्लोक-संख्या: इस पाठ में नामों के १०८ श्लोक हैं (स्तोत्र के १०७ नाम-श्लोक और अंतिम श्लोक ‘सर्वप्रहरणायुध ॐ नम इति वनमाली…’); महाभारत अपने १०७ श्लोक (१६–१२२) और अंतिम पंक्ति अलग छापता है। १००० नामों की गिनती परम्परागत है, पाठ स्वयं कहता है (फलश्रुति: ‘नाम्नां सहस्रं दिव्यानामशेषेण प्रकीर्तितम्’), और अड्यार अनुवाद में नामों की गिनती १–१००० है। सभी १०७ नाम-श्लोक महाभारत के पाठ और गुटेनबर्ग के स्तोत्र से मिलाए गए: नामों का क्रम सर्वत्र मिलता है; स्थान और श्लोक-संख्या छोड़कर ५२ श्लोक महाभारत से अक्षरशः मिलते हैं, और गुटेनबर्ग की रोमन वर्तनी मिलाने पर ३१ उससे भी; बाकी भेद वर्तनी या एक-शब्द के पाठभेद हैं जिन्हें साक्ष्य आपस में तय नहीं करते, वहाँ लिए गए पृष्ठ का पाठ रखा गया। छह स्थान जहाँ दूसरे साक्ष्य इस पाठ के विरुद्ध एकमत थे, अड्यार संस्करण में जाँचे गए और वह इस पाठ से मिलता है: १०८ ‘असम्मित’ (वहाँ पाठभेद ‘सम्मित’ टिप्पणी में), ५६० ‘आनन्दी’ (पाठभेद ‘नन्दी’), ७७४ ‘अनिवृत्तात्मा’, ८११ ‘पावन’ (या ‘पवन’), ८६५ ‘अनियम’ (पाठभेद ‘नियम’) और ९५१ ‘अधाता’। कोई नाम नहीं बदला गया। छपे पृष्ठ से नाम-दर-नाम शुद्ध-पाठ नहीं हुआ, और अंग्रेज़ी अर्थ नहीं दिया गया: गांगुली का सार्वजनिक अनुवाद नामों को समूहों में चलती गद्य में देता है, श्लोक-दर-श्लोक नहीं, इसलिए बिना जाँचे मिलान के वह इन १०८ श्लोकों से नहीं जोड़ा जा सकता।"
    }
  };
})();
