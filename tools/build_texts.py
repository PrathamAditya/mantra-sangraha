"""Builds public/texts.js: chalisas, aartis, stotras, stutis, paath and puja vidhi.
Sanskrit stotras/paath come from Sanskrit Wikisource (public domain) with typo fixes;
Hindi chalisas/aartis/stutis are transcribed from the standard popular texts."""
import re, json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from extract import clean, verses as split_verses

WS = os.path.join(os.path.dirname(__file__), "ws")
OUT = "/home/amoeba/Downloads/mantra-sangraha/public/texts.js"
NUM = r'\s*(?:॥|।।|\|\|)?\s*[०-९0-9][०-९0-9\-\s\.]*\s*(?:॥|।।|\|\|)\s*$'

def tidy(v):
    v = v.replace("।।", "॥").replace("||", "॥").replace("|", "।")
    v = re.sub(r'[ \t]+', ' ', v)
    v = re.sub(r'\s*(॥|।)', r' \1', v)
    lines = [l.strip() for l in v.split("\n") if l.strip()]
    return "\n".join(lines)

def strip_num(v):
    v = re.sub(NUM, '', v.strip())
    v = re.sub(r'\s*॥\s*[०-९]+\s*$', '', v)   # unterminated "॥ १४"
    v = v.rstrip(" ।॥\n")
    return v + " ॥"

def ws(name, poem=False, fixes=()):
    raw = clean(open(os.path.join(WS, name + ".txt"), encoding="utf-8").read(), poem)
    raw = "\n".join(re.sub(r'[ \t]+', ' ', l).strip() for l in raw.split("\n"))
    for a, b in fixes:
        if a not in raw:
            raise SystemExit(f"fix not found in {name}: {a}")
        raw = raw.replace(a, b)
    return [tidy(v) for v in split_verses(raw)]

def V(kind, text):
    return {"k": kind, "x": tidy(text)}

def hand(spec):
    """'kind: text' blocks separated by blank lines"""
    out = []
    for block in spec.strip().split("\n\n"):
        kind, _, text = block.partition(":")
        out.append(V(kind.strip(), text.strip()))
    return out

TEXTS = []
def T(id, kind, god, en, hi, about_en, about_hi, verses, refrain=None, src="trad", lang="hi"):
    TEXTS.append({"id": id, "kind": kind, "god": god, "t": {"en": en, "hi": hi},
                  "about": {"en": about_en, "hi": about_hi}, "v": verses,
                  "refrain": refrain, "src": src, "lang": lang})

# ======================= CHALISA =======================
T("hanuman-chalisa", "chalisa", "hanuman", "Shri Hanuman Chalisa", "श्री हनुमान चालीसा",
  "Goswami Tulsidas’s forty-verse hymn to Hanuman, in Awadhi — the most widely recited Hindu prayer. Traditionally read on Tuesdays and Saturdays, often 1, 7, 11 or 108 times.",
  "गोस्वामी तुलसीदास रचित, अवधी में हनुमानजी की चालीस चौपाइयों की स्तुति — सबसे अधिक पढ़ी जानेवाली प्रार्थना। मंगलवार और शनिवार को 1, 7, 11 या 108 बार पाठ की परम्परा है।",
  hand("""
doha: श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधारि ।
बरनउँ रघुबर बिमल जसु, जो दायकु फल चारि ॥

doha: बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार ।
बल बुधि बिद्या देहु मोहि, हरहु कलेस बिकार ॥

chaupai: जय हनुमान ज्ञान गुन सागर ।
जय कपीस तिहुँ लोक उजागर ॥

chaupai: राम दूत अतुलित बल धामा ।
अंजनि-पुत्र पवनसुत नामा ॥

chaupai: महाबीर बिक्रम बजरंगी ।
कुमति निवार सुमति के संगी ॥

chaupai: कंचन बरन बिराज सुबेसा ।
कानन कुंडल कुंचित केसा ॥

chaupai: हाथ बज्र औ ध्वजा बिराजै ।
काँधे मूँज जनेऊ साजै ॥

chaupai: संकर सुवन केसरीनंदन ।
तेज प्रताप महा जग बंदन ॥

chaupai: बिद्यावान गुनी अति चातुर ।
राम काज करिबे को आतुर ॥

chaupai: प्रभु चरित्र सुनिबे को रसिया ।
राम लखन सीता मन बसिया ॥

chaupai: सूक्ष्म रूप धरि सियहिं दिखावा ।
बिकट रूप धरि लंक जरावा ॥

chaupai: भीम रूप धरि असुर सँहारे ।
रामचंद्र के काज सँवारे ॥

chaupai: लाय सजीवन लखन जियाये ।
श्रीरघुबीर हरषि उर लाये ॥

chaupai: रघुपति कीन्ही बहुत बड़ाई ।
तुम मम प्रिय भरतहि सम भाई ॥

chaupai: सहस बदन तुम्हरो जस गावैं ।
अस कहि श्रीपति कंठ लगावैं ॥

chaupai: सनकादिक ब्रह्मादि मुनीसा ।
नारद सारद सहित अहीसा ॥

chaupai: जम कुबेर दिगपाल जहाँ ते ।
कबि कोबिद कहि सके कहाँ ते ॥

chaupai: तुम उपकार सुग्रीवहिं कीन्हा ।
राम मिलाय राज पद दीन्हा ॥

chaupai: तुम्हरो मंत्र बिभीषन माना ।
लंकेस्वर भए सब जग जाना ॥

chaupai: जुग सहस्र जोजन पर भानू ।
लील्यो ताहि मधुर फल जानू ॥

chaupai: प्रभु मुद्रिका मेलि मुख माहीं ।
जलधि लाँघि गये अचरज नाहीं ॥

chaupai: दुर्गम काज जगत के जेते ।
सुगम अनुग्रह तुम्हरे तेते ॥

chaupai: राम दुआरे तुम रखवारे ।
होत न आज्ञा बिनु पैसारे ॥

chaupai: सब सुख लहै तुम्हारी सरना ।
तुम रच्छक काहू को डर ना ॥

chaupai: आपन तेज सम्हारो आपै ।
तीनों लोक हाँक तें काँपै ॥

chaupai: भूत पिसाच निकट नहिं आवै ।
महाबीर जब नाम सुनावै ॥

chaupai: नासै रोग हरै सब पीरा ।
जपत निरंतर हनुमत बीरा ॥

chaupai: संकट तें हनुमान छुड़ावै ।
मन क्रम बचन ध्यान जो लावै ॥

chaupai: सब पर राम तपस्वी राजा ।
तिन के काज सकल तुम साजा ॥

chaupai: और मनोरथ जो कोई लावै ।
सोइ अमित जीवन फल पावै ॥

chaupai: चारों जुग परताप तुम्हारा ।
है परसिद्ध जगत उजियारा ॥

chaupai: साधु संत के तुम रखवारे ।
असुर निकंदन राम दुलारे ॥

chaupai: अष्ट सिद्धि नौ निधि के दाता ।
अस बर दीन जानकी माता ॥

chaupai: राम रसायन तुम्हरे पासा ।
सदा रहो रघुपति के दासा ॥

chaupai: तुम्हरे भजन राम को पावै ।
जनम जनम के दुख बिसरावै ॥

chaupai: अंत काल रघुबर पुर जाई ।
जहाँ जन्म हरि-भक्त कहाई ॥

chaupai: और देवता चित्त न धरई ।
हनुमत सेइ सर्ब सुख करई ॥

chaupai: संकट कटै मिटै सब पीरा ।
जो सुमिरै हनुमत बलबीरा ॥

chaupai: जै जै जै हनुमान गोसाईं ।
कृपा करहु गुरुदेव की नाईं ॥

chaupai: जो सत बार पाठ कर कोई ।
छूटहि बंदि महा सुख होई ॥

chaupai: जो यह पढ़ै हनुमान चालीसा ।
होय सिद्धि साखी गौरीसा ॥

chaupai: तुलसीदास सदा हरि चेरा ।
कीजै नाथ हृदय महँ डेरा ॥

doha: पवनतनय संकट हरन, मंगल मूरति रूप ।
राम लखन सीता सहित, हृदय बसहु सुर भूप ॥
"""))

T("shiv-chalisa", "chalisa", "shiva", "Shri Shiv Chalisa", "श्री शिव चालीसा",
  "A forty-verse Hindi hymn to Shiva by Ayodhyadas — recited on Mondays, on Pradosh and on Mahashivratri.",
  "अयोध्यादास रचित शिवजी की चालीसा — सोमवार, प्रदोष और महाशिवरात्रि पर इसका पाठ किया जाता है।",
  hand("""
doha: जय गणेश गिरिजा सुवन, मंगल मूल सुजान ।
कहत अयोध्यादास तुम, देहु अभय वरदान ॥

chaupai: जय गिरिजा पति दीन दयाला ।
सदा करत सन्तन प्रतिपाला ॥

chaupai: भाल चन्द्रमा सोहत नीके ।
कानन कुण्डल नागफनी के ॥

chaupai: अंग गौर शिर गंग बहाये ।
मुण्डमाल तन क्षार लगाए ॥

chaupai: वस्त्र खाल बाघम्बर सोहे ।
छवि को देखि नाग मन मोहे ॥

chaupai: मैना मातु की हवै दुलारी ।
बाम अंग सोहत छवि न्यारी ॥

chaupai: कर त्रिशूल सोहत छवि भारी ।
करत सदा शत्रुन क्षयकारी ॥

chaupai: नन्दि गणेश सोहै तहँ कैसे ।
सागर मध्य कमल हैं जैसे ॥

chaupai: कार्तिक श्याम और गणराऊ ।
या छवि को कहि जात न काऊ ॥

chaupai: देवन जबहीं जाय पुकारा ।
तब ही दुख प्रभु आप निवारा ॥

chaupai: किया उपद्रव तारक भारी ।
देवन सब मिलि तुमहिं जुहारी ॥

chaupai: तुरत षडानन आप पठायउ ।
लवनिमेष महँ मारि गिरायउ ॥

chaupai: आप जलंधर असुर संहारा ।
सुयश तुम्हार विदित संसारा ॥

chaupai: त्रिपुरासुर सन युद्ध मचाई ।
सबहिं कृपा कर लीन बचाई ॥

chaupai: किया तपहिं भागीरथ भारी ।
पुरब प्रतिज्ञा तासु पुरारी ॥

chaupai: दानिन महँ तुम सम कोउ नाहीं ।
सेवक स्तुति करत सदाहीं ॥

chaupai: वेद नाम महिमा तव गाई ।
अकथ अनादि भेद नहिं पाई ॥

chaupai: प्रकटी उदधि मंथन में ज्वाला ।
जरत सुरासुर भए विहाला ॥

chaupai: कीन्ही दया तहं करी सहाई ।
नीलकण्ठ तब नाम कहाई ॥

chaupai: पूजन रामचन्द्र जब कीन्हा ।
जीत के लंक विभीषण दीन्हा ॥

chaupai: सहस कमल में हो रहे धारी ।
कीन्ह परीक्षा तबहिं पुरारी ॥

chaupai: एक कमल प्रभु राखेउ जोई ।
कमल नयन पूजन चहं सोई ॥

chaupai: कठिन भक्ति देखी प्रभु शंकर ।
भए प्रसन्न दिए इच्छित वर ॥

chaupai: जय जय जय अनन्त अविनाशी ।
करत कृपा सब के घटवासी ॥

chaupai: दुष्ट सकल नित मोहि सतावै ।
भ्रमत रहौं मोहि चैन न आवै ॥

chaupai: त्राहि त्राहि मैं नाथ पुकारो ।
येहि अवसर मोहि आन उबारो ॥

chaupai: लै त्रिशूल शत्रुन को मारो ।
संकट से मोहि आन उबारो ॥

chaupai: मात-पिता भ्राता सब होई ।
संकट में पूछत नहिं कोई ॥

chaupai: स्वामी एक है आस तुम्हारी ।
आय हरहु मम संकट भारी ॥

chaupai: धन निर्धन को देत सदा हीं ।
जो कोई जांचे सो फल पाहीं ॥

chaupai: अस्तुति केहि विधि करैं तुम्हारी ।
क्षमहु नाथ अब चूक हमारी ॥

chaupai: शंकर हो संकट के नाशन ।
मंगल कारण विघ्न विनाशन ॥

chaupai: योगी यति मुनि ध्यान लगावैं ।
शारद नारद शीश नवावैं ॥

chaupai: नमो नमो जय नमः शिवाय ।
सुर ब्रह्मादिक पार न पाय ॥

chaupai: जो यह पाठ करे मन लाई ।
ता पर होत है शम्भु सहाई ॥

chaupai: ऋनियां जो कोई हो अधिकारी ।
पाठ करे सो पावन हारी ॥

chaupai: पुत्र हीन कर इच्छा जोई ।
निश्चय शिव प्रसाद तेहि होई ॥

chaupai: पण्डित त्रयोदशी को लावे ।
ध्यान पूर्वक होम करावे ॥

chaupai: त्रयोदशी व्रत करै हमेशा ।
ताके तन नहीं रहै कलेशा ॥

chaupai: धूप दीप नैवेद्य चढ़ावे ।
शंकर सम्मुख पाठ सुनावे ॥

chaupai: जन्म जन्म के पाप नसावे ।
अन्त धाम शिवपुर में पावे ॥

chaupai: कहैं अयोध्यादास आस तुम्हारी ।
जानि सकल दुःख हरहु हमारी ॥

doha: नित्त नेम कर प्रातः ही, पाठ करौं चालीसा ।
तुम मेरी मनोकामना, पूर्ण करो जगदीश ॥

doha: मगसर छठि हेमन्त ऋतु, संवत चौसठ जान ।
अस्तुति चालीसा शिवहि, पूर्ण कीन कल्याण ॥
"""))

dc = ws("durgachalisa")
dc_verses = []
for v in dc:
    if "संबंधित" in v or "[[" in v or not v.strip():
        continue
    for line in v.split("\n"):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        line = re.sub(r'\s*॥\s*[०-९]+\s*॥?\s*$', '', line).rstrip(" ।॥")
        line = re.sub(r'\s*।\s*', ' ।\n', line, count=1)
        dc_verses.append(V("chaupai", line + " ॥"))
dc_verses[-1]["k"] = "doha"
T("durga-chalisa", "chalisa", "durga", "Shri Durga Chalisa", "श्री दुर्गा चालीसा",
  "Forty chaupais to Mother Durga by Devidas — recited especially during Navratri.",
  "देवीदास रचित माँ दुर्गा की चालीस चौपाइयाँ — विशेषकर नवरात्रि में पढ़ी जाती हैं।",
  dc_verses, src="wikisource")

# ======================= AARTI =======================
def aarti(id, god, en, hi, aen, ahi, refrain_line, spec):
    T(id, "aarti", god, en, hi, aen, ahi, hand(spec), refrain=refrain_line)

aarti("om-jai-jagdish-hare", "vishnu", "Om Jai Jagdish Hare", "ॐ जय जगदीश हरे",
  "Written by Pandit Shardha Ram Phillauri in the 1870s, this is the most widely sung aarti — to Vishnu as Lord of the universe.",
  "पं. श्रद्धाराम फिल्लौरी द्वारा 1870 के दशक में रचित — जगत के स्वामी विष्णु की सबसे अधिक गाई जानेवाली आरती।",
  "ॐ जय जगदीश हरे",
  """
refrain: ॐ जय जगदीश हरे, स्वामी जय जगदीश हरे ।
भक्त जनों के संकट, दास जनों के संकट, क्षण में दूर करे ॥

stanza: जो ध्यावे फल पावे, दुःख बिनसे मन का, स्वामी दुःख बिनसे मन का ।
सुख सम्पति घर आवे, कष्ट मिटे तन का ॥

stanza: मात पिता तुम मेरे, शरण गहूँ मैं किसकी, स्वामी शरण गहूँ मैं किसकी ।
तुम बिन और न दूजा, आस करूँ मैं जिसकी ॥

stanza: तुम पूरण परमात्मा, तुम अन्तर्यामी, स्वामी तुम अन्तर्यामी ।
पारब्रह्म परमेश्वर, तुम सब के स्वामी ॥

stanza: तुम करुणा के सागर, तुम पालनकर्ता, स्वामी तुम पालनकर्ता ।
मैं मूरख फलकामी, मैं सेवक तुम स्वामी, कृपा करो भर्ता ॥

stanza: तुम हो एक अगोचर, सबके प्राणपति, स्वामी सबके प्राणपति ।
किस विधि मिलूँ दयामय, तुमको मैं कुमति ॥

stanza: दीनबन्धु दुःखहर्ता, ठाकुर तुम मेरे, स्वामी रक्षक तुम मेरे ।
अपने हाथ उठाओ, अपने शरण लगाओ, द्वार पड़ा तेरे ॥

stanza: विषय-विकार मिटाओ, पाप हरो देवा, स्वामी पाप हरो देवा ।
श्रद्धा भक्ति बढ़ाओ, सन्तन की सेवा ॥

stanza: तन मन धन सब कुछ है तेरा, स्वामी सब कुछ है तेरा ।
तेरा तुझको अर्पण, क्या लागे मेरा ॥
""")

aarti("jai-ganesh-deva", "ganesha", "Jai Ganesh Deva", "जय गणेश देवा",
  "The aarti sung first at almost every puja; its last verse names the poet as ‘Sur Shyam’.",
  "लगभग हर पूजा में सबसे पहले गाई जानेवाली आरती; अन्तिम पद में कवि का नाम ‘सूर श्याम’ आता है।",
  "जय गणेश जय गणेश जय गणेश देवा",
  """
refrain: जय गणेश जय गणेश, जय गणेश देवा ।
माता जाकी पार्वती, पिता महादेवा ॥

stanza: एक दन्त दयावन्त, चार भुजा धारी ।
माथे सिन्दूर सोहे, मूसे की सवारी ॥

stanza: पान चढ़े फूल चढ़े, और चढ़े मेवा ।
लड्डुअन का भोग लगे, सन्त करें सेवा ॥

stanza: अन्धन को आँख देत, कोढ़िन को काया ।
बाँझन को पुत्र देत, निर्धन को माया ॥

stanza: दीनन की लाज रखो, शम्भु सुतकारी ।
कामना को पूर्ण करो, जाऊँ बलिहारी ॥

stanza: ‘सूर’ श्याम शरण आए, सफल कीजे सेवा ।
माता जाकी पार्वती, पिता महादेवा ॥
""")

aarti("om-jai-shiv-omkara", "shiva", "Om Jai Shiv Omkara", "ॐ जय शिव ओंकारा",
  "The best-known aarti of Shiva; its closing verse names Swami Shivanand. Stanzas vary a little between regions.",
  "शिवजी की सबसे प्रसिद्ध आरती; अन्तिम पद में स्वामी शिवानन्द का नाम आता है। क्षेत्र के अनुसार पदों में थोड़ा भेद मिलता है।",
  "ॐ जय शिव ओंकारा",
  """
refrain: ॐ जय शिव ओंकारा, स्वामी जय शिव ओंकारा ।
ब्रह्मा विष्णु सदाशिव, अर्द्धांगी धारा ॥

stanza: एकानन चतुरानन, पंचानन राजे ।
हंसासन गरुड़ासन, वृषवाहन साजे ॥

stanza: दो भुज चार चतुर्भुज, दसभुज अति सोहे ।
त्रिगुण रूप निरखते, त्रिभुवन जन मोहे ॥

stanza: अक्षमाला वनमाला, मुण्डमाला धारी ।
चन्दन मृगमद सोहै, भाले शशिधारी ॥

stanza: श्वेताम्बर पीताम्बर, बाघम्बर अंगे ।
सनकादिक गरुड़ादिक, भूतादिक संगे ॥

stanza: कर के मध्य कमण्डलु, चक्र त्रिशूलधारी ।
सुखकारी दुखहारी, जगपालन कारी ॥

stanza: ब्रह्मा विष्णु सदाशिव, जानत अविवेका ।
प्रणवाक्षर में शोभित, ये तीनों एका ॥

stanza: लक्ष्मी व सावित्री, पार्वती संगा ।
पार्वती अर्द्धांगी, शिवलहरी गंगा ॥

stanza: पर्वत सोहैं पार्वती, शंकर कैलासा ।
भांग धतूरे का भोजन, भस्मी में वासा ॥

stanza: जटा में गंग बहत है, गल मुण्डन माला ।
शेष नाग लिपटावत, ओढ़त मृगछाला ॥

stanza: काशी में विराजे विश्वनाथ, नन्दी ब्रह्मचारी ।
नित उठ दर्शन पावत, महिमा अति भारी ॥

stanza: त्रिगुणस्वामी जी की आरती, जो कोइ नर गावे ।
कहत शिवानन्द स्वामी, सुख संपति पावे ॥
""")

aarti("aarti-kunj-bihari", "krishna", "Aarti Kunj Bihari Ki", "आरती कुंजबिहारी की",
  "The beloved aarti of Krishna from Braj — sung especially on Janmashtami.",
  "ब्रज की श्रीकृष्ण आरती — विशेषकर जन्माष्टमी पर गाई जाती है।",
  "आरती कुंजबिहारी की, श्री गिरिधर कृष्ण मुरारी की",
  """
refrain: आरती कुंजबिहारी की, श्री गिरिधर कृष्ण मुरारी की ॥

stanza: गले में बैजंती माला, बजावै मुरली मधुर बाला ।
श्रवण में कुण्डल झलकाला, नंद के आनंद नंदलाला ।
गगन सम अंग कांति काली, राधिका चमक रही आली ।
लतन में ठाढ़े बनमाली,
भ्रमर सी अलक, कस्तूरी तिलक, चंद्र सी झलक,
ललित छवि श्यामा प्यारी की ॥

stanza: कनकमय मोर मुकुट बिलसै, देवता दरसन को तरसैं ।
गगन सों सुमन रासि बरसै,
बजे मुरचंग, मधुर मिरदंग, ग्वालिन संग,
अतुल रति गोप कुमारी की ॥

stanza: जहां ते प्रकट भई गंगा, सकल मन हारिणि श्री गंगा ।
स्मरन ते होत मोह भंगा,
बसी शिव सीस, जटा के बीच, हरै अघ कीच,
चरन छवि श्रीबनवारी की ॥

stanza: चमकती उज्ज्वल तट रेनू, बज रही वृंदावन बेनू ।
चहुं दिसि गोपि ग्वाल धेनू,
हंसत मृदु मंद, चांदनी चंद, कटत भव फंद,
टेर सुन दीन दुखारी की ॥
""")

aarti("jai-ambe-gauri", "durga", "Jai Ambe Gauri", "जय अम्बे गौरी",
  "The aarti of Mother Ambe (Durga) sung in every Navratri; its closing verse names Swami Shivanand.",
  "माँ अम्बे (दुर्गा) की आरती, जो हर नवरात्रि में गाई जाती है; अन्तिम पद में स्वामी शिवानन्द का नाम आता है।",
  "जय अम्बे गौरी",
  """
refrain: जय अम्बे गौरी, मैया जय श्यामा गौरी ।
तुमको निशदिन ध्यावत, हरि ब्रह्मा शिवरी ॥

stanza: माँग सिन्दूर विराजत, टीको मृगमद को ।
उज्ज्वल से दोउ नैना, चन्द्रवदन नीको ॥

stanza: कनक समान कलेवर, रक्ताम्बर राजै ।
रक्तपुष्प गल माला, कण्ठन पर साजै ॥

stanza: केहरि वाहन राजत, खड्ग खप्पर धारी ।
सुर-नर-मुनि-जन सेवत, तिनके दुखहारी ॥

stanza: कानन कुण्डल शोभित, नासाग्रे मोती ।
कोटिक चन्द्र दिवाकर, सम राजत ज्योती ॥

stanza: शुम्भ-निशुम्भ बिदारे, महिषासुर घाती ।
धूम्र विलोचन नैना, निशदिन मदमाती ॥

stanza: चण्ड-मुण्ड संहारे, शोणित बीज हरे ।
मधु-कैटभ दोउ मारे, सुर भयहीन करे ॥

stanza: ब्रह्माणी, रुद्राणी, तुम कमला रानी ।
आगम निगम बखानी, तुम शिव पटरानी ॥

stanza: चौंसठ योगिनी मंगल गावत, नृत्य करत भैरों ।
बाजत ताल मृदंगा, अरु बाजत डमरू ॥

stanza: तुम ही जग की माता, तुम ही हो भरता ।
भक्तन की दुख हरता, सुख सम्पति करता ॥

stanza: भुजा चार अति शोभित, वर मुद्रा धारी ।
मनवांछित फल पावत, सेवत नर नारी ॥

stanza: कंचन थाल विराजत, अगर कपूर बाती ।
श्रीमालकेतु में राजत, कोटि रतन ज्योती ॥

stanza: श्री अम्बेजी की आरती, जो कोई नर गावै ।
कहत शिवानन्द स्वामी, सुख-सम्पत्ति पावै ॥
""")

aarti("aarti-hanuman-lala", "hanuman", "Aarti Keeje Hanuman Lala Ki", "आरती कीजै हनुमान लला की",
  "The aarti of Hanuman — sung after the Hanuman Chalisa, especially on Tuesdays and Saturdays.",
  "हनुमानजी की आरती — हनुमान चालीसा के बाद, विशेषकर मंगलवार और शनिवार को गाई जाती है।",
  "आरती कीजै हनुमान लला की",
  """
refrain: आरती कीजै हनुमान लला की ।
दुष्ट दलन रघुनाथ कला की ॥

stanza: जाके बल से गिरिवर काँपे ।
रोग दोष जाके निकट न झाँके ॥

stanza: अंजनि पुत्र महा बलदाई ।
सन्तन के प्रभु सदा सहाई ॥

stanza: दे बीरा रघुनाथ पठाए ।
लंका जारि सिया सुधि लाए ॥

stanza: लंका सो कोट समुद्र सी खाई ।
जात पवनसुत बार न लाई ॥

stanza: लंका जारि असुर संहारे ।
सियारामजी के काज सँवारे ॥

stanza: लक्ष्मण मूर्छित पड़े सकारे ।
आनि सजीवन प्राण उबारे ॥

stanza: पैठि पाताल तोरि जम-कारे ।
अहिरावण की भुजा उखारे ॥

stanza: बाएँ भुजा असुर दल मारे ।
दाहिने भुजा संतजन तारे ॥

stanza: सुर नर मुनि आरती उतारें ।
जय जय जय हनुमान उचारें ॥

stanza: कंचन थार कपूर लौ छाई ।
आरती करत अंजना माई ॥

stanza: जो हनुमानजी की आरती गावै ।
बसि बैकुण्ठ परमपद पावै ॥
""")

aarti("om-jai-lakshmi-mata", "lakshmi", "Om Jai Lakshmi Mata", "ॐ जय लक्ष्मी माता",
  "The aarti of Mahalakshmi — sung at the Diwali Lakshmi puja and on Fridays.",
  "महालक्ष्मी की आरती — दीपावली की लक्ष्मी पूजा और शुक्रवार को गाई जाती है।",
  "ॐ जय लक्ष्मी माता",
  """
refrain: ॐ जय लक्ष्मी माता, मैया जय लक्ष्मी माता ।
तुमको निशदिन सेवत, हरि विष्णु विधाता ॥

stanza: उमा, रमा, ब्रह्माणी, तुम ही जग-माता ।
सूर्य-चन्द्रमा ध्यावत, नारद ऋषि गाता ॥

stanza: दुर्गा रूप निरंजनि, सुख-सम्पत्ति दाता ।
जो कोई तुमको ध्यावत, ऋद्धि-सिद्धि धन पाता ॥

stanza: तुम पाताल-निवासिनि, तुम ही शुभदाता ।
कर्म-प्रभाव-प्रकाशिनि, भवनिधि की त्राता ॥

stanza: जिस घर में तुम रहतीं, सब सद्गुण आता ।
सब सम्भव हो जाता, मन नहीं घबराता ॥

stanza: तुम बिन यज्ञ न होते, वस्त्र न कोई पाता ।
खान-पान का वैभव, सब तुमसे आता ॥

stanza: शुभ-गुण मन्दिर सुन्दर, क्षीरोदधि-जाता ।
रत्न चतुर्दश तुम बिन, कोई नहीं पाता ॥

stanza: महालक्ष्मीजी की आरती, जो कोई जन गाता ।
उर आनन्द समाता, पाप उतर जाता ॥
""")

# ======================= STOTRA (Sanskrit) =======================
def sa_verses(vs, drop=(), phala=(), first_strip=None):
    out = []
    for i, v in enumerate(vs):
        if i in drop:
            continue
        if first_strip and i == 0:
            v = "\n".join(l for l in v.split("\n") if not re.search(first_strip, l))
        out.append(V("phala" if i in phala else "shloka", strip_num(v)))
    return out

tandav = ws("tandav", fixes=[("॥अथ सुसंशुद्धं रावणकृतशिवताण्डवस्तोत्रम्॥", ""), ("॥श्रीगणेशाय नमः॥", "")])
# last element = colophon; verses 16,17 (idx 15,16) are phala-shruti
tandav = [v for v in tandav if "सम्पूर्णम्" not in v and v.strip()]
T("shiv-tandav-stotram", "stotra", "shiva", "Shiva Tandava Stotram", "शिव ताण्डव स्तोत्रम्",
  "Attributed to Ravana: thundering verses in the panchachamara metre that describe Shiva’s cosmic dance. Traditionally recited at Pradosh, after Shiva puja.",
  "रावण रचित माना जानेवाला स्तोत्र, जो पञ्चचामर छन्द में शिवजी के ताण्डव नृत्य का वर्णन करता है। प्रदोष काल में शिव पूजा के बाद पढ़ा जाता है।",
  sa_verses(tandav, phala=(15, 16)), src="wikisource", lang="sa")

T("shiv-panchakshara-stotram", "stotra", "shiva", "Shiva Panchakshara Stotram", "शिव पञ्चाक्षर स्तोत्रम्",
  "By Adi Shankaracharya. Each verse begins with one syllable of the mantra Na-Mah-Shi-Va-Ya.",
  "आदि शंकराचार्य रचित। प्रत्येक श्लोक ‘न-मः-शि-वा-य’ मन्त्र के एक अक्षर से आरम्भ होता है।",
  hand("""
shloka: नागेन्द्रहाराय त्रिलोचनाय भस्माङ्गरागाय महेश्वराय ।
नित्याय शुद्धाय दिगम्बराय तस्मै नकाराय नमः शिवाय ॥

shloka: मन्दाकिनीसलिलचन्दनचर्चिताय नन्दीश्वरप्रमथनाथमहेश्वराय ।
मन्दारपुष्पबहुपुष्पसुपूजिताय तस्मै मकाराय नमः शिवाय ॥

shloka: शिवाय गौरीवदनाब्जवृन्दसूर्याय दक्षाध्वरनाशकाय ।
श्रीनीलकण्ठाय वृषध्वजाय तस्मै शिकाराय नमः शिवाय ॥

shloka: वसिष्ठकुम्भोद्भवगौतमार्यमुनीन्द्रदेवार्चितशेखराय ।
चन्द्रार्कवैश्वानरलोचनाय तस्मै वकाराय नमः शिवाय ॥

shloka: यक्षस्वरूपाय जटाधराय पिनाकहस्ताय सनातनाय ।
दिव्याय देवाय दिगम्बराय तस्मै यकाराय नमः शिवाय ॥

phala: पञ्चाक्षरमिदं पुण्यं यः पठेच्छिवसन्निधौ ।
शिवलोकमवाप्नोति शिवेन सह मोदते ॥
"""), lang="sa")

ling = ws("lingashtak", poem=True, fixes=[
    ("प्रवारार्चित", "प्रवरार्चित"), ("बुद्धी विवर्धन", "बुद्धि विवर्धन"), ("देवागणार्चित", "देवगणार्चित"),
    ("दिनकर कोटी", "दिनकर कोटि"), ("अष्टोदलोपरीवेष्टित", "अष्टदलोपरिवेष्टित"), ("परामात्मक", "परमात्मक"),
    ("ब्रह्ममुरारी", "ब्रह्ममुरारि"), ("कुमकुम", "कुङ्कुम"), ("यः पठेश्शिव संनिधौ", "यः पठेच्छिवसन्निधौ"),
    ("शिवलोकमवाप्नोती शिवेन सह मोदिते", "शिवलोकमवाप्नोति शिवेन सह मोदते")])
ling = [v for v in ling if v.strip() and "Ritesh" not in v]
T("lingashtakam", "stotra", "shiva", "Lingashtakam", "लिङ्गाष्टकम्",
  "Eight verses in praise of the Shiva Linga — sung on Mondays and on Mahashivratri.",
  "शिवलिंग की स्तुति के आठ श्लोक — सोमवार और महाशिवरात्रि पर गाए जाते हैं।",
  sa_verses(ling, phala=(len(ling) - 1,)), src="wikisource", lang="sa")

madhu = ws("madhurashtak", poem=True, fixes=[
    ("मधुराधिपतेरखi\nलं मधुरम्", "मधुराधिपतेरखिलं मधुरम्"), ("वेणर्मधुरो", "वेणुर्मधुरो")])
madhu = [v for v in madhu if "इति" not in v and "कृष्णार्पण" not in v and v.strip()]
madhu = [re.sub(r',\s*', ' ', v) for v in madhu]
T("madhurashtakam", "stotra", "krishna", "Madhurashtakam", "मधुराष्टकम्",
  "By Shri Vallabhacharya: “everything about the Lord of Madhura is sweet” — his lips, his smile, his flute, his Yamuna.",
  "श्री वल्लभाचार्य रचित: “मधुराधिपति का सब कुछ मधुर है” — उनके अधर, मुस्कान, वेणु और यमुना भी।",
  sa_verses(madhu), src="wikisource", lang="sa")

ach = ws("achyut", poem=True)
ach = [v for v in ach if "संपूर्णम्" not in v and v.strip()]
ach = [re.sub(r' ॥\n', ' ।\n', v, count=1) for v in ach]   # first half-verse ends with danda, not double
T("achyutashtakam", "stotra", "vishnu", "Achyutashtakam", "अच्युताष्टकम्",
  "Attributed to Adi Shankaracharya — a garland of names of Vishnu, Krishna and Rama (“Achyutam Keshavam…”).",
  "आदि शंकराचार्य रचित माना जानेवाला स्तोत्र — विष्णु, कृष्ण और राम के नामों की माला (“अच्युतं केशवं…”)।",
  sa_verses(ach, phala=(len(ach) - 1,)), src="wikisource", lang="sa")

gp = ws("ganeshpanch", poem=True)
gp = [v for v in gp if v.strip()]
gp[0] = "\n".join(l for l in gp[0].split("\n") if "विरचितम्" not in l and "पञ्चरत्नम्" not in l)
T("ganesha-pancharatnam", "stotra", "ganesha", "Ganesha Pancharatnam", "गणेश पञ्चरत्नम्",
  "Adi Shankaracharya’s “five jewels” for Ganesha (“Mudakaratta Modakam…”), best recited in the morning.",
  "आदि शंकराचार्य रचित गणेशजी के ‘पाँच रत्न’ (“मुदाकरात्तमोदकं…”) — प्रातःकाल पढ़ना श्रेष्ठ माना जाता है।",
  sa_verses(gp, phala=(len(gp) - 1,)), src="wikisource", lang="sa")

nir = ws("nirvana", fixes=[
    ("न मे मृत्युशङ्का न मे जातिभेदः\n(अथवा)\nन मृत्युर्न शङ्का न मे जातिभेदः", "न मे मृत्युशङ्का न मे जातिभेदः"),
    ("विभुत्वाच्च सर्वत्र सर्वेन्द्रियाणाम्\n(अथवा)\nविभुर्व्याप्य सर्वत्र सर्वेन्द्रियाणाम् ।", "विभुत्वाच्च सर्वत्र सर्वेन्द्रियाणाम् ।"),
    ("न चासङ्गतं नैव मुक्तिर्न मेयः\n(अथवा)\nसदा मे समत्वं न मुक्तिर्न बन्धः", "न चासङ्गतं नैव मुक्तिर्न मेयः"),
    ("निराकाररूपः\n", "निराकाररूपो\n"), ("न च व्योमभूमिर्न तेजो न वायुः", "न च व्योमभूमिर्न तेजो न वायुः"),
    ("न मन्त्रो न तीर्थो न वेदा न यज्ञः", "न मन्त्रो न तीर्थं न वेदा न यज्ञाः")])
nir = [v for v in nir if v.strip() and "कड़ियाँ" not in v and "कडियाँ" not in v]
nir[0] = "\n".join(l for l in nir[0].split("\n") if l.strip() != "निर्वाणषट्कम्")
T("nirvana-shatakam", "stotra", "shiva", "Nirvana Shatakam", "निर्वाण षट्कम्",
  "Adi Shankaracharya’s six verses on the true Self — “I am not the mind, nor the body… I am Shiva, pure consciousness and bliss.”",
  "आदि शंकराचार्य रचित आत्मस्वरूप के छह श्लोक — “मैं न मन हूँ, न शरीर… मैं चिदानन्दरूप शिव हूँ।”",
  sa_verses(nir), src="wikisource", lang="sa")

mm = ws("mahishasura", fixes=[
    ("त्रिभिवनभूषणभूत", "त्रिभुवनभूषणभूत"), ("दुर्मुखमर्षिणी", "दुर्मुखमर्षिणि"),
    ("सित्कृत्पुल्लसमुल्लसितारुण", "सितकृतफुल्लसमुल्लसितारुण"), ("सुनूसुते", "सूनुसुते"),
    ("रम्यकपर्दिनि", "रम्य कपर्दिनि"), ("भ्रमरभ्रमराधिपते।", "भ्रमरभ्रमराधिपते ।")])
mm = [v for v in mm if v.strip() and "तत्सत्" not in v]
mm[0] = "\n".join(l for l in mm[0].split("\n") if l.strip() != "महिषासुरमर्दिनी स्तोत्रम्")
T("mahishasura-mardini", "stotra", "durga", "Mahishasura Mardini Stotram", "महिषासुरमर्दिनी स्तोत्रम्",
  "“Aigiri Nandini” — attributed to Adi Shankaracharya, it celebrates Durga’s victory over the buffalo-demon Mahishasura. Sung in Navratri.",
  "“अयि गिरिनन्दिनि” — आदि शंकराचार्य रचित माना जानेवाला स्तोत्र, जो महिषासुर पर माँ दुर्गा की विजय का गान है। नवरात्रि में गाया जाता है।",
  sa_verses(mm, phala=(len(mm) - 1,)), src="wikisource", lang="sa")

kd = ws("kanakdhara", fixes=[("तड़िदङ्गनेव", "तडिदङ्गनेव"), ("गरुड़ध्वज", "गरुडध्वज"), ("कैटाभारेर्", "कैटभारेर्")])
kd = [v for v in kd if v.strip() and "सम्पूर्णम्" not in v]
kd[0] = "\n".join(l for l in kd[0].split("\n") if "कनकधारास्तोत्रम्" not in l)
kd = [v.replace("–", "") for v in kd]
T("kanakadhara-stotram", "stotra", "lakshmi", "Kanakadhara Stotram", "कनकधारा स्तोत्रम्",
  "By Adi Shankaracharya. Legend says that when he sang it at the door of a poor woman who had given him her only amla, Lakshmi showered golden amlas on her house.",
  "आदि शंकराचार्य रचित। कथा है कि एक निर्धन स्त्री ने उन्हें अपना एकमात्र आँवला भिक्षा में दिया; तब उनके इस स्तोत्र से प्रसन्न होकर लक्ष्मीजी ने उसके घर स्वर्ण-आँवलों की वर्षा की।",
  sa_verses(kd, phala=(len(kd) - 1,)), src="wikisource", lang="sa")

# ======================= STUTI =======================
rud = """
shloka: नमामीशमीशान निर्वाणरूपं विभुं व्यापकं ब्रह्मवेदस्वरूपम् ।
निजं निर्गुणं निर्विकल्पं निरीहं चिदाकाशमाकाशवासं भजेऽहम् ॥

shloka: निराकारमोङ्कारमूलं तुरीयं गिरा ज्ञान गोतीतमीशं गिरीशम् ।
करालं महाकाल कालं कृपालं गुणागार संसारपारं नतोऽहम् ॥

shloka: तुषाराद्रि संकाश गौरं गभीरं मनोभूत कोटि प्रभा श्री शरीरम् ।
स्फुरन्मौलि कल्लोलिनी चारु गङ्गा लसद्भालबालेन्दु कण्ठे भुजङ्गा ॥

shloka: चलत्कुण्डलं भ्रू सुनेत्रं विशालं प्रसन्नाननं नीलकण्ठं दयालम् ।
मृगाधीशचर्माम्बरं मुण्डमालं प्रियं शङ्करं सर्वनाथं भजामि ॥

shloka: प्रचण्डं प्रकृष्टं प्रगल्भं परेशं अखण्डं अजं भानुकोटिप्रकाशम् ।
त्रयः शूल निर्मूलनं शूलपाणिं भजेऽहं भवानीपतिं भावगम्यम् ॥

shloka: कलातीत कल्याण कल्पान्तकारी सदा सज्जनानन्ददाता पुरारी ।
चिदानन्द संदोह मोहापहारी प्रसीद प्रसीद प्रभो मन्मथारी ॥

shloka: न यावद् उमानाथ पादारविन्दं भजन्तीह लोके परे वा नराणाम् ।
न तावत्सुखं शान्ति सन्तापनाशं प्रसीद प्रभो सर्वभूताधिवासम् ॥

shloka: न जानामि योगं जपं नैव पूजां नतोऽहं सदा सर्वदा शम्भु तुभ्यम् ।
जरा जन्म दुःखौघ तातप्यमानं प्रभो पाहि आपन्नमामीश शम्भो ॥

phala: रुद्राष्टकमिदं प्रोक्तं विप्रेण हरतोषये ।
ये पठन्ति नरा भक्त्या तेषां शम्भुः प्रसीदति ॥
"""
T("rudrashtakam", "stuti", "shiva", "Shri Rudrashtakam", "श्री रुद्राष्टकम्",
  "“Namami Shamishan…” — Goswami Tulsidas’s eight-verse praise of Shiva from the Ramcharitmanas (Uttar Kand).",
  "“नमामीशमीशान…” — गोस्वामी तुलसीदास रचित, श्रीरामचरितमानस (उत्तरकाण्ड) से शिवजी की आठ श्लोकों की स्तुति।",
  hand(rud), src="wikisource", lang="sa")

T("shri-ram-stuti", "stuti", "rama", "Shri Ram Stuti", "श्री राम स्तुति",
  "“Shri Ramachandra Kripalu…” — Tulsidas’s praise of Rama from the Vinay Patrika, followed by the lines from the Ramcharitmanas (Bal Kand) that are traditionally sung with it.",
  "“श्रीरामचन्द्र कृपालु…” — विनय पत्रिका से तुलसीदासजी की राम स्तुति, और साथ में गाई जानेवाली श्रीरामचरितमानस (बालकाण्ड) की पंक्तियाँ।",
  hand("""
chhand: श्रीरामचन्द्र कृपालु भजु मन हरण भवभय दारुणं ।
नवकंज लोचन कंजमुख कर कंज पद कंजारुणं ॥

chhand: कन्दर्प अगणित अमित छवि नवनील नीरद सुन्दरं ।
पटपीत मानहुँ तडित रुचि शुचि नौमि जनक सुतावरं ॥

chhand: भजु दीनबन्धु दिनेश दानव दैत्यवंश निकन्दनं ।
रघुनन्द आनन्दकन्द कोशलचन्द दशरथ नन्दनं ॥

chhand: शिर मुकुट कुण्डल तिलक चारु उदारु अंग विभूषणं ।
आजानुभुज शर चापधर संग्राम जित खरदूषणं ॥

chhand: इति वदति तुलसीदास शंकर शेष मुनि मन रंजनं ।
मम हृदयकंज निवास कुरु कामादि खलदल गंजनं ॥

chhand: मनु जाहि राचेउ मिलिहि सो बरु सहज सुन्दर साँवरो ।
करुना निधान सुजान सीलु सनेहु जानत रावरो ॥

chhand: एहि भाँति गौरि असीस सुनि सिय सहित हियँ हरषीं अली ।
तुलसी भवानिहि पूजि पुनि पुनि मुदित मन मन्दिर चली ॥

sortha: जानि गौरि अनुकूल सिय हिय हरषु न जाइ कहि ।
मंजुल मंगल मूल बाम अंग फरकन लगे ॥
"""))

forms = ["बुद्धि", "निद्रा", "क्षुधा", "छाया", "शक्ति", "तृष्णा", "क्षान्ति", "जाति", "लज्जा", "शान्ति",
         "श्रद्धा", "कान्ति", "लक्ष्मी", "वृत्ति", "स्मृति", "दया", "तुष्टि", "मातृ", "भ्रान्ति"]
NAM = "नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥"
devi = [V("shloka", "नमो देव्यै महादेव्यै शिवायै सततं नमः ।\nनमः प्रकृत्यै भद्रायै नियताः प्रणताः स्म ताम् ॥"),
        V("shloka", "या देवी सर्वभूतेषु विष्णुमायेति शब्दिता ।\n" + NAM),
        V("shloka", "या देवी सर्वभूतेषु चेतनेत्यभिधीयते ।\n" + NAM)]
devi += [V("shloka", f"या देवी सर्वभूतेषु {f}रूपेण संस्थिता ।\n{NAM}") for f in forms]
devi += [V("shloka", "इन्द्रियाणामधिष्ठात्री भूतानां चाखिलेषु या ।\nभूतेषु सततं तस्यै व्याप्तिदेव्यै नमो नमः ॥"),
         V("shloka", "चितिरूपेण या कृत्स्नमेतद्व्याप्य स्थिता जगत् ।\n" + NAM)]
T("ya-devi-stuti", "stuti", "durga", "Ya Devi Sarvabhuteshu (Devi Stuti)", "या देवी सर्वभूतेषु (देवी स्तुति)",
  "From the Devi Mahatmya (Durga Saptashati, chapter 5): the gods praise the Goddess who lives in every being — as intelligence, sleep, hunger, power, peace, faith, compassion and as mother.",
  "देवी माहात्म्य (दुर्गा सप्तशती, अध्याय ५) से: देवता उन देवी की स्तुति करते हैं जो सब प्राणियों में बुद्धि, निद्रा, क्षुधा, शक्ति, शान्ति, श्रद्धा, दया और माता के रूप में स्थित हैं।",
  devi, lang="sa")

T("saraswati-vandana", "stuti", "saraswati", "Saraswati Vandana", "सरस्वती वन्दना",
  "The two classic verses to Goddess Saraswati, sung in schools and on Vasant Panchami.",
  "माँ सरस्वती के दो प्रसिद्ध श्लोक, जो विद्यालयों में और वसन्त पंचमी पर गाए जाते हैं।",
  hand("""
shloka: या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता
या वीणावरदण्डमण्डितकरा या श्वेतपद्मासना ।
या ब्रह्माच्युतशङ्करप्रभृतिभिर्देवैः सदा वन्दिता
सा मां पातु सरस्वती भगवती निःशेषजाड्यापहा ॥

shloka: शुक्लां ब्रह्मविचारसारपरमामाद्यां जगद्व्यापिनीं
वीणापुस्तकधारिणीमभयदां जाड्यान्धकारापहाम् ।
हस्ते स्फाटिकमालिकां विदधतीं पद्मासने संस्थिताम्
वन्दे तां परमेश्वरीं भगवतीं बुद्धिप्रदां शारदाम् ॥
"""), lang="sa")

# ======================= PAATH =======================
g12 = ws("gita12", poem=True)
g12 = [v for v in g12 if v.strip() and "इति श्रीमद्भगवद्गीता" not in v and "ॐ तत्सदिति" not in v]
g12[0] = "\n".join(l for l in g12[0].split("\n") if l.strip() not in ("ॐ", "श्रीपरमात्मने नमः"))
T("gita-chapter-12", "paath", "krishna", "Bhagavad Gita — Chapter 12 (Bhakti Yoga)", "श्रीमद्भगवद्गीता — अध्याय १२ (भक्तियोग)",
  "Twenty verses in which Krishna describes the devotee who is dear to him — friendly to all, free of ego, the same in joy and sorrow. Short enough to recite daily; many families learn it by heart.",
  "बीस श्लोक जिनमें श्रीकृष्ण अपने प्रिय भक्त का वर्णन करते हैं — जो सबका मित्र है, अहंकार से मुक्त है, सुख-दुःख में सम है। प्रतिदिन पाठ के लिए उपयुक्त; अनेक परिवार इसे कण्ठस्थ करते हैं।",
  sa_verses(g12), src="wikisource", lang="sa")

ah = ws("aditya")
ah = [v for v in ah if v.strip() and "मन्त्रस्य" not in v]
ah[0] = "\n".join(l for l in ah[0].split("\n") if l.strip() not in ("ॐ", "॥ आदित्यहृदयम् ॥"))
fixed = []
for v in ah:
    v = v.replace("॥ फलश्रुतिः ॥\n", "").replace("॥ फलश्रुतिः॥\n", "")
    if "नक्षत्रग्रहताराणाम्" in v or "नक्षत्रग्रहताराणामधिपो" in v:
        a, b = v.split("\nनक्षत्रग्रह", 1)
        fixed += [a, "नक्षत्रग्रह" + b]
    else:
        fixed.append(v)
ah = [v.replace("मार्ताण्ड अंशुमान्", "मार्तण्ड अंशुमान्") for v in fixed]
T("aditya-hridayam", "paath", "surya", "Aditya Hridayam", "आदित्यहृदयम्",
  "From the Valmiki Ramayana (Yuddha Kanda): before the final battle, sage Agastya teaches a weary Rama this hymn to the Sun. Recited at sunrise, especially on Sundays.",
  "वाल्मीकि रामायण (युद्धकाण्ड) से: अन्तिम युद्ध से पहले थके हुए श्रीराम को महर्षि अगस्त्य सूर्यदेव का यह स्तोत्र सिखाते हैं। सूर्योदय के समय, विशेषकर रविवार को पढ़ा जाता है।",
  sa_verses(ah), src="wikisource", lang="sa")

rr_fix = [("छ्न्दः", "छन्दः"), ("प्रित्यर्थे", "प्रीत्यर्थे"), ("ध्रुतशरधनुषं बदधपद्मासनस्तं", "धृतशरधनुषं बद्धपद्मासनस्थं"),
          ("जगतत्रातुभाविर्भूतमजं", "जगत्त्रातुमाविर्भूतमजं"), ("पापन्घीं", "पापघ्नीं"), ("ध्रुशौ", "दृशौ"),
          ("जिव्हां", "जिह्वां"), ("करौ सितापतिः", "करौ सीतापतिः"), ("ह्र्दयं", "हृदयं"), ("फ़लमूलाशिनौ", "फलमूलाशिनौ"),
          ("ब्रम्हचारिणौ", "ब्रह्मचारिणौ"), ("निषड्गसड्गिनौ", "निषङ्गसङ्गिनौ"), ("रक्षणायमम", "रक्षणाय मम"),
          ("चापबाणोधरो", "चापबाणधरो"), ("गच्छ्न्", "गच्छन्"), ("न ते संसारिणो नरः", "न ते संसारिणो नराः"),
          ("दशरथनयं", "दशरथतनयं"), ("जितेद्रियं दुद्धिमतां", "जितेन्द्रियं बुद्धिमतां"), ("दासोऽस्मयं", "दासोऽस्म्यहं"),
          ("रामो राजमणि सदा", "रामो राजमणिः सदा"), ("वामाङ्कारुढसीता", "वामाङ्कारूढसीता"),
          ("दयालुः नान्यं ।\nजाने नैव जाने न जाने", "दयालुः ।\nनान्यं जाने नैव जाने न जाने"),
          ("रामनामेति रामेति रमे रामे", "राम रामेति रामेति रमे रामे"), ("मनोजवं मारुततुल्यवेगं ।", "मनोजवं मारुततुल्यवेगं"),
          ("वातात्मजं वानरयूथमुख्यं ।", "वातात्मजं वानरयूथमुख्यं"), ("स्वामि रामो", "स्वामी रामो")]
rr = ws("ramraksha", fixes=rr_fix)
rr = [v for v in rr if v.strip() and "सम्पूर्णम्" not in v]
head, _, first = rr[0].partition("इति ध्यानम् ।")
dhyana = head.split("अथ ध्यानम् ।")[1]
rr_verses = [V("dhyana", strip_num(dhyana.strip()))] + sa_verses([first.strip()] + rr[1:])
T("ram-raksha-stotram", "paath", "rama", "Shri Ram Raksha Stotram", "श्री रामरक्षा स्तोत्रम्",
  "By Budha Kaushika: a protective ‘armour’ (kavach) made of Rama’s names, each one guarding a part of the body. Traditionally read daily or during Navratri and Ram Navami.",
  "बुधकौशिक ऋषि रचित: श्रीराम के नामों से बना रक्षा-कवच, जिसमें हर नाम शरीर के एक अंग की रक्षा करता है। प्रतिदिन या नवरात्रि और रामनवमी पर पढ़ा जाता है।",
  rr_verses, src="wikisource", lang="sa")

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "extras.py"), encoding="utf-8").read())

# ---------- sanity ----------
for t in TEXTS:
    for v in t["v"]:
        if re.search(r'[A-Za-z\[\]{}<>=]', v["x"]):
            raise SystemExit(f"junk in {t['id']}: {v['x'][:80]}")
counts = {t["id"]: len(t["v"]) for t in TEXTS}

# ======================= PUJA VIDHI =======================
VIDHI = {
  "steps": [
    {"t": {"en": "Prepare the space", "hi": "स्थान की तैयारी"},
     "d": {"en": "Bathe and wear clean clothes. Clean the puja place and sit facing east or north. Keep the thali ready.",
           "hi": "स्नान कर स्वच्छ वस्त्र पहनें। पूजा-स्थान साफ़ करें और पूर्व या उत्तर की ओर मुख करके बैठें। थाली तैयार रखें।"},
     "items": {"en": ["Diya (ghee/oil lamp)", "Incense (dhoop/agarbatti)", "Flowers", "Water in a lota or kalash", "Roli / chandan", "Akshat (unbroken rice)", "Naivedya (sweet or fruit)", "Bell"],
               "hi": ["दीपक (घी/तेल)", "धूप / अगरबत्ती", "पुष्प", "लोटे या कलश में जल", "रोली / चन्दन", "अक्षत (साबुत चावल)", "नैवेद्य (मिठाई या फल)", "घण्टी"]}},
    {"t": {"en": "Purify with water", "hi": "पवित्रीकरण"},
     "d": {"en": "Sprinkle a few drops of water on yourself and the puja items while reciting:", "hi": "यह श्लोक पढ़ते हुए अपने ऊपर और पूजा-सामग्री पर जल छिड़कें:"},
     "sa": "ॐ अपवित्रः पवित्रो वा सर्वावस्थां गतोऽपि वा ।\nयः स्मरेत्पुण्डरीकाक्षं स बाह्याभ्यन्तरः शुचिः ॥"},
    {"t": {"en": "Light the lamp", "hi": "दीप प्रज्वलन"},
     "d": {"en": "Light the diya and fold your hands:", "hi": "दीपक जलाकर हाथ जोड़ें:"},
     "sa": "शुभं करोति कल्याणमारोग्यं धनसम्पदा ।\nशत्रुबुद्धिविनाशाय दीपज्योतिर्नमोऽस्तु ते ॥"},
    {"t": {"en": "Remember Ganesha first", "hi": "प्रथम गणेश स्मरण"},
     "d": {"en": "Every puja begins by remembering Ganesha, remover of obstacles.", "hi": "हर पूजा विघ्नहर्ता गणेशजी के स्मरण से आरम्भ होती है।"},
     "link": {"type": "mantra", "id": "ganesha-vakratunda"}},
    {"t": {"en": "Sankalp (intention)", "hi": "संकल्प"},
     "d": {"en": "Take a little water in your right palm. In your own words, say your name, the day, and why you are doing this puja. Let the water flow onto the ground or a plate.",
           "hi": "दाहिनी हथेली में थोड़ा जल लें। अपने शब्दों में अपना नाम, दिन और पूजा का उद्देश्य कहें। फिर जल भूमि या थाली में छोड़ दें।"}},
    {"t": {"en": "Dhyana & invitation", "hi": "ध्यान और आवाहन"},
     "d": {"en": "Close your eyes and picture your deity. Invite them with folded hands: “Om [deity] namah, I invite you and offer you a seat.”",
           "hi": "आँखें बन्द करके अपने इष्टदेव का ध्यान करें। हाथ जोड़कर आमन्त्रित करें: “ॐ [देवता] नमः, आवाहयामि, आसनं समर्पयामि।”"}},
    {"t": {"en": "The five offerings (Panchopachara)", "hi": "पंचोपचार पूजन"},
     "d": {"en": "Offer each one with “Om [deity] namah” followed by:", "hi": "हर उपचार “ॐ [देवता] नमः” कहकर अर्पित करें:"},
     "list": {"en": ["Chandan / roli — gandham samarpayami", "Flowers — pushpam samarpayami", "Incense — dhoopam aaghrapayami", "Lamp — deepam darshayami", "Sweet / fruit — naivedyam nivedayami"],
              "hi": ["चन्दन / रोली — गन्धं समर्पयामि", "पुष्प — पुष्पं समर्पयामि", "धूप — धूपं आघ्रापयामि", "दीप — दीपं दर्शयामि", "मिठाई / फल — नैवेद्यं निवेदयामि"]}},
    {"t": {"en": "Japa or paath", "hi": "जप या पाठ"},
     "d": {"en": "Chant your deity’s mantra on a mala (108 times), or read a chalisa or stotra. Use the japa counter or the paath reader in this app.",
           "hi": "अपने इष्टदेव का मन्त्र माला पर (108 बार) जपें, या कोई चालीसा या स्तोत्र पढ़ें। इस ऐप का जप-गणक या पाठ-रीडर काम आएगा।"}},
    {"t": {"en": "Aarti", "hi": "आरती"},
     "d": {"en": "Ring the bell with your left hand and move the aarti plate clockwise in front of the deity: 4 times at the feet, 2 at the navel, 1 at the face, then 7 times around the whole form. Then pass your palms over the flame and touch your eyes.",
           "hi": "बाएँ हाथ से घण्टी बजाते हुए आरती की थाली को देवता के सामने घड़ी की दिशा में घुमाएँ: चरणों पर 4 बार, नाभि पर 2 बार, मुख पर 1 बार, फिर पूरे स्वरूप पर 7 बार। फिर लौ पर हथेलियाँ घुमाकर आँखों से लगाएँ।"},
     "link": {"type": "kind", "id": "aarti"}},
    {"t": {"en": "Pradakshina", "hi": "प्रदक्षिणा"},
     "d": {"en": "Turn around clockwise once (or walk around the altar), reciting:", "hi": "दाहिनी ओर से एक बार घूमें (या पूजा-स्थान की परिक्रमा करें) और कहें:"},
     "sa": "यानि कानि च पापानि जन्मान्तरकृतानि च ।\nतानि तानि विनश्यन्ति प्रदक्षिणपदे पदे ॥"},
    {"t": {"en": "Ask forgiveness", "hi": "क्षमा प्रार्थना"},
     "d": {"en": "Close by asking forgiveness for any mistakes made in the puja:", "hi": "पूजा में हुई किसी भी भूल के लिए क्षमा माँगकर समापन करें:"},
     "sa": "आवाहनं न जानामि न जानामि विसर्जनम् ।\nपूजां चैव न जानामि क्षमस्व परमेश्वर ॥\nमन्त्रहीनं क्रियाहीनं भक्तिहीनं सुरेश्वर ।\nयत्पूजितं मया देव परिपूर्णं तदस्तु मे ॥"},
    {"t": {"en": "Share the prasad", "hi": "प्रसाद वितरण"},
     "d": {"en": "Offer the naivedya to everyone in the house as prasad.", "hi": "नैवेद्य को प्रसाद के रूप में घर के सभी लोगों में बाँटें।"}}
  ],
  "day": [
    {"id": "wake", "from": 3, "t": {"en": "On waking", "hi": "जागते ही"},
     "d": {"en": "Look at your palms before anything else.", "hi": "सबसे पहले अपनी हथेलियों के दर्शन करें।"},
     "sa": "कराग्रे वसते लक्ष्मीः करमध्ये सरस्वती ।\nकरमूले तु गोविन्दः प्रभाते करदर्शनम् ॥"},
    {"id": "earth", "from": 3, "t": {"en": "Before stepping on the floor", "hi": "धरती पर पाँव रखने से पहले"},
     "d": {"en": "Ask Mother Earth’s forgiveness for touching her with your feet.", "hi": "धरती माता से पाँव रखने के लिए क्षमा माँगें।"},
     "sa": "समुद्रवसने देवि पर्वतस्तनमण्डले ।\nविष्णुपत्नि नमस्तुभ्यं पादस्पर्शं क्षमस्व मे ॥"},
    {"id": "bath", "from": 6, "t": {"en": "While bathing", "hi": "स्नान करते समय"},
     "d": {"en": "Invite the sacred rivers into your bathing water.", "hi": "स्नान के जल में पवित्र नदियों का आवाहन करें।"},
     "sa": "गङ्गे च यमुने चैव गोदावरि सरस्वति ।\nनर्मदे सिन्धु कावेरि जलेऽस्मिन् सन्निधिं कुरु ॥"},
    {"id": "sun", "from": 7, "t": {"en": "Offering water to the Sun", "hi": "सूर्य को अर्घ्य"},
     "d": {"en": "Offer water to the rising Sun and chant the Gayatri Mantra.", "hi": "उगते सूर्य को जल अर्पित करें और गायत्री मन्त्र जपें।"},
     "link": {"type": "mantra", "id": "gayatri-mantra"}},
    {"id": "study", "from": 9, "t": {"en": "Before study or work", "hi": "पढ़ाई या काम से पहले"},
     "d": {"en": "Ask Saraswati for clarity and success.", "hi": "माँ सरस्वती से एकाग्रता और सफलता माँगें।"},
     "link": {"type": "mantra", "id": "saraswati-namastubhyam"}},
    {"id": "meal", "from": 12, "t": {"en": "Before a meal", "hi": "भोजन से पहले"},
     "d": {"en": "See the food, the eater and the act of eating as the Divine (Gita 4.24).", "hi": "अन्न, भोक्ता और भोजन की क्रिया — सबको ब्रह्म रूप देखें (गीता ४.२४)।"},
     "sa": "ब्रह्मार्पणं ब्रह्म हविर्ब्रह्माग्नौ ब्रह्मणा हुतम् ।\nब्रह्मैव तेन गन्तव्यं ब्रह्मकर्मसमाधिना ॥"},
    {"id": "lamp", "from": 17, "t": {"en": "Evening lamp (Sandhya)", "hi": "सन्ध्या दीप"},
     "d": {"en": "Light a lamp at dusk and bow to its light.", "hi": "सन्ध्या के समय दीप जलाकर उसकी ज्योति को प्रणाम करें।"},
     "sa": "दीपज्योतिः परब्रह्म दीपज्योतिर्जनार्दनः ।\nदीपो हरतु मे पापं दीपज्योतिर्नमोऽस्तु ते ॥"},
    {"id": "sleep", "from": 21, "t": {"en": "Before sleep", "hi": "सोने से पहले"},
     "d": {"en": "Ask Shiva to forgive the day’s mistakes — of hands, feet, speech, eyes, ears and mind.", "hi": "दिन भर में हाथ, पाँव, वाणी, आँख, कान और मन से हुई भूलों के लिए शिवजी से क्षमा माँगें।"},
     "sa": "करचरणकृतं वाक्कायजं कर्मजं वा\nश्रवणनयनजं वा मानसं वापराधम् ।\nविहितमविहितं वा सर्वमेतत्क्षमस्व\nजय जय करुणाब्धे श्रीमहादेव शम्भो ॥"}
  ]
}

# weekday → deity and suggestions (0 = Sunday)
WEEK = [
  {"en": "Ravivar", "hi": "रविवार", "god": "surya", "texts": ["aditya-hridayam"], "mantras": ["surya-japakusuma", "gayatri-mantra"]},
  {"en": "Somvar", "hi": "सोमवार", "god": "shiva", "texts": ["shiv-chalisa", "om-jai-shiv-omkara", "rudrashtakam"], "mantras": ["shiva-om-namah-shivaya"]},
  {"en": "Mangalvar", "hi": "मंगलवार", "god": "hanuman", "texts": ["hanuman-chalisa", "aarti-hanuman-lala"], "mantras": ["hanuman-manojavam"]},
  {"en": "Budhvar", "hi": "बुधवार", "god": "ganesha", "texts": ["ganesha-pancharatnam", "jai-ganesh-deva"], "mantras": ["ganesha-om-gam"]},
  {"en": "Guruvar", "hi": "गुरुवार", "god": "vishnu", "texts": ["om-jai-jagdish-hare", "achyutashtakam"], "mantras": ["vishnu-om-namo-bhagavate-vasudevaya"]},
  {"en": "Shukravar", "hi": "शुक्रवार", "god": "lakshmi", "texts": ["om-jai-lakshmi-mata", "kanakadhara-stotram", "durga-chalisa"], "mantras": ["lakshmi-beej"]},
  {"en": "Shanivar", "hi": "शनिवार", "god": "shani", "texts": ["hanuman-chalisa"], "mantras": ["shani-neelanjana", "shani-om-sham"]}
]

for d, ids in WEEK_EXTRA.items():
    WEEK[d]["texts"] += ids

js = ("/* Mantra Sangraha — long texts (generated by build_texts.py; edit freely).\n"
      "   Sanskrit stotras/paath: Sanskrit Wikisource (public domain), typo-corrected.\n"
      "   Hindi chalisas/aartis: standard popular texts; verses vary by region. */\n"
      "window.TEXTS = " + json.dumps(TEXTS, ensure_ascii=False, indent=0) + ";\n"
      "window.VIDHI = " + json.dumps(VIDHI, ensure_ascii=False, indent=0) + ";\n"
      "window.WEEK = " + json.dumps(WEEK, ensure_ascii=False) + ";\n")
open(OUT, "w", encoding="utf-8").write(js)
print(json.dumps(counts, ensure_ascii=False, indent=1))
print("bytes", len(js.encode()))
