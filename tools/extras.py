# Second batch of texts. exec()'d inside build_texts.py, so T, V, hand, tidy, strip_num, clean, re, os are in scope.
WS2 = os.path.join(os.path.dirname(os.path.abspath(__file__ if "__file__" in dir() else ".")), "ws2")
WS2 = "/tmp/claude-1000/-home-amoeba-Downloads/b898eed6-282c-46e2-ab2f-de507786d86a/scratchpad/ws2"
VEND = re.compile(r'(?:॥|।।|\|\|)\s*[०-९0-9][०-९0-9\-\s]*[अ]?\s*(?:॥|।।|\|\|)?\s*$')

def load2(name, fixes=(), poem=False, drop=(), start=None, end=None, subs=(), split_dd=False):
    raw = clean(open(os.path.join(WS2, name + ".txt"), encoding="utf-8").read(), poem)
    raw = re.sub(r'<[^>]+>', '', raw)
    raw = "\n".join(re.sub(r"[ \t\u200b\u200c\u200d\xa0]+", " ", l).strip() for l in raw.split("\n"))
    for a, b in fixes:
        if a not in raw:
            raise SystemExit(f"fix not found in {name}: {a}")
        raw = raw.replace(a, b)
    for a, b in subs:
        raw = re.sub(a, b, raw)
    if start: raw = raw[raw.index(start):]
    if end: raw = raw[:raw.index(end)]
    out, buf = [], []
    for line in raw.split("\n"):
        if not line or any(re.search(d, line) for d in drop):
            continue
        buf.append(line)
        if VEND.search(line) or (split_dd and re.search(r'(?:॥|।।)\s*[०-९0-9\.]*\s*$', line)):
            out.append("\n".join(buf)); buf = []
    if buf: out.append("\n".join(buf))
    return [tidy(v) for v in out]

def S(vs, phala_last=False, kind="shloka"):
    res = [V(kind, strip_num(v)) for v in vs]
    if phala_last: res[-1]["k"] = "phala"
    return res

HDR = r'^॥?\s*(श्री\s*)?॥?$|^\s*॥[^०-९॥]{0,40}॥\s*$|^\s*इति श्री|सम्पूर्णम्|संपूर्णम्|^[०-९]{4}$|^-+\s*॥?$'

# ======================= CHALISA =======================
T("ganesh-chalisa", "chalisa", "ganesha", "Shri Ganesh Chalisa", "श्री गणेश चालीसा",
  "Forty chaupais to Ganesha telling the story of his birth, his elephant head and how he became first-worshipped — popular on Wednesdays and Ganesh Chaturthi. The poet names himself Ramsundar.",
  "गणेशजी की चालीसा, जिसमें उनके जन्म, गजमुख और प्रथम पूज्य बनने की कथा है — बुधवार और गणेश चतुर्थी पर विशेष रूप से पढ़ी जाती है। कवि ने अपना नाम रामसुन्दर बताया है।",
  hand("""
doha: जय गणपति सदगुण सदन, कविवर बदन कृपाल ।
विघ्न हरण मंगल करण, जय जय गिरिजालाल ॥

chaupai: जय जय जय गणपति गणराजू ।
मंगल भरण करण शुभ काजू ॥

chaupai: जै गजबदन सदन सुखदाता ।
विश्व विनायक बुद्धि विधाता ॥

chaupai: वक्र तुण्ड शुचि शुण्ड सुहावन ।
तिलक त्रिपुण्ड भाल मन भावन ॥

chaupai: राजत मणि मुक्तन उर माला ।
स्वर्ण मुकुट शिर नयन विशाला ॥

chaupai: पुस्तक पाणि कुठार त्रिशूलं ।
मोदक भोग सुगन्धित फूलं ॥

chaupai: सुन्दर पीताम्बर तन साजित ।
चरण पादुका मुनि मन राजित ॥

chaupai: धनि शिवसुवन षडानन भ्राता ।
गौरी ललन विश्व-विख्याता ॥

chaupai: ऋद्धि-सिद्धि तव चंवर सुधारे ।
मूषक वाहन सोहत द्वारे ॥

chaupai: कहौं जन्म शुभ कथा तुम्हारी ।
अति शुचि पावन मंगलकारी ॥

chaupai: एक समय गिरिराज कुमारी ।
पुत्र हेतु तप कीन्हो भारी ॥

chaupai: भयो यज्ञ जब पूर्ण अनूपा ।
तब पहुंच्यो तुम धरि द्विज रूपा ॥

chaupai: अतिथि जानि कै गौरि सुखारी ।
बहुविधि सेवा करी तुम्हारी ॥

chaupai: अति प्रसन्न ह्वै तुम वर दीन्हा ।
मातु पुत्र हित जो तप कीन्हा ॥

chaupai: मिलहि पुत्र तुहि बुद्धि विशाला ।
बिना गर्भ धारण यहि काला ॥

chaupai: गणनायक गुण ज्ञान निधाना ।
पूजित प्रथम रूप भगवाना ॥

chaupai: अस कहि अन्तर्धान रूप ह्वै ।
पलना पर बालक स्वरूप ह्वै ॥

chaupai: बनि शिशु रुदन जबहि तुम ठाना ।
लखि मुख सुख नहिं गौरि समाना ॥

chaupai: सकल मगन सुख मंगल गावहिं ।
नभ ते सुरन सुमन वर्षावहिं ॥

chaupai: शम्भु उमा बहुदान लुटावहिं ।
सुर मुनिजन सुत देखन आवहिं ॥

chaupai: लखि अति आनन्द मंगल साजा ।
देखन भी आये शनि राजा ॥

chaupai: निज अवगुण गुनि शनि मन माहीं ।
बालक देखन चाहत नाहीं ॥

chaupai: गिरिजा कछु मन भेद बढ़ायो ।
उत्सव मोर न शनि तुहि भायो ॥

chaupai: कहन लगे शनि मन सकुचाई ।
का करिहौ शिशु मोहि दिखाई ॥

chaupai: नहिं विश्वास उमा उर भयऊ ।
शनि सों बालक देखन कहाऊ ॥

chaupai: पड़तहिं शनि दृग कोण प्रकाशा ।
बालक सिर उड़ि गयो अकाशा ॥

chaupai: गिरिजा गिरीं विकल ह्वै धरणी ।
सो दुख दशा गयो नहीं वरणी ॥

chaupai: हाहाकार मच्यो कैलाशा ।
शनि कीन्हो लखि सुत को नाशा ॥

chaupai: तुरत गरुड़ चढ़ि विष्णु सिधायो ।
काटि चक्र सो गज शिर लाये ॥

chaupai: बालक के धड़ ऊपर धारयो ।
प्राण मन्त्र पढ़ि शंकर डारयो ॥

chaupai: नाम गणेश शम्भु तब कीन्हे ।
प्रथम पूज्य बुद्धि निधि वर दीन्हे ॥

chaupai: बुद्धि परीक्षा जब शिव कीन्हा ।
पृथ्वी की प्रदक्षिणा लीन्हा ॥

chaupai: चले षडानन भरमि भुलाई ।
रची बैठ तुम बुद्धि उपाई ॥

chaupai: चरण मातु-पितु के धर लीन्हें ।
तिनके सात प्रदक्षिण कीन्हें ॥

chaupai: धनि गणेश कहि शिव हिय हरषे ।
नभ ते सुरन सुमन बहु बरसे ॥

chaupai: तुम्हरी महिमा बुद्धि बड़ाई ।
शेष सहस मुख सके न गाई ॥

chaupai: मैं मतिहीन मलीन दुखारी ।
करहुं कौन विधि विनय तुम्हारी ॥

chaupai: भजत रामसुन्दर प्रभुदासा ।
जग प्रयाग ककरा दुर्वासा ॥

chaupai: अब प्रभु दया दीन पर कीजै ।
अपनी शक्ति भक्ति कुछ दीजै ॥

doha: श्री गणेश यह चालीसा, पाठ करै कर ध्यान ।
नित नव मंगल गृह बसै, लहे जगत सन्मान ॥

doha: सम्बन्ध अपने सहस्र दश, ऋषि पंचमी दिनेश ।
पूरण चालीसा भयो, मंगल मूर्ति गणेश ॥
"""))

# ======================= AARTI =======================
aarti("om-jai-saraswati-mata", "saraswati", "Om Jai Saraswati Mata", "ॐ जय सरस्वती माता",
  "The aarti of Goddess Saraswati — sung on Vasant Panchami and before study.",
  "माँ सरस्वती की आरती — वसन्त पंचमी पर और पढ़ाई से पहले गाई जाती है।",
  "ॐ जय सरस्वती माता",
  """
refrain: ॐ जय सरस्वती माता, जय जय सरस्वती माता ।
सद्गुण वैभव शालिनि, त्रिभुवन विख्याता ॥

stanza: चन्द्रवदनि पद्मासिनि, द्युति मंगलकारी ।
सोहे शुभ हंस सवारी, अतुल तेजधारी ॥

stanza: बाएँ कर में वीणा, दाएँ कर माला ।
शीश मुकुट मणि सोहे, गल मोतियन माला ॥

stanza: देवी शरण जो आए, उनका उद्धार किया ।
पैठी मंथरा दासी, रावण संहार किया ॥

stanza: विद्या ज्ञान प्रदायिनि, ज्ञान प्रकाश भरो ।
मोह अज्ञान और तिमिर का, जग से नाश करो ॥

stanza: धूप दीप फल मेवा, माँ स्वीकार करो ।
ज्ञानचक्षु दे माता, जग निस्तार करो ॥

stanza: माँ सरस्वती की आरती, जो कोई जन गावे ।
हितकारी सुखकारी, ज्ञान भक्ति पावे ॥
""")

aarti("ambe-tu-hai-jagdambe", "durga", "Ambe Tu Hai Jagdambe Kali", "अम्बे तू है जगदम्बे काली",
  "A much-loved Navratri aarti of the Mother as Durga and Kali.",
  "नवरात्रि की अत्यन्त प्रिय आरती, जिसमें माँ को दुर्गा और काली रूप में पुकारा गया है।",
  "ओ मैया हम सब उतारें तेरी आरती",
  """
refrain: अम्बे तू है जगदम्बे काली, जय दुर्गे खप्पर वाली ।
तेरे ही गुण गावें भारती, ओ मैया हम सब उतारें तेरी आरती ॥

stanza: तेरे भक्त जनों पर माता, भीर पड़ी है भारी ।
दानव दल पर टूट पड़ो माँ, करके सिंह सवारी ॥
सौ-सौ सिंहों से तू बलशाली, दस भुजाओं वाली ।
दुखियों के दुखड़े निवारती ॥

stanza: माँ बेटे का है इस जग में, बड़ा ही निर्मल नाता ।
पूत-कपूत सुने हैं पर ना, माता सुनी कुमाता ॥
सब पर करुणा दर्शाने वाली, अमृत बरसाने वाली ।
दुखियों के दुखड़े निवारती ॥

stanza: नहीं माँगते धन और दौलत, न चाँदी न सोना ।
हम तो माँगें माँ तेरे मन में, इक छोटा सा कोना ॥
सबकी बिगड़ी बनाने वाली, लाज बचाने वाली ।
सतियों के सत को संवारती ॥
""")

aarti("om-jai-gange-mata", "ganga", "Om Jai Gange Mata", "ॐ जय गंगे माता",
  "The aarti of Mother Ganga, sung on the ghats of Haridwar and Varanasi every evening and on Ganga Dussehra.",
  "माँ गंगा की आरती, जो हरिद्वार और वाराणसी के घाटों पर हर सन्ध्या और गंगा दशहरा पर गाई जाती है।",
  "ॐ जय गंगे माता",
  """
refrain: ॐ जय गंगे माता, श्री जय गंगे माता ।
जो नर तुमको ध्याता, मनवांछित फल पाता ॥

stanza: चन्द्र सी ज्योत तुम्हारी, जल निर्मल आता ।
शरण पड़े जो तेरी, सो नर तर जाता ॥

stanza: पुत्र सगर के तारे, सब जग को ज्ञाता ।
कृपा दृष्टि तुम्हारी, त्रिभुवन सुख दाता ॥

stanza: एक ही बार जो तेरी, शरणागति आता ।
यम की त्रास मिटाकर, परम गति पाता ॥

stanza: आरती मात तुम्हारी, जो जन नित्य गाता ।
दास वही सहज में, मुक्ति को पाता ॥
""")

aarti("shani-dev-aarti", "shani", "Jai Jai Shri Shanidev (Aarti)", "जय जय श्री शनिदेव (आरती)",
  "The aarti of Shani Dev — sung on Saturdays, often with a mustard-oil lamp.",
  "शनिदेव की आरती — शनिवार को, प्रायः सरसों के तेल के दीपक के साथ गाई जाती है।",
  "जय जय श्री शनिदेव भक्तन हितकारी",
  """
refrain: जय जय श्री शनिदेव भक्तन हितकारी ।
सूरज के पुत्र प्रभु छाया महतारी ॥

stanza: श्याम अंग वक्र-दृष्टि चतुर्भुजा धारी ।
नीलाम्बर धार नाथ गज की असवारी ॥

stanza: क्रीट मुकुट शीश सहज दिपत है लिलारी ।
मुक्तन की माल गले शोभित बलिहारी ॥

stanza: मोदक मिष्ठान पान चढ़त हैं सुपारी ।
लोहा तिल तेल उड़द महिषी अति प्यारी ॥

stanza: देव दनुज ऋषि मुनि सुमिरत नर नारी ।
विश्वनाथ धरत ध्यान शरण हैं तुम्हारी ॥
""")

aarti("satyanarayan-aarti", "vishnu", "Jai Lakshmi Ramana (Satyanarayan Aarti)", "जय लक्ष्मी रमणा (सत्यनारायण आरती)",
  "Sung at the end of the Satyanarayan katha; each verse recalls a devotee from the katha.",
  "सत्यनारायण कथा के अन्त में गाई जानेवाली आरती; हर पद कथा के किसी भक्त का स्मरण कराता है।",
  "ॐ जय लक्ष्मी रमणा",
  """
refrain: ॐ जय लक्ष्मी रमणा, स्वामी जय लक्ष्मी रमणा ।
सत्यनारायण स्वामी, जन पातक हरणा ॥

stanza: रत्न जड़ित सिंहासन, अद्भुत छवि राजे ।
नारद करत निराजन, घंटा ध्वनि बाजे ॥

stanza: प्रकट भए कलि कारण, द्विज को दरस दियो ।
बूढ़ो ब्राह्मण बनकर, कंचन महल कियो ॥

stanza: दुर्बल भील कठारो, जिन पर कृपा करी ।
चन्द्रचूड़ एक राजा, जिनकी विपति हरी ॥

stanza: वैश्य मनोरथ पायो, श्रद्धा तज दीन्ही ।
सो फल भोग्यो प्रभुजी, फिर स्तुति कीन्हीं ॥

stanza: भाव भक्ति के कारण, छिन-छिन रूप धर्यो ।
श्रद्धा धारण कीन्ही, तिनको काज सर्यो ॥

stanza: ग्वाल बाल संग राजा, बन में भक्ति करी ।
मनवांछित फल दीन्हों, दीनदयालु हरी ॥

stanza: चढ़त प्रसाद सवायो, कदली फल मेवा ।
धूप दीप तुलसी से, राजी सत्यदेवा ॥

stanza: सत्यनारायणजी की आरती, जो कोई नर गावे ।
कहत शिवानन्द स्वामी, मनवांछित फल पावे ॥
""")

aarti("ramayan-ji-ki-aarti", "rama", "Aarti Shri Ramayan Ji Ki", "आरती श्री रामायण जी की",
  "Goswami Tulsidas’s aarti of the Ramayana itself — sung at the close of a Ramcharitmanas paath.",
  "गोस्वामी तुलसीदास रचित, स्वयं रामायण की आरती — श्रीरामचरितमानस के पाठ के समापन पर गाई जाती है।",
  "आरती श्री रामायण जी की",
  """
refrain: आरती श्री रामायण जी की ।
कीरति कलित ललित सिय पी की ॥

stanza: गावत ब्रह्मादिक मुनि नारद ।
बालमीक बिग्यान बिसारद ॥
सुक सनकादि सेष अरु सारद ।
बरनि पवनसुत कीरति नीकी ॥

stanza: गावत बेद पुरान अष्टदस ।
छओं सास्त्र सब ग्रंथन को रस ॥
मुनि जन धन संतन को सरबस ।
सार अंस संमत सबही की ॥

stanza: गावत संतत संभु भवानी ।
अरु घटसंभव मुनि बिग्यानी ॥
ब्यास आदि कबिबर्ज बखानी ।
कागभुसुंडि गरुड़ के ही की ॥

stanza: कलिमल हरनि बिषय रस फीकी ।
सुभग सिंगार मुक्ति जुबती की ॥
दलन रोग भव मूरि अमी की ।
तात मात सब बिधि तुलसी की ॥
""")

# ======================= STOTRA =======================
sm = load2("shivmanas", drop=[HDR, r'^॥\s*श्री शिवमानसपूजा'], end="इत्येवं हरपूजने")
T("shiva-manasa-puja", "stotra", "shiva", "Shiva Manasa Puja", "शिव मानस पूजा",
  "Adi Shankaracharya’s ‘puja in the mind’: every offering — jewelled seat, bath, food, music — is imagined and offered to Shiva. The last verse turns all of life into worship: “whatever I do, Shambhu, is your worship.”",
  "आदि शंकराचार्य रचित ‘मन से की गई पूजा’: रत्नजड़ित आसन, स्नान, भोग, संगीत — सब कुछ मन में कल्पित करके शिवजी को अर्पित किया जाता है। अन्तिम श्लोक पूरे जीवन को पूजा बना देता है: “हे शम्भो, मैं जो भी करूँ, वही आपकी आराधना है।”",
  S(sm) + [V("shloka", "करचरणकृतं वाक्कायजं कर्मजं वा\nश्रवणनयनजं वा मानसं वापराधम् ।\nविहितमविहितं वा सर्वमेतत्क्षमस्व\nजय जय करुणाब्धे श्रीमहादेव शम्भो ॥")],
  src="wikisource", lang="sa")

T("kalabhairava-ashtakam", "stotra", "shiva", "Kalabhairava Ashtakam", "कालभैरवाष्टकम्",
  "Adi Shankaracharya’s eight verses to Kalabhairava, the fierce guardian-lord of Kashi — recited on Kalabhairav Jayanti and by pilgrims to Varanasi.",
  "आदि शंकराचार्य रचित काशी के रक्षक, उग्र स्वरूप कालभैरव के आठ श्लोक — कालभैरव जयन्ती पर और वाराणसी के तीर्थयात्रियों द्वारा पढ़े जाते हैं।",
  hand("""
shloka: देवराजसेव्यमानपावनाङ्घ्रिपङ्कजं
व्यालयज्ञसूत्रमिन्दुशेखरं कृपाकरम् ।
नारदादियोगिवृन्दवन्दितं दिगम्बरं
काशिकापुराधिनाथकालभैरवं भजे ॥

shloka: भानुकोटिभास्वरं भवाब्धितारकं परं
नीलकण्ठमीप्सितार्थदायकं त्रिलोचनम् ।
कालकालमम्बुजाक्षमक्षशूलमक्षरं
काशिकापुराधिनाथकालभैरवं भजे ॥

shloka: शूलटङ्कपाशदण्डपाणिमादिकारणं
श्यामकायमादिदेवमक्षरं निरामयम् ।
भीमविक्रमं प्रभुं विचित्रताण्डवप्रियं
काशिकापुराधिनाथकालभैरवं भजे ॥

shloka: भुक्तिमुक्तिदायकं प्रशस्तचारुविग्रहं
भक्तवत्सलं स्थितं समस्तलोकविग्रहम् ।
विनिक्वणन्मनोज्ञहेमकिङ्किणीलसत्कटिं
काशिकापुराधिनाथकालभैरवं भजे ॥

shloka: धर्मसेतुपालकं त्वधर्ममार्गनाशकं
कर्मपाशमोचकं सुशर्मदायकं विभुम् ।
स्वर्णवर्णशेषपाशशोभिताङ्गमण्डलं
काशिकापुराधिनाथकालभैरवं भजे ॥

shloka: रत्नपादुकाप्रभाभिरामपादयुग्मकं
नित्यमद्वितीयमिष्टदैवतं निरञ्जनम् ।
मृत्युदर्पनाशनं करालदंष्ट्रमोक्षणं
काशिकापुराधिनाथकालभैरवं भजे ॥

shloka: अट्टहासभिन्नपद्मजाण्डकोशसन्ततिं
दृष्टिपातनष्टपापजालमुग्रशासनम् ।
अष्टसिद्धिदायकं कपालमालिकाधरं
काशिकापुराधिनाथकालभैरवं भजे ॥

shloka: भूतसङ्घनायकं विशालकीर्तिदायकं
काशिवासलोकपुण्यपापशोधकं विभुम् ।
नीतिमार्गकोविदं पुरातनं जगत्पतिं
काशिकापुराधिनाथकालभैरवं भजे ॥

phala: कालभैरवाष्टकं पठन्ति ये मनोहरं
ज्ञानमुक्तिसाधनं विचित्रपुण्यवर्धनम् ।
शोकमोहदैन्यलोभकोपतापनाशनं
प्रयान्ति कालभैरवाङ्घ्रिसन्निधिं नरा ध्रुवम् ॥
"""), lang="sa")

bv = load2("bilva", drop=[HDR, r'^अज्ञातः$', r'^॥ बिल्वाष्टकम्'], end="तुलसी बिल्व",
           fixes=[("त्रिदळं", "त्रिदलं"), ("त्रियायुधं ।", "त्रियायुधम् ।"), ("महादेवैश्च पूजार्थ", "महादेवस्य पूजार्थं"),
                  ("काशीक्षेत्रे निवासं च", "काशीक्षेत्रनिवासं च"), ("गयाप्रयागमे दृष्ट्वा", "प्रयागमाधवं दृष्ट्वा")],
           subs=[(r'एक\s*\.+\s*॥', 'एकबिल्वं शिवार्पितम् ॥')])
T("bilvashtakam", "stotra", "shiva", "Bilvashtakam", "बिल्वाष्टकम्",
  "Eight verses on offering a single bilva (bel) leaf to Shiva — “ekabilvam Shivarpanam”. Recited while offering bel leaves on Mondays and in Shravan.",
  "शिवजी को एक बिल्वपत्र अर्पित करने की महिमा के आठ श्लोक — “एकबिल्वं शिवार्पितम्”। सोमवार और श्रावण में बेलपत्र चढ़ाते समय पढ़े जाते हैं।",
  S(bv), src="wikisource", lang="sa")

T("sankatnashan-ganesh-stotram", "stotra", "ganesha", "Sankatnashan Ganesh Stotram", "संकटनाशन गणेश स्तोत्रम्",
  "From the Narada Purana: the twelve names of Ganesha (“Pranamya shirasa devam…”). Said to remove every kind of difficulty when read at dawn, noon and dusk.",
  "नारद पुराण से: गणेशजी के बारह नाम (“प्रणम्य शिरसा देवं…”)। मान्यता है कि प्रातः, मध्याह्न और सायं पढ़ने से सब संकट दूर होते हैं।",
  hand("""
shloka: प्रणम्य शिरसा देवं गौरीपुत्रं विनायकम् ।
भक्तावासं स्मरेन्नित्यमायुःकामार्थसिद्धये ॥

shloka: प्रथमं वक्रतुण्डं च एकदन्तं द्वितीयकम् ।
तृतीयं कृष्णपिङ्गाक्षं गजवक्त्रं चतुर्थकम् ॥

shloka: लम्बोदरं पञ्चमं च षष्ठं विकटमेव च ।
सप्तमं विघ्नराजं च धूम्रवर्णं तथाष्टमम् ॥

shloka: नवमं भालचन्द्रं च दशमं तु विनायकम् ।
एकादशं गणपतिं द्वादशं तु गजाननम् ॥

shloka: द्वादशैतानि नामानि त्रिसन्ध्यं यः पठेन्नरः ।
न च विघ्नभयं तस्य सर्वसिद्धिकरं परम् ॥

phala: विद्यार्थी लभते विद्यां धनार्थी लभते धनम् ।
पुत्रार्थी लभते पुत्रान्मोक्षार्थी लभते गतिम् ॥

phala: जपेद्गणपतिस्तोत्रं षड्भिर्मासैः फलं लभेत् ।
संवत्सरेण सिद्धिं च लभते नात्र संशयः ॥

phala: अष्टभ्यो ब्राह्मणेभ्यश्च लिखित्वा यः समर्पयेत् ।
तस्य विद्या भवेत्सर्वा गणेशस्य प्रसादतः ॥
"""), src="wikisource", lang="sa")

bh = load2("bhavani", drop=[HDR], fixes=[("महादुःखभीरु पपात", "महादुःखभीरुः पपात")])
T("bhavani-ashtakam", "stotra", "durga", "Bhavani Ashtakam", "भवान्यष्टकम्",
  "Adi Shankaracharya’s cry of complete surrender to the Mother: “No father, no mother, no friend… you alone are my refuge, Bhavani.”",
  "आदि शंकराचार्य रचित माँ के प्रति पूर्ण समर्पण: “न पिता, न माता, न बन्धु… हे भवानी, एकमात्र तुम ही मेरी गति हो।”",
  S(bh), src="wikisource", lang="sa")

da = load2("devyaparadha", drop=[HDR, r'^अथ देव्यपराध'])
T("devi-aparadha-kshamapana", "stotra", "durga", "Devi Aparadha Kshamapana Stotram", "देव्यपराधक्षमापन स्तोत्रम्",
  "Adi Shankaracharya asks the Mother’s forgiveness: “A bad son may be born, but there is never a bad mother” (kuputro jayeta kvachidapi kumata na bhavati).",
  "आदि शंकराचार्य माँ से क्षमा माँगते हैं: “पुत्र कुपुत्र हो सकता है, पर माता कभी कुमाता नहीं होती” (कुपुत्रो जायेत क्वचिदपि कुमाता न भवति)।",
  S(da), src="wikisource", lang="sa")

an = load2("annapurna", drop=[HDR, r'^-+$'], fixes=[
    ("काश्मीरागुरूवासिता", "काश्मीरागुरुवासिता"), ("धर्माथनिष्ठाकरी", "धर्मार्थनिष्ठाकरी"), ("मोक्षव्दार", "मोक्षद्वार"),
    ("ब्रम्हाण्ड", "ब्रह्माण्ड"), ("भवानींम्", "भवानीम्"), ("स्वेदेशो", "स्वदेशो"), ("कुंडलधरी", "कुण्डलधरी")])
an = [v.replace("नित्यानन्दकरी", "नित्यानन्दकरी", 1) for v in an]
T("annapurna-stotram", "stotra", "durga", "Annapurna Stotram", "अन्नपूर्णा स्तोत्रम्",
  "Adi Shankaracharya’s hymn to Annapurna, the Mother who feeds the world, Queen of Kashi — each verse ends “bhiksham dehi”, give me alms, O Mother. The closing verse is often said before meals.",
  "आदि शंकराचार्य रचित, जगत का पोषण करनेवाली काशी की अधीश्वरी माँ अन्नपूर्णा की स्तुति — हर श्लोक “भिक्षां देहि” पर समाप्त होता है। अन्तिम श्लोक प्रायः भोजन से पहले बोला जाता है।",
  S(an), src="wikisource", lang="sa")

ng = load2("navagraha", drop=[HDR, r'^॥?\s*(रविः|सोमः|मङ्गलः|बुधः|गुरुः|शुक्रः|शनिः|राहुः|केतुः|फलश्रुतिः)\s*॥?$', r'^॥$'],
           end="इति श्रीव्यासविरचितम्")
T("navagraha-stotram", "stotra", "navagraha", "Navagraha Stotram", "नवग्रह स्तोत्रम्",
  "Ved Vyasa’s nine verses to the nine planets — Surya, Chandra, Mangal, Budh, Guru, Shukra, Shani, Rahu and Ketu — recited for planetary peace.",
  "वेदव्यास रचित नौ ग्रहों — सूर्य, चन्द्र, मंगल, बुध, गुरु, शुक्र, शनि, राहु और केतु — के नौ श्लोक, ग्रह शान्ति के लिए पढ़े जाते हैं।",
  S(ng, phala_last=True), src="wikisource", lang="sa")

sa8 = load2("suryashtak", drop=[HDR, r'^अज्ञातः$', r'^॥ सूर्याष्टकम्'], end="आमिषं मधुपानं",
            fixes=[("ब्रुंहितं तेजः पुञ्जं", "बृंहितं तेजःपुञ्जं"), ("प्रहपीडाप्रणाशनम्", "ग्रहपीडाप्रणाशनम्")],
            subs=[(r'तं सूर्यं\s*\.+\s*॥', 'तं सूर्यं प्रणमाम्यहम् ॥')])
T("surya-ashtakam", "stotra", "surya", "Surya Ashtakam", "सूर्याष्टकम्",
  "“Adideva namastubhyam…” — eight verses to the Sun, spoken by Samba. Recited at sunrise, especially on Sundays.",
  "“आदिदेव नमस्तुभ्यं…” — साम्ब द्वारा कहे गए सूर्यदेव के आठ श्लोक। सूर्योदय के समय, विशेषकर रविवार को पढ़े जाते हैं।",
  S(sa8, phala_last=True), src="wikisource", lang="sa")

hp = load2("hanumatpanch", drop=[HDR, r'^शङ्कराचार्यः$', r'^हनुमत्पञ्चरत्नम्$', r'^॥ हनुमत्पञ्चरत्नम्', r'श्रीगोविन्दभगवत्पूज्यपादशिष्यस्य', r'श्रीमच्छङ्करभगवतः कृतौ', r'हनुमत्पञ्चरत्नं सपूर्णम्'])
T("hanumat-pancharatnam", "stotra", "hanuman", "Hanumat Pancharatnam", "हनुमत्पञ्चरत्नम्",
  "Adi Shankaracharya’s ‘five jewels’ for Hanuman — tender verses picturing his tear-filled eyes of devotion and his lotus face.",
  "आदि शंकराचार्य रचित हनुमानजी के ‘पाँच रत्न’ — भक्ति के आँसुओं से भरी आँखों और कमल-मुख का कोमल वर्णन।",
  S(hp, phala_last=True), src="wikisource", lang="sa")

T("sankatmochan-hanumanashtak", "stotra", "hanuman", "Sankatmochan Hanumanashtak", "संकटमोचन हनुमानाष्टक",
  "Goswami Tulsidas’s eight stanzas recalling every crisis Hanuman resolved, each ending “who in the world does not know your name, Sankatmochan?” Often read right after the Hanuman Chalisa.",
  "गोस्वामी तुलसीदास रचित आठ छन्द, जिनमें हनुमानजी द्वारा दूर किए गए हर संकट का स्मरण है और हर छन्द “को नहिं जानत है जग में कपि, संकटमोचन नाम तिहारो” पर समाप्त होता है। प्रायः हनुमान चालीसा के बाद पढ़ा जाता है।",
  hand("""
chhand: बाल समय रबि भक्षि लियो तब, तीनहुँ लोक भयो अँधियारो ।
ताहि सों त्रास भयो जग को, यह संकट काहु सों जात न टारो ॥
देवन आनि करी बिनती तब, छाँड़ि दियो रबि कष्ट निवारो ।
को नहिं जानत है जग में कपि, संकटमोचन नाम तिहारो ॥

chhand: बालि की त्रास कपीस बसै गिरि, जात महाप्रभु पंथ निहारो ।
चौंकि महामुनि साप दियो तब, चाहिय कौन बिचार बिचारो ॥
कै द्विज रूप लिवाय महाप्रभु, सो तुम दास के सोक निवारो ।
को नहिं जानत है जग में कपि, संकटमोचन नाम तिहारो ॥

chhand: अंगद के सँग लेन गए सिय, खोज कपीस यह बैन उचारो ।
जीवत ना बचिहौ हम सो जु, बिना सुधि लाए इहाँ पगु धारो ॥
हेरि थके तट सिंधु सबै तब, लाय सिया-सुधि प्रान उबारो ।
को नहिं जानत है जग में कपि, संकटमोचन नाम तिहारो ॥

chhand: रावन त्रास दई सिय को सब, राक्षसि सों कहि सोक निवारो ।
ताहि समय हनुमान महाप्रभु, जाय महा रजनीचर मारो ॥
चाहत सीय असोक सों आगि सु, दै प्रभु मुद्रिका सोक निवारो ।
को नहिं जानत है जग में कपि, संकटमोचन नाम तिहारो ॥

chhand: बान लग्यो उर लछिमन के तब, प्रान तजे सुत रावन मारो ।
लै गृह बैद्य सुषेन समेत, तबै गिरि द्रोन सु बीर उपारो ॥
आनि सजीवन हाथ दई तब, लछिमन के तुम प्रान उबारो ।
को नहिं जानत है जग में कपि, संकटमोचन नाम तिहारो ॥

chhand: रावन जुद्ध अजान कियो तब, नाग कि फाँस सबै सिर डारो ।
श्रीरघुनाथ समेत सबै दल, मोह भयो यह संकट भारो ॥
आनि खगेस तबै हनुमान जु, बंधन काटि सुत्रास निवारो ।
को नहिं जानत है जग में कपि, संकटमोचन नाम तिहारो ॥

chhand: बंधु समेत जबै अहिरावन, लै रघुनाथ पताल सिधारो ।
देबिहिं पूजि भली बिधि सों बलि, देउ सबै मिलि मंत्र बिचारो ॥
जाय सहाय भयो तब ही, अहिरावन सैन्य समेत सँहारो ।
को नहिं जानत है जग में कपि, संकटमोचन नाम तिहारो ॥

chhand: काज किए बड़ देवन के तुम, बीर महाप्रभु देखि बिचारो ।
कौन सो संकट मोर गरीब को, जो तुमसे नहिं जात है टारो ॥
बेगि हरो हनुमान महाप्रभु, जो कछु संकट होय हमारो ।
को नहिं जानत है जग में कपि, संकटमोचन नाम तिहारो ॥

doha: लाल देह लाली लसे, अरु धरि लाल लँगूर ।
बज्र देह दानव दलन, जय जय जय कपि सूर ॥
"""))

T("gurvashtakam", "stotra", "guru", "Gurvashtakam", "गुर्वष्टकम्",
  "Adi Shankaracharya: beauty, wealth, fame, learning — “if the mind is not fixed on the Guru’s lotus feet, then what, then what, then what?”",
  "आदि शंकराचार्य: रूप, धन, यश, विद्या — “यदि मन गुरु के चरणकमलों में नहीं लगा, तो फिर क्या, फिर क्या, फिर क्या?”",
  hand("""
shloka: शरीरं सुरूपं तथा वा कलत्रं
यशश्चारु चित्रं धनं मेरुतुल्यम् ।
मनश्चेन्न लग्नं गुरोरङ्घ्रिपद्मे
ततः किं ततः किं ततः किं ततः किम् ॥

shloka: कलत्रं धनं पुत्रपौत्रादि सर्वं
गृहं बान्धवाः सर्वमेतद्धि जातम् ।
मनश्चेन्न लग्नं गुरोरङ्घ्रिपद्मे
ततः किं ततः किं ततः किं ततः किम् ॥

shloka: षडङ्गादिवेदो मुखे शास्त्रविद्या
कवित्वादि गद्यं सुपद्यं करोति ।
मनश्चेन्न लग्नं गुरोरङ्घ्रिपद्मे
ततः किं ततः किं ततः किं ततः किम् ॥

shloka: विदेशेषु मान्यः स्वदेशेषु धन्यः
सदाचारवृत्तेषु मत्तो न चान्यः ।
मनश्चेन्न लग्नं गुरोरङ्घ्रिपद्मे
ततः किं ततः किं ततः किं ततः किम् ॥

shloka: क्षमामण्डले भूपभूपालवृन्दैः
सदा सेवितं यस्य पादारविन्दम् ।
मनश्चेन्न लग्नं गुरोरङ्घ्रिपद्मे
ततः किं ततः किं ततः किं ततः किम् ॥

shloka: यशो मे गतं दिक्षु दानप्रतापा-
ज्जगद्वस्तु सर्वं करे यत्प्रसादात् ।
मनश्चेन्न लग्नं गुरोरङ्घ्रिपद्मे
ततः किं ततः किं ततः किं ततः किम् ॥

shloka: न भोगे न योगे न वा वाजिराजौ
न कान्तामुखे नैव वित्तेषु चित्तम् ।
मनश्चेन्न लग्नं गुरोरङ्घ्रिपद्मे
ततः किं ततः किं ततः किं ततः किम् ॥

shloka: अरण्ये न वा स्वस्य गेहे न कार्ये
न देहे मनो वर्तते मे त्वनर्घ्ये ।
मनश्चेन्न लग्नं गुरोरङ्घ्रिपद्मे
ततः किं ततः किं ततः किं ततः किम् ॥

phala: गुरोरष्टकं यः पठेत्पुण्यदेही
यतिर्भूपतिर्ब्रह्मचारी च गेही ।
लभेद्वाञ्छितार्थं पदं ब्रह्मसंज्ञं
गुरोरुक्तवाक्ये मनो यस्य लग्नम् ॥
"""), src="wikisource", lang="sa")

ra = load2("ramashtak", drop=[HDR])
T("ramashtakam", "stotra", "rama", "Shri Ramashtakam", "श्री रामाष्टकम्",
  "Brahmananda’s eight short verses, each ending “namami Ramam Ishvaram” — I bow to Lord Rama — moving through the whole Ramayana story.",
  "ब्रह्मानन्द रचित आठ छोटे श्लोक, हर एक “नमामि राममीश्वरम्” पर समाप्त — पूरी रामायण कथा क्रम से आ जाती है।",
  S(ra, phala_last=True), src="wikisource", lang="sa")

# ======================= STUTI =======================
dm = load2("dakshinamurti", poem=True, drop=[HDR], fixes=[
    ("स्तिथमहादीप", "स्थितमहादीप"), ("जड़ोपमा", "जडोपमा"), ("संहारिण॓", "संहारिणे"), ("स्फुटिकृतमिदं", "स्फुटीकृतमिदं"),
    ("द्धयानाच्च", "द्ध्यानाच्च"), ("विजॄम्भयत्यपि महायोगोव", "विजृम्भयत्यपि महायोगीव"), ("प्राङनिर्विकल्पं", "प्राङ्निर्विकल्पं"),
    ("बीजस्यान्तरिवान्कुरो", "बीजस्यान्तरिवाङ्कुरो"), ("परिणतम् चैश्वर्य", "परिणतं चैश्वर्य")])
dm = [re.sub(r',\s*$', '', v, flags=re.M).replace(",\n", "\n") for v in dm]
T("dakshinamurti-stotram", "stuti", "shiva", "Dakshinamurti Stotram", "दक्षिणामूर्ति स्तोत्रम्",
  "Adi Shankaracharya’s praise of Shiva as Dakshinamurti, the silent teacher under the banyan tree — ten verses that compress all of Advaita Vedanta, each ending “to that Guru, Dakshinamurti, I bow.”",
  "आदि शंकराचार्य रचित, वटवृक्ष के नीचे मौन उपदेश देनेवाले गुरु शिव — दक्षिणामूर्ति — की स्तुति; दस श्लोकों में सम्पूर्ण अद्वैत वेदान्त का सार।",
  S(dm, phala_last=True), src="wikisource", lang="sa")

bgv = load2("bhajagovindam", drop=[r'^हरे (कृष्ण|राम)', r'^(कृष्ण कृष्ण|राम राम) हरे हरे', HDR], fixes=[
    ("निस्स्ङ्गत्वं", "निस्सङ्गत्वं"), ("जतं तुण्डम्", "जातं तुण्डम्"), ("सङ्गवीहिनः", "सङ्गविहीनः"), ("ज्ञानविहिनः", "ज्ञानविहीनः"),
    ("श्रीमच्छन्करभगवच्छरणैः", "श्रीमच्छङ्करभगवच्छरणैः"), ("मागामोहावेशम्", "मा गा मोहावेशम्"), ("विहिआ रीतिः", "विहिता रीतिः"), ("भकतः", "भक्तः"),
    ("श्रीमच्छम्कर", "श्रीमच्छङ्कर"), ("धुरिणः", "धुरीणः"), ("नास्तिततः", "नास्ति ततः")])
bgv = [v for v in bgv if v.strip()]
T("bhaja-govindam", "stuti", "krishna", "Bhaja Govindam", "भज गोविन्दम्",
  "Adi Shankaracharya’s ‘Moha Mudgara’ — seeing an old scholar cramming grammar, he sang: “Worship Govinda, O foolish mind! Grammar rules will not save you when death comes.” Plain, piercing verses on letting go.",
  "आदि शंकराचार्य रचित ‘मोहमुद्गर’ — एक वृद्ध विद्वान को व्याकरण रटते देखकर उन्होंने गाया: “हे मूढ़ मन, गोविन्द को भज! मृत्यु आने पर व्याकरण के सूत्र रक्षा नहीं करेंगे।” वैराग्य के सरल, गहरे श्लोक।",
  S(bgv), src="wikisource", lang="sa")

# ======================= PAATH =======================
raw = clean(open(os.path.join(WS2, "atharvashirsha.txt"), encoding="utf-8").read(), True)
raw = raw.replace(" (वदिष्यामि)", "").replace("स्थिथोऽसि", "स्थितोऽसि").replace("सहनाववतु", "सह नाववतु").replace("सहनौभुनक्तु", "सह नौ भुनक्तु")
raw = "\n".join(l.strip() for l in raw.split("\n") if l.strip() and not re.fullmatch(r'॥[^०-९]*॥', l.strip()))
head, rest = raw.split("हरिः ॐ नमस्ते गणपतये", 1)
body, tail = ("हरिः ॐ नमस्ते गणपतये" + rest).split("॥ १४ ॥", 1)
ga = [V("dhyana", tidy(head))]
buf = []
for line in body.split("\n") + ["॥ १४ ॥"]:
    buf.append(line)
    if VEND.search(line):
        ga.append(V("shloka", strip_num(tidy("\n".join(buf))))); buf = []
ga[-1]["x"] = strip_num(tidy(ga[-1]["x"].replace(" ॥\n॥", "")))
ga.append(V("dhyana", tidy(tail)))
T("ganapati-atharvashirsha", "paath", "ganesha", "Ganapati Atharvashirsha", "गणपति अथर्वशीर्ष",
  "The Upanishad of Ganesha (from the Atharva tradition): “You alone are the doer, the sustainer, the destroyer — you are Brahman.” Recited at Ganesh Chaturthi and for abhisheka, especially in Maharashtra.",
  "गणेशजी का उपनिषद् (अथर्व परम्परा से): “तुम ही कर्ता, तुम ही धर्ता, तुम ही हर्ता हो — तुम ही ब्रह्म हो।” गणेश चतुर्थी और अभिषेक के समय, विशेषकर महाराष्ट्र में, पढ़ा जाता है।",
  ga, src="wikisource", lang="sa")

T("shri-suktam", "paath", "lakshmi", "Shri Suktam", "श्री सूक्तम्",
  "The ancient Vedic hymn to Lakshmi (Rigveda khila): fifteen verses invoking Shri — golden, lotus-born, the bringer of abundance. Recited on Fridays, at Diwali and in Lakshmi puja.",
  "लक्ष्मीजी का प्राचीन वैदिक सूक्त (ऋग्वेद खिल): पन्द्रह मन्त्रों में स्वर्णिम, कमलवासिनी, समृद्धि देनेवाली श्री का आवाहन। शुक्रवार, दीपावली और लक्ष्मी पूजा में पढ़ा जाता है।",
  hand("""
shloka: हिरण्यवर्णां हरिणीं सुवर्णरजतस्रजाम् ।
चन्द्रां हिरण्मयीं लक्ष्मीं जातवेदो म आवह ॥

shloka: तां म आवह जातवेदो लक्ष्मीमनपगामिनीम् ।
यस्यां हिरण्यं विन्देयं गामश्वं पुरुषानहम् ॥

shloka: अश्वपूर्वां रथमध्यां हस्तिनादप्रबोधिनीम् ।
श्रियं देवीमुपह्वये श्रीर्मा देवी जुषताम् ॥

shloka: कां सोस्मितां हिरण्यप्राकारामार्द्रां ज्वलन्तीं तृप्तां तर्पयन्तीम् ।
पद्मेस्थितां पद्मवर्णां तामिहोपह्वये श्रियम् ॥

shloka: चन्द्रां प्रभासां यशसा ज्वलन्तीं श्रियं लोके देवजुष्टामुदाराम् ।
तां पद्मिनीमीं शरणमहं प्रपद्येऽलक्ष्मीर्मे नश्यतां त्वां वृणे ॥

shloka: आदित्यवर्णे तपसोऽधिजातो वनस्पतिस्तव वृक्षोऽथ बिल्वः ।
तस्य फलानि तपसा नुदन्तु मायान्तरायाश्च बाह्या अलक्ष्मीः ॥

shloka: उपैतु मां देवसखः कीर्तिश्च मणिना सह ।
प्रादुर्भूतोऽस्मि राष्ट्रेऽस्मिन् कीर्तिमृद्धिं ददातु मे ॥

shloka: क्षुत्पिपासामलां ज्येष्ठामलक्ष्मीं नाशयाम्यहम् ।
अभूतिमसमृद्धिं च सर्वां निर्णुद मे गृहात् ॥

shloka: गन्धद्वारां दुराधर्षां नित्यपुष्टां करीषिणीम् ।
ईश्वरीं सर्वभूतानां तामिहोपह्वये श्रियम् ॥

shloka: मनसः काममाकूतिं वाचः सत्यमशीमहि ।
पशूनां रूपमन्नस्य मयि श्रीः श्रयतां यशः ॥

shloka: कर्दमेन प्रजा भूता मयि सम्भव कर्दम ।
श्रियं वासय मे कुले मातरं पद्ममालिनीम् ॥

shloka: आपः सृजन्तु स्निग्धानि चिक्लीत वस मे गृहे ।
नि च देवीं मातरं श्रियं वासय मे कुले ॥

shloka: आर्द्रां पुष्करिणीं पुष्टिं पिङ्गलां पद्ममालिनीम् ।
चन्द्रां हिरण्मयीं लक्ष्मीं जातवेदो म आवह ॥

shloka: आर्द्रां यः करिणीं यष्टिं सुवर्णां हेममालिनीम् ।
सूर्यां हिरण्मयीं लक्ष्मीं जातवेदो म आवह ॥

shloka: तां म आवह जातवेदो लक्ष्मीमनपगामिनीम् ।
यस्यां हिरण्यं प्रभूतं गावो दास्योऽश्वान् विन्देयं पुरुषानहम् ॥

phala: यः शुचिः प्रयतो भूत्वा जुहुयादाज्यमन्वहम् ।
सूक्तं पञ्चदशर्चं च श्रीकामः सततं जपेत् ॥
"""), lang="sa")

pu = load2("purusha", drop=[r'^\[\['], start="ॐ सहस्रशीर्षा", fixes=[
    ("वृत्वाSत्यतिष्ठ्द्दड्गुलम्", "वृत्वात्यतिष्ठद्दशाङ्गुलम्"), ("यद्न्नेनातिरोहति", "यदन्नेनातिरोहति"),
    ("पश्चाभ्दूमिमथो", "पश्चाद्भूमिमथो"), ("बहिर्षि", "बर्हिषि"), ("ऊरुतदस्य", "ऊरू तदस्य"), ("लोकाँअकल्पयन्", "लोकाँ अकल्पयन्"),
    ("पशून्तांश्चक्रे", "पशून्ताँश्चक्रे")], subs=[(r'S', 'ऽ'), (r'\[\[[^\n]*', '')])
T("purusha-suktam", "paath", "vishnu", "Purusha Suktam", "पुरुष सूक्तम्",
  "Rigveda 10.90 — the cosmic Person with a thousand heads, eyes and feet, from whom the whole universe arises. Recited in Vishnu puja, abhisheka and Satyanarayan katha.",
  "ऋग्वेद १०.९० — सहस्र सिर, नेत्र और चरणोंवाले विराट पुरुष, जिनसे सम्पूर्ण सृष्टि उत्पन्न होती है। विष्णु पूजा, अभिषेक और सत्यनारायण कथा में पढ़ा जाता है।",
  S(pu), src="wikisource", lang="sa")

g15 = ws("gita15", poem=True)
g15 = [v for v in g15 if v.strip() and "ॐ तत्सदिति" not in v]
g15[0] = "\n".join(l for l in g15[0].split("\n") if l.strip() not in ("ॐ", "श्रीपरमात्मने नमः"))
T("gita-chapter-15", "paath", "krishna", "Bhagavad Gita — Chapter 15 (Purushottama Yoga)", "श्रीमद्भगवद्गीता — अध्याय १५ (पुरुषोत्तमयोग)",
  "Twenty verses on the eternal ashvattha tree with roots above, and on the Supreme Person. Many families recite it before meals — verse 14 says the Lord himself digests our food as the inner fire.",
  "ऊपर जड़ोंवाले सनातन अश्वत्थ वृक्ष और पुरुषोत्तम के बीस श्लोक। अनेक परिवार भोजन से पहले इसका पाठ करते हैं — श्लोक १४ में भगवान कहते हैं कि वैश्वानर अग्नि बनकर वे ही अन्न पचाते हैं।",
  sa_verses(g15), src="wikisource", lang="sa")

# Vishnu Sahasranama: opening (purva bhaga), dhyana, the 108-verse stotram, phala-shruti
vt = open(os.path.join(WS2, "vsn.txt"), encoding="utf-8").read()
secs = dict(zip(*[iter(re.split(r'\n([^\n]+)\[सम्पाद्यताम्\]\n', vt)[1:])] * 2))
def vsn_part(name, kind, keepnum):
    lines = [re.sub(r'\s*\((?:or|अथवा)[^)]*\)', '', l).strip() for l in secs[name].split("\n") if l.strip()]
    lines = [l for l in lines if not re.fullmatch(r'॥\s*(हरिः ॐ|ॐ तत्सदिति)\s*॥|॥हरिः ॐ तत्सत्॥|॥ॐ तत्सदिति ॥', l)]
    out, buf = [], []
    for l in lines:
        buf.append(l)
        if re.search(r'॥\s*[०-९]+\s*॥\s*$', l):
            v = tidy("\n".join(buf)); v = re.sub(r'\s*॥\s*([०-९]+)\s*॥', r' ॥ \1 ॥', v)
            out.append(V(kind, v if keepnum else strip_num(v))); buf = []
    return out
vsn = vsn_part("मूलपाठः", "purva", True) + vsn_part("अथ ध्यानम्", "dhyana", True) + vsn_part("स्तोत्रम्‌", "shloka", False) + vsn_part("उत्तरन्यासः", "phala", True)
T("vishnu-sahasranama", "paath", "vishnu", "Vishnu Sahasranama", "विष्णु सहस्रनाम स्तोत्रम्",
  "From the Mahabharata (Anushasana Parva): Bhishma, on his bed of arrows, teaches Yudhishthira the thousand names of Vishnu. The opening dialogue, the dhyana, all 108 verses of names and the phala-shruti are here.",
  "महाभारत (अनुशासन पर्व) से: शरशय्या पर लेटे भीष्म युधिष्ठिर को विष्णु के सहस्र नाम सिखाते हैं। यहाँ आरम्भिक संवाद, ध्यान, नामों के सभी १०८ श्लोक और फलश्रुति दी गई है।",
  vsn, src="wikisource", lang="sa")

mh = load2("mahimna", drop=[HDR, r'^पुष्पदन्तः?$', r'^पुष्पदन्त उवाच', r'^शिवमहिम्नःस्तोत्रम्$'], split_dd=True, fixes=[("वाड्मनसयो", "वाङ्मनसयो"), ("स पश्यन्नीश ,त्वामितर", "स पश्यन्नीश त्वामितर"), ("जगद्क्षायै", "जगद्रक्षायै"),
    ("यमिनस्तकिल", "यमिनस्तत्किल"), ("पृषतलघुष्टः", "पृषतलघुदृष्टः"), ("पुरुषाराधानमृते", "पुरुषाराधनमृते"), ("केशवश्यं", "क्लेशवश्यं"), ("गुण सीमोल्लङ्घिनी", "गुणसीमोल्लङ्घिनी")])
T("shiva-mahimna-stotram", "paath", "shiva", "Shiva Mahimna Stotram", "शिवमहिम्नः स्तोत्रम्",
  "Pushpadanta’s celebrated hymn on the greatness of Shiva — “even Brahma’s praise falls short of your glory.” Loved for its poetry; recited on Mondays and Mahashivratri.",
  "पुष्पदन्त रचित शिवजी की महिमा का प्रसिद्ध स्तोत्र — “ब्रह्मा आदि की स्तुति भी आपकी महिमा तक नहीं पहुँचती।” अपनी काव्य-सुन्दरता के लिए प्रिय; सोमवार और महाशिवरात्रि पर पढ़ा जाता है।",
  [dict(v, k="phala") if i >= next(j for j, x in enumerate(mh) if x.startswith("असुरसुरमुनीन्द्रै")) else v for i, v in enumerate(S(mh))],
  src="wikisource", lang="sa")

# weekday suggestions get the new texts too
WEEK_EXTRA = {0: ["surya-ashtakam"], 1: ["shiva-manasa-puja", "bilvashtakam"], 2: ["sankatmochan-hanumanashtak"],
              3: ["ganesh-chalisa", "sankatnashan-ganesh-stotram"], 4: ["vishnu-sahasranama"], 5: ["shri-suktam"],
              6: ["shani-dev-aarti", "sankatmochan-hanumanashtak"]}
