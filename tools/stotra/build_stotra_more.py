"""Builds src/stotra-more.js: texts a practitioner often looks for that the site lacked.

  narayana-kavacham   Bhagavata Purana 6.8 (whole chapter)      sa.wikisource, checked verse by verse against GRETIL (bhp, Stiehl)
  gajendra-moksha     Bhagavata Purana 8.3 (whole chapter)      sa.wikisource, checked verse by verse against GRETIL
  devi-kavacham       Devi Kavacham (Durga Saptashati anga)     sa.wikisource 'देव्याः कवचम्', typing errors corrected where the
                                                                second Wikisource text 'चण्डीकवचम्' (another recension) agrees
  mahalakshmi-ashtakam  'Namastestu mahamaye' (Indra)           two Wikisource transcriptions, merged reading by reading
  argala-stotram, keelaka-stotram, siddha-kunjika-stotram       one Wikisource transcription each: marked 'wikisource-raw'
                                                                (verse count checked, not proof-read word by word); only
                                                                certain spelling slips are fixed (listed below)
Usage: python3 -I build_stotra_more.py <dir with the Wikisource JSON pages> <out src/stotra-more.js>
The comparison texts are read only to find errors; nothing is copied from GRETIL.
"""
import json, re, sys, os, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from witness import poem_text

RAW = sys.argv[1] if len(sys.argv) > 1 else "."
def page(fn): return json.load(open(os.path.join(RAW, fn), encoding="utf-8"))
D2A = str.maketrans("०१२३४५६७८९", "0123456789")
SPEAKER = re.compile(r"^\S*(?:\s\S+)?\s?(?:उवाच|रुवाच|वाच)\s*[।॥]?$")

def fmt(lines):
    """lines of one verse -> site format: half-verses end with ' ।', the last with ' ॥' (the reader adds the number)"""
    ls = [re.sub(r"[\s।॥|!]+$", "", re.sub(r"\s+", " ", l)).strip() for l in lines if l.strip()]
    return "\n".join(l + (" ॥" if i == len(ls) - 1 else " ।") for i, l in enumerate(ls))

def bhagavata(fn, joins=()):
    """Wikisource Bhagavata chapter: verses end with a bare number; speaker lines become 'sp'"""
    d = page(fn); t = poem_text(d["text"])
    t = re.sub(r"^\s*अथ \S+ऽध्यायः\s*।\s*\n", "", t)
    parts = re.split(r"\s*([०-९]+)\s*[।॥!]*\s*\n", t + "\n")
    V, last_sp = [], None
    for i in range(1, len(parts), 2):
        n = int(parts[i].translate(D2A)); body = parts[i - 1]
        lines, sp = [], None
        for l in body.split("\n"):
            l = l.strip()
            if not l: continue
            if SPEAKER.match(l) and len(l) < 30: sp = re.sub(r"\s*[।॥]$", "", l); continue
            lines.append(l)
        if n in joins:   # four short lines -> two half-verses
            lines = [lines[0] + " " + lines[1], lines[2] + " " + lines[3]]
        v = {"k": "shloka", "x": fmt(lines)}
        if sp: v["sp"] = sp
        if len(V) + 1 != n: raise SystemExit(f"{fn}: verse {n} out of order")
        V.append(v)
    return V, d["revid"]

def numbered(fn, start_after=None, phala_from=None):
    """Wikisource stotra with ॥N॥ numbers"""
    d = page(fn); t = poem_text(d["text"]).replace("।।", "॥").replace("||", "॥")
    if start_after: t = t[t.index(start_after) + len(start_after):]
    parts = re.split(r"(॥\s*[०-९0-9]+\s*॥)", t)
    V, buf = [], ""
    for p in parts:
        m = re.fullmatch(r"॥\s*([०-९0-9]+)\s*॥", p)
        if not m: buf += p; continue
        lines, sp = [], None
        for l in buf.split("\n"):
            l = l.strip("  ")
            if not l or l.startswith("इति") or l.startswith("॥"): continue
            if SPEAKER.match(l) and len(l) < 30: sp = re.sub(r"\s*[।॥]$", "", l); continue
            lines.append(l)
        v = {"k": "shloka", "x": fmt(lines)}
        if sp: v["sp"] = sp
        V.append(v); buf = ""
    return V, d["revid"]

def fix(V, fixes, name):
    for n, a, b in fixes:
        x = V[n - 1]["x"]
        if a not in x: raise SystemExit(f"{name} {n}: {a!r} not found in {x!r}")
        V[n - 1]["x"] = x.replace(a, b)
    return V

# ---------------------------------------------------------------- Bhagavata
NK, nk_rev = bhagavata("श्रीमद्भागवतपुराणम्_स्कन्धः ६_अध्यायः ८.json")
NK = fix(NK, [(6, "पूर्व्यादॐकारादीनि", "पूर्व्यादोंकारादीनि"),   # GRETIL ānupūrvyād oṃkārādīni; Wikisource has the ॐ sign
              (12, "पतगेन्द्र पृष्ठे", "पतगेन्द्रपृष्ठे"), (12, "दरारिचर्मासिगदेषुचाप पाशान्", "दरारिचर्मासिगदेषुचापपाशान्"),
              (20, "विष्णुररीन्द्र पाणिः", "विष्णुररीन्द्रपाणिः"), (30, "बुद्धीन्द्रि यमनःप्राणान्", "बुद्धीन्द्रियमनःप्राणान्")], "narayana-kavacham")
GM, gm_rev = bhagavata("श्रीमद्भागवतपुराणम्_स्कन्धः ८_अध्यायः ३.json", joins=(30, 31, 32, 33))
# verses 30-33 of 8.3 are written on four lines each; repair the joins the line breaks left behind
for v in GM[29:33]:
    v["x"] = v["x"].replace("समुह्यमानश्। चक्रायुधो", "समुह्यमानश्चक्रायुधो").replace("समुह्यमानश् चक्रायुधो", "समुह्यमानश्चक्रायुधो")
    v["x"] = v["x"].replace("गजेन्द्र ः", "गजेन्द्रः").replace("। ", " ").replace("  ", " ")
GM = fix(GM, [(20, "आनन्दसमुद्र मग्नाः", "आनन्दसमुद्रमग्नाः"), (28, "कदिन्द्रि याणामनवाप्यवर्त्मने", "कदिन्द्रियाणामनवाप्यवर्त्मने")], "gajendra-moksha")   # GRETIL
GM[29]["sp"] = "श्रीशुक उवाच"   # GRETIL has the speaker line before 8.3.30; the Wikisource page omits it

# ---------------------------------------------------------------- Devi Kavacham
DK, dk_rev = numbered("देव्याः कवचम्.json", start_after="ॐ नमश्चण्डिकायै ॥")
DK = fix(DK, [
    (4, "पच्चमं", "पञ्चमं"), (11, "ब्राहमी", "ब्राह्मी"), (17, "शत्रुणां", "शत्रूणां"),
    (17, "भयवर्द्धिनि", "भयवर्धिनि"), (20, "पृष्टतः", "पृष्ठतः"), (24, "जिव्हायां", "जिह्वायां"), (25, "दन्तान रक्षतु", "दन्तान् रक्षतु"),
    (27, "खङ्गिनी", "खड्गिनी"), (38, "रुपे च", "रूपे च"), (38, "सत्वं", "सत्त्वं"), (40, "पुत्रान रक्षेन्", "पुत्रान् रक्षेन्"),
    (44, "पुमान ॥", "पुमान् ॥"), (45, "पुमान ॥", "पुमान् ॥"), (48, "जङगमं", "जङ्गमं"), (49, "खेचराश्वैव", "खेचराश्चैव"), (53, "वर्द्धते", "वर्धते"),
    (56, "मोदते ॥ॐ", "मोदते"),
    (9, "गजसमारुढा", "गजसमारूढा"), (11, "हंससमारुढा", "हंससमारूढा"),   # आरूढ: both transcriptions have the short u
], "devi-kavacham")
DK[0]["sp"] = "मार्कण्डेय उवाच"; DK[1]["sp"] = "ब्रह्मोवाच"
DK.insert(0, {"k": "dhyana", "x": "ॐ अस्य श्रीचण्डीकवचस्य ब्रह्मा ऋषिः अनुष्टुप् छन्दः चामुण्डा देवता अङ्गन्यासोक्तमातरो बीजम् दिग्बन्धदेवतास्तत्त्वम्\nश्रीजगदम्बाप्रीत्यर्थे सप्तशतीपाठाङ्गत्वेन जपे विनियोगः ॥\nॐ नमश्चण्डिकायै ॥"})

# ---------------------------------------------------------------- Mahalakshmi Ashtakam (two transcriptions merged)
MLA = [
 "नमस्तेऽस्तु महामाये श्रीपीठे सुरपूजिते ।\nशङ्खचक्रगदाहस्ते महालक्ष्मि नमोऽस्तु ते ॥",
 "नमस्ते गरुडारूढे कोलासुरभयङ्करि ।\nसर्वपापहरे देवि महालक्ष्मि नमोऽस्तु ते ॥",
 "सर्वज्ञे सर्ववरदे सर्वदुष्टभयङ्करि ।\nसर्वदुःखहरे देवि महालक्ष्मि नमोऽस्तु ते ॥",
 "सिद्धिबुद्धिप्रदे देवि भुक्तिमुक्तिप्रदायिनि ।\nमन्त्रमूर्ते सदा देवि महालक्ष्मि नमोऽस्तु ते ॥",
 "आद्यन्तरहिते देवि आद्यशक्ति महेश्वरि ।\nयोगजे योगसम्भूते महालक्ष्मि नमोऽस्तु ते ॥",
 "स्थूलसूक्ष्ममहारौद्रे महाशक्ति महोदरे ।\nमहापापहरे देवि महालक्ष्मि नमोऽस्तु ते ॥",
 "पद्मासनस्थिते देवि परब्रह्मस्वरूपिणि ।\nपरमेशि जगन्मातर्महालक्ष्मि नमोऽस्तु ते ॥",
 "श्वेताम्बरधरे देवि नानालङ्कारभूषिते ।\nजगत्स्थिते जगन्मातर्महालक्ष्मि नमोऽस्तु ते ॥",
 "महालक्ष्म्यष्टकं स्तोत्रं यः पठेद्भक्तिमान्नरः ।\nसर्वसिद्धिमवाप्नोति राज्यं प्राप्नोति सर्वदा ॥",
 "एककाले पठेन्नित्यं महापापविनाशनम् ।\nद्विकालं यः पठेन्नित्यं धनधान्यसमन्वितः ॥",
 "त्रिकालं यः पठेन्नित्यं महाशत्रुविनाशनम् ।\nमहालक्ष्मीर्भवेन्नित्यं प्रसन्ना वरदा शुभा ॥",
]
ML = [{"k": "shloka" if i < 8 else "phala", "x": x} for i, x in enumerate(MLA)]
ML[0]["sp"] = "इन्द्र उवाच"
ml_revs = (page("श्रीमहालक्ष्म्यष्टकम्.json")["revid"], page("श्रीमहालक्ष्मी अष्टकं.json")["revid"])

# ---------------------------------------------------------------- single-witness texts (raw)
AR, ar_rev = numbered("अर्गलास्तोत्रम्.json", start_after="ॐ नमश्वण्डिकायै")
AR = fix(AR, [(20, "चतुर्वक्त्रसंसुते", "चतुर्वक्त्रसंस्तुते")], "argala")
AR[0]["sp"] = "मार्कण्डेय उवाच"
AR[-1]["k"] = "phala"
KL, kl_rev = numbered("कीलकस्तोत्रम्.json", start_after="ॐ नमश्चण्डिकायै ॥")
KL = fix(KL, [(4, "किच्ञिदपि", "किञ्चिदपि"), (10, "क्कापीह", "क्वापीह"), (12, "यत्किच्चिद्", "यत्किञ्चिद्"), (12, "तत्तप्रसादेन", "तत्प्रसादेन"),
              (8, "इत्थंरुपेण", "इत्थंरूपेण"), (14, "शत्रुहानिःपरो", "शत्रुहानिः परो")], "keelaka")
KL[0]["sp"] = "मार्कण्डेय उवाच"

def kunjika():
    d = page("सिद्धकुञ्चिकास्तोत्रम्.json"); t = poem_text(d["text"])
    t = t[t.index("शिव उवाच") + len("शिव उवाच"):t.index("इति श्रीरुद्रयामले")]
    blocks = [b.strip() for b in re.split(r"\n\s*\n", t) if b.strip()]
    V = []
    for b in blocks:
        if b in ("सिद्धकुञ्चिकास्तोत्रम्",) or b.startswith("॥ इतिमन्त्रः"): continue
        if b == "अथ मन्त्रः": continue
        lines = [l.strip() for l in b.split("\n") if l.strip()]
        V.append({"k": "shloka", "x": fmt(lines)})
    return V, d["revid"]
KU, ku_rev = kunjika()
# certain slips only (grammar): शृणु, प्रवक्ष्यामि, येन
KU = fix(KU, [(1, "श्रुणु देवि प्रवक्षामि", "शृणु देवि प्रवक्ष्यामि"), (1, "ये न मन्त्रप्रभावेण", "येन मन्त्रप्रभावेण")], "kunjika")
KU[0]["sp"] = "शिव उवाच"
for v in KU:
    if v["x"].startswith("ॐ ऐं ह्रीं"): v["k"] = "dhyana"   # the mantra itself
KU[-1]["k"] = "phala"

T = []
def text(id, kind, god, en, hi, about_en, about_hi, V, src, book=None, poet=None):
    t = {"id": id, "kind": kind, "god": god, "t": {"en": en, "hi": hi}, "about": {"en": about_en, "hi": about_hi}, "v": V,
         "refrain": None, "src": src, "lang": "sa"}
    if poet: t["poet"] = poet
    T.append((t, book))

text("narayana-kavacham", "paath", "vishnu", "Narayana Kavacham", "नारायण कवच",
 "The “armour of Narayana” from the Bhagavata Purana (6.8, all 42 verses). Vishvarupa teaches it to Indra: after nyasa with the eight- and twelve-syllable mantras, the reciter asks Vishnu in each of his forms, weapons and hours of the day to guard him on every side. Indra wore it to defeat the asuras; verses 37–42 tell its merit and the story of the brahmin Kaushika.",
 "श्रीमद्भागवत (६.८, पूरे ४२ श्लोक) का “नारायण कवच”। विश्वरूप इसे इन्द्र को सिखाते हैं: अष्टाक्षर और द्वादशाक्षर मन्त्रों से न्यास के बाद साधक विष्णु के हर अवतार, हर आयुध और दिन के हर पहर से अपनी सब ओर से रक्षा माँगता है। इसी को धारण कर इन्द्र ने असुरों को जीता; श्लोक ३७–४२ में इसकी महिमा और ब्राह्मण कौशिक की कथा है।",
 NK, "wikisource", "bhagavata")
text("gajendra-moksha", "paath", "vishnu", "Gajendra Moksha (Gajendra Stuti)", "गजेन्द्र मोक्ष (गजेन्द्र स्तुति)",
 "Bhagavata Purana 8.3, all 33 verses. Gajendra, king of elephants, caught by a crocodile in a lake, prays to the Supreme who has no name or form but takes them for the world’s sake (verses 2–29). Hari comes on Garuda, cuts the crocodile’s jaws with his discus and frees him (30–33). Many read it in times of trouble (popular practice).",
 "श्रीमद्भागवत ८.३, पूरे ३३ श्लोक। सरोवर में ग्राह से पकड़े गए गजराज गजेन्द्र उस परमात्मा की स्तुति करते हैं जिसका कोई नाम-रूप नहीं, फिर भी जो संसार के लिए उन्हें धारण करता है (श्लोक २–२९)। श्रीहरि गरुड़ पर आकर चक्र से ग्राह का मुख चीरते हैं और गजेन्द्र को छुड़ाते हैं (३०–३३)। संकट के समय इसका पाठ करने की प्रचलित परम्परा है।",
 GM, "wikisource", "bhagavata")
text("devi-kavacham", "paath", "durga", "Devi Kavacham (Chandi Kavach)", "देवी कवच (चण्डी कवच)",
 "The “armour of the Goddess”, read before the Durga Saptashati (Devi Mahatmya). Brahma tells Markandeya the nine Durgas (Shailaputri to Siddhidatri), the mothers on their mounts, and which goddess guards each direction and each part of the body; the last verses give the merit of wearing it. Recited with the Argala and Keelaka stotras.",
 "दुर्गा सप्तशती (देवी माहात्म्य) से पहले पढ़ा जानेवाला “देवी का कवच”। ब्रह्माजी मार्कण्डेय को नवदुर्गाएँ (शैलपुत्री से सिद्धिदात्री), अपने वाहनों पर मातृकाएँ, और कौन देवी किस दिशा व शरीर के किस अंग की रक्षा करती है, बताते हैं; अन्तिम श्लोकों में कवच धारण का फल है। अर्गला और कीलक स्तोत्र के साथ पढ़ा जाता है।",
 DK, "wikisource", "saptashati-angas")
text("argala-stotram", "stotra", "durga", "Argala Stotram", "अर्गला स्तोत्र",
 "Twenty-six verses to Chandika, each asking “give form, give victory, give glory, destroy enemies” (rupam dehi jayam dehi yasho dehi dvisho jahi), recalling her victories over Madhu-Kaitabha, Mahisha, Dhumralochana, Chanda-Munda, Raktabija and Shumbha-Nishumbha. Read before the Durga Saptashati; the last verse says so.",
 "चण्डिका के छब्बीस श्लोक, हर एक में प्रार्थना है “रूपं देहि जयं देहि यशो देहि द्विषो जहि”, और मधु-कैटभ, महिष, धूम्रलोचन, चण्ड-मुण्ड, रक्तबीज, शुम्भ-निशुम्भ पर उनकी विजय का स्मरण है। दुर्गा सप्तशती से पहले पढ़ा जाता है, जैसा अन्तिम श्लोक कहता है।",
 AR, "wikisource-raw", "saptashati-angas")
text("keelaka-stotram", "stotra", "durga", "Keelaka Stotram", "कीलक स्तोत्र",
 "Fourteen verses, spoken by Markandeya, on the “keelaka” (pin) with which Shiva is said to have locked the Saptashati so that it bears fruit only for those who recite it in the right way, and on reciting it to “unpin” the text. Read before the Durga Saptashati.",
 "मार्कण्डेय द्वारा कहे चौदह श्लोक, उस “कीलक” (कील) के बारे में जिससे शिवजी ने सप्तशती को कीलित किया कहा जाता है, ताकि वह विधिपूर्वक पाठ करनेवाले को ही फल दे, और उसे निष्कीलित करने के पाठ के बारे में। दुर्गा सप्तशती से पहले पढ़ा जाता है।",
 KL, "wikisource-raw", "saptashati-angas")
text("siddha-kunjika-stotram", "stotra", "durga", "Siddha Kunjika Stotram", "सिद्ध कुञ्जिका स्तोत्र",
 "A short hymn that Shiva tells Parvati, from the Rudrayamala (Gauri Tantra) according to its closing line. It says that reciting it alone brings the fruit of reading the whole Durga Saptashati, and contains the navarna mantra and other bija syllables. Traditionally given only to initiates (the text itself says so).",
 "शिवजी द्वारा पार्वती को बताया गया छोटा स्तोत्र, अन्तिम पंक्ति के अनुसार रुद्रयामल (गौरी तन्त्र) से। इसके अनुसार केवल इसी के पाठ से पूरी दुर्गा सप्तशती का फल मिलता है; इसमें नवार्ण मन्त्र और अन्य बीजाक्षर हैं। परम्परा से यह दीक्षित साधकों को ही दिया जाता है (स्तोत्र स्वयं यह कहता है)।",
 KU, "wikisource-raw", "saptashati-angas")
text("mahalakshmi-ashtakam", "stotra", "lakshmi", "Mahalakshmi Ashtakam", "महालक्ष्मी अष्टकम्",
 "“Namaste’stu mahamaye…”: eight verses to Mahalakshmi, spoken by Indra (as the closing line says), each ending “Mahalakshmi, salutations to you”, followed by three verses on reciting it once, twice or three times a day. Often read on Fridays and at Diwali (popular practice).",
 "“नमस्तेऽस्तु महामाये…”: इन्द्र द्वारा कही (जैसा अन्तिम पंक्ति बताती है) महालक्ष्मी की आठ श्लोकों की स्तुति, हर श्लोक “महालक्ष्मि नमोऽस्तु ते” पर समाप्त, और फिर दिन में एक, दो या तीन बार पाठ के फल के तीन श्लोक। शुक्रवार और दीपावली पर इसका पाठ प्रचलित है।",
 ML, "wikisource", None)

SOURCES = {
 "narayana-kavacham": {"url": "https://sa.wikisource.org/wiki/श्रीमद्भागवतपुराणम्/स्कन्धः_६/अध्यायः_८", "revid": nk_rev, "check": "GRETIL sa_bhAgavatapurANa (Ulrich Stiehl), 6.8.1-42"},
 "gajendra-moksha": {"url": "https://sa.wikisource.org/wiki/श्रीमद्भागवतपुराणम्/स्कन्धः_८/अध्यायः_३", "revid": gm_rev, "check": "GRETIL sa_bhAgavatapurANa (Ulrich Stiehl), 8.3.1-33"},
 "devi-kavacham": {"url": "https://sa.wikisource.org/wiki/देव्याः_कवचम्", "revid": dk_rev, "check": "https://sa.wikisource.org/wiki/चण्डीकवचम् (revid 207188, another recension)"},
 "argala-stotram": {"url": "https://sa.wikisource.org/wiki/अर्गलास्तोत्रम्", "revid": ar_rev},
 "keelaka-stotram": {"url": "https://sa.wikisource.org/wiki/कीलकस्तोत्रम्", "revid": kl_rev},
 "siddha-kunjika-stotram": {"url": "https://sa.wikisource.org/wiki/सिद्धकुञ्चिकास्तोत्रम्", "revid": ku_rev},
 "mahalakshmi-ashtakam": {"url": "https://sa.wikisource.org/wiki/श्रीमहालक्ष्म्यष्टकम्", "revid": ml_revs[0], "check": f"https://sa.wikisource.org/wiki/श्रीमहालक्ष्मी_अष्टकं (revid {ml_revs[1]})"},
}

if __name__ == "__main__":
    out = sys.argv[2]
    js = ["/* More texts (Bhagavata kavacha and stuti, Durga Saptashati angas, Mahalakshmi Ashtakam). Generated by tools/stotra/build_stotra_more.py\n"
          "   from Sanskrit Wikisource; sources and revisions: tools/stotra/sources.json. */"]
    js.append("window.TEXTS.push(\n" + ",\n".join(json.dumps(t, ensure_ascii=False, indent=0) for t, b in T) + ");")
    NEWBOOK = {"id": "saptashati-angas", "t": {"en": "Hymns read with the Durga Saptashati", "hi": "दुर्गा सप्तशती के साथ पढ़े जानेवाले स्तोत्र"},
     "era": {"en": "Later than the Devi Mahatmya; sources vary", "hi": "देवी माहात्म्य से बाद के; स्रोत भिन्न-भिन्न"},
     "about": {"en": "The Devi Kavacham, Argala and Keelaka stotras are read before the thirteen chapters of the Devi Mahatmya in the Durga Saptashati paath, and the Siddha Kunjika Stotram (from the Rudrayamala, by its own closing line) is read with it. They are not part of the Markandeya Purana chapters themselves.",
               "hi": "दुर्गा सप्तशती के पाठ में देवी माहात्म्य के तेरह अध्यायों से पहले देवी कवच, अर्गला और कीलक स्तोत्र पढ़े जाते हैं, और सिद्ध कुञ्जिका स्तोत्र (अपनी अन्तिम पंक्ति के अनुसार रुद्रयामल से) भी साथ पढ़ा जाता है। ये स्वयं मार्कण्डेय पुराण के अध्यायों का भाग नहीं हैं।"},
     "texts": []}
    books = {}
    for t, b in T:
        if b: books.setdefault(b, []).append(t["id"])
    js.append("(function () { var nb = " + json.dumps(NEWBOOK, ensure_ascii=False) + ";\n"
              "  var B = window.BOOKS || [], i = B.findIndex(function (b) { return b.id === \"devi-mahatmya\"; });\n"
              "  if (!B.some(function (b) { return b.id === nb.id; })) B.splice(i < 0 ? B.length : i + 1, 0, nb); })();")
    js.append("(function () { var add = " + json.dumps(books, ensure_ascii=False) + ";\n"
              "  (window.BOOKS || []).forEach(function (b) { (add[b.id] || []).forEach(function (id) { b.texts = b.texts || []; if (b.texts.indexOf(id) < 0) b.texts.push(id); }); }); })();")
    open(out, "w", encoding="utf-8").write("\n".join(js) + "\n")
    json.dump(SOURCES, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "sources.json"), "w"), ensure_ascii=False, indent=1)
    for t, b in T: print(t["id"], len(t["v"]), t["src"])
