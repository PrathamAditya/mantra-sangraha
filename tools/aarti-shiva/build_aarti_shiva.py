"""Builds src/aarti-shiva.js (aartis of Ganesha, Shiva and Shani).

Sources (all opened and read for this file):
  * 'Aarti-Sangraha' (ed. Vasudev Moreshwar Potdar, Bombay, revised 3rd ed., Shake 1810 = 1888), page scan on Wikimedia Commons
    (File:आरती-संग्रह.pdf, 191 pdf pages, public domain). Marathi aartis, typed by eye from the page images: tools/aarti-shiva/transcripts.py
  * Sanskrit Wikisource 'शिव आरती' (revid 33009), copied from the cached page.
Usage: python3 -I build_aarti_shiva.py <ws raw dir (ms-wt3/raw)> <out src/aarti-shiva.js>
Nothing is translated or copied from any other site; sanskritdocuments, bhakti sites, Gita Press were not used."""
import json, os, re, sys, hashlib, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from transcripts import T
RAW = sys.argv[1]; OUT = sys.argv[2]

def cache_path(wiki, title):   # same rule as ms-wt3/tools/ws.py
    d = os.path.join(RAW, wiki)
    return os.path.join(d, hashlib.sha1(title.encode()).hexdigest()[:10] + "_" + "".join(c if c.isalnum() else "_" for c in title)[:60] + ".json")

SCAN_URL = "https://commons.wikimedia.org/wiki/File:%E0%A4%86%E0%A4%B0%E0%A4%A4%E0%A5%80-%E0%A4%B8%E0%A4%82%E0%A4%97%E0%A5%8D%E0%A4%B0%E0%A4%B9.pdf"
RAMDAS_URL = "https://mr.wikisource.org/wiki/%E0%A4%B8%E0%A4%BE%E0%A4%B9%E0%A4%BF%E0%A4%A4%E0%A5%8D%E0%A4%AF%E0%A4%BF%E0%A4%95:%E0%A4%B8%E0%A4%AE%E0%A4%B0%E0%A5%8D%E0%A4%A5_%E0%A4%B0%E0%A4%BE%E0%A4%AE%E0%A4%A6%E0%A4%BE%E0%A4%B8_%E0%A4%B8%E0%A5%8D%E0%A4%B5%E0%A4%BE%E0%A4%AE%E0%A5%80"
LIC_SCAN = "Public domain (1888 printing; Commons licence tag: PD India, PD US expired)"

def scan_credit(pages_en, pages_hi, author, how_en, how_hi, ramdas=False):
    return {
        "author": author,
        "text": [{
            "en": "Aarti-Sangraha, ed. Vasudev Moreshwar Potdar, Bombay, revised third edition, 1888 (Shake 1810), " + pages_en + ". Page scan on Wikimedia Commons, typed by eye from the page images",
            "hi": "आरती-संग्रह, सं. वासुदेव मोरेश्वर पोतदार, मुम्बई, सुधारी हुई तीसरी आवृत्ति, १८८८ (शके १८१०), " + pages_hi + "। विकिमीडिया कॉमन्स पर पन्नों का स्कैन; पृष्ठ-चित्रों से हाथ से लिखा गया",
            "url": SCAN_URL, "lic": LIC_SCAN}],
        "checked": ([{"en": "Marathi Wikisource author page for Samarth Ramdas (1608-1682), read only for his dates", "hi": "समर्थ रामदास (१६०८–१६८२) का मराठी विकिस्रोत लेखक-पृष्ठ, केवल तिथियों के लिए देखा गया", "url": RAMDAS_URL}] if ramdas else []),
        "how": {"en": how_en, "hi": how_hi},
        "edition": {"en": "The edition states that the aartis were gathered from many places and corrected by the editor. Printed and read in the 1888 third edition only.", "hi": "संस्करण में लिखा है कि आरतियाँ अनेक स्थानों से जुटाकर संपादक ने शुद्ध कीं। केवल १८८८ की तीसरी आवृत्ति देखी गई।"},
    }

COMMON_HOW_EN = ("Single printed source, no second witness found. Typed by eye from the page image (the scan's own text layer is unusable), then read again at larger scale. "
                 "The printed marks that stand for the refrain (such as जय०) were left out because the site repeats the refrain. The print's double danda after each quarter-line was "
                 "written as a danda, with a double danda at the end of the stanza. Spelling, vowel length and anusvara are as printed and differ in places from today's usage. ")
COMMON_HOW_HI = ("एक ही मुद्रित स्रोत; कोई दूसरा पाठ नहीं मिला। पृष्ठ-चित्र से हाथ से लिखा गया (स्कैन की अपनी पाठ-परत काम की नहीं है), फिर बड़े आकार में दोबारा पढ़ा गया। "
                 "टेक के संकेत (जैसे जय०) छोड़ दिए गए, क्योंकि साइट टेक दोहराती है। हर चरण के बाद छपा दोहरा दण्ड एक दण्ड में लिखा गया और पद के अन्त में दोहरा दण्ड रखा गया। "
                 "वर्तनी, मात्राएँ और अनुस्वार जैसे छपे हैं वैसे हैं और कहीं-कहीं आज के प्रयोग से भिन्न हैं। ")

def mar(id, god, form, t_en, t_hi, about_en, about_hi, author, extra_en, extra_hi, tags, refrain_short, ramdas=False, pages=None):
    d = T[id]; n = len(d["stanzas"])
    pr = d["printed"]
    cr = scan_credit("printed page " + ("s " if "-" in pr else "") + pr, "मुद्रित पृष्ठ " + pr.replace("-", "–").translate(str.maketrans("0123456789", "०१२३४५६७८९")), author,
                     COMMON_HOW_EN + "Stanza count (%d) matches the print's own numbering. " % n + extra_en,
                     COMMON_HOW_HI + "पदों की संख्या (%s) छपी गिनती से मिलती है। " % str(n).translate(str.maketrans("0123456789", "०१२३४५६७८९")) + extra_hi, ramdas)
    pada = lambda ls: "\n".join(l + (" ॥" if i == len(ls) - 1 else " ।") for i, l in enumerate(ls))
    v = [{"k": "refrain", "x": pada(d["refrain"])}] + [{"k": "stanza", "x": pada(s)} for s in d["stanzas"]]
    r = {"id": id, "kind": "aarti", "god": god}
    if form: r["form"] = form
    r.update({"t": {"en": t_en, "hi": t_hi}, "about": {"en": about_en, "hi": about_hi}, "v": v, "refrain": refrain_short, "lang": "mr", "src": "scan", "tags": tags,
              "srcNote": {"en": "Text: typed by eye from the 1888 Aarti-Sangraha page scan (public domain). Single source, not compared with another text.", "hi": "पाठ: १८८८ के आरती-संग्रह के पन्नों के स्कैन से हाथ से लिखा गया (सार्वजनिक)। एक ही स्रोत; किसी दूसरे पाठ से नहीं मिलाया गया।"}, "credit": cr})
    return r

GOS = {"en": "Gosavinandan (the name in the last stanza; not otherwise identified)", "hi": "गोसावीनंदन (अन्तिम पद में आया नाम; और कोई पहचान नहीं की गई)"}
RAM = {"en": "Ramdas (the name in the last stanza); by tradition Samarth Ramdas, 1608-1682", "hi": "रामदास (अन्तिम पद में आया नाम); परम्परा से समर्थ रामदास, १६०८–१६८२"}
GAN = ["weekday:wed", "festival:ganesh-chaturthi"]
NOTE_EN = "Composer's name as printed; the book gives no further details. "
GANESH = {"en": "Ganesha", "hi": "गणेश"}

R = []
R.append(mar("aarti-karu-tuj-moraya", "ganesha", None, "Aarti Karu Tuj Moraya", "आरती करूं तुज मोरया",
  "A Marathi aarti to Ganesha, addressed as Moraya, with a two-line refrain and three stanzas. The print gives the tune as that of ‘Ovalu aarti madan gopala’. The last stanza names the poet Gosavinandan.",
  "गणेश की मराठी आरती, जिसमें उन्हें मोरया कहकर पुकारा गया है; दो पंक्तियों की टेक और तीन पद हैं। छपी प्रति में चाल ‘ओंवाळूं आरती मदन गोपाळा’ बताई गई है। अन्तिम पद में कवि गोसावीनंदन का नाम आता है।",
  GOS, NOTE_EN, "रचयिता का नाम जैसा छपा है वैसा लिया गया; पुस्तक और कोई विवरण नहीं देती। ", GAN, "आरती करूं तुज मोरया"))
R.append(mar("nanadravye-durva-shendur", "ganesha", None, "Nanadravye Durva Shendur", "नानाद्रव्यें दूर्वा शेंदुर",
  "A Marathi aarti to Ganesha. The first stanza lists the offerings (durva, shendur, shami leaves, laddu and modak) and the refrain says the poet has no power to describe his qualities. The last stanza names Gosavinandan.",
  "गणेश की मराठी आरती। पहले पद में चढ़ावे गिनाए गए हैं (दूर्वा, शेंदुर, शमीपत्र, लड्डू और मोदक) और टेक में कवि कहता है कि उसमें उनके गुण वर्णन करने की स्फूर्ति नहीं है। अन्तिम पद में गोसावीनंदन का नाम आता है।",
  GOS, NOTE_EN + "In print the first stanza stands before the refrain; here the refrain comes first as in the other aartis. One word in stanza 3 (कीर्ति) carries a mark in the print that may be an anusvara; it is typed without one. ",
  "रचयिता का नाम जैसा छपा है वैसा लिया गया; पुस्तक और कोई विवरण नहीं देती। छपी प्रति में पहला पद टेक से पहले है; यहाँ दूसरी आरतियों की तरह टेक पहले रखी गई है। तीसरे पद के एक शब्द (कीर्ति) पर छपाई में ऐसा चिह्न है जो अनुस्वार हो सकता है; उसे बिना अनुस्वार के लिखा गया है। ",
  GAN, "जय देव जय देव जय मंगलमूर्ती"))
R.append(mar("sukhakarta-dukhaharta", "ganesha", None, "Sukhakarta Dukhaharta", "सुखकर्ता दुःखहर्ता",
  "A Marathi aarti to Ganesha, sung at Ganesh puja in popular practice. Three stanzas; the refrain asks for darshan that fulfils wishes. The last stanza names ‘Das of Rama’, taken here as Samarth Ramdas by tradition. The wording is that of the 1888 printing.",
  "गणेश की मराठी आरती, लोकप्रचलन में गणेश-पूजा में गाई जाती है। तीन पद हैं; टेक में ऐसे दर्शन की माँग है जिससे मनोकामना पूरी होती है। अन्तिम पद में ‘दास रामाचा’ आता है, जिसे परम्परा से समर्थ रामदास माना जाता है। पाठ १८८८ की छपाई का है।",
  RAM, NOTE_EN + "The attribution to Samarth Ramdas is traditional; the book prints only the words ‘das ramacha’. ",
  "समर्थ रामदास से सम्बन्ध परम्परा का है; पुस्तक में केवल ‘दास रामाचा’ शब्द छपे हैं। ", GAN, "जय देव जय देव जय मंगलमूर्ती", ramdas=True))
R.append(mar("shendur-laal-chadhayo", "ganesha", None, "Shendur Laal Chadhayo", "शेंदुर लाल चढायो",
  "An aarti to Ganesha in Hindi wording, printed in Devanagari in a Marathi collection. It describes the red shendur on the elephant face and the laddu in his hand, and asks for refuge. The last stanza names Gosavinandan.",
  "गणेश की हिन्दी शब्दों वाली आरती, जो मराठी संग्रह में देवनागरी में छपी है। इसमें गजमुख पर चढ़े लाल शेंदुर और हाथ के लड्डू का वर्णन है और शरण माँगी गई है। अन्तिम पद में गोसावीनंदन का नाम आता है।",
  GOS, NOTE_EN + "Words such as ‘मनराज’ and ‘बिद्या’ in the refrain are as printed. ",
  "रचयिता का नाम जैसा छपा है वैसा लिया गया; पुस्तक और कोई विवरण नहीं देती। टेक के ‘मनराज’ और ‘बिद्या’ जैसे शब्द जैसे छपे हैं वैसे हैं। ",
  GAN, "जय जय जी मनराज बिद्यासुखदाता"))
R[-1]["lang"] = "hi"
R.append(mar("jai-dev-jai-dev-jai-vakratunda", "ganesha", None, "Jai Dev Jai Dev Jai Vakratunda", "जय देव जय देव जय वक्रतुंडा",
  "A Marathi aarti to Ganesha. The stanzas describe the mouse vehicle, the music and dance, and what he holds in his hands (axe, goad and laddu). The last stanza names Muktesvar.",
  "गणेश की मराठी आरती। पदों में मूषक वाहन, संगीत और नृत्य, तथा हाथों में धारण की हुई वस्तुओं (फरसा, अंकुश और लड्डू) का वर्णन है। अन्तिम पद में मुक्तेश्वर का नाम आता है।",
  {"en": "Muktesvar (the name in the last stanza; not otherwise identified)", "hi": "मुक्तेश्वर (अन्तिम पद में आया नाम; और कोई पहचान नहीं की गई)"}, NOTE_EN, "रचयिता का नाम जैसा छपा है वैसा लिया गया; पुस्तक और कोई विवरण नहीं देती। ",
  GAN, "जय देव जय देव जय वक्रतुंडा"))
R.append(mar("lavthavati-vikrala", "shiva", None, "Lavthavati Vikrala", "लवथवती विक्राळा",
  "A Marathi aarti to Shiva, printed under ‘Aarti Shivachya’, with four stanzas: the dark throat from the poison, the pure water flowing from his head, Parvati at his side, and the churning of the ocean. The last stanza names Ramdas.",
  "शिव की मराठी आरती, जो ‘आरत्या शिवाच्या’ शीर्षक के नीचे छपी है; चार पद हैं: विष से काला कण्ठ, मस्तक से बहता निर्मल जल, अर्धांग में पार्वती और सागरमन्थन। अन्तिम पद में रामदास का नाम आता है।",
  RAM, NOTE_EN + "The attribution to Samarth Ramdas is traditional. The refrain line ‘कर्पुरगौर भोळा नय-’ breaks across a page in the print and is joined here. ",
  "समर्थ रामदास से सम्बन्ध परम्परा का है। ‘कर्पुरगौर भोळा नय-’ वाला चरण छपाई में पृष्ठ के आर-पार टूटता है; यहाँ जोड़ दिया गया है। ",
  ["weekday:mon", "festival:maha-shivratri"], "जय देव जय देव जय श्रीशंकरा", ramdas=True))
R.append(mar("panchanan-hayavahan", "shiva", {"en": "Khandoba (Malhari)", "hi": "खंडोबा (मल्हारी)"}, "Panchanan Hayavahan (Khandoba)", "पंचानन हयवाहन (खंडोबा)",
  "A Marathi aarti to Shiva as Malhari, printed under ‘Aarti Khanderayachya’. Three stanzas; the last says the poet praised Malhari, the form that overcame Mani and Malla, and names Ramdas.",
  "शिव के मल्हारी रूप की मराठी आरती, जो ‘आरत्या खंडेरायाच्या’ शीर्षक के नीचे छपी है। तीन पद हैं; अन्तिम पद में कवि कहता है कि उसने मणि और मल्ल को जीतने वाले मल्हारी का वर्णन किया, और रामदास का नाम आता है।",
  RAM, NOTE_EN + "The attribution to Samarth Ramdas is traditional. The stanza breaks across a page in the print and is joined here. ",
  "समर्थ रामदास से सम्बन्ध परम्परा का है। पद छपाई में पृष्ठ के आर-पार टूटता है; यहाँ जोड़ दिया गया है। ",
  [], "जय देव जय देव जय शिव मल्हारी", ramdas=True))
R.append(mar("aarti-shrishanideva", "shani", None, "Aarti Shrishanideva", "आरती श्रीशनिदेवा",
  "A Marathi aarti to Shani, printed under ‘Aarti Shanichi’, in seven stanzas. It calls him the son of Surya and greatest of the nine grahas, refers to king Vikrama and to Ravana, and mentions the sade-sati. The last stanza names Rukma.",
  "शनिदेव की मराठी आरती, जो ‘आरती शनीची’ शीर्षक के नीचे छपी है; सात पद हैं। इसमें उन्हें सूर्यपुत्र और नवग्रहों में श्रेष्ठ कहा गया है, राजा विक्रम और रावण का उल्लेख है और साढ़ेसाती का भी। अन्तिम पद में रुक्मा का नाम आता है।",
  {"en": "Rukma (the name in the last stanza; not otherwise identified)", "hi": "रुक्मा (अन्तिम पद में आया नाम; और कोई पहचान नहीं की गई)"},
  NOTE_EN + "In the first line the print shows a conjunct that is hard to read; it is typed as ‘पद्मकर’. ",
  "रचयिता का नाम जैसा छपा है वैसा लिया गया; पुस्तक और कोई विवरण नहीं देती। पहली पंक्ति में छपाई का एक संयुक्ताक्षर पढ़ने में कठिन है; उसे ‘पद्मकर’ लिखा गया है। ",
  ["weekday:sat"], "आरती श्रीशनीदेवा"))

# ---- Sanskrit Wikisource 'शिव आरती'
d = json.load(open(cache_path("sa", "शिव आरती"), encoding="utf-8")); assert d["revid"] == 33009, d["revid"]
body = re.search(r"<poem>(.*?)</poem>", d["wikitext"], re.S).group(1)
blocks = [b.strip() for b in re.split(r"\n\s*\n", body) if b.strip()]
def pada_lines(b):
    ls = []
    for l in b.split("\n"):
        l = unicodedata.normalize("NFC", l.strip())
        l = re.sub(r"\s*\|\|\s*(?:धृ|[०-९]+)\s*\|\|\s*$", "", l)       # '|| धृ ||', '|| १||'
        l = re.sub(r"\s*\|\s*$", "", l)
        l = re.sub(r"\s*\|\s*", " । ", l)
        l = re.sub(r"\),(?=\S)", "), ", l); l = re.sub(r"\s+", " ", l).strip()
        if l: ls.append(l)
    return ls
nums = [re.findall(r"\|\|\s*([०-९]+|धृ)\s*\|\|", b) for b in blocks]
assert len(blocks) == 10 and nums[0] == ["धृ"] and [n[0] for n in nums[1:9]] == list("१२३४५६७८"), nums   # refrain, stanzas 1-8, closing repeat of the refrain
def fin(ls): return "\n".join(l + (" ॥" if i == len(ls) - 1 else " ।") for i, l in enumerate(ls))
ref = pada_lines(blocks[0]); st = [pada_lines(b) for b in blocks[1:9]]
GANGA_V = [{"k": "refrain", "x": fin(ref)}] + [{"k": "stanza", "x": fin(s)} for s in st]
R.append({"id": "om-jai-gangadhar-har", "kind": "aarti", "god": "shiva", "t": {"en": "Om Jai Gangadhar Har", "hi": "ॐ जय गंगाधर हर"},
  "about": {"en": "A Sanskrit aarti to Shiva (Gangadhara, Girijadhisha, Gauri-natha). The refrain asks him to protect the singer; the stanzas describe Kailasa, his dance and his ornaments. The last stanza says that whoever recites it daily and hears it with devotion reaches union with Shiva. The (२) marks in the text mean the phrase before them is sung twice.",
            "hi": "शिव (गंगाधर, गिरिजाधीश, गौरीनाथ) की संस्कृत आरती। टेक में उनसे गायक की रक्षा की प्रार्थना है; पदों में कैलास, उनके नृत्य और आभूषणों का वर्णन है। अन्तिम पद कहता है कि जो इसे नित्य पढ़ता और भक्ति से सुनता है उसे शिव का सायुज्य मिलता है। पाठ में (२) का चिह्न बताता है कि उससे पहले का अंश दो बार गाया जाता है।"},
  "v": GANGA_V, "refrain": "ओम हर हर हर महादेव", "lang": "sa", "src": "wikisource-raw", "tags": ["weekday:mon", "festival:maha-shivratri"],
  "credit": {"author": None,
    "text": [{"en": "Sanskrit Wikisource, ‘शिव आरती’, revision 33009 (2 September 2012)", "hi": "संस्कृत विकिस्रोत, ‘शिव आरती’, संशोधन ३३००९ (२ सितम्बर २०१२)",
              "url": "https://sa.wikisource.org/wiki/%E0%A4%B6%E0%A4%BF%E0%A4%B5_%E0%A4%86%E0%A4%B0%E0%A4%A4%E0%A5%80", "lic": "CC BY-SA 4.0 (transcription); no author or printed source is stated on the page"}],
    "checked": [],
    "how": {"en": "One Wikisource page, no second witness found; the page names no author and no printed edition, so the text is given as anonymous and traditional. Stanza count (8) matches the page's own numbering, and the refrain printed again at the end is not repeated. Only the punctuation was changed (the page's vertical bars became dandas, and one missing space after a comma was added). Spellings on the page such as ‘ब्रम्हा’ and ‘त्रिशुल’ and the split ‘वेणु (२), र्मधुरं’ are left as they are.",
            "hi": "विकिस्रोत का एक ही पृष्ठ, कोई दूसरा पाठ नहीं मिला; पृष्ठ पर न रचयिता का नाम है न मुद्रित संस्करण का, इसलिए पाठ को अज्ञात और परम्परागत माना गया है। पदों की संख्या (८) पृष्ठ की अपनी गिनती से मिलती है और अन्त में फिर छपी टेक दोहराई नहीं गई। केवल विराम-चिह्न बदले गए (पृष्ठ की खड़ी रेखाएँ दण्ड बनीं और अल्पविराम के बाद का एक छूटा स्थान जोड़ा गया)। पृष्ठ की ‘ब्रम्हा’ और ‘त्रिशुल’ जैसी वर्तनी तथा ‘वेणु (२), र्मधुरं’ का टूटा रूप जैसा है वैसा रखा गया है।"}}})

out = "/* Aartis of Ganesha, Shiva and Shani, with credits. Generated by tools/aarti-shiva/build_aarti_shiva.py from the 1888 Aarti-Sangraha scan and Sanskrit Wikisource. */\nwindow.TEXTS.push(\n" + ",\n".join(json.dumps(r, ensure_ascii=False, indent=1) for r in R) + "\n);\n"
open(OUT, "w", encoding="utf-8").write(out); print("wrote", OUT, len(R), "texts")
