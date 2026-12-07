#!/usr/bin/env python3 -I
"""Builds src/stotra-acharya.js (round 3): hymns of Adi Shankaracharya and other acharyas / poet-saints, from Sanskrit/Hindi Wikisource.
Usage: python3 -I build_stotra_acharya.py <pages dir written by fetch_parse.py> <out src/stotra-acharya.js>
Every correction made to a transcription is declared with T.fix(verse, old, new, cause); proof() then diffs every final verse against the
source lines and fails on any word-level difference that is not declared. Comparison witnesses are read only to find errors."""
import sys, os, re, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
PAGES = sys.argv[1]; OUT = sys.argv[2]
def L(en, hi): return {"en": en, "hi": hi}
TEXTS = []; REPORT = {}

def body(title, start, wiki="sa", end=None, drop=lambda l: False):
    rec = load(PAGES, wiki, title); t = page_text(rec)
    i = t.index(start) + len(start); t = t[i:]
    if end: t = t[:t.index(end)]
    V, rest = verses_by_marker(t)
    V = [[l for l in lines if l != "॥" and not drop(l)] for n, lines in V]
    return [v for v in V if v], rest, rec["revid"], [n for n, lines in verses_by_marker(t)[0]]

ED1910 = ("a 1910 printed edition, 'Shankaracharya-viracitani Stotrani, Prathamo Bhagah' (the Wikisource index of that title)",
          "१९१० का मुद्रित संस्करण, ‘शङ्कराचार्यविरचितानि स्तोत्राणि (प्रथमः भागः)’ (इसी नाम का विकिस्रोत अनुक्रम)")
SHANKARA = L("Adi Shankaracharya (traditional attribution, 8th c.)", "आदि शंकराचार्य (परम्परा से, आठवीं शताब्दी)")
LIC = "CC BY-SA 4.0 (transcription); the work is public domain"
def wsrc(title, rev, en_extra, hi_extra, hi_title=None, pages=None):
    return {"en": "Sanskrit Wikisource, ‘%s’, revision %s%s" % (title, rev, en_extra),
            "hi": "संस्कृत विकिस्रोत, ‘%s’, संशोधन %s%s" % (hi_title or title, dn(rev), hi_extra),
            "url": wsurl(title, rev), "lic": LIC}
def wchk(title, rev, en, hi, hi_title=None):
    return {"en": "Sanskrit Wikisource, ‘%s’, revision %s: %s" % (title, rev, en), "hi": "संस्कृत विकिस्रोत, ‘%s’, संशोधन %s: %s" % (hi_title or title, dn(rev), hi), "url": wsurl(title, rev)}

def record(T, kind, god, form, en, hi, about, credit, tags, lang="sa", src="wikisource", refrain=None):
    v = []
    for i in range(len(T.V)): v.append({"k": "shloka", "x": T.x(i)})
    r = {"id": T.id, "kind": kind, "god": god}
    if form: r["form"] = form
    r.update({"t": L(en, hi), "about": about, "v": v, "refrain": refrain, "lang": lang, "src": src, "tags": tags, "credit": credit})
    return r

# ------------------------------------------------------------------ Soundarya Lahari
def soundarya():
    V, rest, rev, nums = body("सौन्दर्यलहरी", "॥ सौन्दर्यलहरी")
    assert len(V) == 100, len(V)
    T = Text("soundarya-lahari").load(V)
    for n, o, nw, c in [
      (5, "महताम", "महताम्", "m"), (12, "गिरिशसायुज्यपदवीम", "गिरिशसायुज्यपदवीम्", "m"), (14, "पादाम्बुजयुगम", "पादाम्बुजयुगम्", "m"),
      (21, "कलाम", "कलाम्", "m"), (22, "मुकुन्दब्रह्मेन्द्रस्फुटमकुटनीराजितपदाम", "मुकुन्दब्रह्मेन्द्रस्फुटमकुटनीराजितपदाम्", "m"),
      (30, "नीराजनविधिम", "नीराजनविधिम्", "m"), (35, "परम", "परम्", "m"), (37, "शिवसमानव्यवसिताम", "शिवसमानव्यवसिताम्", "m"),
      (40, "त्रिभुवनम", "त्रिभुवनम्", "m"), (44, "नवीनार्ककिरणम", "नवीनार्ककिरणम्", "m"), (58, "कुसुमशरकोदण्डकुतुकम", "कुसुमशरकोदण्डकुतुकम्", "m"),
      (61, "फलमस्माकमुचितम", "फलमस्माकमुचितम्", "m"), (74, "हारलतिकाम", "हारलतिकाम्", "m"),
      (6, "पौंष्पं", "पौष्पं", "l"), (13, "कुचकलशविस्रस्तसिचया", "कुचकलशविस्रस्तसिचयाः", "v"), (13, "विगलितदुकूला", "विगलितदुकूलाः", "v"),
      (17, "मह्तां", "महतां", "l"), (26, "विरिश्चिः", "विरिञ्चिः", "l"), (43, "सहजमुपलब्धं", "सहजमुपलब्धुं", "l"), (46, "तब", "तव", "l"),
      (57, "द्राधीयस्या", "द्राघीयस्या", "l"), (58, "श्रवणपथमुल्लङ्घय", "श्रवणपथमुल्लङ्घ्य", "l"), (59, "सुखमिदं", "मुखमिदं", "l"),
      (61, "असौं", "असौ", "l"), (78, "सिद्धेगिरिशनयनानां", "सिद्धेर्गिरिशनयनानां", "l"), (80, "वलग्रं", "वलग्नं", "l"),
      (81, "लधुत्वं", "लघुत्वं", "l"), (83, "द्विगुणशरगभौ", "द्विगुणशरगर्भौ", "l"), (83, "यदग्ने", "यदग्रे", "l"),
      (96, "कुचाभ्यामासङ्ग्ः", "कुचाभ्यामासङ्गः", "l")]:
        T.fix(n, o, nw, {"m": "missing virama at word end", "v": "visarga missing", "l": "letter slip"}[c])
    return T, rev

# ------------------------------------------------------------------ Shivananda Lahari
def shivananda():
    V, rest, rev, nums = body("शिवानन्दलहरी", "॥ शिवानन्दलहरी", drop=lambda l: l.startswith("S.S"))
    k = [i for i, v in enumerate(V) if len(v) == 8]; assert len(k) == 1
    V[k[0]:k[0] + 1] = [V[k[0]][:4], V[k[0]][4:]]          # printed verses 98 and 99 run together: 98 has no number in the transcription
    end = rest.index("इति श्रीमत्परमहंसपरिव्राजकाचार्यस्य")
    V.append(rest[:end])                                      # verse 100 also has no number in the transcription
    assert len(V) == 100 and all(len(v) == 4 for v in V), (len(V), [len(v) for v in V if len(v) != 4])
    T = Text("shivananda-lahari").load(V)
    for n, o, nw, c in [
      (11, "हॄत्पद्मं", "हृत्पद्मं", "l"), (28, "चराचरात्मकंतनुध्याने", "चराचरात्मकतनुध्याने", "l"), (37, "आम्नयाम्बुधिमादरेण", "आम्नायाम्बुधिमादरेण", "l"),
      (37, "सुमनःसंधाः", "सुमनःसङ्घाः", "l"), (41, "जिह्वाचित्तशिरोङ्घ्रिहस्तनयनॢश्रोत्रैरहं", "जिह्वाचित्तशिरोङ्घ्रिहस्तनयनश्रोत्रैरहं", "l"),
      (47, "शुंभुध्यानवसन्तसङ्गिनि", "शंभुध्यानवसन्तसङ्गिनि", "l"), (48, "शुंभुध्यानसरोवरं", "शंभुध्यानसरोवरं", "l"),
      (49, "स्थैयौपघ्ननमुपेत्य", "स्थैर्योपघ्नमुपेत्य", "l"), (82, "कृतावांस्त्वद्देहभागो", "कृतवांस्त्वद्देहभागो", "l"),
      (90, "सदाशिवंनमामि", "सदाशिवं नमामि", "s"), (97, "परम स्थाणु पदं", "परमं स्थाणुपदं", "l")]:
        T.fix(n, o, nw, {"l": "letter slip", "s": "word spacing"}[c])
    return T, rev

# ------------------------------------------------------------------ Dashashloki
def dashashloki():
    V, rest, rev, nums = body("दशश्लोकीस्तुतिः", "॥ दशश्लोकीस्तुतिः")
    assert len(V) == 10, len(V)
    T = Text("dashashloki-stuti").load(V)
    T.fix(7, "संपूज्यासुरसंहतिऺ", "संपूज्यासुरसंहतिं", "stray sign for anusvara") if False else None
    return T, rev

# ------------------------------------------------------------------ Narmadashtakam (1910 print, compared with a second transcription)
def narmada():
    V, rest, rev, nums = body("नर्मदाष्टकम् (मूलसहितम्)", "॥ नर्मदाष्टकम् ॥")
    assert len(V) == 9 and nums == list(range(1, 10)), nums
    T = Text("narmadashtakam").load(V)
    T.fix(6, "त्वदीयपादपकजं", "त्वदीयपादपङ्कजं", "letter slip"); T.fix(9, "यन्ति", "यान्ति", "letter slip")
    return T, rev

# ------------------------------------------------------------------ Yamunashtakam, two hymns that the 1910 print ascribes to Shankara
def yamuna_murari():
    V, rest, rev, nums = body("यमुनाष्टकम् (मुरारिकायकालिमा)", "॥ यमुनाष्टकम् ॥")
    assert len(V) == 8 and nums == list(range(1, 9)), nums
    return Text("yamunashtakam-murarikaya").load(V), rev
def yamuna_kripa():
    V, rest, rev, nums = body("यमुनाष्टकम् (कृपापारावारा)", "॥ यमुनाष्टकम् ॥")
    assert len(V) == 9 and nums == list(range(1, 10)), nums
    return Text("yamunashtakam-kripaparavara").load(V), rev

# ------------------------------------------------------------------ Shikshashtakam (Chaitanya)
def shiksha():
    rec = load(PAGES, "sa", "शिक्षाष्टकम्"); t = page_text(rec)
    t = t.split("\n", 1)[1]                      # drop the 'composer' line
    V, rest = verses_by_marker(t)
    nums = [n for n, l in V]; V = [l for n, l in V]
    assert nums == list(range(1, 9)) and not rest, (nums, rest)
    T = Text("shikshashtakam").load(V)
    return T, rec["revid"]

# ------------------------------------------------------------------ Kashi Panchakam (clean transcription as base; the 1910 OCR text read only to compare)
def kashi():
    rec = load(PAGES, "sa", "काशीपञ्चकम्"); t = page_text(rec).replace("..", "॥").replace(" .", " ।")
    t = t[:t.index("शङ्कराचार्य")] if t.rstrip().endswith("शङ्कराचार्य") else t
    V, rest = verses_by_marker(t)
    nums = [n for n, l in V]; V = [l for n, l in V]
    assert nums == [1, 2, 3, 4, 5] and not [r for r in rest if r.strip()], (nums, rest)
    return Text("kashi-panchakam").load(V), rec["revid"]

# ------------------------------------------------------------------ Gangashtakam attributed to Valmiki
def ganga_valmiki():
    rec = load(PAGES, "sa", "गङ्गाष्टकम्"); t = page_text(rec)
    i = t.index("अथ श्रीमद्वामीकिविरचितं गङ्गाष्टकम् ॥") + len("अथ श्रीमद्वामीकिविरचितं गङ्गाष्टकम् ॥")
    V, rest = verses_by_marker(t[i:])
    nums = [n for n, l in V]; V = [l for n, l in V]
    assert nums == list(range(1, 10)), nums
    T = Text("gangashtakam-valmiki").load(V)
    return T, rec["revid"]

# ------------------------------------------------------------------ Ganga Stotram 'Devi sureshvari bhagavati Gange'
def ganga_stotra():
    rec = load(PAGES, "sa", "गङ्गास्तोत्रम्"); t = page_text(rec)
    t = t[t.index("श्रीगङ्गास्तोत्रम्") + len("श्रीगङ्गास्तोत्रम्"):].lstrip(" |")
    V, rest = verses_by_marker(t)
    nums = [n for n, l in V]; V = [l for n, l in V]
    assert nums == list(range(1, 15)), nums
    T = Text("ganga-stotram-shankara").load(V)
    return T, rec["revid"]

# ------------------------------------------------------------------ Hastamalaka Stotram
def hastamalaka():
    rec = load(PAGES, "sa", "हस्तामलकस्तोत्रम्"); t = page_text(rec)
    t = t.replace("।।", "॥")
    i = t.index("हस्तामलक स्तोत्रम"); t = t[i:].split("\n", 1)[1]
    V, rest = verses_by_marker(t)
    nums = [n for n, l in V]; V = [[x for x in l if x != "हस्तामलक उवाच ।"] for n, l in V]
    return nums, V, rest, rec["revid"]

# ------------------------------------------------------------------ Gangashtakam attributed to Kalidasa
def ganga_kalidasa():
    rec = load(PAGES, "sa", "गङ्गाष्टकम् (कालिदासकृतम्)"); t = page_text(rec)
    t = t[t.index("श्रीगणेशाय नमः ॥") + len("श्रीगणेशाय नमः ॥"):]
    V, rest = verses_by_marker(t)
    return [n for n, l in V], [l for n, l in V], rest, rec["revid"]

# ================================================================== assembly: records + credits
IDX1910 = "शङ्कराचार्यविरचितानि स्तोत्राणि (प्रथमः भागः)"
ED_1910 = L("a 1910 printed edition of Shankaracharya's collected stotras, part 1 (Wikisource index ‘%s’; the index names no publisher and is marked ‘OCR’, i.e. not proof-read there)" % IDX1910,
            "शंकराचार्य के स्तोत्रों के संग्रह का १९१० का मुद्रित संस्करण, भाग १ (विकिस्रोत अनुक्रम ‘%s’; अनुक्रम में प्रकाशक का नाम नहीं है और वह मशीनी पहचान (ओसीआर) की अवस्था में है, यानी वहाँ अभी शुद्धिपाठ नहीं हुआ)" % IDX1910)
def src1910(title, rev, hi_title=None):
    return wsrc(title, rev, ", transcribed from the 1910 print", ", १९१० के मुद्रित संस्करण से लिपिबद्ध", hi_title)
def causes(T):
    c = {}
    for n, o, nw, cause in T.fixes: c[cause] = c.get(cause, 0) + 1
    return c
def auto_en(T):
    s = []
    if T.auto["colon"]: s.append("%d ASCII colons used for visarga were converted" % T.auto["colon"])
    if T.auto["hyphen"]: s.append("%d line-end or compound hyphens were joined" % T.auto["hyphen"])
    if T.auto.get("stray_sign"): s.append("%d stray signs standing for anusvara were converted" % T.auto["stray_sign"])
    return ("; ".join(s) + ". ") if s else ""
def auto_hi(T):
    s = []
    if T.auto["colon"]: s.append("विसर्ग के लिए लगे %s सामान्य कोलन बदले गए" % dn(T.auto["colon"]))
    if T.auto["hyphen"]: s.append("पंक्ति के अन्त या समास के %s योजक चिह्न हटाकर शब्द जोड़े गए" % dn(T.auto["hyphen"]))
    if T.auto.get("stray_sign"): s.append("अनुस्वार की जगह लगे %s विचित्र चिह्न बदले गए" % dn(T.auto["stray_sign"]))
    return ("; ".join(s) + "। ") if s else ""
CAUSE = {"missing virama at word end": ("missing virama at a word end (म्, त्)", "शब्द के अन्त में हलन्त छूटा (म्, त्)"), "visarga missing": ("missing visarga", "विसर्ग छूटा"),
         "letter slip": ("single-letter slip", "एक अक्षर की चूक"), "word spacing": ("wrongly split compound", "समास में अनुचित रिक्त स्थान")}
def fixes_en(T):
    c = causes(T)
    if not c: return "No correction was made. "
    return "%d certain slips of the transcription were corrected (%s); every one is listed in tools/stotra-acharya/build_stotra_acharya.py. " % (len(T.fixes), ", ".join("%d %s" % (v, CAUSE[k][0]) for k, v in c.items()))
def fixes_hi(T):
    c = causes(T)
    if not c: return "कोई सुधार नहीं किया गया। "
    return "लिप्यन्तरण की %s निश्चित चूकें सुधारी गईं (%s); हर सुधार निर्माण-स्क्रिप्ट में दर्ज है। " % (dn(len(T.fixes)), ", ".join("%s %s" % (dn(v), CAUSE[k][1]) for k, v in c.items()))
def credit(author, text, checked, how_en, how_hi, edition=None):
    c = {"author": author, "text": text, "checked": checked, "how": L(how_en, how_hi)}
    if edition: c["edition"] = edition
    return c

def build_all():
    out = []
    # ---- Soundarya Lahari
    T, rev = soundarya(); REPORT[T.id] = proof(T)
    SL2 = ("सौन्दर्यलहरी (लक्ष्मीधरव्याख्यासमलङ्कृता)", 417794)
    out.append(record(T, "stotra", "durga", L("Devi (Parvati)", "देवी (पार्वती)"),
      "Soundarya Lahari", "सौन्दर्य लहरी",
      L("One hundred verses in praise of the Goddess, the daughter of the Himalaya, ascribed to Shankaracharya (the colophon of the printed edition names him as the disciple of Govinda Bhagavatpada). The first verse says that Shiva is able to act only when united with Shakti and cannot even stir without her; the later verses describe her form from the hair to the feet, and the last offers her own praise back to her, like a lamp shown to the sun. Read in Devi worship, especially in Navaratri (popular practice).",
        "देवी, हिमालय की पुत्री, की स्तुति में सौ श्लोक, जो शंकराचार्य के माने जाते हैं (मुद्रित संस्करण की पुष्पिका में उन्हें गोविन्द भगवत्पाद का शिष्य कहा गया है)। पहला श्लोक कहता है कि शिव शक्ति से युक्त होने पर ही समर्थ होते हैं, उनके बिना हिल भी नहीं सकते; आगे के श्लोकों में केश से चरणों तक देवी के रूप का वर्णन है, और अन्तिम श्लोक में उन्हीं की वाणी से उनकी स्तुति करने की बात है, जैसे सूर्य को दीप दिखाना। देवी की उपासना में, विशेषकर नवरात्र में, इसका पाठ प्रचलित है।"),
      credit(SHANKARA, [src1910("सौन्दर्यलहरी", rev)],
        [wchk(SL2[0], SL2[1], "second transcription, from the 1959 Mysore edition with Lakshmidhara's commentary (read only to compare)", "दूसरा लिप्यन्तरण, मैसूर के १९५९ के लक्ष्मीधर टीका सहित संस्करण से (केवल मिलान के लिए पढ़ा)")],
        "Base text: the Wikisource transcription of the 1910 print. It was compared word by word with the second Wikisource transcription (Lakshmidhara edition, 1959). " + fixes_en(T) +
        "Differences of reading between the two editions (for example verse 7 कणत्/क्वणत्, 49 दृष्टिस्ते/दृष्टिरस्ते, 67 वृन्तं/वृत्तं) were left as in the 1910 text. " + auto_en(T) +
        "100 verses, which matches the printed numbering (the transcription mistypes the printed numbers 90 and 91 as 10 and 21). Slips that both transcriptions share, if any, would not have been seen.",
        "आधार पाठ: १९१० के मुद्रित संस्करण का विकिस्रोत लिप्यन्तरण। उसे विकिस्रोत के दूसरे लिप्यन्तरण (लक्ष्मीधर संस्करण, १९५९) से शब्द-शब्द मिलाया गया। " + fixes_hi(T) +
        "दोनों संस्करणों के पाठभेद (जैसे श्लोक ७ में कणत्/क्वणत्, ४९ में दृष्टिस्ते/दृष्टिरस्ते, ६७ में वृन्तं/वृत्तं) १९१० के पाठ के अनुसार ही रखे गए। " + auto_hi(T) +
        "सौ श्लोक हैं, जो छपी संख्या से मेल खाता है (लिप्यन्तरण में छपी संख्या ९० और ९१ को १० और २१ टाइप किया गया है)। जो चूकें दोनों लिप्यन्तरणों में एक-सी हों, वे नहीं पकड़ी जा सकीं।",
        ED_1910),
      ["weekday:fri", "festival:sharad-navratri", "festival:chaitra-navratri"]))
    # ---- Shivananda Lahari
    T, rev = shivananda(); REPORT[T.id] = proof(T)
    out.append(record(T, "stotra", "shiva", None, "Shivananda Lahari", "शिवानन्द लहरी",
      L("One hundred verses to Shiva, called Pashupati, Shambhu and Gauripriya, ascribed to Shankaracharya. The title means ‘a wave of Shiva’s bliss’: the first verse bows to Shiva and Shakti together and the second asks that this wave dwell in the poet’s mind. Later verses pray that the mind stay at Shiva’s feet, and the poet offers his verse to Shiva as a maiden to be accepted (verse 98). Read on Mondays (popular practice).",
        "शिव, जिन्हें पशुपति, शम्भु और गौरीप्रिय कहा गया है, की स्तुति में सौ श्लोक, जो शंकराचार्य के माने जाते हैं। नाम का अर्थ है ‘शिव के आनन्द की लहर’: पहला श्लोक शिव और शक्ति को साथ प्रणाम करता है और दूसरा प्रार्थना करता है कि यह लहर कवि के मन में बसे। आगे के श्लोकों में मन के शिव के चरणों में रहने की प्रार्थना है, और कवि अपनी कविता को कन्या की तरह स्वीकार करने को शिव से कहता है (श्लोक ९८)। सोमवार को पाठ प्रचलित है।"),
      credit(SHANKARA, [src1910("शिवानन्दलहरी", rev)],
        [wchk("शिवानन्दलहरी (बृहत्स्तोत्ररत्नाकरान्तर्गता)", 320038, "second transcription, from a 1953 printing of the Brihat Stotra Ratnakara (read only to compare)", "दूसरा लिप्यन्तरण, बृहत्स्तोत्ररत्नाकर के १९५३ के मुद्रण से (केवल मिलान के लिए पढ़ा)")],
        "Base text: the Wikisource transcription of the 1910 print. It was compared word by word with the second Wikisource transcription (1953 Brihat Stotra Ratnakara), which turned out to be the poorer of the two (many OCR slips), so only readings where it showed a certain slip of the first were used. " + fixes_en(T) +
        "Left as in the 1910 text: verse 98 has मम in the 1910 text and not in the 1953 one; verses 15, 39 and 66 read differently in the two and could not be decided. The printed edition's signature mark ‘4 S.S.’ that the transcription put between verses 95 and 96 was dropped. " + auto_en(T) +
        "100 verses: the transcription numbers up to 99 and leaves verses 98 and 100 without numbers; 99 of the 100 verses were found, in the same order, in the 1953 transcription (verse 67 is too damaged there to match).",
        "आधार पाठ: १९१० के मुद्रित संस्करण का विकिस्रोत लिप्यन्तरण। उसे दूसरे विकिस्रोत लिप्यन्तरण (बृहत्स्तोत्ररत्नाकर, १९५३) से शब्द-शब्द मिलाया गया; वह दोनों में कमज़ोर निकला (बहुत-सी स्कैन-चूकें), इसलिए केवल वहीं उसका पाठ लिया गया जहाँ वह पहले लिप्यन्तरण की निश्चित चूक दिखाता था। " + fixes_hi(T) +
        "१९१० के पाठ के अनुसार रखे गए: श्लोक ९८ में १९१० के पाठ में ‘मम’ है और १९५३ में नहीं; श्लोक १५, ३९ और ६६ दोनों में अलग पढ़े जाते हैं और तय नहीं हो सके। मुद्रित पुस्तक का छपाई-चिह्न ‘४ एस. एस.’, जो लिप्यन्तरण में श्लोक ९५ और ९६ के बीच आ गया था, हटाया गया। " + auto_hi(T) +
        "सौ श्लोक हैं: लिप्यन्तरण में संख्या ९९ तक है और श्लोक ९८ तथा १०० पर संख्या नहीं है; सौ में से ९९ श्लोक १९५३ के लिप्यन्तरण में उसी क्रम से मिले (श्लोक ६७ वहाँ इतना बिगड़ा है कि मिलान नहीं हो सका)।",
        ED_1910),
      ["weekday:mon", "festival:maha-shivratri"]))
    # ---- Dashashloki
    T, rev = dashashloki(); REPORT[T.id] = proof(T)
    out.append(record(T, "stotra", "shiva", L("Samba (Shiva with Uma)", "साम्ब (उमा सहित शिव)"), "Dashashloki Stuti", "दशश्लोकी स्तुति",
      L("Ten verses to Shiva, ascribed to Shankaracharya by the colophon of the printed edition. Every verse ends with the same prayer, that the poet’s heart may rest happily in Samba, the Supreme Brahman. The verses recall Shiva’s chariot made of the earth (verse 3), Vishnu offering his own eye as the missing lotus (verse 7) and Shiva saving the gods from the poison of the churned ocean (verse 10).",
        "शिव की स्तुति में दस श्लोक, जिन्हें मुद्रित संस्करण की पुष्पिका शंकराचार्य का बताती है। हर श्लोक एक ही प्रार्थना पर समाप्त होता है कि कवि का हृदय साम्ब, परब्रह्म, में सुख से रमे। श्लोकों में पृथ्वी के रथवाले शिव (श्लोक ३), कमल कम पड़ने पर अपना नेत्र चढ़ानेवाले विष्णु (श्लोक ७) और समुद्रमन्थन के विष से देवताओं को बचानेवाले शिव (श्लोक १०) का स्मरण है।"),
      credit(SHANKARA, [src1910("दशश्लोकीस्तुतिः", rev)], [],
        "One transcription, not compared with another text. " + fixes_en(T) + auto_en(T) + "10 verses, as the title says and as the numbering of the print runs. This is the Shiva hymn called Dashashloki; it is not the Advaita text of the same name.",
        "एक ही लिप्यन्तरण, किसी दूसरे पाठ से मिलान नहीं हुआ। " + fixes_hi(T) + auto_hi(T) + "दस श्लोक हैं, जैसा नाम कहता है और जैसा छपी संख्या चलती है। यह शिव की स्तुति है जिसे दशश्लोकी कहते हैं; इसी नाम का अद्वैत ग्रन्थ यह नहीं है।",
        ED_1910),
      ["weekday:mon"]))
    # ---- Narmadashtakam
    T, rev = narmada(); REPORT[T.id] = proof(T)
    out.append(record(T, "stotra", "ganga", L("Narmada", "नर्मदा"), "Narmadashtakam", "नर्मदाष्टकम्",
      L("Nine verses to the river Narmada, ascribed to Shankaracharya by the colophon of the print. The first eight each end ‘I bow to your lotus feet, goddess Narmada’ and name sages such as Markandeya, Vasishtha, Pippalada and Narada; the ninth says that those who recite it at the three times of the day are never led to a bad end.",
        "नर्मदा नदी की स्तुति में नौ श्लोक, जिन्हें मुद्रित संस्करण की पुष्पिका शंकराचार्य का बताती है। पहले आठ श्लोक हर बार ‘हे देवी नर्मदा, मैं तुम्हारे चरणकमलों को प्रणाम करता हूँ’ पर समाप्त होते हैं और मार्कण्डेय, वसिष्ठ, पिप्पलाद, नारद जैसे ऋषियों का नाम लेते हैं; नौवाँ श्लोक कहता है कि तीनों समय पाठ करनेवाले की कभी दुर्गति नहीं होती।"),
      credit(SHANKARA, [src1910("नर्मदाष्टकम् (मूलसहितम्)", rev)],
        [wchk("नर्मदाष्टकम्", 223814, "second transcription, which names no edition (read only to compare)", "दूसरा लिप्यन्तरण, जो किसी संस्करण का नाम नहीं देता (केवल मिलान के लिए पढ़ा)")],
        "Base text: the Wikisource transcription of the 1910 print, compared with a second Wikisource transcription that names no edition. " + fixes_en(T) +
        "The two texts differ in real readings in verses 1, 3, 4, 5 and 8 (for example रचितं/रञ्जितं in verse 1, ध्वनत्/नमत् in verse 3, महेशिकेश/महेशकेश in verse 8); the 1910 readings were kept. 9 verses, as numbered in the print.",
        "आधार पाठ: १९१० के मुद्रित संस्करण का विकिस्रोत लिप्यन्तरण, जिसे एक दूसरे विकिस्रोत लिप्यन्तरण से मिलाया गया, जो किसी संस्करण का नाम नहीं देता। " + fixes_hi(T) +
        "दोनों पाठ श्लोक १, ३, ४, ५ और ८ में सचमुच अलग पढ़ते हैं (जैसे श्लोक १ में रचितं/रञ्जितं, ३ में ध्वनत्/नमत्, ८ में महेशिकेश/महेशकेश); १९१० के पाठ रखे गए। नौ श्लोक हैं, जैसा छपी संख्या में है।",
        ED_1910),
      []))
    # ---- Yamunashtakam x2
    T, rev = yamuna_murari(); REPORT[T.id] = proof(T)
    out.append(record(T, "stotra", "ganga", L("Yamuna", "यमुना"), "Yamunashtakam (‘Murari-kaya-kalima’)", "यमुनाष्टकम् (‘मुरारिकायकालिमा’)",
      L("Eight verses to the Yamuna, called Kalindi’s daughter, ascribed to Shankaracharya by the colophon of the 1910 print. Every verse ends ‘may Kalindi’s daughter always wash away the dirt of our minds’. The verses speak of her dark colour like Krishna’s body and of Radha bathing in her.",
        "यमुना, जिन्हें कलिन्द की पुत्री कहा गया है, की स्तुति में आठ श्लोक, जिन्हें १९१० के संस्करण की पुष्पिका शंकराचार्य का बताती है। हर श्लोक ‘कलिन्दनन्दिनी सदा हमारे मन का मैल धो दें’ पर समाप्त होता है। श्लोकों में उनके कृष्ण के शरीर जैसे श्याम रंग और उनमें राधा के जलक्रीड़ा करने का वर्णन है।"),
      credit(SHANKARA, [src1910("यमुनाष्टकम् (मुरारिकायकालिमा)", rev)], [],
        "One transcription, not compared with another text. " + fixes_en(T) + auto_en(T) + "8 verses, as numbered in the print. The Yamunashtakam of Vallabhacharya is a different hymn and was not found on Sanskrit Wikisource.",
        "एक ही लिप्यन्तरण, किसी दूसरे पाठ से मिलान नहीं हुआ। " + fixes_hi(T) + auto_hi(T) + "आठ श्लोक हैं, जैसा छपी संख्या में है। वल्लभाचार्य का यमुनाष्टक दूसरी स्तुति है और संस्कृत विकिस्रोत पर नहीं मिला।",
        ED_1910),
      []))
    T, rev = yamuna_kripa(); REPORT[T.id] = proof(T)
    out.append(record(T, "stotra", "ganga", L("Yamuna", "यमुना"), "Yamunashtakam (‘Kripa-paravara’)", "यमुनाष्टकम् (‘कृपापारावारा’)",
      L("Nine verses to the Yamuna, the sun’s daughter and Krishna’s beloved, ascribed to Shankaracharya by the colophon of the 1910 print. Verse 1 praises her; verses 2 to 8 each end ‘victory to Yamuna, remover of fear and trouble, purify me’; verse 9 gives the fruit of reciting it every morning.",
        "यमुना, सूर्य की पुत्री और कृष्ण की प्रिया, की स्तुति में नौ श्लोक, जिन्हें १९१० के संस्करण की पुष्पिका शंकराचार्य का बताती है। श्लोक १ में उनकी स्तुति है; श्लोक २ से ८ हर बार ‘जय यमुना, भय और संकट हरनेवाली, मुझे पवित्र करो’ पर समाप्त होते हैं; श्लोक ९ में प्रतिदिन प्रातः पाठ का फल बताया गया है।"),
      credit(SHANKARA, [src1910("यमुनाष्टकम् (कृपापारावारा)", rev)], [],
        "One transcription, not compared with another text. " + fixes_en(T) + auto_en(T) + "9 verses, as numbered in the print. The first words of the second line of verse 9 (हयाह्रेषैः) look garbled in the transcription; they are left as they are because no second text was found.",
        "एक ही लिप्यन्तरण, किसी दूसरे पाठ से मिलान नहीं हुआ। " + fixes_hi(T) + auto_hi(T) + "नौ श्लोक हैं, जैसा छपी संख्या में है। श्लोक ९ की दूसरी पंक्ति का आरम्भिक शब्द (हयाह्रेषैः) लिप्यन्तरण में बिगड़ा लगता है; दूसरा पाठ न मिलने से उसे वैसा ही रखा गया है।",
        ED_1910),
      []))
    # ---- Kashi Panchakam
    T, rev = kashi(); REPORT[T.id] = proof(T)
    out.append(record(T, "stotra", "shiva", L("Kashi (Vishwanath)", "काशी (विश्वनाथ)"), "Kashi Panchakam", "काशी पञ्चकम्",
      L("Five verses on Kashi, ascribed to Shankaracharya. The first three end ‘that is Kashi, and I am she: my own knowing self’. The last verse reads the city within the body: the body is the holy field, knowledge the Ganga, devotion and faith Gaya, meditation on the guru’s feet Prayag, and it asks what other tirtha is needed if all this lives in oneself.",
        "काशी पर पाँच श्लोक, जो शंकराचार्य के माने जाते हैं। पहले तीन श्लोक ‘वही काशी है, और वह मैं हूँ: मेरा अपना बोधरूप’ पर समाप्त होते हैं। अन्तिम श्लोक में नगरी को शरीर के भीतर देखा गया है: शरीर तीर्थक्षेत्र है, ज्ञान गंगा, भक्ति और श्रद्धा गया, गुरुचरणों का ध्यान प्रयाग, और पूछा गया है कि यह सब अपने भीतर हो तो और तीर्थ की क्या आवश्यकता।"),
      credit(SHANKARA, [wsrc("काशीपञ्चकम्", rev, ", a transcription that names no edition", ", ऐसा लिप्यन्तरण जो किसी संस्करण का नाम नहीं देता")],
        [wchk("काशीपञ्चकम् (मूलसहितम्)", 288389, "transcription of the 1910 print, badly OCR-damaged (anusvara and visarga lost); read only to compare", "१९१० के संस्करण का लिप्यन्तरण, जिसमें अनुस्वार और विसर्ग खो गए हैं; केवल मिलान के लिए पढ़ा")],
        "Base text: the complete Wikisource transcription, which names no edition. The other Wikisource transcription (1910 print) has lost most anusvaras and visargas; where it could be compared its words agree with the base text, apart from slips such as काक्षिकाह and मा for सा. No correction was made. 5 verses, as numbered in the base text (the 1910 transcription leaves verse 5 unnumbered).",
        "आधार पाठ: पूरा विकिस्रोत लिप्यन्तरण, जो किसी संस्करण का नाम नहीं देता। दूसरा विकिस्रोत लिप्यन्तरण (१९१० का संस्करण) अधिकांश अनुस्वार और विसर्ग खो चुका है; जहाँ मिलान हो सका वहाँ उसके शब्द आधार पाठ से मिलते हैं, केवल काक्षिकाह और सा की जगह मा जैसी चूकें हैं। कोई सुधार नहीं किया गया। पाँच श्लोक हैं, जैसा आधार पाठ की संख्या में है (१९१० के लिप्यन्तरण में श्लोक ५ पर संख्या नहीं है)।"),
      ["weekday:mon"]))
    # ---- Shikshashtakam
    T, rev = shiksha(); REPORT[T.id] = proof(T)
    out.append(record(T, "stotra", "krishna", None, "Shikshashtakam", "शिक्षाष्टकम्",
      L("Eight verses attributed on the Wikisource page to Chaitanya Mahaprabhu (1486–1534). Verse 1 praises the chanting of Krishna’s name; verse 3 teaches to sing Hari’s name always, humbler than a blade of grass and more patient than a tree; verse 8 says that whatever Krishna does, he alone remains the lord of the poet’s life.",
        "विकिस्रोत के पृष्ठ पर चैतन्य महाप्रभु (१४८६–१५३४) के नाम से दिए गए आठ श्लोक। श्लोक १ में कृष्ण-संकीर्तन की स्तुति है; श्लोक ३ सिखाता है कि तिनके से भी विनम्र और वृक्ष से भी सहनशील होकर सदा हरि का कीर्तन किया जाए; श्लोक ८ कहता है कि कृष्ण कुछ भी करें, वे ही कवि के प्राणनाथ हैं।"),
      credit(L("Chaitanya Mahaprabhu (1486–1534, as the Wikisource page states)", "चैतन्य महाप्रभु (१४८६–१५३४, जैसा विकिस्रोत का पृष्ठ बताता है)"),
        [wsrc("शिक्षाष्टकम्", rev, ", a transcription that names no edition", ", ऐसा लिप्यन्तरण जो किसी संस्करण का नाम नहीं देता")], [],
        "One transcription, not compared with another text; the page names no source edition. " + fixes_en(T) + auto_en(T) + "8 verses, as the title says and as numbered on the page. The page spells nasals as anusvara in places (आनंदाम्बुधि) and has the form गदगद in verse 6; both are left as they stand.",
        "एक ही लिप्यन्तरण, किसी दूसरे पाठ से मिलान नहीं हुआ; पृष्ठ किसी स्रोत संस्करण का नाम नहीं देता। " + fixes_hi(T) + auto_hi(T) + "आठ श्लोक हैं, जैसा नाम कहता है और जैसा पृष्ठ पर क्रमांक है। पृष्ठ में कहीं-कहीं पंचम वर्ण की जगह अनुस्वार है (आनंदाम्बुधि) और श्लोक ६ में गदगद रूप है; दोनों जैसे हैं वैसे रखे गए।"),
      []))
    # ---- Ganga hymns
    T, rev = ganga_valmiki(); REPORT[T.id] = proof(T)
    out.append(record(T, "stotra", "ganga", None, "Gangashtakam (Valmiki)", "गङ्गाष्टकम् (वाल्मीकि)",
      L("Nine verses to the Ganga, attributed to Valmiki by the Wikisource page. In verses 1 to 4 the poet says he would rather live on her bank or in her water as a bird, fish or tortoise than be a king elsewhere; verse 5 to 8 praise her water; the ninth promises liberation to one who recites it at dawn.",
        "गंगा की स्तुति में नौ श्लोक, जिन्हें विकिस्रोत का पृष्ठ वाल्मीकि का बताता है। श्लोक १ से ४ में कवि कहता है कि वह अन्यत्र राजा होने से अच्छा उसके तट पर या जल में पक्षी, मछली या कछुआ होकर रहना चाहेगा; श्लोक ५ से ८ में उसके जल की स्तुति है; नौवाँ श्लोक प्रातः पाठ करनेवाले को मोक्ष का वचन देता है।"),
      credit(L("Valmiki (as named on the Wikisource page; a traditional attribution)", "वाल्मीकि (जैसा विकिस्रोत का पृष्ठ बताता है; परम्परागत मान्यता)"),
        [wsrc("गङ्गाष्टकम् (वाल्मीकिकृतम्)", rev, ", a transcription that names no edition", ", ऐसा लिप्यन्तरण जो किसी संस्करण का नाम नहीं देता", "गङ्गाष्टकम् (वाल्मीकिकृतम्)")], [],
        "One transcription, not compared with another text; the page names no source edition. " + fixes_en(T) + auto_en(T) + "9 verses, as numbered on the page. Wording of this hymn varies between printings.",
        "एक ही लिप्यन्तरण, किसी दूसरे पाठ से मिलान नहीं हुआ; पृष्ठ किसी स्रोत संस्करण का नाम नहीं देता। " + fixes_hi(T) + auto_hi(T) + "नौ श्लोक हैं, जैसा पृष्ठ पर क्रमांक है। इस स्तुति का पाठ अलग-अलग छपाइयों में कुछ भिन्न मिलता है।"),
      ["festival:ganga-dussehra"]))
    T, rev = ganga_stotra(); REPORT[T.id] = proof(T)
    out.append(record(T, "stotra", "ganga", None, "Ganga Stotram (‘Devi sureshvari’)", "गङ्गा स्तोत्रम् (‘देवि सुरेश्वरि’)",
      L("Fourteen verses to the Ganga that begin ‘Devi sureshvari bhagavati Gange’. They ask her to take away sin, grief and disease and to carry the reciter across the ocean of life; the last verse names the composer as Shankara, servant of Shankara, traditionally taken to be Shankaracharya. Recited at Ganga bathing (popular practice).",
        "गंगा की स्तुति में चौदह श्लोक, जो ‘देवि सुरेश्वरि भगवति गंगे’ से आरम्भ होते हैं। उनमें पाप, शोक और रोग हरने और संसार-सागर से पार करने की प्रार्थना है; अन्तिम श्लोक रचयिता का नाम ‘शंकर’, शंकर का सेवक, बताता है, जिसे परम्परा से शंकराचार्य माना जाता है। गंगास्नान के समय इसका पाठ प्रचलित है।"),
      credit(L("Shankara (‘servant of Shankara’, as the last verse says; traditionally Adi Shankaracharya)", "शंकर (‘शंकर का सेवक’, जैसा अन्तिम श्लोक कहता है; परम्परा से आदि शंकराचार्य)"),
        [wsrc("गङ्गास्तोत्रम्", rev, ", a transcription that names no edition", ", ऐसा लिप्यन्तरण जो किसी संस्करण का नाम नहीं देता")], [],
        "One transcription, not compared with another text; the page names no source edition. " + fixes_en(T) + auto_en(T) + "14 verses, as numbered on the page. The page writes nasals as anusvara (गंगे) and the last line of verse 14 reads ‘सुखीः तव’, which looks like a slip for ‘सुखी स्तव’; it is left as it stands.",
        "एक ही लिप्यन्तरण, किसी दूसरे पाठ से मिलान नहीं हुआ; पृष्ठ किसी स्रोत संस्करण का नाम नहीं देता। " + fixes_hi(T) + auto_hi(T) + "चौदह श्लोक हैं, जैसा पृष्ठ पर क्रमांक है। पृष्ठ में पंचम वर्ण की जगह अनुस्वार है (गंगे) और श्लोक १४ की अन्तिम पंक्ति में ‘सुखीः तव’ है, जो ‘सुखी स्तव’ की चूक लगती है; उसे जैसा है वैसा रखा गया है।"),
      ["festival:ganga-dussehra"]))
    # ---- Hastamalaka
    nums, V, rest, rev = hastamalaka()
    assert nums == list(range(1, 15)) and all(len(v) == 4 for v in V)
    T = Text("hastamalaka-stotram").load(V)
    for n, o, nw in [(2, "निजबोध रूपः", "निजबोधरूपः"), (4, "यमग्न्युष्णवन्नित्यबोध स्वरूपं", "यमग्न्युष्णवन्नित्यबोधस्वरूपं"), (10, "विवस्वत प्रभातं", "विवस्वत्प्रभातं")]:
        T.fix(n, o, nw, "word spacing" if n != 10 else "missing virama at word end")
    REPORT[T.id] = proof(T)
    r = record(T, "stotra", "universal", None, "Hastamalaka Stotram", "हस्तामलक स्तोत्रम्",
      L("Fourteen verses in the form of a dialogue. Verse 1 asks a child who he is and whence he came; verses 2 to 14, marked ‘Hastamalaka said’ in the source, answer that he is not a man, god or member of a caste or stage of life but the Self. Verses 3 to 13 end with the same line, ‘that Self, of the nature of constant knowing, am I’. The colophon names Shankaracharya as the composer.",
        "संवाद के रूप में चौदह श्लोक। श्लोक १ बालक से पूछता है कि वह कौन है और कहाँ से आया; श्लोक २ से १४, जिन्हें स्रोत में ‘हस्तामलक उवाच’ कहा गया है, उत्तर देते हैं कि वह मनुष्य, देवता, किसी वर्ण या आश्रम का नहीं, आत्मा है। श्लोक ३ से १३ एक ही पंक्ति ‘वह नित्य ज्ञानस्वरूप आत्मा मैं हूँ’ पर समाप्त होते हैं। पुष्पिका रचयिता के रूप में शंकराचार्य का नाम देती है।"),
      credit(L("Shankaracharya, as the colophon of the page says (the answers are spoken by his disciple Hastamalaka)", "शंकराचार्य, जैसा पृष्ठ की पुष्पिका कहती है (उत्तर उनके शिष्य हस्तामलक के मुख से हैं)"),
        [wsrc("हस्तामलकस्तोत्रम्", rev, ", a transcription that names no edition", ", ऐसा लिप्यन्तरण जो किसी संस्करण का नाम नहीं देता")], [],
        "One transcription, not compared with another text; the page names no source edition. " + fixes_en(T) + auto_en(T) + "14 verses, as numbered on the page.",
        "एक ही लिप्यन्तरण, किसी दूसरे पाठ से मिलान नहीं हुआ; पृष्ठ किसी स्रोत संस्करण का नाम नहीं देता। " + fixes_hi(T) + auto_hi(T) + "चौदह श्लोक हैं, जैसा पृष्ठ पर क्रमांक है।"),
      [])
    r["v"][1]["sp"] = "हस्तामलक उवाच"
    out.append(r)
    for t in out:                       # reader note: two compared witnesses -> "wikisource"; one witness -> "wikisource-raw" (count checked, not proof-read)
        if not t["credit"]["checked"] and t["id"] != "kashi-panchakam": t["src"] = "wikisource-raw"
    return out

if __name__ == "__main__":
    recs = build_all()
    for k, v in REPORT.items():
        print(k, v["verses"], "verses;", v["word_diffs"], "word diffs;", v["by_cause"], "colons", v["colon_to_visarga"], "hyphens", v["hyphen_joins"], "UNEXPLAINED" if v["unexplained"] else "", v["unexplained"] or "")
    js = ["/* Hymns of Adi Shankaracharya and other acharyas and poet-saints (round 3). Generated by tools/stotra-acharya/build_stotra_acharya.py from Sanskrit\n"
          "   Wikisource pages (revisions in each record's credit). Every record carries a `credit`; see it for the sources, what was compared and what was changed. */"]
    js.append("window.TEXTS.push(\n" + ",\n".join(json.dumps(r, ensure_ascii=False, indent=0) for r in recs) + ");")
    open(OUT, "w", encoding="utf-8").write("\n".join(js) + "\n")
    json.dump(REPORT, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "proofread_report.json"), "w"), ensure_ascii=False, indent=1)
