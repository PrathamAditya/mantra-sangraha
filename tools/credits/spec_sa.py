"""Credit records for the Sanskrit texts that were copied from Sanskrit Wikisource and re-compared on 7 Dec 2026.
Every entry: id -> dict(author, text, checked, how[, edition]). Numbers come from audit_counts.json (tools/credits/compare.py)."""
import json, os
from cr_lib import *

HERE = os.path.dirname(os.path.abspath(__file__))
AC = json.load(open(os.path.join(HERE, "audit_counts.json"), encoding="utf-8"))
def rev(id, i=0): return AC[id][i]["revid"]
def nd(id, i=0):
    """differences left after dropping the page's own title, heading and colophon lines"""
    a = AC[id][i]; return a["spelling"] + a["other"] + a["site_only"]

SHANK = author("Adi Shankaracharya (traditional attribution)", "आदि शंकराचार्य (परम्परा से माना गया)")
def core_spell(id, i=0, tail_en="", tail_hi=""):
    n = nd(id, i)
    if n == 0: return (NO_DIFF[0] + tail_en, NO_DIFF[1] + tail_hi)
    s = spelling(n)
    return (s[0] + "; no difference of wording" + tail_en + "; the page's title and closing lines are not on the site",
            s[1] + "; शब्दों में कोई भेद नहीं" + tail_hi + "; पृष्ठ की शीर्षक और समापन की पंक्तियाँ साइट पर नहीं हैं")

def S(id, title, auth, wording=None, i=0, extra=None, edition=None, note=None, checked=None, copied=True):
    """standard record for one Wikisource page.  wording = (k, en, hi): k differences of wording, listed in en/hi."""
    n = nd(id, i)
    if wording:
        k, wen, whi = wording
        sp = spelling(n - k) if n - k > 0 else None
        w_en = "%d difference%s of wording: %s" % (k, "" if k == 1 else "s", wen)
        w_hi = "%s शब्द-भेद: %s" % (dn(k), whi)
        core = (((sp[0] + " and ") if sp else "") + w_en + "; the page's title and closing lines are not on the site",
                ((sp[1] + " और ") if sp else "") + w_hi + "; पृष्ठ की शीर्षक और समापन की पंक्तियाँ साइट पर नहीं हैं")
    else:
        core = core_spell(id, i)
    page = ws(title, rev(id, i), note=note)
    rec = {"author": auth, "text": [page] if copied else [dict(POP)],
           "checked": (checked or []) + ([] if copied else [dict(page, en="compared with " + page["en"], hi="मिलान के लिए: " + page["hi"])]),
           "how": cmp_how(rev(id, i), core, extra, first_copy=copied)}
    if edition: rec["edition"] = {"en": edition[0], "hi": edition[1]}
    return rec

BR = ("The page transcribes the scanned volume ‘बृहत्स्तोत्ररत्नाकरः (प्रथमः भागः)’ (year given on the page: 1953).",
      "पृष्ठ ‘बृहत्स्तोत्ररत्नाकरः (प्रथमः भागः)’ नामक स्कैन की गई पुस्तक (पृष्ठ पर दिया वर्ष: १९५३) से टंकित है।")
BR_ED = ("Brihat Stotra Ratnakara, part 1, as transcribed on Sanskrit Wikisource (year on the page: 1953)",
         "बृहत्स्तोत्ररत्नाकर, प्रथम भाग, संस्कृत विकिस्रोत पर टंकित रूप में (पृष्ठ पर दिया वर्ष: १९५३)")
SK1 = ("Shankaracharya-viracitani stotrani, part 1, as transcribed on Sanskrit Wikisource (year on the page: 1910)",
       "शङ्कराचार्यविरचितानि स्तोत्राणि, प्रथम भाग, संस्कृत विकिस्रोत पर टंकित रूप में (पृष्ठ पर दिया वर्ष: १९१०)")
SK2 = ("Shankaracharya-viracitani stotrani, part 2, as transcribed on Sanskrit Wikisource (year on the page: 1910)",
       "शङ्कराचार्यविरचितानि स्तोत्राणि, द्वितीय भाग, संस्कृत विकिस्रोत पर टंकित रूप में (पृष्ठ पर दिया वर्ष: १९१०)")
GRETIL_URL = "https://gretil.sub.uni-goettingen.de/gretil.html"

SA = {}
SA["shiv-tandav-stotram"] = S("shiv-tandav-stotram", "शिवताण्डवस्तोत्रम्",
    author("Ravana (traditional attribution; the Wikisource page names Ravana)", "रावण (परम्परा से माना गया; विकिस्रोत पृष्ठ पर रावण का नाम है)"))
SA["lingashtakam"] = S("lingashtakam", "लिङ्गाष्टकम्",
    None, extra=("The page names no author, and neither does any source read for this text; the site's description does not name one either.",
                 "पृष्ठ पर कोई रचयिता नहीं लिखा, और इस पाठ के लिए पढ़े किसी स्रोत में भी नहीं; साइट के विवरण में भी नहीं है।"))
SA["madhurashtakam"] = S("madhurashtakam", "मधुराष्टकम्", author("Vallabhacharya (as named on the Wikisource page)", "वल्लभाचार्य (विकिस्रोत पृष्ठ के अनुसार)"))
SA["achyutashtakam"] = S("achyutashtakam", "अच्युताष्टकम्", SHANK)
SA["ganesha-pancharatnam"] = S("ganesha-pancharatnam", "गणेशपञ्चरत्नम्", SHANK)
SA["nirvana-shatakam"] = S("nirvana-shatakam", "निर्वाणषट्कम्",
    author("Adi Shankaracharya (traditional attribution; the page names no author)", "आदि शंकराचार्य (परम्परा से माना गया; पृष्ठ पर रचयिता का नाम नहीं है)"),
    wording=(3, "तीर्थं, यज्ञाः, रूपो on the site against तीर्थो, यज्ञः, रूपः on the page", "साइट पर तीर्थं, यज्ञाः, रूपो और पृष्ठ पर तीर्थो, यज्ञः, रूपः"),
    extra=("The page prints three alternative lines marked ‘अथवा’; the site keeps one reading of each.",
           "पृष्ठ पर ‘अथवा’ से जुड़ी तीन वैकल्पिक पंक्तियाँ छपी हैं; साइट पर उनमें से एक-एक पाठ रखा गया है।"))
SA["kanakadhara-stotram"] = S("kanakadhara-stotram", "कनकधारास्तोत्रम्",
    author("Adi Shankaracharya (as named on the Wikisource page and in its colophon)", "आदि शंकराचार्य (विकिस्रोत पृष्ठ और उसकी पुष्पिका के अनुसार)"))
SA["rudrashtakam"] = S("rudrashtakam", "रुद्राष्टकम्",
    author("Goswami Tulsidas (traditional attribution; the page names no author)", "गोस्वामी तुलसीदास (परम्परा से माना गया; पृष्ठ पर रचयिता का नाम नहीं है)"),
    wording=(1, "आपन्नमामीश on the site against आपन्नमाशीश on the page", "साइट पर आपन्नमामीश और पृष्ठ पर आपन्नमाशीश"))
SA["aditya-hridayam"] = S("aditya-hridayam", "आदित्यहृदयम्",
    author("Sage Agastya in the Valmiki Ramayana, Yuddha Kanda (as the site's description says; the page names no author)", "वाल्मीकि रामायण, युद्धकाण्ड में अगस्त्य ऋषि (जैसा साइट के विवरण में है; पृष्ठ पर रचयिता का नाम नहीं है)"))
SA["bhavani-ashtakam"] = S("bhavani-ashtakam", "भवान्यष्टकम्", author("Adi Shankaracharya (as named on the Wikisource page and in its colophon)", "आदि शंकराचार्य (विकिस्रोत पृष्ठ और उसकी पुष्पिका के अनुसार)"))
SA["devi-aparadha-kshamapana"] = S("devi-aparadha-kshamapana", "देव्यपराधक्षमापनस्तोत्रम्",
    author("Adi Shankaracharya (as named on the Wikisource page and in its colophon)", "आदि शंकराचार्य (विकिस्रोत पृष्ठ और उसकी पुष्पिका के अनुसार)"))
SA["annapurna-stotram"] = S("annapurna-stotram", "अन्नपूर्णास्तोत्रम्",
    author("Adi Shankaracharya (named in the page's colophon)", "आदि शंकराचार्य (पृष्ठ की पुष्पिका के अनुसार)"))
SA["navagraha-stotram"] = S("navagraha-stotram", "नवग्रहस्तोत्रम्",
    author("Vyasa (as named on the Wikisource page and in its colophon)", "व्यास (विकिस्रोत पृष्ठ और उसकी पुष्पिका के अनुसार)"),
    extra=("No difference of wording. The page adds the name of each planet as a heading and, after the colophon, a second hymn (a Navagraha pida-hara stotra) which is not on the site.",
           "शब्दों में कोई भेद नहीं। पृष्ठ पर हर ग्रह का नाम शीर्षक के रूप में जोड़ा गया है और पुष्पिका के बाद एक दूसरा स्तोत्र (नवग्रहपीडाहर स्तोत्र) भी है, जो साइट पर नहीं है।"))
SA["dakshinamurti-stotram"] = S("dakshinamurti-stotram", "दक्षिणामूर्तिस्तोत्रम्",
    author("Adi Shankaracharya (as the site's description says; the page names no author)", "आदि शंकराचार्य (जैसा साइट के विवरण में है; पृष्ठ पर रचयिता का नाम नहीं है)"))
SA["bhaja-govindam"] = S("bhaja-govindam", "भजगोविन्दम्", SHANK,
    extra=("The page's heading links to a lyrics website, so the page may itself have been typed from a website; it also has the Hare Krishna mahamantra line, which is not on the site.",
           "पृष्ठ का शीर्षक एक गीत-शब्द वेबसाइट से जुड़ा है, इसलिए सम्भव है कि पृष्ठ स्वयं किसी वेबसाइट से टंकित हो; पृष्ठ पर हरे कृष्ण महामन्त्र की पंक्ति भी है, जो साइट पर नहीं है।"))
SA["purusha-suktam"] = S("purusha-suktam", "पुरुषसूक्तम्",
    author("Rigveda 10.90 (the page names no author)", "ऋग्वेद १०.९० (पृष्ठ पर रचयिता का नाम नहीं है)"),
    extra=("The page begins with an extra opening mantra (‘ॐ तच्छंयोरावृणीमहे…’) which is not on the site.",
           "पृष्ठ के आरम्भ में एक अतिरिक्त मन्त्र (‘ॐ तच्छंयोरावृणीमहे…’) है, जो साइट पर नहीं है।"))
SA["isha-upanishad"] = S("isha-upanishad", "ईशोपनिषत्",
    author("Shukla Yajurveda, Vajasaneyi Samhita ch. 40 (the page names no author)", "शुक्ल यजुर्वेद, वाजसनेयी संहिता अध्याय ४० (पृष्ठ पर रचयिता का नाम नहीं है)"))
SA["gurvashtakam"] = S("gurvashtakam", "गुर्वष्टकम्", SHANK, edition=SK2,
    extra=("The page transcribes scanned pages 152 to 154 of the 1910 volume. The refrain line is written out in every verse on the site; the page abbreviates it in places, and some letters on the page are garbled; both show up as differences.",
           "पृष्ठ १९१० की पुस्तक के स्कैन किए पृष्ठ १५२ से १५४ से टंकित है। टेक की पंक्ति साइट पर हर श्लोक में पूरी लिखी है; पृष्ठ पर कुछ जगह संक्षिप्त है और कुछ अक्षर बिगड़े हैं; दोनों भेद के रूप में दिखते हैं।"))
SA["hanumat-pancharatnam"] = S("hanumat-pancharatnam", "हनुमत्पञ्चरत्नम्", SHANK, edition=SK2)
SA["shiv-panchakshara-stotram"] = S("shiv-panchakshara-stotram", "शिवपञ्चाक्षरस्तोत्रम्", SHANK, edition=SK1, copied=False,
    wording=(3, "मन्दारपुष्प, बहुपुष्प… on the site against मन्दारमुख्य on the page; the page has ‘मकारमहिताय’ where the site has ‘मकाराय’; the page's ‘विलोचनाय’ is ‘त्रिलोचनाय’ on the site", "साइट पर मन्दारपुष्प और पृष्ठ पर मन्दारमुख्य; पृष्ठ पर ‘मकारमहिताय’ और साइट पर ‘मकाराय’; पृष्ठ पर ‘विलोचनाय’ और साइट पर ‘त्रिलोचनाय’"),
    extra=("The closing verse on the site (‘पञ्चाक्षरमिदं पुण्यं यः पठेच्छिवसन्निधौ…’) is not on the page, which ends with its colophon. Its source is not recorded; it was typed by hand in an earlier session.",
           "साइट का अन्तिम श्लोक (‘पञ्चाक्षरमिदं पुण्यं यः पठेच्छिवसन्निधौ…’) पृष्ठ पर नहीं है; पृष्ठ अपनी पुष्पिका पर समाप्त होता है। इसका स्रोत दर्ज नहीं है; यह पहले के कार्य-सत्र में हाथ से टंकित किया गया था।"))
SA["shiva-mahimna-stotram"] = S("shiva-mahimna-stotram", "शिवमहिम्नःस्तोत्रम्", author("Pushpadanta (as named on the Wikisource page)", "पुष्पदन्त (विकिस्रोत पृष्ठ के अनुसार)"), edition=BR_ED)
SA["sankatnashan-ganesh-stotram"] = S("sankatnashan-ganesh-stotram", "सङ्कटनाशनगणेशस्तोत्रम्",
    author("Narada Purana (as named on the Wikisource page)", "नारद पुराण (विकिस्रोत पृष्ठ के अनुसार)"), edition=BR_ED,
    wording=(2, "भालचन्द्रं and परम् on the site against फालचन्द्रं and प्रभो on the page", "साइट पर भालचन्द्रं और परम् तथा पृष्ठ पर फालचन्द्रं और प्रभो"))
SA["surya-ashtakam"] = S("surya-ashtakam", "सूर्याष्टकम्",
    author("Samba (as the site's description says, not found on the page; the Wikisource page gives ‘author unknown’)", "साम्ब (जैसा साइट के विवरण में है, पृष्ठ पर नहीं मिलता; विकिस्रोत पृष्ठ पर ‘रचयिता अज्ञात’ लिखा है)"), edition=BR_ED,
    wording=(1, "ग्रहपीडा on the site against प्रहपीडा on the page", "साइट पर ग्रहपीडा और पृष्ठ पर प्रहपीडा"),
    extra=("The refrain ‘तं सूर्यं प्रणमाम्यहम्’ is written out in every verse on the site and abbreviated on the page. The page also has a final verse (‘आमिषं मधुपानं च…’) that is not on the site.",
           "टेक ‘तं सूर्यं प्रणमाम्यहम्’ साइट पर हर श्लोक में पूरी लिखी है और पृष्ठ पर संक्षिप्त है। पृष्ठ पर एक अन्तिम श्लोक (‘आमिषं मधुपानं च…’) भी है, जो साइट पर नहीं है।"))
SA["bilvashtakam"] = S("bilvashtakam", "बिल्वाष्टकम्", None, edition=BR_ED,
    wording=(3, "महादेवस्य पूजार्थं and प्रयागमाधवं दृष्ट्वा on the site against महादेवैश्च पूजार्थ and प्रयागमे दृष्ट्वा on the page, and the page has the extra word ‘गया’ in the Kashi-Prayag line", "साइट पर ‘महादेवस्य पूजार्थं’ और ‘प्रयागमाधवं दृष्ट्वा’ तथा पृष्ठ पर ‘महादेवैश्च पूजार्थ’ और ‘प्रयागमे दृष्ट्वा’, और काशी-प्रयाग की पंक्ति में पृष्ठ पर अतिरिक्त शब्द ‘गया’"),
    extra=("The page names its author as unknown, and no other source read for this text names one.",
           "पृष्ठ पर रचयिता ‘अज्ञात’ लिखा है और इस पाठ के लिए पढ़े किसी अन्य स्रोत में भी नहीं मिलता।"))
SA["ganapati-atharvashirsha"] = S("ganapati-atharvashirsha", "गणपत्यथर्वशीर्षम्",
    author("Atharvaveda tradition, Ganapati Upanishad (the pages name no author)", "अथर्ववेद-परम्परा, गणपति उपनिषद् (पृष्ठों पर रचयिता का नाम नहीं है)"),
    extra=("No difference of wording. The page adds section headings (such as ‘स्वरूपतत्त्व’, ‘फलश्रुति’) and a closing line. A second Wikisource page, ‘गणपत्यथर्वशीर्षोपनिषत्’ (revision 100769), reads differently in 17 places and in its opening and closing mantras; the site follows the first page, not this one.",
           "शब्दों में कोई भेद नहीं। पृष्ठ पर खण्डों के शीर्षक (जैसे ‘स्वरूपतत्त्व’, ‘फलश्रुति’) और एक समापन-पंक्ति जोड़ी गई है। दूसरा विकिस्रोत पृष्ठ ‘गणपत्यथर्वशीर्षोपनिषत्’ (संशोधन १००७६९) १७ स्थानों पर और आरम्भ व अन्त के मन्त्रों में भिन्न पढ़ता है; साइट पहले पृष्ठ का अनुसरण करती है, इसका नहीं।"),
    checked=[chk("Sanskrit Wikisource, ‘गणपत्यथर्वशीर्षोपनिषत्’, revision 100769 (second transcription, differs)", "संस्कृत विकिस्रोत, ‘गणपत्यथर्वशीर्षोपनिषत्’, संशोधन १००७६९ (दूसरा टंकण, भिन्न)", wurl("sa", "गणपत्यथर्वशीर्षोपनिषत्"))])
SA["shri-suktam"] = S("shri-suktam", "श्रीसूक्तम्", copied=False, auth=
    author("Rigveda khila, Shri Sukta (the page names no author)", "ऋग्वेद का खिल भाग, श्रीसूक्त (पृष्ठ पर रचयिता का नाम नहीं है)"),
    extra=("The site's earlier version was marked as a popular text; the Wikisource page is a close but not identical text. Where they differ the page mostly lacks visarga signs that the site has. The page continues after the 16th verse with further lines (‘पद्माननेपद्मऊरु…’ and others) that are not on the site.",
           "साइट का पहले का पाठ प्रचलित पाठ के रूप में चिह्नित था; विकिस्रोत पृष्ठ उसके बहुत निकट है पर हू-ब-हू नहीं। जहाँ भेद है वहाँ प्रायः पृष्ठ पर विसर्ग नहीं हैं जो साइट पर हैं। पृष्ठ पर सोलहवें श्लोक के बाद और पंक्तियाँ (‘पद्माननेपद्मऊरु…’ आदि) हैं, जो साइट पर नहीं हैं।"))
SA["kalabhairava-ashtakam"] = S("kalabhairava-ashtakam", "कालभैरवाष्टकम्", copied=False, auth=
    author("Adi Shankaracharya (traditional attribution, as the site's description says; the page names no author)", "आदि शंकराचार्य (परम्परा से माना गया, जैसा साइट के विवरण में है; पृष्ठ पर रचयिता का नाम नहीं है)"),
    wording=(2, "प्रशस्तचारुविग्रहं and कोटिभास्वरं on the site against प्रशस्तलोकविग्रहं and कोटिभास्करं on the page", "साइट पर प्रशस्तचारुविग्रहं और कोटिभास्वरं तथा पृष्ठ पर प्रशस्तलोकविग्रहं और कोटिभास्करं"),
    extra=("The site marked this text as a popular version, and the many spelling differences (the site writes the class nasal ङ् where the page writes anusvara, for example) suggest the site's text did not come from this page; the page is a comparison text here, not the proven source.",
           "साइट पर यह पाठ प्रचलित रूप के तौर पर चिह्नित था, और वर्तनी के अनेक भेद (जैसे जहाँ पृष्ठ पर अनुस्वार है वहाँ साइट पर ङ्) बताते हैं कि साइट का पाठ इस पृष्ठ से नहीं लिया गया था; यहाँ यह पृष्ठ मिलान का पाठ है, सिद्ध स्रोत नहीं।"))
SA["shiva-manasa-puja"] = S("shiva-manasa-puja", "शिवमानसपूजा",
    author("Adi Shankaracharya (traditional attribution, as the site's description says; the page names no author)", "आदि शंकराचार्य (परम्परा से माना गया, जैसा साइट के विवरण में है; पृष्ठ पर रचयिता का नाम नहीं है)"),
    wording=(1, "विहितमविहितं on the site against विदितमविदितं on the page (in both places it occurs)", "साइट पर विहितमविहितं और पृष्ठ पर विदितमविदितं (दोनों स्थानों पर)"),
    extra=("The page ends with an extra verse about reciting it three times a day (‘इत्येवं हरपूजने…’) which is not on the site.",
           "पृष्ठ के अन्त में दिन में तीन बार पाठ के बारे में एक अतिरिक्त श्लोक (‘इत्येवं हरपूजने…’) है, जो साइट पर नहीं है।"))
SA["ram-raksha-stotram"] = None   # two witnesses: built by hand in credits_spec.py

SA["mandukya-upanishad"] = S("mandukya-upanishad", "माण्डुक्योपनिषत्",
    author("Atharvaveda, Mandukya Upanishad (the page names no author)", "अथर्ववेद, माण्डूक्य उपनिषद् (पृष्ठ पर रचयिता का नाम नहीं है)"), i=1,
    extra=("No difference of wording. The page adds its title and closing lines. A second Wikisource page, ‘माण्डुक्योपनिषद्’ (revision 41448), reads differently in 9 places (mostly typing slips, and an added peace mantra); the site follows the first page.",
           "शब्दों में कोई भेद नहीं। पृष्ठ पर उसका शीर्षक और समापन की पंक्तियाँ जोड़ी गई हैं। दूसरा विकिस्रोत पृष्ठ ‘माण्डुक्योपनिषद्’ (संशोधन ४१४४८) ९ स्थानों पर भिन्न पढ़ता है (अधिकतर टंकण-भूलें और एक अतिरिक्त शान्ति-मन्त्र); साइट पहले पृष्ठ का अनुसरण करती है।"),
    checked=[chk("Sanskrit Wikisource, ‘माण्डुक्योपनिषद्’, revision 41448 (second transcription, differs)", "संस्कृत विकिस्रोत, ‘माण्डुक्योपनिषद्’, संशोधन ४१४४८ (दूसरा टंकण, भिन्न)", wurl("sa", "माण्डुक्योपनिषद्"))])

SA["durga-chalisa"] = S("durga-chalisa", "दुर्गा चालीसा",
    author("Devidas (named in the text itself, in the line ‘देवीदास शरण निज जानी’; the page names no author)", "देवीदास (पाठ में ही नामित, पंक्ति ‘देवीदास शरण निज जानी’ में; पृष्ठ पर रचयिता का नाम नहीं है)"),
    extra=("This is a page of Sanskrit Wikisource holding a Hindi text. The page also lists related pages (Gayatri chalisa, Durga aarti and others) below the text; they are not on the site. Chalisa wording varies between booklets.",
           "यह संस्कृत विकिस्रोत का पृष्ठ है जिसमें हिन्दी पाठ है। पृष्ठ पर पाठ के नीचे सम्बन्धित पृष्ठों (गायत्री चालीसा, दुर्गा आरती आदि) की सूची भी है; वह साइट पर नहीं है। चालीसा के शब्द पुस्तिका-पुस्तिका में बदलते हैं।"))

SA["mahishasura-mardini"] = S("mahishasura-mardini", "महिषासुरमर्दिनी स्तोत्रम्",
    author("Adi Shankaracharya (traditional attribution, as the site's description says; the page names no author)", "आदि शंकराचार्य (परम्परा से माना गया, जैसा साइट के विवरण में है; पृष्ठ पर रचयिता का नाम नहीं है)"))
SA["mahishasura-mardini"]["how"] = {
    "en": "Compared on %s with revision 420408 of the page. The text was copied from this page in an earlier session and typo-corrected then (the corrections are listed in the build scripts under tools/); the revision copied then was not recorded. 6 letter-level spelling differences remain (vowel length, conjuncts such as सूनुसुते for the page's सुनूसुते). One verse needs checking: in the page's current text, verse 11 is garbled by markup damage (it begins ‘अयि वहंंं …’) while the site reads ‘अयि सुमनः सुमनः सुमनः सुमनः सुमनोहरकान्तियुते …’; the site's reading cannot be backed by the current revision, and the earlier revision it came from was not recorded. The page's title and closing lines are not on the site. Not checked against a printed edition." % DATE_EN,
    "hi": "%s को पृष्ठ के संशोधन ४२०४०८ से मिलाया गया। पाठ पहले के कार्य-सत्र में इसी पृष्ठ से लिया गया और तब टंकण की भूलें सुधारी गईं (सुधार निर्माण-स्क्रिप्टों में दर्ज हैं); तब कौन-सा संशोधन लिया गया, यह दर्ज नहीं किया गया। ६ अक्षर-स्तर के वर्तनी-भेद शेष हैं (ह्रस्व-दीर्घ, संयुक्ताक्षर, जैसे पृष्ठ के सुनूसुते के स्थान पर सूनुसुते)। एक श्लोक की जाँच चाहिए: पृष्ठ के वर्तमान पाठ में श्लोक ११ मार्कअप की क्षति से बिगड़ा है (वह ‘अयि वहंंं …’ से आरम्भ होता है) जबकि साइट पर ‘अयि सुमनः सुमनः सुमनः सुमनः सुमनोहरकान्तियुते …’ है; साइट के इस पाठ को वर्तमान संशोधन का समर्थन नहीं है, और जिस पुराने संशोधन से वह आया, वह दर्ज नहीं है। पृष्ठ का शीर्षक और समापन की पंक्तियाँ साइट पर नहीं हैं। छपे संस्करण से नहीं मिलाया गया।" % DATE_HI}

SA["ya-devi-stuti"] = {
    "author": author("Devi Mahatmya (Markandeya Purana, chapter 85 on the page; the Wikisource header names Vedavyasa as the author of the Purana); spoken by the gods in the text", "देवी माहात्म्य (मार्कण्डेय पुराण, पृष्ठ पर अध्याय ८५; विकिस्रोत पृष्ठ का शीर्षक-खण्ड पुराण के रचयिता के रूप में वेदव्यास का नाम देता है); पाठ में देवता स्तुति करते हैं"),
    "text": [dict(POP)],
    "checked": [ws("मार्कण्डेयपुराणम्/अध्यायः ०८१-०८५", rev("ya-devi-stuti"), note=("chapter 85, read to compare", "अध्याय ८५, मिलान के लिए पढ़ा गया"))],
    "how": {"en": "The site's text is a popular selection typed in an earlier session; its source was not recorded. Compared on %s with revision 410281 of the Wikisource page of Markandeya Purana chapters 81 to 85, which is used here only for comparison. The site has 24 entries running from ‘नमो देव्यै महादेव्यै’ (85.7) to ‘चितिरूपेण…’ (85.37). It leaves out the page's verses 85.8 to 85.11 (‘रौद्रायै नमो नित्यायै…’ to ‘अतिसौम्यातिरौद्रायै…’) and the two ‘या देवी’ lines for धृति and नीति, which the page has; the site's selection is therefore not the whole run of the chapter. The wording otherwise matches except for 2 small spelling differences and one slip on the page (‘मनो नमः’ where the site reads ‘नमो नमः’). The stuti is chapter 5 of the Devi Mahatmya in the usual numbering; only the page's own numbering (85) was read. Not checked against a printed edition." % DATE_EN,
            "hi": "साइट का पाठ पहले के कार्य-सत्र में टंकित प्रचलित चयन है; उसका स्रोत दर्ज नहीं है। %s को मार्कण्डेय पुराण के अध्याय ८१ से ८५ के विकिस्रोत पृष्ठ के संशोधन ४१०२८१ से मिलाया गया, जिसे यहाँ केवल मिलान के लिए रखा गया है। साइट पर २४ प्रविष्टियाँ हैं, जो ‘नमो देव्यै महादेव्यै’ (८५.७) से ‘चितिरूपेण…’ (८५.३७) तक चलती हैं। पृष्ठ के श्लोक ८५.८ से ८५.११ (‘रौद्रायै नमो नित्यायै…’ से ‘अतिसौम्यातिरौद्रायै…’ तक) और धृति तथा नीति की दो ‘या देवी’ पंक्तियाँ साइट पर छोड़ी गई हैं, जो पृष्ठ पर हैं; इसलिए साइट का पाठ अध्याय की पूरी शृंखला नहीं, एक चयन है। शेष पाठ २ छोटे वर्तनी-भेदों और पृष्ठ की एक भूल (साइट पर ‘नमो नमः’ के स्थान पर पृष्ठ पर ‘मनो नमः’) को छोड़कर मिलता है। यह स्तुति देवी माहात्म्य के प्रचलित क्रमांक में अध्याय ५ है; केवल पृष्ठ का अपना क्रमांक (८५) पढ़ा गया। छपे संस्करण से नहीं मिलाया गया।" % DATE_HI}}

# ---- added last: two texts found after the first pass
SA["ramashtakam"] = S("ramashtakam", "श्रीरामाष्टकम्",
    author("Paramahamsa Swami Brahmananda (as named in the closing line of the Wikisource page: ‘इति श्रीपरमहंसस्वामिब्रह्मानन्दविरचितं श्रीरामाष्टकं सम्पूर्णम्’); not identified further",
           "परमहंस स्वामी ब्रह्मानन्द (विकिस्रोत पृष्ठ की अन्तिम पंक्ति ‘इति श्रीपरमहंसस्वामिब्रह्मानन्दविरचितं श्रीरामाष्टकं सम्पूर्णम्’ के अनुसार); इससे आगे पहचान नहीं हो सकी"),
    i=1, extra=("The page has the eight verses and the closing verse of benefit, as the site does. A different page, ‘रामाष्टकम्’, holds another hymn and was not used.",
                "पृष्ठ में आठ श्लोक और फलश्रुति का अन्तिम श्लोक हैं, जैसा साइट पर है। ‘रामाष्टकम्’ नामक दूसरे पृष्ठ पर अलग स्तोत्र है और उसे नहीं लिया गया।"))
SA["saraswati-vandana"] = S("saraswati-vandana", "सरस्वतीस्तोत्राणि", None, copied=False,
    extra=("The page has the same two verses and one more opening verse (‘सरस्वति नमस्तुभ्यं वरदे कामरूपिणि…’) that is not on the site. The page names no author and no source read names one: anonymous, traditional.",
           "पृष्ठ पर यही दो श्लोक हैं और आरम्भ में एक श्लोक (‘सरस्वति नमस्तुभ्यं वरदे कामरूपिणि…’) और है जो साइट पर नहीं है। पृष्ठ पर कोई रचयिता नहीं लिखा और पढ़े किसी स्रोत में भी नहीं: अज्ञात, पारम्परिक।"))
