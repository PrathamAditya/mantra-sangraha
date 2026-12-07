"""The texts, one record each: get() reads the cached Wikisource source; credit() describes it. Fixes are listed once and used for both."""
import re
from core import *
from credit import *
WS_URL = wsurl
SPECS = []
def P(t): return clean(rec(t)["wikitext"])
def add(**k): SPECS.append(k)

AUTH_UNKNOWN = None
def A(en, hi): return {"en": en, "hi": hi}

# ------------------------------------------------------------------ SHIVA
FX = []
add(id="dwadasha-jyotirlinga-stotram", god="shiva", tags=["weekday:mon", "festival:maha-shivratri"], src="wikisource",
    en="Dwadasha Jyotirlinga Stotram", hi="द्वादश ज्योतिर्लिङ्ग स्तोत्र",
    about_en="{n} verses: one for each of the twelve jyotirlingas, naming the place and Shiva's name there (Somnath, Mallikarjuna, Mahakala, Omkareshwara, Vaidyanath, Nagnath, Kedara, Tryambaka, Rameshwara, Bhima, Vishwanath, Ghrishneshwara), and a closing verse on reciting it. The printed source names no author. Read on Mondays and on Maha Shivaratri (popular practice).",
    about_hi="{n} श्लोक: बारह ज्योतिर्लिङ्गों में से हर एक के लिए एक श्लोक, जिसमें स्थान और वहाँ शिव का नाम है (सोमनाथ, मल्लिकार्जुन, महाकाल, ओंकारेश्वर, वैद्यनाथ, नागनाथ, केदार, त्र्यम्बक, रामेश्वर, भीम, विश्वनाथ, घृष्णेश्वर), और पाठ के फल का एक अन्तिम श्लोक। मुद्रित स्रोत में रचयिता का नाम नहीं दिया है। सोमवार और महाशिवरात्रि पर पढ़ा जाता है (लोक-परम्परा)।",
    get=lambda: build_verses(bsr_text(254, 257, ["^द्वादशज्योति"]), "jyotirlinga", expect=13, headdrop=("^द्वादशज्योति", "^श्रीगणेशाय ?नमः$")),
    credit=credit(None, [bsr_src(254, 257, "द्वादशज्योतिर्लिङ्गस्तोत्रम्")], edition=BSR_EDITION,
                  extra=("Author: the Wikisource record of this page says ‘unknown’; the stotra is traditional. A line broken after ‘वसन्त -’ in verse 4 is kept with its hyphen.", "रचयिता: विकिस्रोत के इस पृष्ठ के अभिलेख में ‘अज्ञात’ लिखा है; स्तोत्र परम्परागत है। चौथे श्लोक में ‘वसन्त -’ पर टूटी पंक्ति हाइफ़न के साथ रखी गई है।")))
add(id="shiva-raksha-stotram", god="shiva", tags=["weekday:mon"], src="wikisource",
    en="Shiva Raksha Stotram", hi="शिव रक्षा स्तोत्र",
    about_en="A protective hymn of {n} verses: after a dhyana verse it asks Shiva, under his different names, to guard each part of the body from head to feet, and ends with the fruit of reading it. The colophon calls it spoken by Yajnavalkya and the opening line names him as its rishi. Read for protection (popular practice).",
    about_hi="{n} श्लोकों का रक्षा-स्तोत्र: ध्यान-श्लोक के बाद शिव से, उनके अलग-अलग नामों से, सिर से पैर तक शरीर के हर अंग की रक्षा माँगी जाती है, और अन्त में पाठ का फल है। समाप्ति-पंक्ति इसे याज्ञवल्क्य द्वारा कहा हुआ बताती है और आरम्भ की पंक्ति में उन्हें इसका ऋषि कहा गया है। रक्षा के लिए पढ़ा जाता है (लोक-परम्परा)।",
    get=lambda: build_verses(bsr_text(423, 424).replace("याज्ञ-\nवल्क्य", "याज्ञवल्क्य").replace("अनुष्टुप्\nछन्दः", "अनुष्टुप् छन्दः").replace("जपे\nविनियोगः", "जपे विनियोगः").replace(" - ", " । "), "shiva-raksha", expect=12, headdrop=("^श्रीशिवरक्षास्तोत्रम्$", "^॥ श्रीशिवरक्षास्तोत्रम् ॥$")),
    credit=credit(A("Yajnavalkya (as named in the source; colophon ‘spoken by Yajnavalkya’)", "याज्ञवल्क्य (जैसा स्रोत में नाम है; समाप्ति-पंक्ति: ‘याज्ञवल्क्य द्वारा कहा हुआ’)"),
                  [bsr_src(423, 424, "शिवरक्षास्तोत्रम्")], edition=BSR_EDITION,
                  extra=("A word split by a line break in the opening line (याज्ञ-वल्क्य) was joined, as were two phrases split by line wraps (‘अनुष्टुप् छन्दः’, ‘जपे विनियोगः’); the hyphens that separate the items of that opening line were set as line breaks.", "आरम्भ की पंक्ति में पंक्ति-विच्छेद से टूटा शब्द (याज्ञ-वल्क्य) जोड़ा गया, साथ ही पंक्ति-विच्छेद से टूटे दो वाक्यांश (‘अनुष्टुप् छन्दः’, ‘जपे विनियोगः’) जोड़े गए; उस पंक्ति के खण्डों को अलग करनेवाले हाइफ़न पंक्ति-विराम के रूप में रखे गए।")))
add(id="shiva-mangalashtakam", god="shiva", tags=["weekday:mon"], src="wikisource",
    en="Shiva Mangalashtakam", hi="शिव मङ्गलाष्टक",
    about_en="Eight verses of salutation to Shiva, each ending ‘mangalam’ (auspiciousness to you), using his names Bhava, Rudra, Pashupati, Mrityunjaya, Gangadhara and the names of his five faces; a ninth verse gives the fruit of reading it and says it was composed at the prompting of Shri Chamunda. The Wikisource record names no author.",
    about_hi="शिव को प्रणाम के आठ श्लोक, हर एक ‘मङ्गलम्’ पर समाप्त, जिनमें भव, रुद्र, पशुपति, मृत्युंजय, गंगाधर और उनके पाँच मुखों के नाम आते हैं; नवें श्लोक में पाठ का फल है और बताया गया है कि इसे श्री चामुण्डा की प्रेरणा से रचा गया। विकिस्रोत के अभिलेख में रचयिता का नाम नहीं है।",
    get=lambda: build_verses(bsr_text(480, 481), "shiva-mangalashtakam", expect=9, headdrop=("^॥ शिवमङ्गळाष्टकम् ॥$",)),
    credit=credit(None, [bsr_src(480, 481, "शिवमङ्गलाष्टकम्")], edition=BSR_EDITION,
                  extra=("The printing spells some words with the southern letter ळ (for example मङ्गळम्); this is kept.", "मुद्रण में कुछ शब्द दक्षिणी वर्ण ळ से लिखे हैं (जैसे मङ्गळम्); इसे वैसा ही रखा गया है।")))

# vishveshvarashtakam: the printing abbreviates the last line of verses 2-8 as "वाराणसी ..."; it is written out from verse 1
def _vishv():
    raw = bsr_text(370, 371, ["^॥ विश्वेश्वराष्टकम्"])
    raw, k = re.subn(r"\s*वाराणसी\s*\.{2,}", "\nवाराणसीपुरपतिं भज विश्वनाथम्", raw)
    assert k == 7, k
    return build_verses(raw, "vishveshvarashtakam", expect=9, fixes=FXV, headdrop=("^विश्वेश्वराष्टकम्", "^॥ श्रीविश्वेश्वराष्टकं सम्पूर्णम् ॥$"))
FXV = [(2, "गुणखरूपं", "गुणस्वरूपं")]
add(id="vishveshvarashtakam", god="shiva", form=("Kashi Vishwanath", "काशी विश्वनाथ"), tags=["weekday:mon", "festival:maha-shivratri"], src="wikisource",
    en="Vishveshvarashtakam (Kashi Vishwanath Ashtakam)", hi="विश्वेश्वराष्टक (काशी विश्वनाथ अष्टक)",
    about_en="Eight verses to Vishvanatha, the lord of Varanasi, each ending ‘Varanasi-pura-pati bhaja Vishvanatham’ (worship Vishvanatha, lord of the city of Varanasi), and a ninth verse on its fruit. The closing verse calls the ashtaka ‘vyaghra-uktam’ (spoken by Vyaghra). Read to Shiva of Kashi, especially on Mondays (popular practice).",
    about_hi="वाराणसी के स्वामी विश्वनाथ को आठ श्लोक, हर एक ‘वाराणसीपुरपतिं भज विश्वनाथम्’ पर समाप्त, और नवें श्लोक में उसका फल। अन्तिम श्लोक इस अष्टक को ‘व्याघ्रोक्तम्’ (व्याघ्र द्वारा कहा हुआ) कहता है। काशी के शिव के लिए पढ़ा जाता है, विशेषकर सोमवार को (लोक-परम्परा)।",
    get=_vishv,
    credit=credit(None, [bsr_src(370, 371, "विश्वेश्वराष्टकम्")], fixes=FXV, edition=BSR_EDITION,
                  extra=("The printing abbreviates the last line of verses 2 to 8 as ‘वाराणसी ...’; each is written out as the last line of verse 1 (‘वाराणसीपुरपतिं भज विश्वनाथम्’), which it points back to. Author: the closing verse says ‘vyaghra-uktam’; the Wikisource record says ‘unknown’.",
                       "मुद्रण में श्लोक २ से ८ की अन्तिम पंक्ति ‘वाराणसी ...’ संक्षेप में छपी है; हर एक को श्लोक १ की अन्तिम पंक्ति (‘वाराणसीपुरपतिं भज विश्वनाथम्’) के रूप में पूरा लिखा गया है, जिसकी ओर वह संकेत करती है। रचयिता: अन्तिम श्लोक ‘व्याघ्रोक्तम्’ कहता है; विकिस्रोत के अभिलेख में ‘अज्ञात’ है।")))

# daridrya-dahana: abbreviated refrain in verses 2-8
def _darid():
    raw = bsr_text(359, 360, ["^दारिद्र्यदहनशिवस्तोत्रम्$"])
    ref = "दारिद्र्यदुःखदहनाय नमः शिवाय"
    lines = raw.split("\n"); out = []; nv = 0; cur = []
    for l in lines:
        m = re.search(r"\s*दारिद्(?:र्)?य(?:म्)?[\s.…]*॥?\s*(?:[०-९]+)?\s*$", l)
        if m and not l.strip().startswith(ref[:6] + "दुः"):
            head = l[:m.start()].strip()
            if head: cur.append(head)
            cur.append(ref); nv += 1; out.append("\n".join(cur) + " ॥ %d" % nv); cur = []
        elif l.strip().startswith("दारिद्र्यदुःखदहनाय") or ref in l:   # verse 1 carries its own refrain and number
            cur.append(re.sub(r"\s*॥\s*[०-९]+\s*$", "", l)); nv += 1; out.append("\n".join(cur) + " ॥ %d" % nv); cur = []
        elif l.startswith("वसिष्ठेन कृतं"):
            out.append("\n".join(cur)); cur = [l]
        else: cur.append(l)
    tail = "\n".join(cur)
    txt = "\n".join(x.replace("॥ ", "॥ ") for x in out) + "\n" + tail
    return txt
add(id="daridrya-dahana-shiva-stotram", god="shiva", tags=["weekday:mon"], src="wikisource",
    en="Daridrya Dahana Shiva Stotram", hi="दारिद्र्य दहन शिव स्तोत्र",
    about_en="Eight verses of four lines. Each of the first three lines salutes Shiva under a name (Vishveshvara, Karpuragaura, Gangadhara and others) and the fourth is the refrain ‘daridrya-duhkha-dahanaya namah shivaya’ (salutation to Shiva, the burner of poverty and grief). Three lines on the fruit of reading it follow; the colophon says Vasishtha composed it. Read for freedom from want (popular practice).",
    about_hi="चार पंक्तियों के आठ श्लोक। हर श्लोक की पहली तीन पंक्तियाँ शिव को उनके किसी नाम (विश्वेश्वर, कर्पूरगौर, गंगाधर आदि) से प्रणाम करती हैं और चौथी टेक है ‘दारिद्र्यदुःखदहनाय नमः शिवाय’ (दरिद्रता और दुःख को जलानेवाले शिव को प्रणाम)। फिर पाठ के फल की तीन पंक्तियाँ हैं; समाप्ति-पंक्ति के अनुसार इसकी रचना वसिष्ठ ने की। अभाव से मुक्ति के लिए पढ़ा जाता है (लोक-परम्परा)।",
    get=lambda: _darid_get(),
    credit=credit(A("Vasishtha (as named in the colophon)", "वसिष्ठ (जैसा समाप्ति-पंक्ति में नाम है)"), [bsr_src(359, 360, "दारिद्र्यदहनशिवस्तोत्रम्")], edition=BSR_EDITION,
                  extra=("Only verses 1 and 8 are numbered in the printing, and verses 2 to 8 end in an abbreviated refrain (‘दारिद्र्य ...’). Verses were separated at those abbreviations (eight, matching the printed number 8) and each refrain was written out as the last line of verse 1.",
                         "मुद्रण में केवल श्लोक १ और ८ पर संख्या है, और श्लोक २ से ८ संक्षिप्त टेक (‘दारिद्र्य ...’) पर समाप्त होते हैं। उन संक्षेपों पर श्लोक अलग किए गए (आठ, जो छपी संख्या ८ से मेल खाते हैं) और हर टेक को श्लोक १ की अन्तिम पंक्ति के रूप में पूरा लिखा गया।")))
def _darid_get():
    txt = _darid()
    return build_verses(txt, "daridrya", expect=8, tail="phala1")

add(id="ardhanarishvara-stotram", god="shiva", form=("Ardhanarishvara", "अर्धनारीश्वर"), tags=["weekday:mon"], src="wikisource",
    en="Ardhanarishvara Stotram", hi="अर्धनारीश्वर स्तोत्र",
    about_en="Eight verses to Ardhanarishvara, the form of Shiva that is half Parvati: each verse sets a feature of the goddess against the matching feature of Shiva and ends ‘namah shivayai cha namah shivaya’ (salutation to Shiva and to Shivā). A ninth verse gives the fruit of reading it. The colophon names Shankara Bhagavat, disciple of Govinda Bhagavatpada, as the author.",
    about_hi="अर्धनारीश्वर, शिव के उस रूप को आठ श्लोक जिसमें आधा अंग पार्वती का है: हर श्लोक में देवी के एक लक्षण के सामने शिव का वैसा ही लक्षण रखा गया है और अन्त में ‘नमः शिवायै च नमः शिवाय’ (शिवा को और शिव को प्रणाम) आता है। नवें श्लोक में पाठ का फल है। समाप्ति-पंक्ति में गोविन्द भगवत्पाद के शिष्य शंकर भगवत् को रचयिता बताया गया है।",
    get=lambda: build_verses(P("अर्धनारीश्वरस्तोत्रम्"), "ardhanarishvara", expect=9, headdrop=("^॥ अर्धनारीश्वरस्तोत्रम् ॥$",)),
    credit=credit(A("Shankara Bhagavat, disciple of Govinda Bhagavatpada (as named in the colophon; the traditional attribution is to Adi Shankaracharya)", "शंकर भगवत्, गोविन्द भगवत्पाद के शिष्य (जैसा समाप्ति-पंक्ति में नाम है; परम्परागत मान्यता आदि शंकराचार्य की है)"),
                  [ws_src("अर्धनारीश्वरस्तोत्रम्")],
                  checked=[as_checked(bsr_src(329, 330, "अर्धनारीश्वरस्तोत्रम् (बृहत्स्तोत्ररत्नाकरान्तर्गतम्)"))], level="two", edition=None,
                  compared=("Compared word by word with a second, independent transcription of the printed book ‘Brihat Stotra Ratnakara’ part 1 (Vavilla Press, Madras, 1953), pages 329 and 330 (validated, level 4): sa.wikisource Page namespace, page ‘अर्धनारीश्वरस्तोत्रम् (बृहत्स्तोत्ररत्नाकरान्तर्गतम्)’. The two agree in all 9 verses except 7 spellings where the book reads: चितारजापुञ्ज (v2), पादाब्जराजस्फणि (v3), पङ्केरुलोचनाय (v4), कलितालकाय (v5), तटित्प्रभाताभ्रजटाधराय (v6), जगजनन्यै (v7), धम्मिल्लकायैच (v1); the main source's readings were kept in each case (they fit the grammar and the sense; the book abbreviates the refrain from verse 2 on). Nothing was changed.",
                          "‘बृहत्स्तोत्ररत्नाकर’ भाग १ (वाविल्ला मुद्रणालय, मद्रास, १९५३) के पृष्ठ ३२९ और ३३० (सत्यापित, स्तर ४) की दूसरी, स्वतन्त्र प्रतिलिपि से शब्द-दर-शब्द मिलान किया गया: संस्कृत विकिस्रोत का पृष्ठ-नामस्थान, पृष्ठ ‘अर्धनारीश्वरस्तोत्रम् (बृहत्स्तोत्ररत्नाकरान्तर्गतम्)’। दोनों सभी ९ श्लोकों में एक-से हैं, केवल ७ वर्तनियों को छोड़कर जहाँ पुस्तक में पाठ है: चितारजापुञ्ज (श्लोक २), पादाब्जराजस्फणि (श्लोक ३), पङ्केरुलोचनाय (श्लोक ४), कलितालकाय (श्लोक ५), तटित्प्रभाताभ्रजटाधराय (श्लोक ६), जगजनन्यै (श्लोक ७), धम्मिल्लकायैच (श्लोक १); हर बार मुख्य स्रोत का पाठ रखा गया (वह व्याकरण और अर्थ से ठीक बैठता है; पुस्तक में दूसरे श्लोक से टेक संक्षेप में छपी है)। कुछ बदला नहीं गया।"),
                  ))

# ---- Vasudevananda Saraswati (named in the colophons of three Wikisource pages)
VASU_CHK = chk("English Wikipedia, ‘Vasudevananda Saraswati’ (read only, for the author's years: 1854 to 1914)", "अंग्रेज़ी विकिपीडिया, लेख ‘वासुदेवानन्द सरस्वती’ (केवल पढ़ा, रचयिता के वर्ष देखने के लिए: १८५४ से १९१४)", "https://en.wikipedia.org/wiki/Vasudevananda_Saraswati")
VASU = A("Vasudevananda Saraswati (named in the colophon; he died in 1914, so the text is in the public domain)", "वासुदेवानन्द सरस्वती (समाप्ति-पंक्ति में नाम है; उनका देहान्त १९१४ में हुआ, इसलिए पाठ सार्वजनिक है)")
add(id="shankara-stotram", god="shiva", tags=["weekday:mon"], src="wikisource-raw",
    en="Shankara Stotram (Vasudevananda Saraswati)", hi="शंकर स्तोत्र (वासुदेवानन्द सरस्वती)",
    about_en="A prayer of {n} verses to Shankara, one verse to a line of thought: salutation, the lord of lords, the poison he swallowed, a request for protection from fear, sin, grief and death, and an admission that the reciter does not know the right way to worship but asks for his grace. The colophon names Vasudevananda Saraswati as the author.",
    about_hi="शंकर को {n} श्लोकों की प्रार्थना: प्रणाम, देवों के देव, पिया हुआ विष, भय, पाप, ताप और मृत्यु से रक्षा की माँग, और यह स्वीकार कि पाठ करनेवाला पूजा की विधि नहीं जानता पर उनकी कृपा चाहता है। समाप्ति-पंक्ति में वासुदेवानन्द सरस्वती को रचयिता बताया गया है।",
    get=lambda: build_verses(P("शंकरस्तोत्रम्"), "shankara-stotram", expect=9, headdrop=("^॥ शंकरस्तोत्रम् ॥$",)),
    credit=credit(VASU, [ws_src("शंकरस्तोत्रम्")], checked=[VASU_CHK]))
add(id="datta-stava-stotram", god="guru", form=("Dattatreya", "दत्तात्रेय"), tags=["weekday:thu"], src="wikisource-raw",
    en="Datta Stava Stotram (Vasudevananda Saraswati)", hi="दत्त स्तव स्तोत्र (वासुदेवानन्द सरस्वती)",
    about_en="{n} verses to Dattatreya. Eight verses end ‘Dattatreyam namami tam’ (I bow to Dattatreya) and name the harms that go away by remembering him: ghosts and spirits, grief and sin, skin disease and epidemic, snake and scorpion poison, evil omens and curses. The ninth verse gives the fruit of reading it. The colophon names Vasudevananda Saraswati as the author.",
    about_hi="दत्तात्रेय को {n} श्लोक। आठ श्लोक ‘दत्तात्रेयं नमामि तम्’ पर समाप्त होते हैं और उन कष्टों को गिनाते हैं जो उनके स्मरण से दूर होते हैं: भूत-प्रेत, दुःख और पाप, चर्मरोग और महामारी, साँप-बिच्छू का विष, अपशकुन और शाप। नवाँ श्लोक पाठ का फल बताता है। समाप्ति-पंक्ति में वासुदेवानन्द सरस्वती को रचयिता बताया गया है।",
    get=lambda: build_verses(P("श्रीदत्तस्तवस्तोत्रम्"), "datta-stava", expect=9, headdrop=("^॥ श्रीदत्तस्तवस्तोत्रम् ॥$",)),
    credit=credit(VASU, [ws_src("श्रीदत्तस्तवस्तोत्रम्")], checked=[VASU_CHK]))
add(id="ganapati-stotram-vasudevananda", god="ganesha", tags=["weekday:wed"], src="wikisource-raw",
    en="Ganapati Stotram (Vasudevananda Saraswati)", hi="गणपति स्तोत्र (वासुदेवानन्द सरस्वती)",
    about_en="{n} verses to Ganapati in a lilting metre; the first seven address him by epithets (elephant-faced, destroyer of obstacles, son of Shiva, rider of the mouse) and ask that what is begun be completed without obstacle; the eighth is a longer verse of rhyming names. The colophon names Vasudevananda Saraswati as the author.",
    about_hi="गणपति को {n} श्लोक, लयदार छन्द में; पहले सात में उन्हें विशेषणों से पुकारा गया है (गजमुख, विघ्न का नाश करनेवाले, शिवपुत्र, मूषकवाहन) और प्रार्थना है कि आरम्भ किया काम बिना बाधा पूरा हो; आठवाँ तुकबन्दी वाले नामों का बड़ा श्लोक है। समाप्ति-पंक्ति में वासुदेवानन्द सरस्वती को रचयिता बताया गया है।",
    get=lambda: build_verses(P("श्रीगणपतिस्तोत्रम्"), "ganapati-stotram", expect=8, headdrop=("^श्रीगणपतिस्तोत्रम्$",)),
    credit=credit(VASU, [ws_src("श्रीगणपतिस्तोत्रम्")], checked=[VASU_CHK]))

# ------------------------------------------------------------------ GANESHA
add(id="ganesha-ashtakam-sankashtaharana", god="ganesha", tags=["weekday:wed", "festival:ganesh-chaturthi"], src="wikisource-raw",
    en="Ganesha Ashtakam (Sankashtaharana)", hi="गणेश अष्टक (सङ्कष्टहरण)",
    about_en="Eight verses on Ganesha, each built on seed syllables (gam, vam, kram, dam, tum, klim, hrim, shrim, laum, dam, hum): the reciter pictures him in a sequence of forms, from the formless to the worshipped image with his weapons and attendants. The opening mantra line calls it the ‘sankashta-harana’ stotra, to remove trouble; the last verse promises prosperity to the one who keeps Vighnaraja in the heart. The source gives no author.",
    about_hi="गणेश पर आठ श्लोक, जो बीज-अक्षरों (गं, वं, क्रं, दं, तुं, क्लीं, ह्रीं, श्रीं, लौं, डं, हुं) पर बने हैं: साधक निराकार से लेकर आयुध और परिवार सहित पूजित मूर्ति तक उनके रूपों का क्रम से ध्यान करता है। आरम्भ की मन्त्र-पंक्ति इसे ‘सङ्कष्टहरण’ स्तोत्र (संकट दूर करने के लिए) कहती है; अन्तिम श्लोक में हृदय में विघ्नराज को रखनेवाले को समृद्धि का आश्वासन है। स्रोत में रचयिता का नाम नहीं है।",
    get=lambda: build_verses(P("गणेशाष्टकम्").replace("-", ""), "ganesha-ashtakam", expect=8),
    credit=credit(None, [ws_src("गणेशाष्टकम्")], extra=("The transcription joins the parts of compound words with hyphens (for example ‘तेज-सिन्दूर-मूर्तिम्’); the hyphens were taken out and the compounds written as one word, with the line breaks kept.", "प्रतिलिपि में समस्त पदों के खण्ड हाइफ़न से जुड़े हैं (जैसे ‘तेज-सिन्दूर-मूर्तिम्’); हाइफ़न हटाकर समास एक शब्द में लिखे गए, पंक्ति-विराम वैसे ही रखे गए।")))
FXGB = []
add(id="ganesha-bhujangam", god="ganesha", tags=["weekday:wed", "festival:ganesh-chaturthi"], src="wikisource-raw",
    en="Ganesha Bhujangam", hi="गणेश भुजङ्गम्",
    about_en="Eight verses in the bhujangaprayata metre, each ending ‘ganadhisham ishana-sunum tamide’ (I praise Ganesha, lord of the hosts, son of Ishana), describing his tinkling bells, trunk, crown and the ornaments of the dance; the ninth verse gives the fruit of reading it at dawn. The transcription names no author.",
    about_hi="भुजङ्गप्रयात छन्द में आठ श्लोक, हर एक ‘गणाधीशमीशानसूनुं तमीडे’ (मैं गणों के स्वामी, ईशान के पुत्र की स्तुति करता हूँ) पर समाप्त, जिनमें उनकी झनकती घण्टियों, सूँड, मुकुट और नृत्य के आभूषणों का वर्णन है; नवें श्लोक में प्रातः पाठ का फल है। प्रतिलिपि में रचयिता का नाम नहीं है।",
    get=lambda: build_verses(P("गणेशभुजङ्गम्"), "ganesha-bhujangam", expect=9, fixes=FXGB),
    credit=credit(None, [ws_src("गणेशभुजङ्गम्")], fixes=FXGB))
FXRN = [("*", "ॠ", "ऋ"), (1, "स्त्रोत्र", "स्तोत्र"), (1, "महाविध्नहरं", "महाविघ्नहरं"), (2, "महाविध्नहरं", "महाविघ्नहरं"),
        (2, "ऋणामुक्तये", "ऋणमुक्तये"), (3, "ऋणामुक्तये", "ऋणमुक्तये"), (4, "ऋणामुक्तये", "ऋणमुक्तये"), (3, "नममि", "नमामि"),
        (3, "एकमेवारव्दितीयं", "एकमेवाद्वितीयं"), (4, "रक्तंगधानुलेपनं", "रक्तगन्धानुलेपनं"), (4, "पूजामानं", "पूज्यमानं"),
        (7, "धूम्रांबारं", "धूम्रांबरं"), (7, "धूम्रपष्पै", "धूम्रपुष्पै"), (9, "रुपं", "रूपं")]
def _rina():
    raw = P("ॠणमोचनमहागणपतिस्तोत्रम्").replace("ॐ स्मरामि", "\nॐ स्मरामि")
    return build_verses(raw, "rinamochana", expect=10, fixes=FXRN, tail="drop")
add(id="rinamochana-mahaganapati-stotram", god="ganesha", tags=["weekday:wed", "occasion:daily"], src="wikisource-raw",
    en="Rinamochana Mahaganapati Stotram", hi="ऋणमोचन महागणपति स्तोत्र",
    about_en="A short stotra to Mahaganapati for release from debt (‘rina-mochana’). After the opening mantra it salutes him as the destroyer of great obstacles, then in turn as red, black, yellow, smoke-coloured and all-coloured, in the clothes, scent and flowers of each colour, and ends with the fruit: the one who recites it at dawn is freed from debt within six months, says the last verse. The colophon places it in the Brahmanda Purana and the opening line names Shukracharya as its rishi.",
    about_hi="ऋण से मुक्ति के लिए महागणपति का छोटा स्तोत्र (‘ऋणमोचन’)। आरम्भ के मन्त्र के बाद उन्हें बड़े विघ्नों को हरनेवाले के रूप में प्रणाम है, फिर क्रम से लाल, काले, पीले, धूम्र और सर्व-वर्ण रूप में, हर रंग के वस्त्र, गन्ध और पुष्पों के साथ; अन्त में फल है: अन्तिम श्लोक के अनुसार प्रातः पाठ करनेवाला छह महीने में ऋण से मुक्त होता है। समाप्ति-पंक्ति इसे ब्रह्माण्ड पुराण का बताती है और आरम्भ की पंक्ति में शुक्राचार्य को इसका ऋषि कहा गया है।",
    get=_rina,
    credit=credit(A("Not known; the colophon places it in the Brahmanda Purana, and the opening line names Shukracharya as its rishi", "ज्ञात नहीं; समाप्ति-पंक्ति इसे ब्रह्माण्ड पुराण का बताती है और आरम्भ की पंक्ति में शुक्राचार्य को इसका ऋषि कहा गया है"),
                  [ws_src("ॠणमोचनमहागणपतिस्तोत्रम्")], fixes=FXRN,
                  extra=("The transcription is untidy: the first line of verse 1 stood inside the opening mantra line and was moved to its place as the first line of verse 1; the letter ॠ (long vocalic r) is used for ऋ throughout and was written ऋ.",
                         "प्रतिलिपि अव्यवस्थित है: श्लोक १ की पहली पंक्ति आरम्भ की मन्त्र-पंक्ति के भीतर थी और उसे श्लोक १ की पहली पंक्ति के स्थान पर रखा गया; पूरे पाठ में ऋ के लिए ॠ (दीर्घ ऋ) लिखा था और उसे ऋ लिखा गया।")))
FXGK = [(7, "गणञ्जजयः", "गणञ्जयः")]
add(id="ganesha-kavacham", god="ganesha", tags=["weekday:wed"], src="wikisource-raw",
    en="Ganesha Kavacham (Ganesha Purana)", hi="गणेश कवच (गणेश पुराण)",
    about_en="The ‘armour of Ganesha’, {n} verses from the Ganesha Purana (the colophon names the Uttara Khanda, in the Balakrida section, chapter 86). Gauri asks how to protect the child from the demons; the sage answers with a dhyana verse for each of the four yugas, then asks Ganesha under his names to guard each part of the body and each direction, and ends with the fruit of reciting it (before travel, battle or an audience with the king).",
    about_hi="‘गणेश का कवच’, गणेश पुराण से {n} श्लोक (समाप्ति-पंक्ति के अनुसार उत्तर खण्ड, बालक्रीडा प्रसंग, अध्याय ८६)। गौरी पूछती हैं कि बालक की दैत्यों से रक्षा कैसे हो; ऋषि उत्तर में चारों युगों के लिए एक-एक ध्यान-श्लोक कहते हैं, फिर गणेश से उनके नामों से शरीर के हर अंग और हर दिशा की रक्षा माँगते हैं, और अन्त में पाठ का फल बताते हैं (यात्रा, युद्ध या राजा से भेंट से पहले)।",
    get=lambda: build_verses(P("श्रीगणेशकवचम्"), "ganesha-kavacham", expect=27, renumber=True, fixes=FXGK),
    credit=credit(None, [ws_src("श्रीगणेशकवचम्")], fixes=FXGK, count_basis=("the colophon gives no count; the source's last number is 27", "समाप्ति-पंक्ति में संख्या नहीं है; स्रोत की अन्तिम संख्या २७ है")))
FXHS = [(13, "धवितो।आभवत्", "धावितोऽभवत्")]
add(id="haramba-stotram-gauri", god="ganesha", form=("Heramba", "हेरम्ब"), tags=["weekday:wed"], src="wikisource-raw",
    en="Heramba Stotram (by Gauri)", hi="हेरम्ब स्तोत्र (गौरीकृत)",
    about_en="{n} verses in which Gauri (Parvati), threatened by a demon, calls on her son Heramba (Ganesha) to protect her, reproaching him gently for delay; the last verses say that Shiva, hearing her, came on his bull, that the demon rushed at him and Shiva's weapons failed, and that Shiva then called Ganesha to mind. The colophon places it in the Mudgala Purana.",
    about_hi="{n} श्लोक जिनमें गौरी (पार्वती), एक दैत्य से संकट में, अपने पुत्र हेरम्ब (गणेश) को रक्षा के लिए पुकारती हैं और देर के लिए उलाहना देती हैं; अन्तिम श्लोक बताते हैं कि उन्हें सुनकर शिव बैल पर आए, दैत्य उन पर झपटा और शिव के शस्त्र कुण्ठित हो गए, और तब शिव ने गणेश का स्मरण किया। समाप्ति-पंक्ति इसे मुद्गल पुराण का बताती है।",
    get=lambda: build_verses(P("हेरम्बस्तोत्रं गौरिकृतम्"), "haramba", expect=14, fixes=FXHS, start_after="गौर्युवाच ।", sp0="गौर्युवाच"),
    credit=credit(A("Not known; the colophon places it in the Mudgala Purana and the speaker is Gauri", "ज्ञात नहीं; समाप्ति-पंक्ति इसे मुद्गल पुराण का बताती है और वक्ता गौरी हैं"), [ws_src("हेरम्बस्तोत्रं गौरिकृतम्")], fixes=FXHS,
                  extra=("In verse 13 the source has a stray danda inside a word (‘धवितो।आभवत्’), read as an avagraha; the unnumbered half-verse after verse 14 (‘पार्वत्याः स्तवनं श्रुत्वा गजाननः समाययौ’) is left out.", "श्लोक १३ में स्रोत में शब्द के भीतर एक भटका हुआ दण्ड है (‘धवितो।आभवत्’), जिसे अवग्रह पढ़ा गया; श्लोक १४ के बाद की बिना संख्या की आधी पंक्ति (‘पार्वत्याः स्तवनं श्रुत्वा गजाननः समाययौ’) छोड़ दी गई है।")))

# ------------------------------------------------------------------ KARTIKEYA
FXSB = [(5, "स्थैवापदः", "स्तथैवापदः"), (5, "इतीवोर्मिपङ्गक्तीर्नृणां", "इतीवोर्मिपङ्क्तीर्नृणां"), (8, "लसत्वर्णगेहे", "लसत्स्वर्णगेहे"),
        (11, "तुङ्ग्-", "तुङ्ग-"), (11, "काशमीररागम्", "काश्मीररागम्"), (11, "तारकरे", "तारकारे"), (14, "सुधास्यान्दि", "सुधास्यन्दि"),
        (15, "द्भवेते", "द्भवेत्ते"), (16, "चिघ्रते", "जिघ्रते"), (19, "तारकरे", "तारकारे"), (22, "प्रणम्यासकृतपादयोस्ते", "प्रणम्यासकृत्पादयोस्ते"),
        (22, "पार्थयेऽनेकवारम्", "प्रार्थयेऽनेकवारम्"), (22, "क्षमोहं", "क्षमोऽहं"), (24, "दुतं", "द्रुतं"), (25, "ज्वरन्मादिगुल्मादिरोगा", "ज्वरोन्मादगुल्मादिरोगा"),
        (25, "विलोक्यक्षणात्तरकारे", "विलोक्य क्षणात्तारकारे"), (27, "मुनीनामुतहो", "मुनीनामुताहो"), (30, "सहेते च किं", "सहेते न किं"), (31, "नमश्चाग", "नमश्छाग"), (33, "पठेत्भक्तियुक्तो", "पठेद्भक्तियुक्तो")]
add(id="subrahmanya-bhujangam", god="kartikeya", form=("Subrahmanya", "सुब्रह्मण्य"), tags=["weekday:tue", "festival:thaipusam"], src="wikisource",
    en="Subrahmanya Bhujangam", hi="सुब्रह्मण्य भुजङ्गम्",
    about_en="{n} verses in the bhujangaprayata metre to Subrahmanya (Kartikeya, Guha, Skanda), son of Shiva and lord of the army of the gods. The first verse is to Ganesha; the next verses describe him on his peacock at the shore (the source names the Sugandha hill), his feet, waist, six faces, twelve eyes, arms and spear (shakti), ask for protection from disease and at the hour of death, and the last verse gives the fruit of reading it. One of the two transcriptions ends with a colophon naming Shankara Bhagavat as author.",
    about_hi="शिवपुत्र और देवसेना के स्वामी सुब्रह्मण्य (कार्तिकेय, गुह, स्कन्द) को भुजङ्गप्रयात छन्द में {n} श्लोक। पहला श्लोक गणेश के लिए है; आगे के श्लोकों में उनका मोर पर, समुद्र-तट पर (स्रोत में सुगन्ध पर्वत का नाम है) वर्णन है, उनके चरण, कटि, छह मुख, बारह नेत्र, भुजाएँ और शक्ति (भाला) वर्णित हैं, रोग से और अन्तकाल में रक्षा की प्रार्थना है, और अन्तिम श्लोक में पाठ का फल है। दो प्रतिलिपियों में से एक की समाप्ति-पंक्ति में शंकर भगवत् को रचयिता बताया गया है।",
    get=lambda: build_verses(P("सुब्रह्मण्यभुजङ्गम्"), "subrahmanya", expect=33, renumber=True, fixes=FXSB),
    credit=credit(A("Shankara Bhagavat (as named in the colophon of one of the two Wikisource transcriptions; the traditional attribution is to Adi Shankaracharya)", "शंकर भगवत् (जैसा विकिस्रोत की दो प्रतिलिपियों में से एक की समाप्ति-पंक्ति में नाम है; परम्परागत मान्यता आदि शंकराचार्य की है)"),
                  [ws_src("सुब्रह्मण्यभुजङ्गम्")], checked=[chk("Sanskrit Wikisource, ‘श्री सुब्रह्मण्य भुजङ्गम्’, revision 33062 (a second, separate transcription)", "संस्कृत विकिस्रोत, ‘श्री सुब्रह्मण्य भुजङ्गम्’, संशोधन ३३०६२ (दूसरी, अलग प्रतिलिपि)", wsurl("श्री सुब्रह्मण्य भुजङ्गम्"))],
                  fixes=FXSB, level="two",
                  compared=("Compared word by word with the second transcription: 48 differing places. Where the second reading is certain and the main one a slip (20 places, listed below) the main text was corrected; the others are spelling variants or places where the second transcription is the worse (its verse 4 lacks two lines and verse 15 carries a line that belongs to verse 18), and were left as in the main source. One place is unresolved and left as in the main source: v32 ‘जय त्वं पिता’ against ‘जय त्वं सदा’.",
                          "दूसरी प्रतिलिपि से शब्द-दर-शब्द मिलान किया गया: ४८ स्थानों पर अन्तर। जहाँ दूसरा पाठ निश्चित है और मुख्य पाठ भूल है (२० स्थान, नीचे सूचीबद्ध) वहाँ मुख्य पाठ सुधारा गया; शेष वर्तनी-भेद हैं या ऐसे स्थान जहाँ दूसरी प्रतिलिपि खराब है (उसके श्लोक ४ में दो पंक्तियाँ नहीं हैं और श्लोक १५ में श्लोक १८ की पंक्ति आ गई है), और उन्हें मुख्य स्रोत जैसा रखा गया। एक स्थान अनिर्णीत है और मुख्य स्रोत जैसा रखा गया: श्लोक ३२ ‘जय त्वं पिता’ बनाम ‘जय त्वं सदा’।")))

# ------------------------------------------------------------------ HANUMAN
add(id="vibhishana-krita-hanuman-stotram", god="hanuman", tags=["weekday:tue", "weekday:sat", "festival:hanuman-jayanti"], src="wikisource-raw",
    en="Hanuman Stotram by Vibhishana", hi="विभीषणकृत हनुमान स्तोत्र",
    about_en="{n} verses of salutation to Hanuman, in which Vibhishana praises him as son of the wind, devotee of Rama, burner of Lanka, bringer of Sita's news, saviour of Lakshmana, and as the destroyer of fear, enemies, ghosts, poison and fever. The last verses say that reading it removes fear in battle, fire, floods, famine and the king's anger. The colophon places it in the Sudarshana Samhita, in a dialogue of Vibhishana and Garuda. Read on Tuesdays and Saturdays (popular practice).",
    about_hi="हनुमान को प्रणाम के {n} श्लोक, जिनमें विभीषण उन्हें वायुपुत्र, राम के भक्त, लंका जलानेवाले, सीता का समाचार लानेवाले, लक्ष्मण के प्राणदाता और भय, शत्रु, भूत, विष और ज्वर का नाश करनेवाले के रूप में स्तुति करते हैं। अन्तिम श्लोक बताते हैं कि इसके पाठ से युद्ध, अग्नि, बाढ़, अकाल और राजा के क्रोध का भय मिटता है। समाप्ति-पंक्ति इसे सुदर्शन संहिता में विभीषण और गरुड़ के संवाद का बताती है। मंगलवार और शनिवार को पढ़ा जाता है (लोक-परम्परा)।",
    get=lambda: build_verses(P("विभीषणकृतं हनुमत्स्तोत्रम्"), "vibhishana", expect=24),
    credit=credit(A("Vibhishana, as the speaker (the colophon places the text in the Sudarshana Samhita, in a dialogue of Vibhishana and Garuda); no human author is known", "वक्ता विभीषण (समाप्ति-पंक्ति पाठ को सुदर्शन संहिता में विभीषण-गरुड़ संवाद का बताती है); किसी मानव रचयिता का पता नहीं"), [ws_src("विभीषणकृतं हनुमत्स्तोत्रम्")]))
add(id="hanumat-stavaraja", god="hanuman", tags=["weekday:tue", "festival:hanuman-jayanti"], src="wikisource-raw",
    en="Hanumat Stavaraja", hi="हनुमत्स्तवराज",
    about_en="{n} verses spoken by Hanuman, each a salutation to Rama or to a form of Vishnu that he sees in him: the king of the monkeys, the giver of Vibhishana's kingdom, the maker of the bridge, the fire, Narasimha and others. Verse 12 says that Yama's servants are servants to the devotee of Rama, and the last verse gives the fruit of reading it daily. The colophon places it in the Hanumat Kalpa and calls it ‘mantra-raja-atmaka’.",
    about_hi="हनुमान द्वारा कहे {n} श्लोक, हर एक राम को या उनमें दिखनेवाले विष्णु के किसी रूप को प्रणाम है: वानरों के राजा, विभीषण को राज्य देनेवाले, सेतु-निर्माता, अग्नि, नृसिंह और अन्य। श्लोक १२ कहता है कि यम के सेवक राम के भक्त के सेवक हैं, और अन्तिम श्लोक प्रतिदिन पाठ का फल बताता है। समाप्ति-पंक्ति इसे हनुमत्कल्प का और ‘मन्त्रराजात्मक’ बताती है।",
    get=lambda: build_verses(P("हनुमत्स्तवराजः"), "hanumat-stavaraja", expect=13, start_after="श्रीगणेशाय नमः ।", sp0="हनुमानुवाच"),
    credit=credit(A("Not known; the speaker is Hanuman and the colophon places it in the Hanumat Kalpa", "ज्ञात नहीं; वक्ता हनुमान हैं और समाप्ति-पंक्ति इसे हनुमत्कल्प का बताती है"), [ws_src("हनुमत्स्तवराजः")]))
add(id="hanuman-dvadasha-nama-stotram", god="hanuman", tags=["weekday:tue", "occasion:morning", "festival:hanuman-jayanti"], src="wikisource-raw",
    en="Hanuman Dvadasha Nama Stotram", hi="हनुमान द्वादश नाम स्तोत्र",
    about_en="Four short verses: the twelve names of Hanuman (Hanuman, Anjana's son, son of the wind, Mahabala, dear to Rama, friend of Arjuna, Pingaksha, Amitavikrama, crosser of the sea, remover of Sita's grief, giver of Lakshmana's life, Dashagriva's humbler) and the promise that one who says them on going to sleep, on waking and when setting out has no fear and wins. The Wikisource page carries no author or colophon.",
    about_hi="चार छोटे श्लोक: हनुमान के बारह नाम (हनुमान, अंजनापुत्र, वायुपुत्र, महाबल, रामप्रिय, अर्जुन के सखा, पिंगाक्ष, अमितविक्रम, सागर लाँघनेवाले, सीता का शोक हरनेवाले, लक्ष्मण को प्राण देनेवाले, दशग्रीव का दर्प तोड़नेवाले) और यह आश्वासन कि सोते समय, जागने पर और यात्रा के समय इन्हें कहनेवाले को भय नहीं रहता और वह विजयी होता है। विकिस्रोत के पृष्ठ पर रचयिता या समाप्ति-पंक्ति नहीं है।",
    get=lambda: build_verses(P("हनूमत्स्तुतिः"), "hanuman-dvadasha-nama", expect=4),
    credit=credit(None, [ws_src("हनूमत्स्तुतिः")]))
add(id="ekadashamukha-hanuman-kavacham", god="hanuman", form=("Ekadashamukha (eleven-faced)", "एकादशमुख"), tags=["weekday:tue", "weekday:sat", "festival:hanuman-jayanti"], src="wikisource-raw",
    en="Ekadashamukha Hanuman Kavacham", hi="एकादशमुख हनुमत् कवच",
    about_en="The ‘armour of the eleven-faced Hanuman’, {n} verses. Lopamudra asks Agastya for the kavacha of Hanuman, and Agastya gives the one that Brahma taught Sanandana: the viniyoga, then a seed syllable for each part of the body, the eleven faces as the guardians of the eleven directions, and the fruit of recitation. The colophon places it in the Agastya Sara Samhita.",
    about_hi="‘ग्यारह मुखवाले हनुमान का कवच’, {n} श्लोक। लोपामुद्रा अगस्त्य से हनुमान का कवच पूछती हैं और अगस्त्य वह कवच कहते हैं जो ब्रह्मा ने सनन्दन को सिखाया: पहले विनियोग, फिर शरीर के हर अंग के लिए एक बीज-अक्षर, ग्यारह दिशाओं के रक्षक के रूप में ग्यारह मुख, और पाठ का फल। समाप्ति-पंक्ति इसे अगस्त्यसारसंहिता का बताती है।",
    get=lambda: build_verses(P("एकादशमुखहनुमत्कवचम्"), "ekadashamukha", expect=27),
    credit=credit(A("Not known; the colophon places it in the Agastya Sara Samhita (Agastya speaking to Lopamudra)", "ज्ञात नहीं; समाप्ति-पंक्ति इसे अगस्त्यसारसंहिता का बताती है (अगस्त्य, लोपामुद्रा से कहते हैं)"), [ws_src("एकादशमुखहनुमत्कवचम्")]))
add(id="anjaneya-ashtottara-shatanama-stotram", god="hanuman", tags=["weekday:tue", "weekday:sat", "festival:hanuman-jayanti"], src="wikisource-raw",
    en="Anjaneya Ashtottara Shatanama Stotram", hi="आञ्जनेय अष्टोत्तरशतनाम स्तोत्र",
    about_en="The 108 names of Hanuman in {n} verses, as a stotra (not as the ‘namah’ list), beginning ‘Anjaneyo mahaviro hanuman marutatmajah’. The names recall his deeds: crossing the sea, finding Sita, burning Lanka, bringing the herb mountain, saving Lakshmana. The Wikisource title says it is taken from the Kalika Rahasya. The 108 names were not counted separately; the verse count is the source's own.",
    about_hi="हनुमान के १०८ नाम {n} श्लोकों में, स्तोत्र के रूप में (‘नमः’ वाली सूची के रूप में नहीं), जो ‘आञ्जनेयो महावीरो हनुमान्मारुतात्मजः’ से आरम्भ होता है। नामों में उनके कार्य याद किए गए हैं: समुद्र लाँघना, सीता को खोजना, लंका जलाना, संजीवनी का पर्वत लाना, लक्ष्मण को बचाना। विकिस्रोत का शीर्षक बताता है कि यह कालिकारहस्य से लिया गया है। १०८ नामों की अलग से गिनती नहीं की गई; श्लोक-संख्या स्रोत की अपनी है।",
    get=lambda: build_verses(P("श्रीमदाञ्जनेयाष्टोत्तरशतनामस्तोत्रम् कालिकारहस्यतः"), "anjaneya108", expect=22, headdrop=("^श्रीमदाञ्जनेयाष्टोत्तरशतनामस्तोत्रम् कालिकारहस्यतः$",)),
    credit=credit(A("Not known; the Wikisource title places it in the Kalika Rahasya", "ज्ञात नहीं; विकिस्रोत का शीर्षक इसे कालिकारहस्य का बताता है"), [ws_src("श्रीमदाञ्जनेयाष्टोत्तरशतनामस्तोत्रम् कालिकारहस्यतः")]))

# ------------------------------------------------------------------ SURYA
FXAD = [(12, "त्रिने(णे)त्रं", "त्रिनेत्रं")]
add(id="aditya-stotra-ratnam", god="surya", tags=["weekday:sun"], src="wikisource-raw",
    en="Aditya Stotra Ratnam (Appayya Dikshita)", hi="आदित्य स्तोत्र रत्न (अप्पय्य दीक्षित)",
    about_en="{n} verses in the long sragdhara metre to Surya. The first verses describe the chariot, its wheel, its seven horses and the rays that carry water and warmth; the later ones turn to Surya as the Brahman to be meditated on, and in verses 9 to 11 name him Shambhu, Parashiva and the beloved of Uma. The last verse gives the fruit of reading it. The Wikisource page names Appayya Dikshita as author; the hymn is read on Sundays (popular practice).",
    about_hi="सूर्य को दीर्घ स्रग्धरा छन्द में {n} श्लोक। पहले श्लोकों में रथ, उसका चक्र, सात घोड़े और जल तथा ताप ले जानेवाली किरणों का वर्णन है; आगे के श्लोक सूर्य को ध्यान के योग्य ब्रह्म के रूप में देखते हैं, और श्लोक ९ से ११ में उन्हें शम्भु, परशिव और उमा के प्रिय कहा गया है। अन्तिम श्लोक में पाठ का फल है। विकिस्रोत का पृष्ठ अप्पय्य दीक्षित को रचयिता बताता है; यह स्तोत्र रविवार को पढ़ा जाता है (लोक-परम्परा)।",
    get=lambda: build_verses(P("महामहिमान्वितं आदित्यस्तोत्रम्"), "aditya", expect=14, fixes=FXAD, headdrop=("^महामहिमान्वितं आदित्यस्तोत्रम्$", "^अथ श्रीमदप्पय्यदीक्षितविरचितं महामहिमान्वितं आदित्यस्तोत्रम्$")),
    credit=credit(A("Appayya Dikshita (named in the Wikisource header and the colophon; he lived in the sixteenth century, so the text is in the public domain)", "अप्पय्य दीक्षित (विकिस्रोत के शीर्ष और समाप्ति-पंक्ति में नाम है; वे सोलहवीं शताब्दी में हुए, इसलिए पाठ सार्वजनिक है)"),
                  [ws_src("महामहिमान्वितं आदित्यस्तोत्रम्")], fixes=FXAD,
                  extra=("In verse 12 the transcription shows an editorial alternative inside a word (‘त्रिने(णे)त्रं’); the first reading, ‘त्रिनेत्रं’, is kept and the bracket dropped.", "श्लोक १२ में प्रतिलिपि शब्द के भीतर एक सम्पादकीय वैकल्पिक पाठ दिखाती है (‘त्रिने(णे)त्रं’); पहला पाठ ‘त्रिनेत्रं’ रखा गया और कोष्ठक हटा दिया गया।")))

# ------------------------------------------------------------------ BHAIRAVA
def _kbhairava():
    raw = bsr_text(265, 267, [])
    raw, k = re.subn(r"\s*(?:का|को)शिका\s*\.{2,}", "\nकाशिकापुराधिनाथकालभैरवं भजे", raw)
    assert k == 7, k
    return build_verses(raw, "kalabhairava", expect=9, headdrop=("^॥ कालभैरवाष्टकं सम्पूर्णम् ॥$",))
add(id="kalabhairavashtakam", god="shiva", form=("Kalabhairava", "कालभैरव"), tags=["weekday:sun", "festival:kalabhairav-jayanti"], src="wikisource",
    en="Kalabhairavashtakam", hi="कालभैरवाष्टक",
    about_en="Eight verses to Kalabhairava, the fierce form of Shiva worshipped as the lord of Kashi (Varanasi); each ends ‘Kashika-pura-adhinatha Kalabhairavam bhaje’ (I worship Kalabhairava, lord of the city of Kashi). The ninth verse gives the fruit of reading it. The colophon names Shankara Bhagavat, disciple of Govinda Bhagavatpada, as author. Read on Kalabhairava Jayanti and on Sundays and Tuesdays (popular practice).",
    about_hi="काशी (वाराणसी) के स्वामी के रूप में पूजे जानेवाले शिव के उग्र रूप कालभैरव को आठ श्लोक; हर एक ‘काशिकापुराधिनाथकालभैरवं भजे’ (मैं काशी नगरी के स्वामी कालभैरव को भजता हूँ) पर समाप्त। नवें श्लोक में पाठ का फल है। समाप्ति-पंक्ति में गोविन्द भगवत्पाद के शिष्य शंकर भगवत् को रचयिता बताया गया है। कालभैरव जयन्ती पर तथा रविवार और मंगलवार को पढ़ा जाता है (लोक-परम्परा)।",
    get=_kbhairava,
    credit=credit(A("Shankara Bhagavat, disciple of Govinda Bhagavatpada (as named in the colophon; the traditional attribution is to Adi Shankaracharya)", "शंकर भगवत्, गोविन्द भगवत्पाद के शिष्य (जैसा समाप्ति-पंक्ति में नाम है; परम्परागत मान्यता आदि शंकराचार्य की है)"),
                  [bsr_src(265, 267, "कालभैरवाष्टकम् (बृहत्स्तोत्ररत्नाकरान्तर्गतम्)")], edition=BSR_EDITION,
                  extra=("The printing abbreviates the last line of verses 2 to 8 as ‘काशिका ...’; each is written out as the last line of verse 1 (‘काशिकापुराधिनाथकालभैरवं भजे’), which it points back to. In verse 8 the abbreviation is misprinted ‘कोशिका ...’; it is treated the same way.",
                         "मुद्रण में श्लोक २ से ८ की अन्तिम पंक्ति ‘काशिका ...’ संक्षेप में छपी है; हर एक को श्लोक १ की अन्तिम पंक्ति (‘काशिकापुराधिनाथकालभैरवं भजे’) के रूप में पूरा लिखा गया है, जिसकी ओर वह संकेत करती है। श्लोक ८ में संक्षेप ‘कोशिका ...’ छपा है; उसे भी वैसे ही लिया गया।")))
add(id="bhairava-stava-abhinavagupta", god="shiva", form=("Bhairava", "भैरव"), tags=["weekday:sun"], src="wikisource-raw",
    en="Bhairava Stava (Abhinavagupta)", hi="भैरवस्तव (अभिनवगुप्त)",
    about_en="Ten numbered verses to Bhairava by the Kashmiri Shaiva teacher Abhinavagupta. The reciter says that all this is Bhairava, that he has no fear of Yama, death or demons because Bhairava is his own self, and that joy and release rise in him by Bhairava's grace. The ninth verse names the day of writing as the tenth of the dark half of Pausha, and the tenth names Abhinavagupta. The closing line calls the stava ‘nine verses’; the transcription numbers ten.",
    about_hi="कश्मीर के शैव आचार्य अभिनवगुप्त के भैरव पर संख्या-क्रम से दस श्लोक। साधक कहता है कि यह सब भैरव ही है, भैरव उसका अपना आत्मा है इसलिए उसे यम, मृत्यु या दैत्यों का भय नहीं, और भैरव की कृपा से उसमें आनन्द और मुक्ति उठते हैं। दसवें श्लोक में रचना का दिन पौष कृष्ण दशमी और रचयिता अभिनवगुप्त का नाम है। समापन-पंक्ति स्तव को ‘नौ श्लोक’ का कहती है; प्रतिलिपि में दस की संख्या है।",
    get=lambda: build_verses(P("भैरवस्तवम्").replace(" ! ", " ").replace("!", ""), "bhairava-stava", expect=10, tail="drop"),
    credit=credit(A("Abhinavagupta (named in the Wikisource header and in the last verse; he lived around the year 1000, so the text is in the public domain)", "अभिनवगुप्त (विकिस्रोत के शीर्ष और अन्तिम श्लोक में नाम है; वे लगभग सन् १००० में हुए, इसलिए पाठ सार्वजनिक है)"),
                  [ws_src("भैरवस्तवम्")],
                  extra=("The vocative marks that the transcription writes after some names (after ‘महेश’, ‘नाथ’, ‘अन्तक’, ‘शंकर’) were left out. The source numbers ten verses while its closing line says ‘padya-navakam’ (nine verses); the ten are kept as numbered. The last verse is the dating and author verse, and the closing line is left out.", "प्रतिलिपि जिन नामों के बाद सम्बोधन-चिह्न लिखती है (‘महेश’, ‘नाथ’, ‘अन्तक’, ‘शंकर’ के बाद) वे चिह्न छोड़ दिए गए। स्रोत में दस श्लोक गिने गए हैं जबकि उसकी समापन-पंक्ति ‘पद्यनवकम्’ (नौ श्लोक) कहती है; दसों संख्या के अनुसार रखे गए हैं। अन्तिम श्लोक रचना-तिथि और रचयिता का श्लोक है, और समापन-पंक्ति छोड़ दी गई है।")))

# ------------------------------------------------------------------ NAVAGRAHA
add(id="angaraka-stotram", god="navagraha", form=("Mars (Angaraka)", "मंगल (अङ्गारक)"), tags=["weekday:tue"], src="wikisource-raw",
    en="Angaraka Stotram", hi="अङ्गारक स्तोत्र",
    about_en="A short hymn of the names of Mars (Angaraka, Mangala, Bhauma, Kuja, the son of the Earth), with its viniyoga and {n} verses. The last verses say that one who recites the names regularly loses debt, bad luck and poverty and gains wealth, a wife and a son, and that the troubles caused by the planets end for one who worships Mars with flowers on his day. The colophon places it in the Skanda Purana, and it is read on Tuesdays (popular practice). The seventh verse is a single line in the source.",
    about_hi="मंगल के नामों (अङ्गारक, मङ्गल, भौम, कुज, धरासुत) का छोटा स्तोत्र, विनियोग और {n} श्लोकों सहित। अन्तिम श्लोक कहते हैं कि इन नामों का नियमित पाठ करनेवाले का ऋण, दुर्भाग्य और दरिद्रता मिटती है और धन, पत्नी तथा पुत्र मिलता है, और मंगलवार को पुष्पों से मंगल का पूजन करनेवाले की ग्रह-जनित पीड़ा समाप्त होती है। समाप्ति-पंक्ति इसे स्कन्द पुराण का बताती है, और यह मंगलवार को पढ़ा जाता है (लोक-परम्परा)। सातवाँ श्लोक स्रोत में एक ही पंक्ति का है।",
    get=lambda: build_verses(P("अङ्गारकस्तोत्रम्"), "angaraka", expect=7),
    credit=credit(A("Not known; the colophon places it in the Skanda Purana", "ज्ञात नहीं; समाप्ति-पंक्ति इसे स्कन्द पुराण का बताती है"), [ws_src("अङ्गारकस्तोत्रम्")]))
FXSV = [("*", "व्द", "द्व"), (10, "द्वितियस्थो", "द्वितीयस्थो"), (9, "सूर्यसुतस्य़", "सूर्यसुतस्य")]
def _shanivajra():
    V, n, an, tail = build_verses(P("शनिवज्रपंजरकवचम्"), "shani-vajra", expect=12, fixes=FXSV, headdrop=("^श्रीगणेशाय ?नमः$",))
    V[0]["k"] = "dhyana"
    return V, n, an, tail
add(id="shani-vajra-panjara-kavacham", god="navagraha", form=("Saturn (Shani)", "शनि"), tags=["weekday:sat"], src="wikisource-raw",
    en="Shani Vajra Panjara Kavacham", hi="शनि वज्रपंजर कवच",
    about_en="The ‘diamond-cage armour’ of Shani (Saturn), {n} verses, opening with a dhyana verse that pictures him in dark blue, with a crown, riding a vulture and holding a bow. Brahma then tells the sages the kavacha: each part of the body from head to feet is placed in the care of one of Shani's names. The last verses say it keeps off the trouble of his difficult periods. The colophon places it in the Brahmanda Purana, in a dialogue of Brahma and Narada; it is read on Saturdays (popular practice).",
    about_hi="शनि का ‘वज्रपंजर कवच’, {n} श्लोक, जो ध्यान-श्लोक से आरम्भ होता है: गहरे नीले वर्ण के, मुकुट पहने, गिद्ध पर सवार, धनुष धारण किए शनि का रूप। फिर ब्रह्मा ऋषियों को कवच सुनाते हैं: सिर से पैर तक शरीर का हर अंग शनि के एक नाम की रक्षा में रखा जाता है। अन्तिम श्लोक कहते हैं कि यह उनकी कठिन दशाओं की पीड़ा दूर रखता है। समाप्ति-पंक्ति इसे ब्रह्माण्ड पुराण में ब्रह्मा और नारद का संवाद बताती है; यह शनिवार को पढ़ा जाता है (लोक-परम्परा)।",
    get=_shanivajra,
    credit=credit(A("Not known; the colophon places it in the Brahmanda Purana, in a dialogue of Brahma and Narada", "ज्ञात नहीं; समाप्ति-पंक्ति इसे ब्रह्माण्ड पुराण में ब्रह्मा और नारद का संवाद बताती है"), [ws_src("शनिवज्रपंजरकवचम्")], fixes=FXSV,
                  extra=("The source counts the dhyana verse as verse 1, so the twelve are numbered 1 to 12 with it; the spellings ‘व्द’ (letters written in the wrong order) for ‘द्व’ were set right.", "स्रोत ध्यान-श्लोक को श्लोक १ गिनता है, इसलिए बारह श्लोक उसी के साथ १ से १२ गिने गए हैं; उलटे क्रम में लिखे ‘व्द’ को ‘द्व’ लिखा गया।")))

# ------------------------------------------------------------------ DATTATREYA
def _datta_narada():
    w = P("दत्तात्रेयस्तोत्रम् (नारदपुराणम्)")
    i = w.index("॥ १॥") if "॥ १॥" in w else None
    assert i is not None
    # the first numbered verse is a dhyana verse; the stotra then restarts at 1
    dh = w[:i + 4]; rest = w[i + 4:]
    D, nd, _, _ = build_verses(dh, "datta-narada-dhyana", expect=1)
    V, n, an, tail = build_verses(rest, "datta-narada", expect=18, fixes=FXDN)
    D[0]["k"] = "dhyana"
    return D + V, n + 1, an, tail
FXDN = []
add(id="dattatreya-stotram-narada", god="guru", form=("Dattatreya", "दत्तात्रेय"), tags=["weekday:thu", "occasion:datta-jayanti"], src="wikisource-raw",
    en="Dattatreya Stotram (Narada Purana)", hi="दत्तात्रेय स्तोत्र (नारद पुराण)",
    about_en="A dhyana verse, the viniyoga and eighteen verses, each but the last ending ‘Dattatreya namo ’stu te’ (salutation to you, Dattatreya), calling him the cause of creation, free from the bonds of birth, in the form of the three gods, a wanderer who begs, the avadhuta. One verse names Matapura as his dwelling, and the last two verses give the fruit of reading it and say that Narada proclaimed it. The colophon places it in the Narada Purana; it is read on Thursdays and on Datta Jayanti (popular practice).",
    about_hi="एक ध्यान-श्लोक, विनियोग और अठारह श्लोक; अन्तिम को छोड़कर हर एक ‘दत्तात्रेय नमोऽस्तुते’ (हे दत्तात्रेय, आपको प्रणाम) पर समाप्त, जिनमें उन्हें सृष्टि का कारण, जन्म के बन्धन से मुक्त, तीनों देवों का रूप, भिक्षा माँगनेवाला और अवधूत कहा गया है। एक श्लोक में मातापुर को उनका निवास बताया गया है, और अन्तिम दो श्लोक पाठ का फल बताते हैं और कहते हैं कि इसे नारद ने कहा। समाप्ति-पंक्ति इसे नारद पुराण का बताती है; यह गुरुवार और दत्त जयन्ती पर पढ़ा जाता है (लोक-परम्परा)।",
    get=_datta_narada,
    credit=credit(A("Narada, as named in the text; the colophon places it in the Narada Purana", "नारद, जैसा पाठ में नाम है; समाप्ति-पंक्ति इसे नारद पुराण का बताती है"), [ws_src("दत्तात्रेयस्तोत्रम् (नारदपुराणम्)")],
                  extra=("The source numbers its dhyana verse 1 and then restarts at 1 for the eighteen verses; the dhyana verse is counted as an extra verse here (nineteen in all). A printing slip in verse 4, ‘र्हस्वदीर्घ’, is kept as the source has it.", "स्रोत ध्यान-श्लोक को १ गिनता है और फिर अठारह श्लोकों के लिए १ से दोबारा गिनती शुरू करता है; यहाँ ध्यान-श्लोक को अतिरिक्त श्लोक गिना गया है (कुल उन्नीस)। श्लोक ४ में छपाई की भूल ‘र्हस्वदीर्घ’ जैसी स्रोत में है वैसी रखी गई है।"),
                  count_basis=("18 numbered verses and the dhyana verse, as numbered in the source", "१८ संख्यांकित श्लोक और ध्यान-श्लोक, जैसा स्रोत में गिना गया है")))

# dattatreya vajra kavacham: the source puts the viniyoga, the nyasa lines and ten dhyana verses inside the block after verse 27
def _datta_vajra():
    w = P("दत्तात्रेयवज्रकवचम्")
    a = w.index("अस्य श्रीदत्तात्रेयवज्रकवचस्तोत्रमन्त्रस्य"); b = w.index("ॐ दत्तात्रेयः शिरः पातु")
    mid = w[a:b]; w2 = w[:a] + w[b:]
    j = mid.index("विनियोगः") + len("विनियोगः")
    vin = [l for l in lines_of(mid[:j]) if not l.startswith("ॐ ")]   # the "ॐ ... नमः" lines inside the viniyoga block are nyasa rubrics
    k = mid.index("अथ ध्यानम्") + len("अथ ध्यानम्")
    dh = lines_of(mid[k:])
    assert len(dh) % 2 == 0, len(dh)
    V, n, an, tail = build_verses(w2, "datta-vajra", expect=77, renumber=True, headdrop=("^श्रीगणेशाय ?नमः\\s*श्रीदत्तात्रेयाय नमः$", "^श्रीगणेशाय ?नमः$", "^श्रीदत्तात्रेयाय नमः$"))
    ins = [{"k": "dhyana", "x": "\n".join(vin) + " ॥"}] + [{"k": "dhyana", "x": fmt(dh[i:i + 2])} for i in range(0, len(dh), 2)]
    # the viniyoga block and ten dhyana verses go after verse 27 (the 27th record)
    V = V[:27] + ins + V[27:]
    global _DV; _DV = (len(dh) // 2, mid)
    return V, n, an, tail
add(id="dattatreya-vajra-kavacham", god="guru", form=("Dattatreya", "दत्तात्रेय"), tags=["weekday:thu", "occasion:datta-jayanti"], src="wikisource-raw",
    en="Dattatreya Vajra Kavacham", hi="दत्तात्रेय वज्र कवच",
    about_en="The ‘diamond armour’ of Dattatreya, {n} numbered verses with a viniyoga and a dhyana in the middle. Shiva shows Parvati a hunter, Durashrava, from whom a tiger flees, and explains that he became diamond-bodied by hearing this kavacha, which the sage Dalada had received from Dattatreya. After the story come the viniyoga and a dhyana of fifteen verses, then the kavacha proper, which places each part of the body, from the crown to the feet, and the ten directions in the care of a name of Dattatreya; the last verses say what reciting it a thousand, ten thousand or a hundred thousand times is said to bring. The colophon places it in the Rudrayamala, in the Himavat Khanda, in a dialogue of Uma and Maheshvara; it is read on Thursdays and on Datta Jayanti (popular practice).",
    about_hi="दत्तात्रेय का ‘वज्र कवच’, {n} संख्यांकित श्लोक और बीच में विनियोग तथा ध्यान। शिव पार्वती को दूरश्रवा नाम का एक भील दिखाते हैं, जिससे बाघ भागता है, और बताते हैं कि यह कवच एक बार सुनने से वह वज्र-देह हो गया; यही कवच दलादन मुनि को दत्तात्रेय से मिला था। कथा के बाद विनियोग और पन्द्रह श्लोकों का ध्यान है, फिर कवच स्वयं, जिसमें मस्तक से पैर तक शरीर का हर अंग और दसों दिशाएँ दत्तात्रेय के एक नाम की रक्षा में रखी जाती हैं; अन्तिम श्लोक बताते हैं कि हज़ार, दस हज़ार या एक लाख बार पाठ से क्या मिलता है। समाप्ति-पंक्ति इसे रुद्रयामल के हिमवत्खण्ड में उमा और महेश्वर का संवाद बताती है; यह गुरुवार और दत्त जयन्ती पर पढ़ा जाता है (लोक-परम्परा)।",
    get=_datta_vajra,
    credit=credit(A("Not known; the colophon places it in the Rudrayamala (Himavat Khanda), in a dialogue of Uma and Maheshvara", "ज्ञात नहीं; समाप्ति-पंक्ति इसे रुद्रयामल (हिमवत्खण्ड) में उमा और महेश्वर का संवाद बताती है"), [ws_src("दत्तात्रेयवज्रकवचम्")],
                  extra=("The source's own numbering skips one number (50 is followed by 52, and the last verse is numbered 78); there are 77 numbered verses, counted in order. After verse 27 the source has unnumbered text: the viniyoga lines (kept, as one block, without the ‘ॐ … नमः’ nyasa lines inside it), a list of nyasa lines (left out, they are rubrics, not verses) and fifteen unnumbered dhyana verses (kept as dhyana). The long text was transcribed once and not compared with a second copy; slips are likely in it and were not corrected.",
                         "स्रोत की अपनी संख्या में एक संख्या छूटती है (५० के बाद ५२ है और अन्तिम श्लोक ७८ गिना गया है); संख्यांकित श्लोक ७७ हैं, क्रम से गिने गए। श्लोक २७ के बाद स्रोत में बिना संख्या का पाठ है: विनियोग की पंक्तियाँ (एक खण्ड के रूप में रखी गईं, भीतर की ‘ॐ … नमः’ न्यास-पंक्तियों के बिना), न्यास की पंक्तियों की सूची (छोड़ दी गई, क्योंकि वे विधि-निर्देश हैं, श्लोक नहीं) और बिना संख्या के पन्द्रह ध्यान-श्लोक (ध्यान के रूप में रखे गए)। इस लम्बे पाठ की प्रतिलिपि एक ही बार हुई है और दूसरी प्रति से मिलान नहीं हुआ; इसमें भूलें सम्भव हैं और उन्हें सुधारा नहीं गया।"),
                  count_basis=("77 numbered verses; the source's own numbers run to 78 with one skipped", "७७ संख्यांकित श्लोक; स्रोत की अपनी संख्या एक छूटकर ७८ तक जाती है")))
