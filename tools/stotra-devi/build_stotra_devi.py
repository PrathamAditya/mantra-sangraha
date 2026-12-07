"""Builds src/stotra-devi.js (round 3, stotra-devi agent): stotras of the Devi from Sanskrit Wikisource, each with a `credit`.
Usage: python3 -I build_stotra_devi.py <out src/stotra-devi.js>
Needs the pages in the shared cache (/home/amoeba/Downloads/ms-wt3/raw, filled by tools/ws.py get sa <title>); set RAW_DIR to move it.
Comparison texts are read only to find errors; nothing is copied from them."""
import json, sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from lalita import lalita, compare_stats, TA, TB, TC
from devi_upanishad import devi_upanishad, T as TDU

T = []
def text(id, kind, god, en, hi, about_en, about_hi, V, src, credit, tags=None, form=None, lang="sa", poet=None):
    t = {"id": id, "kind": kind, "god": god, "t": {"en": en, "hi": hi}, "about": {"en": about_en, "hi": about_hi}, "v": V,
         "refrain": None, "lang": lang, "src": src}
    if form: t["form"] = form
    if tags: t["tags"] = tags
    t["credit"] = credit
    T.append(t)

def tr(en, hi): return {"en": en, "hi": hi}

# ------------------------------------------------------------------ Lalita Sahasranama
r = lalita(); nl, nmiss, _ = compare_stats(r)
assert r["V"][0]["k"] == "dhyana" and "विनियोगः" in r["V"][0]["x"]; r["V"][0]["k"] = "purva"      # the nyasa is a preliminary part, not a dhyana
revA, revB, revC = r["revs"]
fixes_en = "; ".join("%s → %s in verse %d" % (a, b, n) for n, a, b in r["fixlog"])
text("lalita-sahasranama", "stotra", "durga", "Lalita Sahasranama", "ललिता सहस्रनाम",
 "The thousand names of Lalita, the Goddess worshipped in Shri Vidya as Lalita Tripurasundari, from the Brahmanda Purana (Lalitopakhyana). Hayagriva tells the sage Agastya that the eight Vag-devatas, Vashini and the others, made the names at the Goddess’s command. This text has the nyasa, the dhyana, the names in 183 verses and the phala-shruti. Popular practice: read on Fridays and in Navaratri. The text itself says it is to be given only to a devotee.",
 "ललिता त्रिपुरसुन्दरी के एक हज़ार नाम, ब्रह्माण्ड पुराण (ललितोपाख्यान) से। हयग्रीव अगस्त्य ऋषि को बताते हैं कि वशिनी आदि आठ वाग्देवियों ने देवी की आज्ञा से ये नाम रचे। यहाँ न्यास, ध्यान, १८३ श्लोकों में नाम और फलश्रुति दी गई है। प्रचलित परम्परा में इसका पाठ शुक्रवार और नवरात्र में होता है। पाठ स्वयं कहता है कि इसे भक्त को ही दिया जाए।",
 r["V"], "wikisource",
 {"author": tr("Anonymous, traditional. In the text the eight Vag-devatas (Vashini and others) compose the names at the Goddess’s command; it forms part of the Brahmanda Purana, ascribed to Vyasa",
               "अज्ञात, परम्परागत। पाठ के अनुसार वशिनी आदि आठ वाग्देवियाँ देवी की आज्ञा से नाम रचती हैं; यह ब्रह्माण्ड पुराण का अंश है, जो व्यास के नाम से कहा जाता है"),
  "text": [src_ws(TA, revA, note_en=" (nyasa, dhyana, the names)", note_hi=" (न्यास, ध्यान, नाम)"),
           src_ws(TC, revC, note_en=" (only the phala-shruti verse lines; the commentary is not used)", note_hi=" (केवल फलश्रुति की श्लोक-पंक्तियाँ; भाष्य नहीं लिया गया)")],
  "checked": [tr("Sanskrit Wikisource, ‘%s’, revision %d: a second transcription, with many typing slips, read to settle readings" % (TB, revB),
                 "संस्कृत विकिस्रोत, ‘%s’, संशोधन %s: दूसरा प्रतिलेखन, जिसमें टंकण की बहुत भूलें हैं; पाठ-भेद तय करने के लिए पढ़ा गया" % (TB, devnum(revB))) | {"url": wsurl(TB)},
              tr("Sanskrit Wikisource, ‘%s’, revision %d: the verse lines of Bhaskararaya’s Saubhagyabhaskara edition, compared line by line" % (TC, revC),
                 "संस्कृत विकिस्रोत, ‘%s’, संशोधन %s: भास्कर राय के सौभाग्यभास्कर संस्करण की श्लोक-पंक्तियाँ, पंक्ति-पंक्ति मिलाई गईं" % (TC, devnum(revC))) | {"url": wsurl(TC)}],
  "how": tr(
   "Names: copied from one Wikisource transcription and compared with the edition’s verse lines. Of %d lines, %d agree letter for letter apart from spaces and nasal spelling; the other %d differ in one word, mostly by slips in the edition or recognised variant readings (the transcription itself lists alternate readings in 13 verses; they are not reproduced here), and the transcription’s reading is kept in all of them. Changed: %s (the edition has कॢप्त); 24 places where the transcription shows sandhi with a space (for example मूलप्रकृतिर् अव्यक्ता) were joined as the edition has them; the closing line ‘नाम् नां’ became ‘नाम्नां’. 182 numbered verses plus a closing verse; the edition numbers the same 182 verses 52 to 233. The introductory dialogue (edition verses 1 to 50) is not included. Nyasa and dhyana: from the transcription, with spaces inside compounds closed as in the edition; the edition words the nyasa differently and was not used for it. Phala-shruti (87 units): one source (the edition), its own numbering 234 to 320; unit 263 has no number on the page and is given as printed; four typing slips corrected (प्रङश्यन्ति, पठेनानामसहस्रकम्, नामसाहस्रंषण्मासं, ब्रह्मज्ञनमवाप्नोति). Unit 281 reads ‘यथा मन्त्रो विद्यते’ on the page, with no negative, and is left as it is. Phala units are numbered as the edition numbers them, so a unit can be one line, not a full verse."
   % (nl, nl - nmiss, nmiss, fixes_en),
   "नाम: एक विकिस्रोत प्रतिलेखन से लिए और संस्करण की श्लोक-पंक्तियों से मिलाए। %s पंक्तियों में से %s स्थान, स्थान-अन्तर और अनुस्वार-वर्तनी को छोड़कर, अक्षरशः मिलती हैं; शेष %s में एक शब्द का भेद है, ज़्यादातर संस्करण की भूल या मान्य पाठान्तर के कारण (प्रतिलेखन स्वयं १३ श्लोकों में पाठान्तर बताता है; वे यहाँ नहीं दिए गए); सभी में प्रतिलेखन का पाठ रखा गया। बदला गया: दो स्थान (श्लोक ८ और १२८) पर ‘क्ळिप्त’ की जगह ‘कॢप्त’ (संस्करण में ‘कॢप्त’ है); २४ स्थानों पर जहाँ प्रतिलेखन सन्धि को स्थान देकर दिखाता है (जैसे मूलप्रकृतिर् अव्यक्ता) वहाँ संस्करण की तरह जोड़ा गया; अन्तिम पंक्ति में ‘नाम् नां’ को ‘नाम्नां’ किया। १८२ गिने हुए श्लोक और एक समापन श्लोक; संस्करण इन्हीं १८२ श्लोकों को ५२ से २३३ गिनता है। आरम्भ का संवाद (संस्करण के श्लोक १ से ५०) शामिल नहीं है। न्यास और ध्यान: प्रतिलेखन से, समासों के भीतर के स्थान संस्करण की तरह हटाकर; संस्करण का न्यास भिन्न शब्दों में है, उसे नहीं लिया। फलश्रुति (८७ अंश): एक ही स्रोत (संस्करण), उसी की गिनती २३४ से ३२० तक; अंश २६३ पर पृष्ठ में संख्या नहीं है, जैसा छपा है वैसा दिया; टंकण की चार भूलें सुधारी गईं (प्रङश्यन्ति, पठेनानामसहस्रकम्, नामसाहस्रंषण्मासं, ब्रह्मज्ञनमवाप्नोति)। अंश २८१ पृष्ठ पर ‘यथा मन्त्रो विद्यते’ है, उसमें निषेध नहीं है; उसे वैसा ही रखा गया। फलश्रुति के अंश संस्करण की गिनती से हैं, इसलिए एक अंश एक पंक्ति का भी हो सकता है।" % (devnum(nl), devnum(nl - nmiss), devnum(nmiss))),
  "edition": tr("Bhaskararaya, Saubhagyabhaskara (commentary on the Lalita Sahasranama), as transcribed on Sanskrit Wikisource; the page does not name the printing",
                "भास्कर राय, सौभाग्यभास्कर (ललितासहस्रनाम का भाष्य), संस्कृत विकिस्रोत के प्रतिलेखन के अनुसार; पृष्ठ पर मुद्रित संस्करण का नाम नहीं है")},
 tags=["weekday:fri", "festival:sharad-navratri", "festival:chaitra-navratri"], form=tr("Lalita Tripurasundari", "ललिता त्रिपुरसुन्दरी"))

# ------------------------------------------------------------------ Devi Upanishad
DU, du_rev, du_log = devi_upanishad()
text("devi-atharvashirsha", "stotra", "durga", "Devi Atharvashirsha (Devi Upanishad)", "देवी अथर्वशीर्ष (देवी उपनिषद्)",
 "An Upanishad of the Atharvaveda in 32 numbered passages. The gods ask the Goddess who she is and she answers that she is Brahman and all that exists. The gods praise her, the text gives her seed mantra and a meditation verse, and it ends with the fruit of reciting it at different times. Read in Devi worship; popular practice is to read it at Navaratri.",
 "अथर्ववेद का एक उपनिषद्, ३२ गिने हुए अंशों में। देवता देवी से पूछते हैं कि आप कौन हैं और वे उत्तर देती हैं कि मैं ब्रह्म हूँ और जो कुछ है वह सब मैं हूँ। देवता उनकी स्तुति करते हैं, पाठ उनका बीज मन्त्र और ध्यान का एक श्लोक देता है और अलग-अलग समय पर पाठ के फल के साथ समाप्त होता है। देवी की उपासना में पढ़ा जाता है; प्रचलित परम्परा में नवरात्र में इसका पाठ होता है।",
 DU, "wikisource-raw",
 {"author": tr("Anonymous; a Shakta Upanishad attached to the Atharvaveda", "अज्ञात; अथर्ववेद से जुड़ा शाक्त उपनिषद्"),
  "text": [src_ws(TDU, du_rev)],
  "checked": [tr("Sanskrit Wikisource, ‘श्रीदेव्यथर्वशीर्षम्’, revision 305051: a different recension of the same Upanishad (26 numbered passages with fuller wording), read for comparison",
                 "संस्कृत विकिस्रोत, ‘श्रीदेव्यथर्वशीर्षम्’, संशोधन ३०५०५१: इसी उपनिषद् का भिन्न पाठ (२६ गिने हुए अंश, अधिक विस्तार से), तुलना के लिए पढ़ा गया") | {"url": wsurl("श्रीदेव्यथर्वशीर्षम्")}],
  "how": tr("One transcription copied; a second page on Wikisource carries a different recension, so it could not be used to settle readings: 25 of the 62 verse lines here appear in it letter for letter apart from spacing, and where the two differ (for example कामकला here, कमला there, in the verse of the seed mantra) the wording of the copied page is kept. The 32 passages follow the page’s own numbering 1 to 32 and the count was checked against it. Passages of running prose (1, 2, 3, 7, 15, 16, 17, 18, 26, 29, 31, 32) are set as running lines, the others as verse lines as on the page. One change: a space added in ‘सुप्राव्ये३ यजमानाय’ (the page runs the two words together). The page prints the opening peace invocation (‘ॐ भद्रं कर्णेभिः’) before and after the text; it is given the same way here.",
            "एक प्रतिलेखन से लिया गया; विकिस्रोत के एक दूसरे पृष्ठ पर इसका भिन्न पाठ है, इसलिए उससे पाठ तय नहीं किए जा सके: यहाँ की ६२ श्लोक-पंक्तियों में से २५ उसमें स्थान-अन्तर को छोड़कर अक्षरशः मिलती हैं, और जहाँ दोनों भिन्न हैं (जैसे बीज मन्त्र वाले श्लोक में यहाँ कामकला और वहाँ कमला) वहाँ लिए गए पृष्ठ का पाठ रखा गया। ३२ अंश पृष्ठ की अपनी गिनती १ से ३२ के अनुसार हैं और संख्या उसी से जाँची गई। गद्य के अंश (१, २, ३, ७, १५, १६, १७, १८, २६, २९, ३१, ३२) चलती पंक्तियों में हैं, बाकी पृष्ठ की तरह श्लोक-पंक्तियों में। एक बदलाव: ‘सुप्राव्ये३ यजमानाय’ में स्थान जोड़ा (पृष्ठ पर दोनों शब्द जुड़े हैं)। पृष्ठ पर आरम्भ का शान्ति पाठ (‘ॐ भद्रं कर्णेभिः’) पाठ से पहले और बाद में छपा है; यहाँ भी वैसे ही दिया है।")},
 tags=["festival:sharad-navratri", "festival:chaitra-navratri"], form=tr("Devi", "देवी"))


# ------------------------------------------------------------------ Devi Mahatmya (13 chapters) and Ratri Sukta
from dm_texts import dm, dm_verses, ratri, META, FIXES
from devi_mahatmya import PAGES
CM, DMLOG, DMDIFF = dm()
GRETIL_MP = "https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/plaintext/sa_mArkaNDeyapurANa1-93.txt"
def _real(ch):
    return [n for c, n, df, x in DMDIFF if c == ch and not (isinstance(df, list) and any("tamo" in b or "jajvalu" in b for a, b in df))]
WHY_EN = {"ratri": "the separate Ratri Sukta page has the corrected reading", "gretil": "the GRETIL file has the corrected reading",
          "grammar": "a letter-level slip; no second text was available, the form is the only one the grammar allows"}
WHY_HI = {"ratri": "रात्रि सूक्त का अलग पृष्ठ सही पाठ देता है", "gretil": "ग्रेटिल का पाठ सही रूप देता है",
          "grammar": "अक्षर की स्पष्ट भूल; कोई दूसरा पाठ उपलब्ध नहीं था, व्याकरण से यही रूप बनता है"}
DM_ORDER = []
for ch in range(81, 94):
    k = ch - 80
    V, colo, rev = CM[ch]; N = len(V)
    page_title = PAGES[0] if ch <= 85 else PAGES[1] if ch <= 90 else PAGES[2]
    te, th, ae, ah = META[ch]
    real = _real(ch); nd = len(real)
    fx = [f for f in FIXES if f[0] == ch]
    fx_en = "; ".join("verse %d: %s → %s (%s)" % (n, a, b, WHY_EN[w]) for c, n, a, b, w in fx) or "none"
    fx_hi = "; ".join("श्लोक %s: ‘%s’ की जगह ‘%s’ (%s)" % (devnum(n), a, b, WHY_HI[w]) for c, n, a, b, w in fx) or "कोई नहीं"
    extra_en = extra_hi = ""
    if ch == 86:
        extra_en = " GRETIL has 19 verses in this chapter against the page’s 20: it runs verses 6 and 7 together."
        extra_hi = " ग्रेटिल में इस अध्याय के १९ श्लोक हैं, पृष्ठ के २० के बजाय: वह श्लोक ६ और ७ को एक कर देता है।"
    if ch == 89:
        extra_en = " Verses 9 and 10 on the page are the same two lines; they are given as the page has them, and the GRETIL file has them twice as well."
        extra_hi = " पृष्ठ पर श्लोक ९ और १० की दोनों पंक्तियाँ एक-सी हैं; पृष्ठ के अनुसार वैसी ही दी गई हैं, और ग्रेटिल की फ़ाइल में भी वे दो बार हैं।"
    how_en = ("One transcription of the Markandeya Purana (this chapter is chapter %d of the Purana on the page named above). Verse count %d checked against the page’s own numbering: verses 1 to %d with no gap. Compared verse by verse with the GRETIL text of the Markandeya Purana, which was only read (its header says it is not proof-read, and it shares some typing slips with the Wikisource text, so agreement between the two is weak evidence): %d of %d verses agree letter for letter apart from spaces and nasal spelling; in the other %d the GRETIL file has a slip (a wrong letter or a lost vowel length) or shares the slip fixed below, and the Wikisource reading is kept.%s Changed: %s. Also changed in all chapters: hyphens inside compounds removed, and the space after a visarga closed in words like दुःख. Slips that both texts share and that I did not see may remain. Not proof-read against a printed edition. The verse numbers are those of the Markandeya Purana on the page, not the count of 700 used in the Saptashati paath."
              % (ch, N, N, N - nd, N, nd, extra_en, fx_en))
    how_hi = ("मार्कण्डेय पुराण का एक प्रतिलेखन (यह अध्याय ऊपर के पृष्ठ पर पुराण का अध्याय %s है)। श्लोक-संख्या %s पृष्ठ की अपनी गिनती से जाँची गई: श्लोक १ से %s तक, कोई छूट नहीं। मार्कण्डेय पुराण के ग्रेटिल पाठ से श्लोक-श्लोक मिलाया गया, जिसे केवल पढ़ा गया (उसका शीर्षक कहता है कि वह शुद्ध-पाठ जाँचा हुआ नहीं है, और उसमें कुछ टंकण की भूलें विकिस्रोत के पाठ जैसी ही हैं, इसलिए दोनों का मेल कमज़ोर प्रमाण है): %s में से %s श्लोक स्थान और अनुस्वार-वर्तनी को छोड़कर अक्षरशः मिलते हैं; शेष %s में ग्रेटिल की फ़ाइल में भूल है (अक्षर ग़लत या मात्रा छूटी) या वही भूल है जो नीचे सुधारी गई, और विकिस्रोत का पाठ रखा गया।%s बदला गया: %s। सभी अध्यायों में यह भी बदला: समासों के बीच के हाइफ़न हटाए गए, और दुःख जैसे शब्दों में विसर्ग के बाद का स्थान बन्द किया गया। जो भूलें दोनों पाठों में एक-सी हैं और मुझे दिखी नहीं, वे रह सकती हैं। छपे संस्करण से शब्द-शब्द मिलान नहीं हुआ। श्लोक-संख्या पृष्ठ पर मार्कण्डेय पुराण की है, सप्तशती पाठ की ७०० की गिनती नहीं।"
              % (devnum(ch), devnum(N), devnum(N), devnum(N), devnum(N - nd), devnum(nd), extra_hi, fx_hi))
    text("devi-mahatmya-%d" % k, "paath", "durga",
         "Devi Mahatmya, chapter %d: %s" % (k, te), "देवी माहात्म्य, अध्याय %s: %s" % (devnum(k), th),
         ae, ah, dm_verses(V), "wikisource-raw",
         {"author": tr("Anonymous; traditionally ascribed to the sage Markandeya, as part of the Markandeya Purana", "अज्ञात; परम्परा से मार्कण्डेय ऋषि के नाम पर, मार्कण्डेय पुराण के अंश के रूप में"),
          "text": [src_ws(page_title, rev, note_en=" (chapter %d of the Purana)" % ch, note_hi=" (पुराण का अध्याय %s)" % devnum(ch))],
          "checked": [tr("GRETIL, Markandeya Purana (Sansknet input, not proof-read; its header limits it to non-commercial use, so it was read to compare and nothing was copied from it)",
                         "ग्रेटिल, मार्कण्डेय पुराण (सन्सनेट से भरा गया, शुद्ध-पाठ जाँचा हुआ नहीं; उसका शीर्षक उसे अव्यावसायिक उपयोग तक सीमित करता है, इसलिए केवल मिलान के लिए पढ़ा गया, उससे कुछ नहीं लिया गया)") | {"url": GRETIL_MP}]
                    + ([tr("Sanskrit Wikisource, ‘रात्रिसूक्तम्’, revision 305050: a second transcription of Brahma’s praise (verses 53 to 67), used to settle four readings",
                           "संस्कृत विकिस्रोत, ‘रात्रिसूक्तम्’, संशोधन ३०५०५०: ब्रह्मा की स्तुति (श्लोक ५३ से ६७) का दूसरा प्रतिलेखन, चार पाठ तय करने के लिए") | {"url": wsurl("रात्रिसूक्तम्")}] if ch == 81 else []),
          "how": tr(how_en, how_hi),
          "edition": tr("The page does not name the printed edition it follows", "पृष्ठ उस छपे संस्करण का नाम नहीं बताता जिसका वह अनुसरण करता है")},
         tags=["festival:sharad-navratri", "festival:chaitra-navratri"] + (["festival:durga-puja"] if ch == 92 else []), form=tr("Devi Mahatmya", "देवी माहात्म्य"))
    DM_ORDER.append("devi-mahatmya-%d" % k)

RV = ratri(CM)
text("ratri-suktam", "stotra", "durga", "Ratri Suktam (Brahma’s praise of Yoganidra)", "रात्रि सूक्तम् (ब्रह्मा द्वारा योगनिद्रा की स्तुति)",
 "Fifteen verses in which Brahma, afraid of the demons Madhu and Kaitabha, praises the Goddess as Yoganidra, the sleep of Vishnu, so that she will leave Vishnu and he can wake and kill them. They are verses 53 to 67 of chapter 1 of the Devi Mahatmya, and the Wikisource page calls them the Tantrokta Ratri Sukta; this is not the Vedic Ratri Sukta of the Rigveda. In the Saptashati paath it is read with the chapters (popular practice).",
 "पन्द्रह श्लोक जिनमें ब्रह्मा मधु और कैटभ दैत्यों से डरकर देवी की विष्णु की निद्रा योगनिद्रा के रूप में स्तुति करते हैं, ताकि वे विष्णु को छोड़ दें और विष्णु जागकर दैत्यों को मारें। ये देवी माहात्म्य के पहले अध्याय के श्लोक ५३ से ६७ हैं, और विकिस्रोत का पृष्ठ इन्हें तन्त्रोक्त रात्रि सूक्त कहता है; यह ऋग्वेद का वैदिक रात्रि सूक्त नहीं है। सप्तशती के पाठ में इसे अध्यायों के साथ पढ़ा जाता है (प्रचलित परम्परा)।",
 RV, "wikisource",
 {"author": tr("Anonymous; spoken by Brahma in the Devi Mahatmya, part of the Markandeya Purana", "अज्ञात; मार्कण्डेय पुराण के देवी माहात्म्य में ब्रह्मा के मुख से कहा गया"),
  "text": [src_ws(PAGES[0], CM[81][2], note_en=" (chapter 81 of the Purana, verses 53 to 67)", note_hi=" (पुराण का अध्याय ८१, श्लोक ५३ से ६७)")],
  "checked": [tr("Sanskrit Wikisource, ‘रात्रिसूक्तम्’, revision 305050: a separate transcription of the same fifteen verses, compared line by line",
                 "संस्कृत विकिस्रोत, ‘रात्रिसूक्तम्’, संशोधन ३०५०५०: इन्हीं पन्द्रह श्लोकों का अलग प्रतिलेखन, पंक्ति-पंक्ति मिलाया गया") | {"url": wsurl("रात्रिसूक्तम्")},
              tr("GRETIL, Markandeya Purana (read only, nothing copied)", "ग्रेटिल, मार्कण्डेय पुराण (केवल पढ़ा गया, कुछ नहीं लिया गया)") | {"url": GRETIL_MP}],
  "how": tr("The fifteen verses are copied from the Markandeya Purana page and compared with the separate Ratri Sukta page, which has the same fifteen verses in the same order. Changed on the strength of that page: खडिगनी → खड्गिनी, शिक्तिः → शक्तिः, महामीशान → महमीशान, असुरो → असुरौ. Changed on grammar alone: जगत्स्त्रष्टा → जगत्स्रष्टा (both pages have the first form). The two pages differ in a few readings, and the Purana page’s reading is kept: सावित्री (the other page has सावित्रा, a slip), महेश्वरी (the other has महासुरी), स्तूयते (the other has स्तूयसे), and ‘त्वयैव धार्यते सर्वं’ in verse 4 (the other has ‘त्वयैतद्धार्यते विश्वं’). The other page opens with ॐ and has the heading ‘अथ तन्त्रोक्तं रात्रिसूक्तम्’; these are not given here. Hyphens inside compounds removed. Verse count 15 matches both pages.",
            "पन्द्रह श्लोक मार्कण्डेय पुराण के पृष्ठ से लिए गए और रात्रि सूक्त के अलग पृष्ठ से मिलाए गए, जिसमें वही पन्द्रह श्लोक उसी क्रम में हैं। उस पृष्ठ के आधार पर बदला गया: ‘खडिगनी’ की जगह ‘खड्गिनी’, ‘शिक्तिः’ की जगह ‘शक्तिः’, ‘महामीशान’ की जगह ‘महमीशान’, ‘असुरो’ की जगह ‘असुरौ’। केवल व्याकरण के आधार पर बदला गया: ‘जगत्स्त्रष्टा’ की जगह ‘जगत्स्रष्टा’ (दोनों पृष्ठों में पहला रूप है)। दोनों पृष्ठों में कुछ पाठ भिन्न हैं, और पुराण वाले पृष्ठ का पाठ रखा गया: सावित्री (दूसरे में सावित्रा है, जो भूल है), महेश्वरी (दूसरे में महासुरी), स्तूयते (दूसरे में स्तूयसे), और श्लोक ४ में ‘त्वयैव धार्यते सर्वं’ (दूसरे में ‘त्वयैतद्धार्यते विश्वं’)। दूसरा पृष्ठ ॐ से आरम्भ होता है और उसमें ‘अथ तन्त्रोक्तं रात्रिसूक्तम्’ शीर्षक है; ये यहाँ नहीं दिए गए। समासों के बीच के हाइफ़न हटाए गए। श्लोक-संख्या १५ दोनों पृष्ठों से मेल खाती है।")},
 tags=["festival:sharad-navratri", "festival:chaitra-navratri"], form=tr("Yoganidra", "योगनिद्रा"))
DM_ORDER.append("ratri-suktam")



# ------------------------------------------------------------------ Gayatri Sahasranama (Devi Bhagavata 12.6)
from gayatri import gayatri, TA as GA, TB as GB
GV, g_ra, g_rb, g_diff, g_log = gayatri(); g_diff = [n for n in g_diff if n != 1]      # verse 1 differs only by a page heading in the second transcription
text("gayatri-sahasranama", "stotra", "gayatri", "Gayatri Sahasranama (Devi Bhagavata)", "गायत्री सहस्रनाम (देवी भागवत)",
 "The thousand names of Gayatri, from the sixth chapter of the twelfth book of the Devi Bhagavata Purana. Narada asks Narayana for the secret of liberation and Narayana gives him the names, with the rishi (Brahma), the metre (anushtubh), the deity (Gayatri) and a meditation verse first. The closing verses say it is to be read especially on the eighth day, given only to a devotee and a good pupil, and that it frees the reader from sins and fear.",
 "गायत्री के एक हज़ार नाम, देवी भागवत पुराण के बारहवें स्कन्ध के छठे अध्याय से। नारद नारायण से मुक्ति का रहस्य पूछते हैं और नारायण उन्हें नाम बताते हैं; पहले ऋषि (ब्रह्मा), छन्द (अनुष्टुप्), देवता (गायत्री) और ध्यान का श्लोक आता है। अन्त के श्लोक कहते हैं कि इसे विशेष रूप से अष्टमी को पढ़ा जाए, केवल भक्त और सुशिष्य को दिया जाए, और यह पाठक को पापों और भय से छुड़ाता है।",
 GV, "wikisource",
 {"author": tr("Anonymous; part of the Devi Bhagavata Purana, which tradition ascribes to Vyasa", "अज्ञात; देवी भागवत पुराण का अंश, जिसे परम्परा व्यास के नाम से कहती है"),
  "text": [src_ws(GA, g_ra, note_en=" (all 165 verses)", note_hi=" (सभी १६५ श्लोक)")],
  "checked": [tr("Sanskrit Wikisource, ‘%s’, revision %d: a second transcription of the same text, compared verse by verse" % (GB, g_rb),
                 "संस्कृत विकिस्रोत, ‘%s’, संशोधन %s: उसी पाठ का दूसरा प्रतिलेखन, श्लोक-श्लोक मिलाया गया" % (GB, devnum(g_rb))) | {"url": wsurl(GB)}],
  "how": tr("Copied from the first transcription and compared with the second, which uses full stops for dandas and may have the same origin. Both have 165 numbered verses and the numbers are kept. %d verses differ in spelling or in a typing slip; the rest agree letter for letter. The slips: in the dhyana verse (9) the first page has ‘त्रिनीत्रोज्ज्वलां’ and the second ‘त्रिनेएत्रोज्ज्वलां’, and ‘त्रिनेत्रोज्ज्वलां’ is given; the other differences are in spelling (सन्धान and संधान) or doubled letters in the second page (‘ज्ञाअन’, ‘स्थिताअ’), and the first page’s spelling is kept. The pages cut the dhyana into six lines in mid-word-group; it is set as two lines. One space closed: ‘भूसु राय’ → ‘भूसुराय’ (verse 159, both pages have it). Left as printed, because the two pages agree and no third text was available: ‘कृत्वाहूम’ in verse 158 (the second page has ‘कृत्वाहोओम’) and ‘सन्त्य’ in verse 165, which look like slips. The speaker change from Narada to Narayana falls in the middle of verse 4; the speaker line is given with verse 5. The names are in verses 10 to 155 and were not counted one by one." % len(g_diff),
            "पहले प्रतिलेखन से लिया गया और दूसरे से मिलाया गया, जिसमें दण्ड के स्थान पर बिन्दु हैं और जिसका मूल वही हो सकता है। दोनों में १६५ गिने हुए श्लोक हैं और संख्याएँ वैसी ही रखी गई हैं। %s श्लोकों में वर्तनी या टंकण की भूल का अन्तर है; शेष अक्षरशः मिलते हैं। भूलें: ध्यान वाले श्लोक (९) में पहले पृष्ठ पर ‘त्रिनीत्रोज्ज्वलां’ और दूसरे पर ‘त्रिनेएत्रोज्ज्वलां’ है, और ‘त्रिनेत्रोज्ज्वलां’ दिया गया है; बाकी अन्तर वर्तनी के हैं (सन्धान और संधान) या दूसरे पृष्ठ के दुहरे अक्षर (‘ज्ञाअन’, ‘स्थिताअ’), और पहले पृष्ठ की वर्तनी रखी गई। पृष्ठ ध्यान को शब्द-समूह के बीच छह पंक्तियों में तोड़ते हैं; यहाँ वह दो पंक्तियों में है। एक स्थान बन्द किया: ‘भूसु राय’ की जगह ‘भूसुराय’ (श्लोक १५९, दोनों पृष्ठों में ऐसा है)। जैसा छपा है वैसा छोड़ा गया, क्योंकि दोनों पृष्ठ एक-से हैं और तीसरा पाठ उपलब्ध नहीं था: श्लोक १५८ में ‘कृत्वाहूम’ (दूसरे पृष्ठ पर ‘कृत्वाहोओम’) और श्लोक १६५ में ‘सन्त्य’, जो भूल लगते हैं। नारद से नारायण को वक्ता का बदलना श्लोक ४ के बीच में पड़ता है; वक्ता की पंक्ति श्लोक ५ के साथ दी गई है। नाम श्लोक १० से १५५ में हैं और एक-एक करके गिने नहीं गए।" % devnum(len(g_diff)))},
 form=tr("Gayatri", "गायत्री"))

if __name__ == "__main__":
    out = sys.argv[1]
    js = ["/* Stotras of the Devi (round 3, stotra-devi). Generated by tools/stotra-devi/build_stotra_devi.py from Sanskrit Wikisource;\n"
          "   every text carries a `credit` (sources, revisions, what was compared). Sources and revisions: tools/stotra-devi/sources.json. */"]
    js.append("window.TEXTS.push(\n" + ",\n".join(json.dumps(t, ensure_ascii=False, indent=0) for t in T) + ");")
    js.append("(function () { var add = %s;\n  (window.BOOKS || []).forEach(function (b) { (add[b.id] || []).forEach(function (id) { b.texts = b.texts || []; if (b.texts.indexOf(id) < 0) b.texts.push(id); }); }); })();" % json.dumps({"devi-mahatmya": DM_ORDER}))
    open(out, "w", encoding="utf-8").write("\n".join(js) + "\n")
    SRC = {t["id"]: [{"title_en": s["en"], "url": s["url"]} for s in t["credit"]["text"]] for t in T}
    json.dump(SRC, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "sources.json"), "w"), ensure_ascii=False, indent=1)
    for t in T: print(t["id"], len(t["v"]), t["src"])
