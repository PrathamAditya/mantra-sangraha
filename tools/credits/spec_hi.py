"""Credit records for the Hindi (and Marathi, Gujarati) texts: chalisas, aartis, stutis and bhajans.
No free source for their wording was found (see how); the author line is what the text itself names, plus what English Wikipedia says (read only)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cr_lib import *

H = {}
WP = "https://en.wikipedia.org/wiki/"
def wp(title, rev, en_note, hi_note):
    return chk("English Wikipedia, ‘%s’, revision %d (read only; %s)" % (title.replace("_", " "), rev, en_note),
               "अंग्रेज़ी विकिपीडिया, ‘%s’, संशोधन %s (केवल पढ़ा गया; %s)" % (HI_WP[title], dn(rev), hi_note), WP + title)
HI_WP = {"Om_Jai_Jagdish_Hare": "ॐ जय जगदीश हरे", "Hanuman_Chalisa": "हनुमान चालीसा", "Ganesha_Chalisa": "गणेश चालीसा", "Shiva_Chalisa": "शिव चालीसा",
         "Vaishnava_Jana_To": "वैष्णव जन तो", "Raghupati_Raghava_Raja_Ram": "रघुपति राघव राजा राम", "Rudrashtakam": "रुद्राष्टकम्"}

NOSRC = ("No free source was found for this wording: Hindi and Sanskrit Wikisource were searched on 7 December 2026 and have no page of it. Gita Press booklets and bhakti websites are copyrighted or unlicensed and were not copied. The site's text is a popular version typed in an earlier session; where it came from was not recorded, so it was not compared with any printed edition and its verse count was not checked against a source. The wording varies from region to region and between booklets.",
         "इस पाठ का कोई मुक्त स्रोत नहीं मिला: ७ दिसम्बर २०२६ को हिन्दी और संस्कृत विकिस्रोत में खोजा गया, वहाँ इसका कोई पृष्ठ नहीं है। गीता प्रेस की पुस्तिकाएँ और भक्ति-वेबसाइटें कॉपीराइट या बिना अनुमति की हैं, इसलिए उनसे नकल नहीं की गई। साइट का पाठ पहले के कार्य-सत्र में टंकित प्रचलित रूप है; वह कहाँ से लिया गया, दर्ज नहीं है, इसलिए उसे किसी छपे संस्करण से नहीं मिलाया गया और उसकी श्लोक-संख्या किसी स्रोत से नहीं जाँची गई। शब्द क्षेत्र-क्षेत्र और पुस्तिका-पुस्तिका में बदलते हैं।")

def pop(id, auth, extra=None, checked=None, how=None):
    en, hi = how if how else NOSRC
    if extra: en += " " + extra[0]; hi += " " + extra[1]
    H[id] = {"author": auth, "text": [dict(POP)], "checked": checked or [], "how": {"en": en, "hi": hi}}

def named(en_name, hi_name, line, en_extra="", hi_extra=""):
    """author line for a poet who signs the last verses of the text"""
    return author("%s (named in the text itself, in the line ‘%s’%s)" % (en_name, line, en_extra), "%s (पाठ में ही नामित, पंक्ति ‘%s’ में%s)" % (hi_name, line, hi_extra))

# ---- chalisas
pop("hanuman-chalisa", named("Goswami Tulsidas", "गोस्वामी तुलसीदास", "तुलसीदास सदा हरि चेरा", "; English Wikipedia also gives Tulsidas, a 16th-century poet-saint, as the author", "; अंग्रेज़ी विकिपीडिया भी लेखक के रूप में तुलसीदास को देता है, जो सोलहवीं सदी के सन्त-कवि थे"),
    checked=[wp("Hanuman_Chalisa", 1384143998, "authorship", "रचयिता")],
    extra=("The site's text has 43 entries: the opening couplets, the 40 chaupais and the closing couplet.", "साइट के पाठ में ४३ प्रविष्टियाँ हैं: आरम्भ के दोहे, ४० चौपाइयाँ और अन्त का दोहा।"))
pop("shiv-chalisa", named("Ayodhyadas", "अयोध्यादास", "कहत अयोध्यादास तुम", " and again ‘कहैं अयोध्यादास आस तुम्हारी’", " और फिर ‘कहैं अयोध्यादास आस तुम्हारी’ में"),
    checked=[wp("Shiva_Chalisa", 1327176762, "no author named there", "वहाँ रचयिता का नाम नहीं")])
pop("ganesh-chalisa", author("Ramsundar (the text has the line ‘भजत रामसुन्दर प्रभुदासा’; English Wikipedia says the author named in the hymn is Ram Sunder Prabhu Das, and that Tulsidas is also commonly thought to have written it; no source read settles it)",
                             "रामसुन्दर (पाठ में पंक्ति ‘भजत रामसुन्दर प्रभुदासा’ है; अंग्रेज़ी विकिपीडिया के अनुसार स्तोत्र में नामित रचयिता राम सुन्दर प्रभु दास हैं और तुलसीदास को भी प्रायः इसका रचयिता माना जाता है; पढ़े किसी स्रोत से यह तय नहीं होता)"),
    checked=[wp("Ganesha_Chalisa", 1367665388, "authorship; the article links a Hindi Wikisource page", "रचयिता; लेख एक हिन्दी विकिस्रोत पृष्ठ से जुड़ा है")])

# ---- aartis
pop("om-jai-jagdish-hare", author("Shardha Ram Phillauri, written about 1870 (as English Wikipedia says; the text itself does not name him)", "श्रद्धाराम फिल्लौरी, लगभग १८७० में रचित (जैसा अंग्रेज़ी विकिपीडिया कहता है; पाठ में उनका नाम नहीं है)"),
    checked=[wp("Om_Jai_Jagdish_Hare", 1379705891, "composer and date", "रचयिता और समय")])
pop("jai-ganesh-deva", author("‘Sur Shyam’, named in the closing verse (‘सूर श्याम शरण आए’); not identified further", "‘सूर श्याम’, अन्तिम पद में नामित (‘सूर श्याम शरण आए’); इससे आगे पहचान नहीं हो सकी"))
SHIVANAND = author("Swami Shivanand, named in the closing verse (‘कहत शिवानन्द स्वामी’); not identified further", "स्वामी शिवानन्द, अन्तिम पद में नामित (‘कहत शिवानन्द स्वामी’); इससे आगे पहचान नहीं हो सकी")
pop("om-jai-shiv-omkara", SHIVANAND)
pop("jai-ambe-gauri", SHIVANAND)
pop("satyanarayan-aarti", SHIVANAND)
for k in ("aarti-kunj-bihari", "aarti-hanuman-lala", "om-jai-lakshmi-mata", "om-jai-saraswati-mata", "ambe-tu-hai-jagdambe", "om-jai-gange-mata", "shani-dev-aarti"):
    pop(k, None, extra=("No author is named in the text, and no source read names one: anonymous, traditional.", "पाठ में कोई रचयिता नहीं है और पढ़े किसी स्रोत में भी नहीं: अज्ञात, पारम्परिक।"))
pop("ramayan-ji-ki-aarti", author("Goswami Tulsidas (attributed, as the site's description says; the text only has the line ‘तात मात सब बिधि तुलसी की’ and no source read confirms the attribution)", "गोस्वामी तुलसीदास (जैसा साइट के विवरण में है; पाठ में केवल ‘तात मात सब बिधि तुलसी की’ पंक्ति है और पढ़े किसी स्रोत से इसकी पुष्टि नहीं होती)"))

# ---- stuti
pop("shri-ram-stuti", named("Goswami Tulsidas", "गोस्वामी तुलसीदास", "इति वदति तुलसीदास"),
    extra=("As the site's description says, the first part is from the Vinay Patrika and the last lines from the Ramcharitmanas (Bal Kand); the printed editions of those books were not opened for this check.",
           "जैसा साइट के विवरण में है, पहला भाग विनयपत्रिका से और अन्त की पंक्तियाँ रामचरितमानस (बालकाण्ड) से हैं; इस जाँच के लिए उन पुस्तकों के छपे संस्करण नहीं खोले गए।"))
pop("sankatmochan-hanumanashtak", author("Goswami Tulsidas (attributed, as the site's description says; the text does not name him and no source read confirms the attribution)", "गोस्वामी तुलसीदास (जैसा साइट के विवरण में है; पाठ में उनका नाम नहीं है और पढ़े किसी स्रोत से इसकी पुष्टि नहीं होती)"))

# ---- bhajans
pop("bhajan-payoji-maine", named("Mirabai", "मीराबाई", "मीरा के प्रभु गिरिधर नागर"))
pop("bhajan-mere-to-giridhar", named("Mirabai", "मीराबाई", "दासि मीरा लाल गिरधर"))
SURDAS = lambda line: named("Surdas, a 16th-century poet (the century as given on English Wikisource's author page)", "सूरदास, सोलहवीं सदी के कवि (सदी अंग्रेज़ी विकिस्रोत के लेखक-पृष्ठ के अनुसार)", line)
pop("bhajan-maiya-mori", SURDAS("सूरदास तब बिहँसि जसोदा"),
    checked=[chk("English Wikisource, ‘Author:Surdas’, revision 8873665 (read only; the century)", "अंग्रेज़ी विकिस्रोत, ‘Author:Surdas’, संशोधन ८८७३६६५ (केवल पढ़ा गया; सदी)".replace("Author:Surdas", "लेखक: सूरदास"), "https://en.wikisource.org/wiki/Author:Surdas")])
pop("bhajan-prabhu-more-avagun", SURDAS("सूर सु मिलि बिगरो"),
    checked=[chk("English Wikisource, ‘Author:Surdas’, revision 8873665 (read only; the century)", "अंग्रेज़ी विकिस्रोत, ‘लेखक: सूरदास’, संशोधन ८८७३६६५ (केवल पढ़ा गया; सदी)", "https://en.wikisource.org/wiki/Author:Surdas")])
pop("bhajan-thumak-chalat", named("Goswami Tulsidas", "गोस्वामी तुलसीदास", "तुलसीदास अति आनंद"))
pop("bhajan-vaishnav-jan", named("Narsinh Mehta, a 15th-century poet-saint of Junagadh (as English Wikipedia says)", "नरसिंह मेहता, जूनागढ़ के पन्द्रहवीं सदी के सन्त-कवि (जैसा अंग्रेज़ी विकिपीडिया कहता है)", "भणे नरसैयो"),
    checked=[wp("Vaishnava_Jana_To", 1381643624, "author and century", "रचयिता और सदी")],
    extra=("The poem is Gujarati; the site shows it in Devanagari script, which is the site's own rendering.", "पद गुजराती है; साइट पर वह देवनागरी लिपि में दिखाया गया है, जो साइट का अपना रूपान्तर है।"))
pop("bhajan-sundar-te-dhyan", named("Tukaram", "तुकाराम", "तुका म्हणे"),
    extra=("The abhang is Marathi, shown in Devanagari.", "अभंग मराठी में है और देवनागरी में दिखाया गया है।"))
pop("bhajan-raghupati-raghav", None,
    checked=[wp("Raghupati_Raghava_Raja_Ram", 1388152979, "origin", "उद्गम")],
    extra=("The text names no author. English Wikipedia says its origin is not clear: it is variously said to come from Tulsidas or from a 17th-century prayer by Ramdas, and Gandhi's version added lines; the tune is by Vishnu Digambar Paluskar. The site shows a short three-line version.",
           "पाठ में कोई रचयिता नहीं है। अंग्रेज़ी विकिपीडिया के अनुसार इसका उद्गम स्पष्ट नहीं है: कहीं तुलसीदास से, कहीं रामदास की सत्रहवीं सदी की प्रार्थना से बताया जाता है, और गांधीजी के रूप में पंक्तियाँ जोड़ी गई थीं; धुन विष्णु दिगम्बर पलुस्कर की है। साइट पर तीन पंक्तियों का छोटा रूप है।"))
