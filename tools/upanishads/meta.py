"""Titles, notes and credit wording for build_upanishads.py. English and Hindi; Hindi in Devanagari only, with Devanagari digits.
'About this text': the Veda of each Upanishad follows the Muktika Upanishad (Sanskrit Wikisource 'मुक्तिकोपनिषत्', revision 333651,
the prose passage in which Rama gives Hanuman the peace chant of each Veda's Upanishads); the summary was written from the Sanskrit
text itself (verse numbers in the comments)."""

def dev(n): return str(n).translate(str.maketrans("0123456789", "०१२३४५६७८९"))

COMM = ("the text of the Upanishad quoted in the commentary page ‘%s’ on Sanskrit Wikisource",
        "संस्कृत विकिस्रोत के भाष्य-पृष्ठ ‘%s’ में उद्धृत उपनिषद् का पाठ")

META = {
 "kena-upanishad": {
  "t": {"en": "Kena Upanishad", "hi": "केन उपनिषद्"},
  # 1.1-1.9 the question and Brahman as what the mind cannot think; 3.1-4.1 the yaksha, Agni, Vayu, Indra, Uma Haimavati
  "about": {"en": "An Upanishad of the Samaveda in four short parts. It asks by whose will the mind, breath, speech, eye and ear go to their work, and answers that Brahman is what the mind cannot think but by which the mind thinks. The third and fourth parts tell how Agni could not burn a blade of grass and Vayu could not carry it off before a strange being, and how Uma Haimavati told Indra that it was Brahman.",
            "hi": "सामवेद का उपनिषद्, चार छोटे खण्डों में। इसका प्रश्न है कि मन, प्राण, वाणी, आँख और कान किसकी इच्छा से अपना काम करते हैं; उत्तर है कि ब्रह्म वह है जिसे मन सोच नहीं सकता, पर जिसके कारण मन सोचता है। तीसरे और चौथे खण्ड की कथा में एक अनजाने यक्ष के सामने अग्नि एक तिनका नहीं जला पाते और वायु उसे उड़ा नहीं पाते, और उमा हैमवती इन्द्र को बताती हैं कि वह ब्रह्म था।"},
  "author": {"en": "Samaveda, Kena Upanishad (the page names no author)", "hi": "सामवेद, केन उपनिषद् (पृष्ठ पर रचयिता का नाम नहीं है)"},
  "basis": ("केनोपनिषद्भाष्यम्",),
  "notes": [
   ("The peace chant ‘ॐ आप्यायन्तु’ is shown at the start and, as on the page, again at the end, both times in the wording of the opening (the closing copy on the page reads ‘निराकारोद्’ for ‘निराकरोद्’).",
    "शान्ति पाठ ‘ॐ आप्यायन्तु’ आरम्भ में और, पृष्ठ की तरह, अन्त में भी दिया गया है, दोनों बार आरम्भ वाले पाठ में (पृष्ठ के अन्त वाले पाठ में ‘निराकरोद्’ की जगह ‘निराकारोद्’ है)।"),
   ("A footnote on the page inside verse 4.4 is left out.", "पृष्ठ पर मन्त्र ४.४ के बीच की एक पाद-टिप्पणी छोड़ दी गई है।")]},
 "katha-upanishad": {
  "t": {"en": "Katha Upanishad", "hi": "कठ उपनिषद्"},
  # 1.1.4 given to Death; 1.1.9 three nights; 1.1.20 third boon; 1.2.18 not born, does not die; 1.2.15-16 Om; 1.3.3-4 chariot
  "about": {"en": "An Upanishad of the Krishna (Black) Yajurveda, in two chapters of three vallis each. The boy Nachiketa, whom his father gives to Death, stays three nights in Yama's house without food and is granted three boons; for the third he asks what becomes of a man after death. Yama teaches him about the Self that is not born and does not die, about the syllable Om, and compares the body to a chariot with the senses as its horses.",
            "hi": "कृष्ण यजुर्वेद का उपनिषद्, दो अध्यायों में, हर अध्याय में तीन वल्लियाँ। पिता द्वारा मृत्यु को दिया गया बालक नचिकेता तीन रात यम के घर बिना भोजन के रहता है और तीन वर पाता है; तीसरे वर में वह पूछता है कि मरने के बाद मनुष्य का क्या होता है। यम उसे उस आत्मा के बारे में सिखाते हैं जो न जन्म लेता है न मरता है, ॐ के बारे में बताते हैं, और शरीर को रथ तथा इन्द्रियों को उसके घोड़े कहते हैं।"},
  "author": {"en": "Krishna Yajurveda, Katha Upanishad (the pages name no author; in the text Yama teaches Nachiketa)", "hi": "कृष्ण यजुर्वेद, कठ उपनिषद् (पृष्ठों पर रचयिता का नाम नहीं है; पाठ में यम नचिकेता को उपदेश देते हैं)"},
  "basis": ("कठोपनिषद्-शाङ्करभाष्यम्",),
  "notes": [
   ("The page for the last valli numbers the peace chant ‘सह नाववतु’ as verse 2.3.19 (so does the commentary page) and repeats it after the closing line. Here it is shown as the chant at the end, so that valli has 18 verses; the chant is also shown at the start, as on the first page.",
    "अन्तिम वल्ली का पृष्ठ शान्ति पाठ ‘सह नाववतु’ को मन्त्र २.३.१९ गिनता है (भाष्य-पृष्ठ भी) और समापन की पंक्ति के बाद उसे फिर देता है। यहाँ वह अन्त में शान्ति पाठ के रूप में दिया गया है, इसलिए उस वल्ली में १८ मन्त्र हैं; पहले पृष्ठ की तरह शान्ति पाठ आरम्भ में भी है।"),
   ("The first page leaves out the number of verse 1.1.1 and the closing danda of 1.1.3; both were added.",
    "पहले पृष्ठ पर मन्त्र १.१.१ की संख्या और १.१.३ का अन्तिम दण्ड छूटा है; दोनों जोड़े गए।"),
   ("Two words on the pages are links to other websites (1.3.2 ‘नाचिकेतँ’, 1.3.11 ‘काष्ठा’); only the words are kept.",
    "पृष्ठों पर दो शब्द दूसरी वेबसाइटों की कड़ियाँ हैं (१.३.२ ‘नाचिकेतँ’, १.३.११ ‘काष्ठा’); केवल शब्द रखे गए हैं।")]},
 "prashna-upanishad": {
  "t": {"en": "Prashna Upanishad", "hi": "प्रश्न उपनिषद्"},
  # 1.1 six seekers, fuel in hand, Pippalada; 1.2 a year; 1.3, 2.1, 3.1, 4.1, 5.1, 6.1 the six questions
  "about": {"en": "An Upanishad of the Atharvaveda. Six seekers come to the sage Pippalada with fuel for the sacred fire in their hands; he asks them to stay a year, and then each asks one question: where living beings come from, which powers uphold the body, how the life-breath (prana) arises and works, what sleeps and what stays awake in a person, where meditation on Om leads, and who is the person of sixteen parts.",
            "hi": "अथर्ववेद का उपनिषद्। छह जिज्ञासु हाथ में समिधा लेकर ऋषि पिप्पलाद के पास आते हैं; वे उन्हें एक वर्ष रहने को कहते हैं, फिर हर एक एक प्रश्न पूछता है: प्राणी कहाँ से उत्पन्न होते हैं, कौन-सी शक्तियाँ शरीर को धारण करती हैं, प्राण कैसे उत्पन्न होता और काम करता है, मनुष्य में क्या सोता और क्या जागता है, ॐ का ध्यान कहाँ ले जाता है, और सोलह कलाओं वाला पुरुष कौन है।"},
  "author": {"en": "Atharvaveda, Prashna Upanishad (the pages name no author; in the text the sage Pippalada answers)", "hi": "अथर्ववेद, प्रश्न उपनिषद् (पृष्ठों पर रचयिता का नाम नहीं है; पाठ में ऋषि पिप्पलाद उत्तर देते हैं)"},
  "basis": ("प्रश्नोपनिषद्भाष्यम्",),
  "notes": [
   ("The page for question 3 leaves out the number of verse 3.4; it was added where the commentary page ends that verse.",
    "तीसरे प्रश्न के पृष्ठ पर मन्त्र ३.४ की संख्या छूटी है; वह वहाँ जोड़ी गई जहाँ भाष्य-पृष्ठ उस मन्त्र को समाप्त करता है।"),
   ("The peace chant is shown at the start and at the end in the wording of the first page (the copy at the end of question 6 has typing slips). A second Wikisource page, ‘प्रश्न उपनिषद्’, is an earlier, less corrected copy of the same transcription and was not used.",
    "शान्ति पाठ आरम्भ और अन्त दोनों जगह पहले पृष्ठ के पाठ में दिया गया है (छठे प्रश्न के अन्त वाले पाठ में टंकण की भूलें हैं)। विकिस्रोत का एक और पृष्ठ, ‘प्रश्न उपनिषद्’, इसी टंकण की पुरानी, कम सुधरी प्रति है; उसका उपयोग नहीं किया गया।")]},
 "mundaka-upanishad": {
  "t": {"en": "Mundaka Upanishad", "hi": "मुण्डक उपनिषद्"},
  # 1.1.3 Shaunaka's question; 1.1.4-5 lower and higher knowledge; 2.2.4 bow and arrow; 3.1.6 satyameva jayate
  "about": {"en": "An Upanishad of the Atharvaveda, in three Mundakas of two parts each. The householder Shaunaka asks the sage Angiras what it is by knowing which all this is known, and is taught two kinds of knowledge: the lower, which includes the four Vedas and their six auxiliary sciences, and the higher, by which the imperishable is reached. Om is compared to a bow and the self to an arrow aimed at Brahman (2.2.4), and verse 3.1.6 begins ‘satyameva jayate’, truth alone wins.",
            "hi": "अथर्ववेद का उपनिषद्, तीन मुण्डकों में, हर मुण्डक के दो खण्ड। गृहस्थ शौनक ऋषि अङ्गिरा से पूछते हैं कि किसे जान लेने पर यह सब जाना हुआ हो जाता है, और उन्हें दो विद्याएँ बताई जाती हैं: अपरा, जिसमें चारों वेद और छह वेदाङ्ग आते हैं, और परा, जिससे अक्षर की प्राप्ति होती है। ॐ को धनुष और आत्मा को ब्रह्म रूपी लक्ष्य पर साधा गया बाण कहा गया है (२.२.४), और मन्त्र ३.१.६ का आरम्भ ‘सत्यमेव जयते’ से होता है।"},
  "author": {"en": "Atharvaveda, Mundaka Upanishad (the page names no author; in the text Angiras teaches Shaunaka)", "hi": "अथर्ववेद, मुण्डक उपनिषद् (पृष्ठ पर रचयिता का नाम नहीं है; पाठ में अङ्गिरा शौनक को उपदेश देते हैं)"},
  "basis": ("मुण्डकोपनिषद्भाष्यम्",),
  "notes": [
   ("The page gives only the first words of the closing chant (‘ॐ भद्रं कर्णेभिः’); the full chant is shown at the end, in the wording of the opening.",
    "पृष्ठ पर अन्त का शान्ति पाठ केवल आरम्भिक शब्दों (‘ॐ भद्रं कर्णेभिः’) में है; अन्त में पूरा शान्ति पाठ, आरम्भ वाले पाठ में, दिया गया है।"),
   ("Verse 2.2.7 has six lines, as on the page and in the commentary page; the page leaves a gap after its second line.",
    "मन्त्र २.२.७ छह पंक्तियों का है, जैसा पृष्ठ पर और भाष्य-पृष्ठ में है; पृष्ठ पर उसकी दूसरी पंक्ति के बाद खाली जगह है।")]},
 "aitareya-upanishad": {
  "t": {"en": "Aitareya Upanishad", "hi": "ऐतरेय उपनिषद्"},
  # 1.1.1-3 the Self alone, worlds, guardians, person; 1.2.4 the gods enter; 2.1-2.4 three births; 3.1-3.3 prajnanam brahma
  "about": {"en": "An Upanishad of the Rigveda. It tells how the Self alone was here in the beginning and created the worlds, their guardians and the human person, into whom the gods entered as speech, breath, sight, hearing and mind; it then speaks of a person's three births. It closes by asking what the Self is, and answers that it is consciousness: ‘prajnanam brahma’, consciousness is Brahman (3.3).",
            "hi": "ऋग्वेद का उपनिषद्। इसमें बताया गया है कि आरम्भ में केवल आत्मा था, जिसने लोकों, लोकपालों और पुरुष की रचना की, और देवता वाणी, प्राण, दृष्टि, श्रवण और मन बनकर पुरुष में प्रवेश कर गए; फिर मनुष्य के तीन जन्मों की बात है। अन्त में प्रश्न है कि आत्मा क्या है, और उत्तर है कि वह प्रज्ञान, अर्थात् चेतना है: ‘प्रज्ञानं ब्रह्म’ (३.३)।"},
  "author": {"en": "Rigveda, Aitareya Upanishad (the page names no author)", "hi": "ऋग्वेद, ऐतरेय उपनिषद् (पृष्ठ पर रचयिता का नाम नहीं है)"},
  "basis": ("ऐतरेयोपनिषद्भाष्यम्",),
  "notes": [
   ("Chapter 1 is in three khandas; chapters 2 and 3 have no khandas on the page and are numbered 2.1 to 2.6 and 3.1 to 3.4. The page has the peace chant at the start only, and so does this site; its lines are broken at the dandas.",
    "पहला अध्याय तीन खण्डों में है; पृष्ठ पर दूसरे और तीसरे अध्याय में खण्ड नहीं हैं, इसलिए उनकी संख्या २.१ से २.६ और ३.१ से ३.४ है। पृष्ठ पर शान्ति पाठ केवल आरम्भ में है, यहाँ भी; उसकी पंक्तियाँ दण्डों पर तोड़ी गई हैं।")]},
 "shvetashvatara-upanishad": {
  "t": {"en": "Shvetashvatara Upanishad", "hi": "श्वेताश्वतर उपनिषद्"},
  # 1.1 what is the cause; 3.2 eko hi rudrah; 3.11 shivah; 2.8-2.15 yoga; 6.21 Shvetashvatara; 6.23 bhakti to God and guru
  "about": {"en": "An Upanishad of the Krishna (Black) Yajurveda, in six chapters. It opens with teachers of Brahman asking what the cause of our being is, and finds it in the one God who rules all, called Rudra and Shiva in the third chapter. The second chapter describes the practice of yoga, and the last verses name the sage Shvetashvatara as its teacher and ask for the highest devotion (bhakti) to God and, in the same way, to the guru.",
            "hi": "कृष्ण यजुर्वेद का उपनिषद्, छह अध्यायों में। इसका आरम्भ ब्रह्मवादियों के इस प्रश्न से होता है कि हमारे होने का कारण क्या है, और उत्तर उस एक देव में मिलता है जो सब पर शासन करता है; तीसरे अध्याय में उसे रुद्र और शिव कहा गया है। दूसरे अध्याय में योग-साधना का वर्णन है, और अन्तिम मन्त्र ऋषि श्वेताश्वतर को इसका उपदेष्टा बताते हैं और देव के प्रति, और उसी तरह गुरु के प्रति, परा भक्ति की बात कहते हैं।"},
  "author": {"en": "Krishna Yajurveda, Shvetashvatara Upanishad (verse 6.21 names the sage Shvetashvatara as its teacher)", "hi": "कृष्ण यजुर्वेद, श्वेताश्वतर उपनिषद् (मन्त्र ६.२१ ऋषि श्वेताश्वतर को इसका उपदेष्टा बताता है)"},
  "basis": None,
  "notes": [
   ("The peace chant is shown at the start as on the page for chapter 1 and at the end as on the page for chapter 6.",
    "शान्ति पाठ आरम्भ में पहले अध्याय के पृष्ठ के अनुसार और अन्त में छठे अध्याय के पृष्ठ के अनुसार दिया गया है।"),
   ("The closing repetition of 6.23, ‘प्रकाशन्ते महात्मन इति’, which the page puts after the verse number, is shown as the last line of that verse.",
    "मन्त्र ६.२३ की समापन-आवृत्ति ‘प्रकाशन्ते महात्मन इति’, जिसे पृष्ठ मन्त्र-संख्या के बाद देता है, उसी मन्त्र की अन्तिम पंक्ति के रूप में दी गई है।"),
   ("Readings a proof-reader should look at first, left as the page has them: 3.5 ‘रुद्रा’, 3.6 ‘गिरिशतं’, 3.12 ‘सत्वस्यैष’, 6.19 ‘निष्क्रियंशान्तं’ and ‘परंसेतुं’ (words run together).",
    "पढ़त जिन्हें प्रूफ़ पढ़नेवाले को पहले देखना चाहिए, पृष्ठ के अनुसार छोड़ी गई हैं: ३.५ ‘रुद्रा’, ३.६ ‘गिरिशतं’, ३.१२ ‘सत्वस्यैष’, ६.१९ ‘निष्क्रियंशान्तं’ और ‘परंसेतुं’ (शब्द जुड़े हुए)।")]},
}

def how_text(tid, S, total, counts):
    M = META[tid]; secs = S["sections"]
    many = len({s["page"] for s in secs}) > 1
    en, hi = [], []
    split = " + ".join(str(s["count"]) for s in secs)
    en.append("%d verses (%s), as the %s them." % (total, split, "pages number" if many else "page numbers"))
    hi.append("%s मन्त्र (%s), जैसा %s गिनता है।" % (dev(total), dev(split), "हर पृष्ठ" if many else "पृष्ठ"))
    if M["basis"]:
        en.append(("The count and the division into parts are the same in " + COMM[0] + ".") % M["basis"][0])
        hi.append(("संख्या और भागों का बँटवारा " + COMM[1].replace("का पाठ", "के पाठ") + " में भी यही है।") % M["basis"][0])
    else:
        en.append("No second transcription of this Upanishad was found on Sanskrit Wikisource, so neither the count nor the wording could be compared with another copy.")
        hi.append("संस्कृत विकिस्रोत पर इस उपनिषद् का दूसरा टंकण नहीं मिला, इसलिए न संख्या और न पाठ किसी दूसरी प्रति से मिलाया जा सका।")
    for e, h in M["notes"]: en.append(e); hi.append(h)
    fixes = S.get("fix", [])
    from build_upanishads import fixlist
    if fixes:
        if M["basis"]:
            en.append(("Corrections, made only where the page's reading is a clear typing slip and " + COMM[0] + " reads otherwise: ") % M["basis"][0] + fixlist(fixes, "en") + ".")
            hi.append(("सुधार, केवल वहाँ जहाँ पृष्ठ की पढ़त स्पष्ट टंकण-भूल है और " + COMM[1] + " कुछ और पढ़ता है: ") % M["basis"][0] + fixlist(fixes, "hi") + "।")
        else:
            en.append("Corrections, made only where the page's reading is not a Sanskrit word and the slip is plain: " + fixlist(fixes, "en") + ".")
            hi.append("सुधार, केवल वहाँ जहाँ पृष्ठ की पढ़त संस्कृत शब्द नहीं है और भूल स्पष्ट है: " + fixlist(fixes, "hi") + "।")
        en.append("Everything else is as the page reads."); hi.append("शेष पाठ पृष्ठ के अनुसार है।")
    else:
        en.append("No corrections were made; the text is as the page reads."); hi.append("कोई सुधार नहीं किया गया; पाठ पृष्ठ के अनुसार है।")
    ne, nh = [], []
    if counts.get("eo"): ne.append("Dravidian short e or o signs typed in place of the Devanagari ones were replaced (%d)" % counts["eo"]); nh.append("देवनागरी ए/ओ की मात्रा की जगह टाइप हुए द्रविड़ ह्रस्व ए/ओ चिह्न बदले गए (%s)" % dev(counts["eo"]))
    if counts.get("pipe"): ne.append("the ASCII ‘|’ used as a danda was written ‘।’ (%d)" % counts["pipe"]); nh.append("दण्ड के लिए टाइप की गई सादी खड़ी रेखा को ‘।’ लिखा गया (%s)" % dev(counts["pipe"]))
    if counts.get("zw"): ne.append("invisible zero-width characters were removed (%d)" % counts["zw"]); nh.append("अदृश्य शून्य-चौड़ाई वाले चिह्न हटाए गए (%s)" % dev(counts["zw"]))
    if ne: en.append("Typing conventions: " + "; ".join(ne) + "."); hi.append("लिखावट: " + "; ".join(nh) + "।")
    en.append("Wiki markup, headings and the closing line (colophon) of each part are not shown.")
    hi.append("विकि-चिह्न, शीर्षक और हर भाग की समापन-पंक्ति (पुष्पिका) यहाँ नहीं दी गई।")
    en.append("‘About this text’ names the Veda as the Muktika Upanishad does (it lists the Upanishads of each Veda with their peace chant); the rest of that note was written from the Sanskrit text.")
    hi.append("‘इस पाठ के बारे में’ में वेद का नाम मुक्तिकोपनिषद् के अनुसार है (वह हर वेद के उपनिषदों को उनके शान्ति पाठ के साथ गिनाता है); शेष परिचय संस्कृत पाठ से लिखा गया।")
    en.append("Verse count checked; the wording was not proof-read word by word against a printed edition.")
    hi.append("मन्त्र-संख्या जाँची गई; पाठ किसी छपे संस्करण से शब्द-शब्द नहीं मिलाया गया।")
    return {"en": " ".join(en), "hi": " ".join(hi)}
