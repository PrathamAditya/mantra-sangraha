"""Credit records for texts whose sources are recorded in tools/stotra/sources.json, tools/manas/sources.json and tools/veda_raw,
for the Vedic hymns and Gita chapters compared on 7 Dec 2026, and for Ram Raksha and Vishnu Sahasranama."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cr_lib import *
from spec_sa import AC, rev, nd, S, SHANK, GRETIL_URL, cmp_how, spelling

O = {}
VYASA = author("Vyasa (traditional attribution)", "व्यास (परम्परा से माना गया)")

# ---------------------------------------------------------------- Gita chapters, Vishnu Sahasranama, Ram Raksha
def gita(id, title, ch_en, ch_hi):
    return S(id, title, author("Bhagavad Gita, %s (traditionally ascribed to Vyasa; the page names no author)" % ch_en,
                               "श्रीमद्भगवद्गीता, %s (परम्परा से व्यास को माना गया; पृष्ठ पर रचयिता का नाम नहीं है)" % ch_hi),
             extra=("No difference in the verses; the page adds the opening ‘ॐ श्रीपरमात्मने नमः’ and the closing chapter colophon, which are not on the site.",
                    "श्लोकों में कोई भेद नहीं; पृष्ठ पर आरम्भ का ‘ॐ श्रीपरमात्मने नमः’ और अन्त की अध्याय-पुष्पिका अतिरिक्त है, जो साइट पर नहीं है।"))
O["gita-chapter-12"] = gita("gita-chapter-12", "भगवद्गीता/भक्तियोगः", "chapter 12", "अध्याय १२")
O["gita-chapter-15"] = gita("gita-chapter-15", "भगवद्गीता/पुरुषोत्तमयोगः", "chapter 15", "अध्याय १५")
for k in ("gita-chapter-12", "gita-chapter-15"):
    O[k]["how"] = {"en": O[k]["how"]["en"].replace("No difference in the verses; the page adds", "The verses match the page word for word when spelling is ignored (no differences at all apart from the following); the page adds"),
                   "hi": O[k]["how"]["hi"]}

O["vishnu-sahasranama"] = S("vishnu-sahasranama", "विष्णुसहस्रनामस्तोत्रम्‌",
    author("Vyasa (traditional attribution, as author of the Mahabharata, Anushasana Parva); spoken by Bhishma to Yudhishthira in the text",
           "व्यास (महाभारत, अनुशासन पर्व के रचयिता के रूप में, परम्परा से माना गया); पाठ में भीष्म युधिष्ठिर से कहते हैं"),
    wording=(1, "the page reads ‘विरजो विरतो मार्गो’ where the site reads ‘विरजो मार्गो’", "पृष्ठ पर ‘विरजो विरतो मार्गो’ है जहाँ साइट पर ‘विरजो मार्गो’"),
    extra=("The site shows only the opening dialogue, the dhyana, the 108 verses of names and the closing verses. The page also has the sage-metre-deity nyasa (anga-nyasa) section and further closing verses (‘आपदामपहर्तारम्…’ and others), which are not on the site; the speaker line ‘भीष्म उवाच’ and the title line on the site are not on the page.",
           "साइट पर केवल आरम्भिक संवाद, ध्यान, नामों के १०८ श्लोक और समापन के श्लोक दिए गए हैं। पृष्ठ पर ऋषि-छन्द-देवता न्यास (अंगन्यास) का भाग और समापन के और श्लोक (‘आपदामपहर्तारम्…’ आदि) भी हैं, जो साइट पर नहीं हैं; साइट की ‘भीष्म उवाच’ की पंक्ति और शीर्षक-पंक्ति पृष्ठ पर नहीं हैं।"))

rr_how_en = ("Compared on %s with revision 403980 of the page ‘रामरक्षास्तोत्रम्’. The site's wording was taken from this page: the build script (tools/build_texts.py) lists 26 corrections, and 25 of the 26 faulty readings they replace (such as ध्रुतशर corrected to धृतशर and ब्रम्हचारिणौ to ब्रह्मचारिणौ) are still on that page, against 3 on the other page. "
             "28 letter-level differences remain between the site and the page; they include those corrections, among them the line ‘राम रामेति रामेति…’ which the page prints as ‘रामनामेति रामेति…’. The page's heading, dhyana title and closing colophon lines are not on the site. "
             "A second Wikisource page, ‘श्रीरामरक्षास्तोत्रम्’ (revision 54878), differs from the site in 23 places; there the wording ‘रामनाम्नाभिरक्षितम्’, ‘आत्तसज्जधनुषा’ and ‘सदा भवतु मे भो राम’ differs from the site's ‘रामनामाभिरक्षितम्’, ‘आत्तसज्यधनुषा’ and ‘सदा भवतु भो राम’; the site was not changed to follow it. Not checked against a printed edition." % DATE_EN)
rr_how_hi = ("%s को पृष्ठ ‘रामरक्षास्तोत्रम्’ के संशोधन ४०३९८० से मिलाया गया। साइट का पाठ इसी पृष्ठ से लिया गया था: निर्माण-स्क्रिप्ट में २६ सुधार दर्ज हैं और उनके द्वारा बदली गई २६ गलत पंक्तियों में से २५ (जैसे ध्रुतशर के स्थान पर धृतशर और ब्रम्हचारिणौ के स्थान पर ब्रह्मचारिणौ) उसी पृष्ठ पर अब भी हैं, जबकि दूसरे पृष्ठ पर केवल ३। "
             "साइट और पृष्ठ के बीच २८ अक्षर-स्तर के भेद शेष हैं; उनमें वे सुधार शामिल हैं, जिनमें वह पंक्ति भी है जो पृष्ठ पर ‘रामनामेति रामेति…’ छपी है और साइट पर ‘राम रामेति रामेति…’ है। पृष्ठ का शीर्षक, ध्यान का शीर्षक और समापन की पुष्पिका साइट पर नहीं हैं। "
             "दूसरा विकिस्रोत पृष्ठ ‘श्रीरामरक्षास्तोत्रम्’ (संशोधन ५४८७८) साइट से २३ स्थानों पर भिन्न है; वहाँ ‘रामनाम्नाभिरक्षितम्’, ‘आत्तसज्जधनुषा’ और ‘सदा भवतु मे भो राम’ हैं, जबकि साइट पर ‘रामनामाभिरक्षितम्’, ‘आत्तसज्यधनुषा’ और ‘सदा भवतु भो राम’ है; साइट को उसके अनुसार नहीं बदला गया। छपे संस्करण से नहीं मिलाया गया।" % DATE_HI)
O["ram-raksha-stotram"] = {
    "author": author("Budha Kaushika (as named on the Wikisource page)", "बुधकौशिक (विकिस्रोत पृष्ठ के अनुसार)"),
    "text": [ws("रामरक्षास्तोत्रम्", rev("ram-raksha-stotram", 0))],
    "checked": [ws("श्रीरामरक्षास्तोत्रम्", rev("ram-raksha-stotram", 1), note=("second transcription, read only to compare", "दूसरा टंकण, केवल मिलान के लिए"))],
    "how": {"en": rr_how_en, "hi": rr_how_hi}}
# the checked entry above is a Wikisource page too; keep the licence out of `checked` records
for c in O["ram-raksha-stotram"]["checked"]: c.pop("lic", None)

# ---------------------------------------------------------------- Vedic hymns
def veda(id, title, auth, extra=None, rev_i=0):
    return S(id, title, auth, extra=extra)
RV = "Rigveda"
O["nasadiya-sukta"] = S("nasadiya-sukta", "ऋग्वेदः सूक्तं १०.१२९",
    author("Rigveda 10.129 (seer: Prajapati Parameshthi, as named on the Wikisource page)", "ऋग्वेद १०.१२९ (ऋषि: प्रजापति परमेष्ठी, विकिस्रोत पृष्ठ के अनुसार)"),
    extra=("Vedic accents are not shown.", "वैदिक स्वर-चिह्न नहीं दिखाए गए हैं।"))
O["devi-sukta-rigveda"] = S("devi-sukta-rigveda", "ऋग्वेदः सूक्तं १०.१२५",
    author("Rigveda 10.125 (seer: Vak Ambhrini, as named on the Wikisource page)", "ऋग्वेद १०.१२५ (ऋषि: वाक् आम्भृणी, विकिस्रोत पृष्ठ के अनुसार)"),
    extra=("Vedic accents are not shown.", "वैदिक स्वर-चिह्न नहीं दिखाए गए हैं।"))
O["sanjnana-sukta"] = S("sanjnana-sukta", "ऋग्वेदः सूक्तं १०.१९१",
    author("Rigveda 10.191 (seer: Samvanana Angirasa, as named on the Wikisource page)", "ऋग्वेद १०.१९१ (ऋषि: संवनन आङ्गिरस, विकिस्रोत पृष्ठ के अनुसार)"),
    extra=("All four verses of the hymn are on the site (verse 1 is the Agni verse, verses 2 to 4 the Samjnana verses).", "सूक्त के चारों मन्त्र साइट पर हैं (पहला मन्त्र अग्नि का है, दूसरे से चौथे संज्ञान के)।"))
O["agni-sukta"] = S("agni-sukta", "ऋग्वेदः सूक्तं १.१",
    author("Rigveda 1.1 (seer: Madhuchchhanda Vaishvamitra, as named on the Wikisource page)", "ऋग्वेद १.१ (ऋषि: मधुच्छन्दा वैश्वामित्र, विकिस्रोत पृष्ठ के अनुसार)"),
    extra=("The page's leading ‘ॐ’ is not on the site.", "पृष्ठ का आरम्भिक ‘ॐ’ साइट पर नहीं है।"))
O["prithvi-sukta"] = S("prithvi-sukta", "अथर्ववेदः/काण्डं १२/सूक्तम् ०१",
    author("Atharvaveda 12.1 (seer: Atharvan, as named on the Wikisource page)", "अथर्ववेद १२.१ (ऋषि: अथर्वा, विकिस्रोत पृष्ठ के अनुसार)"),
    extra=("The editor's section markers {1} to {6} on the page are removed on the site.", "पृष्ठ के सम्पादक के खण्ड-चिह्न {१} से {६} साइट पर हटा दिए गए हैं।"))
O["samaveda-agna-ayahi"] = S("samaveda-agna-ayahi", "सामवेदः/कौथुमीया/संहिता/पूर्वार्चिकः/छन्द आर्चिकः/1.1.1 प्रथमप्रपाठकः/1.1.1.1 प्रथमा दशतिः",
    author("Samaveda 1.1.1.1, Kauthuma recension (the page names no author)", "सामवेद १.१.१.१, कौथुमी शाखा (पृष्ठ पर रचयिता का नाम नहीं है)"),
    extra=("Only the first mantra of the page (Samaveda 1.1.1.1) is kept.", "पृष्ठ का केवल पहला मन्त्र (सामवेद १.१.१.१) रखा गया है।"))
O["shiva-sankalpa-sukta"] = S("shiva-sankalpa-sukta", "शुक्लयजुर्वेदः/अध्यायः ३४",
    author("Shukla Yajurveda, Vajasaneyi Samhita 34.1 to 34.6 (Madhyandina; the page names no author)", "शुक्ल यजुर्वेद, वाजसनेयी संहिता ३४.१ से ३४.६ (माध्यन्दिन; पृष्ठ पर रचयिता का नाम नहीं है)"))
O["shiva-sankalpa-sukta"]["how"] = {
    "en": "Compared on %s with revision %s of the page. The page writes words apart with sandhi spaces (for example ‘यद् अपूर्वं’); the site's builder re-joined them mechanically at the virama (tools/gen_veda_more.py) and removed the editor's section markers. One reading differs: the page has ‘प्रजानं’ where the site has ‘प्रजानां’; the site's builder records this as a typing slip corrected on the site; no second source was read. Only mantras 1 to 6 of the page's chapter 34 are on the site. The text is not proof-read against a printed edition. Vedic accents are not shown." % (DATE_EN, rev("shiva-sankalpa-sukta")),
    "hi": "%s को पृष्ठ के संशोधन %s से मिलाया गया। पृष्ठ पर शब्द सन्धि-रिक्त के साथ अलग लिखे हैं (जैसे ‘यद् अपूर्वं’); साइट की निर्माण-स्क्रिप्ट ने उन्हें हलन्त पर यान्त्रिक रूप से जोड़ा और सम्पादक के खण्ड-चिह्न हटाए। एक पाठ भिन्न है: पृष्ठ पर ‘प्रजानं’ है जहाँ साइट पर ‘प्रजानां’ है; साइट की निर्माण-स्क्रिप्ट इसे टंकण की भूल बताकर साइट पर सुधारी हुई दर्ज करती है; कोई दूसरा स्रोत नहीं पढ़ा गया। पृष्ठ के अध्याय ३४ के केवल मन्त्र १ से ६ साइट पर हैं। पाठ छपे संस्करण से शब्द-शब्द नहीं मिलाया गया। वैदिक स्वर-चिह्न नहीं दिखाए गए हैं।" % (DATE_HI, dn(rev("shiva-sankalpa-sukta")))}
for k in ("shiva-sankalpa-sukta", "prithvi-sukta", "agni-sukta", "sanjnana-sukta", "samaveda-agna-ayahi"):
    # these five were fetched one page at a time (action=raw) and checked for verse count only; say so
    h = O[k]["how"]
    if k != "shiva-sankalpa-sukta":
        h["en"] = h["en"].replace(" Not checked against a printed edition.", " The wording was not proof-read word by word against a printed edition. The site's builder replaces the Vedic anusvara sign (U+A8F3) with the ordinary anusvara because many fonts cannot draw it. The text was fetched with the page's URL, not by revision, so the revision copied was not recorded.")
        h["hi"] = h["hi"].replace(" छपे संस्करण से नहीं मिलाया गया।", " पाठ छपे संस्करण से शब्द-शब्द नहीं मिलाया गया। साइट की निर्माण-स्क्रिप्ट वैदिक अनुस्वार-चिह्न (यू+ए८एफ३) को साधारण अनुस्वार से बदलती है क्योंकि अनेक फ़ॉन्ट उसे नहीं दिखा पाते। पाठ पृष्ठ के पते से लिया गया था, संशोधन-संख्या से नहीं, इसलिए तब का संशोधन दर्ज नहीं है।")

# ---------------------------------------------------------------- texts of tools/stotra/sources.json (7) : recorded revisions and GRETIL checks
GRETIL_CHK = lambda en, hi: chk(en, hi, GRETIL_URL)
def sm(id, title, rev_, auth, how_en, how_hi, checked=None, extra_text=None):
    return {"author": auth, "text": [ws(title, rev_)] + (extra_text or []), "checked": checked or [], "how": {"en": how_en, "hi": how_hi}}

O["narayana-kavacham"] = sm("narayana-kavacham", "श्रीमद्भागवतपुराणम्/स्कन्धः ६/अध्यायः ८", 333891,
    author("Bhagavata Purana 6.8 (traditionally ascribed to Vyasa); in the text Vishvarupa teaches it to Indra", "श्रीमद्भागवत पुराण ६.८ (परम्परा से व्यास को माना गया); पाठ में विश्वरूप इसे इन्द्र को सिखाते हैं"),
    "Compared verse by verse with the Bhagavata text on GRETIL (Ulrich Stiehl), 6.8.1 to 6.8.42, which was read only to find errors and not copied. 42 verses on the site, 42 in both. Five corrections were made where the Wikisource page has a slip that GRETIL does not (verse 6 ॐकार sign written as ओं; word-joins in verses 12 (twice), 20 and 30).",
    "श्रीमद्भागवत के ग्रेटिल (उल्रिख श्टीहल) पाठ ६.८.१ से ६.८.४२ से श्लोक-श्लोक मिलाया गया; उसे केवल भूलें खोजने के लिए पढ़ा गया, उससे नकल नहीं की गई। साइट पर ४२ श्लोक हैं, दोनों में ४२। पाँच सुधार किए गए जहाँ विकिस्रोत पृष्ठ में भूल है और ग्रेटिल में नहीं (श्लोक ६ में ॐकार का चिह्न ओं के रूप में; श्लोक १२ (दो बार), २० और ३० में शब्दों के जोड़)।",
    [GRETIL_CHK("compared with GRETIL, Bhagavata Purana (Ulrich Stiehl), 6.8.1-42, read only", "ग्रेटिल से मिलाया गया, भागवत पुराण (उल्रिख श्टीहल), ६.८.१-४२, केवल पढ़ा गया")])
O["gajendra-moksha"] = sm("gajendra-moksha", "श्रीमद्भागवतपुराणम्/स्कन्धः ८/अध्यायः ३", 342572,
    author("Bhagavata Purana 8.3 (traditionally ascribed to Vyasa)", "श्रीमद्भागवत पुराण ८.३ (परम्परा से व्यास को माना गया)"),
    "Compared verse by verse with the Bhagavata text on GRETIL (Ulrich Stiehl), 8.3.1 to 8.3.33, read only and not copied. 33 verses on the site, 33 in both. Two word-joins corrected from GRETIL (verses 20 and 28); in verses 30 to 33, where the page breaks each verse into four lines, the lines were re-joined; the speaker line ‘श्रीशुक उवाच’ before verse 30 is from GRETIL, as the page omits it.",
    "श्रीमद्भागवत के ग्रेटिल (उल्रिख श्टीहल) पाठ ८.३.१ से ८.३.३३ से श्लोक-श्लोक मिलाया गया; केवल पढ़ा गया, नकल नहीं की गई। साइट पर ३३ श्लोक हैं, दोनों में ३३। ग्रेटिल के अनुसार दो शब्द-जोड़ ठीक किए (श्लोक २० और २८); श्लोक ३० से ३३ में, जहाँ पृष्ठ हर श्लोक को चार पंक्तियों में तोड़ता है, पंक्तियाँ फिर जोड़ी गईं; श्लोक ३० से पहले की वक्ता-पंक्ति ‘श्रीशुक उवाच’ ग्रेटिल से है क्योंकि पृष्ठ पर वह नहीं है।",
    [GRETIL_CHK("compared with GRETIL, Bhagavata Purana (Ulrich Stiehl), 8.3.1-33, read only", "ग्रेटिल से मिलाया गया, भागवत पुराण (उल्रिख श्टीहल), ८.३.१-३३, केवल पढ़ा गया")])
O["devi-kavacham"] = sm("devi-kavacham", "देव्याः कवचम्", 310223,
    author("Devi Kavacham, an anga of the Durga Saptashati (spoken by Brahma to Markandeya in the text); no author is named", "देवी कवच, दुर्गा सप्तशती का अंग (पाठ में ब्रह्मा मार्कण्डेय से कहते हैं); रचयिता का नाम नहीं है"),
    "Compared with a second Wikisource page, ‘चण्डीकवचम्’ (revision 207188), which is another recension: 19 typing slips of the first page were corrected where the second page agrees with the standard reading (for example पच्चमं to पञ्चमं, ब्राहमी to ब्राह्मी, खङ्गिनी to खड्गिनी). The site shows 57 entries: the opening dhyana block and 56 numbered verses. Not checked against a printed edition.",
    "दूसरे विकिस्रोत पृष्ठ ‘चण्डीकवचम्’ (संशोधन २०७१८८), जो दूसरी पाठ-परम्परा है, से मिलाया गया: पहले पृष्ठ की १९ टंकण-भूलें वहाँ सुधारी गईं जहाँ दूसरा पृष्ठ मानक पाठ से मेल खाता है (जैसे पच्चमं के स्थान पर पञ्चमं, ब्राहमी के स्थान पर ब्राह्मी, खङ्गिनी के स्थान पर खड्गिनी)। साइट पर ५७ प्रविष्टियाँ हैं: आरम्भ का ध्यान-खण्ड और ५६ क्रमांकित श्लोक। छपे संस्करण से नहीं मिलाया गया।",
    [chk("Sanskrit Wikisource, ‘चण्डीकवचम्’, revision 207188 (another recension, read to compare)", "संस्कृत विकिस्रोत, ‘चण्डीकवचम्’, संशोधन २०७१८८ (दूसरी पाठ-परम्परा, मिलान के लिए पढ़ा गया)", wurl("sa", "चण्डीकवचम्"))])
O["argala-stotram"] = sm("argala-stotram", "अर्गलास्तोत्रम्", 305095,
    author("Argala Stotram, an anga of the Durga Saptashati (spoken by Markandeya in the text); no author is named", "अर्गला स्तोत्र, दुर्गा सप्तशती का अंग (पाठ में मार्कण्डेय कहते हैं); रचयिता का नाम नहीं है"),
    "Single source, verse count checked (27 entries: the 26 verses and the closing phala verse), not proof-read word by word and not compared with another text. One certain slip corrected: चतुर्वक्त्रसंसुते to चतुर्वक्त्रसंस्तुते in verse 20.",
    "एक ही स्रोत, श्लोक-संख्या जाँची गई (२७ प्रविष्टियाँ: २६ श्लोक और अन्त का फलश्रुति श्लोक); शब्द-शब्द नहीं जाँचा और किसी दूसरे पाठ से नहीं मिलाया। एक निश्चित भूल सुधारी गई: श्लोक २० में चतुर्वक्त्रसंसुते के स्थान पर चतुर्वक्त्रसंस्तुते।")
O["keelaka-stotram"] = sm("keelaka-stotram", "कीलकस्तोत्रम्", 305048,
    author("Keelaka Stotram, an anga of the Durga Saptashati (spoken by Markandeya in the text); no author is named", "कीलक स्तोत्र, दुर्गा सप्तशती का अंग (पाठ में मार्कण्डेय कहते हैं); रचयिता का नाम नहीं है"),
    "Single source, verse count checked (14), not proof-read word by word and not compared with another text. Six certain typing slips corrected (किच्ञिदपि, क्कापीह, यत्किच्चिद्, तत्तप्रसादेन, इत्थंरुपेण, शत्रुहानिःपरो).",
    "एक ही स्रोत, श्लोक-संख्या जाँची गई (१४); शब्द-शब्द नहीं जाँचा और किसी दूसरे पाठ से नहीं मिलाया। छह निश्चित टंकण-भूलें सुधारी गईं (किच्ञिदपि, क्कापीह, यत्किच्चिद्, तत्तप्रसादेन, इत्थंरुपेण, शत्रुहानिःपरो)।")
O["siddha-kunjika-stotram"] = sm("siddha-kunjika-stotram", "सिद्धकुञ्चिकास्तोत्रम्", 32862,
    author("Siddha Kunjika Stotram, from the Rudrayamala (Gauri Tantra) according to its own closing line; spoken by Shiva to Parvati; no author is named", "सिद्ध कुञ्जिका स्तोत्र, अपनी अन्तिम पंक्ति के अनुसार रुद्रयामल (गौरी तन्त्र) से; शिव पार्वती से कहते हैं; रचयिता का नाम नहीं है"),
    "Single source, verse count checked (16 entries), not proof-read word by word and not compared with another text. Three certain slips corrected in verse 1: श्रुणु to शृणु, प्रवक्षामि to प्रवक्ष्यामि, ये न to येन. The page is a short, little-edited transcription (revision 32862).",
    "एक ही स्रोत, श्लोक-संख्या जाँची गई (१६ प्रविष्टियाँ); शब्द-शब्द नहीं जाँचा और किसी दूसरे पाठ से नहीं मिलाया। श्लोक १ में तीन निश्चित भूलें सुधारी गईं: श्रुणु के स्थान पर शृणु, प्रवक्षामि के स्थान पर प्रवक्ष्यामि, ये न के स्थान पर येन। पृष्ठ एक छोटा, कम सम्पादित टंकण है (संशोधन ३२८६२)।")
O["mahalakshmi-ashtakam"] = {
    "author": author("Indra, as the speaker of the hymn according to its closing line; no author is named", "इन्द्र, स्तोत्र के वक्ता के रूप में उसकी अन्तिम पंक्ति के अनुसार; रचयिता का नाम नहीं है"),
    "text": [ws("श्रीमहालक्ष्म्यष्टकम्", 54882), ws("श्रीमहालक्ष्मी अष्टकं", 415867)],
    "checked": [],
    "how": {"en": "Two independent Wikisource transcriptions were merged reading by reading (both are listed as sources, as the site's wording takes readings from each). 11 entries: the 8 verses of the hymn and 3 verses on reciting it once, twice or three times a day. Not checked against a printed edition.",
            "hi": "दो स्वतन्त्र विकिस्रोत टंकणों को पाठ-पाठ मिलाकर एक किया गया (दोनों स्रोत के रूप में दिए गए हैं क्योंकि साइट के पाठ में दोनों के पाठ लिए गए हैं)। ११ प्रविष्टियाँ: स्तोत्र के ८ श्लोक और दिन में एक, दो या तीन बार पाठ के ३ श्लोक। छपे संस्करण से नहीं मिलाया गया।"}}
