"""Devi Mahatmya (Markandeya Purana 81-93) as 13 texts, plus the Ratri Sukta (Brahma's praise, chapter 1 verses 53-67).
Source: Sanskrit Wikisource transcription of the Markandeya Purana; compared line by line with the GRETIL file (read only)."""
import re
from lib import *
from devi_mahatmya import chapters
from dm_compare import gretil, diffs

# (chapter 81..93, verse number on the page, old, new, why).  why: "grammar" = a letter-level slip, no second witness says otherwise
# and the correct form is the only one the grammar allows; "gretil" = the GRETIL file has the corrected reading;
# "ratri" = the separate Ratri Sukta page on Wikisource has it.
FIXES = [
    (81, 9, "मुनिश्ष्योपशोभितम्", "मुनिशिष्योपशोभितम्", "grammar"),
    (81, 61, "खडिगनी", "खड्गिनी", "ratri"),
    (81, 63, "शिक्तिः", "शक्तिः", "ratri"),
    (81, 64, "जगत्स्त्रष्टा", "जगत्स्रष्टा", "grammar"),
    (81, 65, "विष्णुः शरीरग्रहणमहामीशान", "विष्णुः शरीरग्रहणमहमीशान", "ratri"),
    (81, 66, "दुराधर्षावसुरो मधुकैटभौ", "दुराधर्षावसुरौ मधुकैटभौ", "ratri"),
    (81, 75, "विलोक्यं ताभ्यां", "विलोक्य ताभ्यां", "gretil"),
    (85, 8, "नित्यायौ", "नित्यायै", "grammar"),
    (85, 9, "द्योत्स्त्रायै", "ज्योत्स्नायै", "grammar"),
    (85, 9, "कल्याण्यै प्रणतां", "कल्याण्यै प्रणता", "grammar"),
    (85, 11, "मनो जगत्प्रतिष्ठायै", "नमो जगत्प्रतिष्ठायै", "grammar"),
    (85, 15, "नमस्तस्यै मनो नमः", "नमस्तस्यै नमो नमः", "grammar"),
    (85, 27, "तमस्तस्यै", "नमस्तस्यै", "grammar"),
    (85, 70, "सुम्भो", "शुम्भो", "grammar"),
    (85, 73, "पाणि गृह्णातु", "पाणिं गृह्णातु", "grammar"),
    (88, 17, "वैष्णावी", "वैष्णवी", "grammar"),
    (88, 47, "वैष्णावीचक्र", "वैष्णवीचक्र", "grammar"),
    (88, 47, "सहस्रशौ", "सहस्रशो", "grammar"),
    (91, 4, "तेवं वै", "त्वं वै", "grammar"),
    (92, 38, "गन्धादिबिस्तथा", "गन्धादिभिस्तथा", "grammar"),
    (93, 2, "त्वमेष वैश्यश्च", "त्वमेव वैश्यश्च", "grammar"),
]

# chapter: (title en, title hi, about en, about hi)
META = {
 81: ("Madhu and Kaitabha", "मधु और कैटभ",
      "The Markandeya Purana tells of Savarni, the eighth Manu. The king Suratha has lost his kingdom and meets a merchant driven out by his family; both go to the sage Medhas and ask why their minds still cling to what they lost. Medhas answers that the Goddess Mahamaya binds all beings, and tells how Brahma praised the Goddess as Yoganidra, Vishnu’s sleep, so that Vishnu would wake and kill the demons Madhu and Kaitabha. Brahma’s praise is verses 53 to 67; it is also given as a separate text, the Ratri Sukta.",
      "मार्कण्डेय पुराण में आठवें मनु सावर्णि की कथा है। राजा सुरथ अपना राज्य खो चुके हैं और उन्हें एक वैश्य मिलता है जिसे परिवार ने निकाल दिया है; दोनों मेधा ऋषि के पास जाकर पूछते हैं कि खोई हुई वस्तुओं में उनका मन अब भी क्यों बँधा है। मेधा बताते हैं कि महामाया देवी सब प्राणियों को बाँधती हैं, और कथा सुनाते हैं कि ब्रह्मा ने विष्णु की निद्रा, योगनिद्रा रूपी देवी की स्तुति की ताकि विष्णु जागकर मधु और कैटभ दैत्यों को मारें। ब्रह्मा की स्तुति श्लोक ५३ से ६७ है; वह अलग पाठ रात्रि सूक्त के रूप में भी दी गई है।"),
 82: ("The slaying of Mahishasura’s army", "महिषासुर की सेना का वध",
      "Mahishasura defeats the gods in a hundred-year war and takes Indra’s place. The gods go with Brahma to Vishnu and Shiva. From the anger of Vishnu and Shiva and the light of all the gods a single mass of light gathers and becomes the Goddess. The gods give her their weapons, and she destroys Mahishasura’s armies; the chapter is named for the slaying of that army.",
      "महिषासुर सौ वर्ष के युद्ध में देवताओं को हराकर इन्द्र का स्थान ले लेता है। देवता ब्रह्मा को आगे करके विष्णु और शिव के पास जाते हैं। विष्णु और शिव के क्रोध और सब देवताओं के तेज से तेज की एक राशि इकट्ठी होकर देवी बन जाती है। देवता उन्हें अपने शस्त्र देते हैं, और वे महिषासुर की सेनाओं का संहार करती हैं; अध्याय का नाम उसी सेना के वध पर है।"),
 83: ("The slaying of Mahishasura", "महिषासुर का वध",
      "Chikshura and the other generals of Mahishasura’s army fight the Goddess and fall. Mahishasura then comes himself and changes his shape again and again, as a buffalo among others. The Goddess binds him and kills him, and the gods, gandharvas and apsaras praise her.",
      "चिक्षुर आदि महिषासुर की सेना के सेनापति देवी से लड़कर मारे जाते हैं। फिर महिषासुर स्वयं आता है और बार-बार रूप बदलता है, भैंसे आदि के रूप में। देवी उसे बाँधकर मार देती हैं, और देवता, गन्धर्व और अप्सराएँ उनकी स्तुति करते हैं।"),
 84: ("The gods’ praise of the Goddess", "देवताओं द्वारा देवी की स्तुति",
      "After Mahishasura’s death Indra and the gods praise the Goddess. The hymn opens ‘Devyā yayā tatamidaṃ jagadātmaśaktyā’; she is addressed as Svaha and Svadha, as Durga, and as the one who shows kindness even to her enemies. She offers a boon, and the gods ask that she destroy their great troubles whenever they remember her, and that she favour whoever praises her with these verses. She agrees. The chapter ends with the sage promising to tell how she arose again from Gauri’s body to kill Shumbha and Nishumbha.",
      "महिषासुर की मृत्यु के बाद इन्द्र और देवता देवी की स्तुति करते हैं। स्तुति ‘देव्या यया ततमिदं जगदात्मशक्त्या’ से आरम्भ होती है; देवी को स्वाहा और स्वधा, दुर्गा, और शत्रुओं पर भी दया दिखाने वाली कहकर पुकारा गया है। वे वर देने को कहती हैं, और देवता माँगते हैं कि स्मरण करने पर वे उनकी बड़ी विपत्तियाँ दूर करें, और जो इन स्तवों से उनकी स्तुति करे उस पर प्रसन्न रहें। देवी मान जाती हैं। अध्याय के अन्त में ऋषि कहते हैं कि अब बताऊँगा कि वे गौरी के शरीर से फिर कैसे प्रकट हुईं और शुम्भ-निशुम्भ को मारा।"),
 85: ("The Goddess and Shumbha’s messenger", "देवी और शुम्भ के दूत का संवाद",
      "Shumbha and Nishumbha take the gods’ shares of the offerings and their offices. The gods go to the Himalaya and praise Vishnumaya; this is the hymn with the refrain ‘Yā devī sarvabhūteṣu … namastasyai namastasyai namastasyai namo namaḥ’. Parvati comes to bathe in the Ganga, and from her body the Goddess comes forth, called Kaushiki. Chanda and Munda see her and tell Shumbha. Shumbha’s messenger offers her marriage with Shumbha; she answers that she has vowed to marry only the one who defeats her in battle.",
      "शुम्भ और निशुम्भ देवताओं के यज्ञ-भाग और अधिकार छीन लेते हैं। देवता हिमालय जाकर विष्णुमाया की स्तुति करते हैं; यह वही स्तुति है जिसमें ‘या देवी सर्वभूतेषु … नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः’ की टेक है। पार्वती गंगा में स्नान को आती हैं, और उनके शरीर से देवी प्रकट होती हैं, जिन्हें कौशिकी कहा जाता है। चण्ड और मुण्ड उन्हें देखकर शुम्भ को बताते हैं। शुम्भ का दूत देवी को शुम्भ से विवाह का प्रस्ताव देता है; वे उत्तर देती हैं कि उन्होंने प्रण किया है कि जो उन्हें युद्ध में जीतेगा, उसी से विवाह करेंगी।"),
 86: ("The slaying of Dhumralochana", "धूम्रलोचन का वध",
      "The messenger repeats the Goddess’s answer to Shumbha. Shumbha sends the demon Dhumralochana with sixty thousand demons to bring her by the hair. She reduces him to ashes with a cry, and her lion destroys the army. Shumbha then orders the demons Chanda and Munda to go.",
      "दूत देवी का उत्तर शुम्भ को सुनाता है। शुम्भ दैत्य धूम्रलोचन को साठ हज़ार असुरों के साथ देवी को केश पकड़कर लाने भेजता है। देवी हुंकार से उसे भस्म कर देती हैं और उनका सिंह सेना का संहार करता है। तब शुम्भ चण्ड और मुण्ड नाम के असुरों को जाने का आदेश देता है।"),
 87: ("The slaying of Chanda and Munda", "चण्ड और मुण्ड का वध",
      "Chanda and Munda come with a four-fold army. In her anger the Goddess’s face turns black, and Kali comes out from her brow with a sword and noose. Kali destroys the army and kills Chanda and Munda and brings their heads to Chandika, who says that she will therefore be known in the world as Chamunda.",
      "चण्ड और मुण्ड चतुरंगिणी सेना के साथ आते हैं। क्रोध से देवी का मुख काला पड़ जाता है और उनकी भौंह से हाथ में तलवार और पाश लिए काली निकलती हैं। काली सेना का संहार करती हैं, चण्ड और मुण्ड को मारकर उनके सिर चण्डिका के पास लाती हैं, और चण्डिका कहती हैं कि इसी कारण संसार में तुम चामुण्डा कहलाओगी।"),
 88: ("The slaying of Raktabija", "रक्तबीज का वध",
      "Shumbha orders his whole army out. The Shaktis of Brahma, Maheshvara, Guha, Vishnu, Varaha, Narasimha and Indra come out of their gods’ bodies and join the Goddess, and she sends Shiva as her messenger to Shumbha and Nishumbha. In the battle every drop of Raktabija’s blood makes another demon like him, until Chamunda drinks his blood and he is killed.",
      "शुम्भ अपनी पूरी सेना को कूच का आदेश देता है। ब्रह्मा, महेश्वर, गुह, विष्णु, वराह, नृसिंह और इन्द्र की शक्तियाँ अपने देवताओं के शरीर से निकलकर देवी से आ मिलती हैं, और देवी शिव को अपना दूत बनाकर शुम्भ और निशुम्भ के पास भेजती हैं। युद्ध में रक्तबीज के रक्त की हर बूँद से उसी जैसा दूसरा असुर बनता है, जब तक चामुण्डा उसका रक्त पी नहीं लेतीं और वह मारा जाता है।"),
 89: ("The slaying of Nishumbha", "निशुम्भ का वध",
      "The king asks what Shumbha and Nishumbha did when Raktabija fell. Nishumbha and Shumbha come to fight with their armies. Chandika cuts down the weapons of Nishumbha and strikes him down with her spear, and the Shaktis, the lion and Kali destroy the rest of the demon host.",
      "राजा पूछते हैं कि रक्तबीज के गिरने पर शुम्भ और निशुम्भ ने क्या किया। निशुम्भ और शुम्भ अपनी सेनाओं के साथ लड़ने आते हैं। चण्डिका निशुम्भ के शस्त्र काट देती हैं और उसे शूल से मार गिराती हैं, और शक्तियाँ, सिंह और काली शेष दैत्य-सेना का संहार करते हैं।"),
 90: ("The slaying of Shumbha", "शुम्भ का वध",
      "Shumbha accuses the Goddess of fighting with the strength of others. She answers that she is one alone, and the Shaktis, Brahmani and the others, enter her body. The two fight with weapons and then hand to hand, and she kills Shumbha with her spear. The world grows calm, and the gods and gandharvas rejoice.",
      "शुम्भ देवी पर आरोप लगाता है कि वे दूसरों के बल पर लड़ रही हैं। वे उत्तर देती हैं कि मैं अकेली हूँ, और ब्रह्माणी आदि शक्तियाँ उनके शरीर में समा जाती हैं। दोनों शस्त्रों से और फिर हाथों से लड़ते हैं, और देवी शूल से शुम्भ को मार देती हैं। संसार शान्त हो जाता है और देवता और गन्धर्व आनन्दित होते हैं।"),
 91: ("The gods’ praise of Narayani", "देवताओं द्वारा नारायणी की स्तुति",
      "The gods praise the Goddess as Katyayani, with the refrain ‘Nārāyaṇi namo ’stu te’. The hymn names her in the forms of Brahmani, Maheshvari, Kaumari, Vaishnavi, Varahi, Narasimhi, Aindri, Shivaduti and Chamunda. She offers a boon and tells the gods how she will be born again: as the daughter of Yashoda in Nanda’s house, as Raktadantika, as Shatakshi and Shakambhari, as Durga, as Bhima and as Bhramari. The chapter ends with her promise to come down whenever demons trouble the world.",
      "देवता देवी की कात्यायनी रूप में स्तुति करते हैं, टेक है ‘नारायणि नमोऽस्तु ते’। स्तुति में उन्हें ब्रह्माणी, माहेश्वरी, कौमारी, वैष्णवी, वाराही, नारसिंही, ऐन्द्री, शिवदूती और चामुण्डा रूप में नाम लेकर पुकारा गया है। देवी वर देने को कहती हैं और बताती हैं कि वे फिर कैसे जन्म लेंगी: नन्द के घर यशोदा की पुत्री के रूप में, रक्तदन्तिका, शताक्षी और शाकम्भरी, दुर्गा, भीमा और भ्रामरी के रूप में। अध्याय का अन्त उनके इस वचन पर होता है कि जब-जब दानव संसार को सताएँगे, वे अवतार लेंगी।"),
 92: ("The Goddess’s words: the fruit of hearing", "देवी के वचन: श्रवण का फल",
      "The Goddess herself says what comes to the one who praises her with these hymns and hears the story of her deeds: that she will end all his troubles, and that he will have no fear of enemies, robbers, kings, weapons, fire or water. She names the eighth, ninth and fourteenth days, the autumn great worship and times of trouble as the times to recite or hear it. The chapter ends by saying she is Lakshmi, who brings growth to a house in good times and ruin in bad.",
      "देवी स्वयं बताती हैं कि जो इन स्तवों से उनकी स्तुति करता और उनके चरित का श्रवण करता है उसे क्या मिलता है: वे उसकी सब बाधाएँ दूर करेंगी, और उसे शत्रु, चोर, राजा, शस्त्र, अग्नि या जल से भय नहीं रहेगा। पाठ या श्रवण के समय वे अष्टमी, नवमी और चतुर्दशी, शरद ऋतु की महापूजा और संकट के अवसर बताती हैं। अध्याय के अन्त में कहा गया है कि वे ही लक्ष्मी हैं, जो अच्छे समय में घर में वृद्धि और बुरे समय में विनाश लाती हैं।"),
 93: ("The granting of boons", "वर-प्रदान",
      "The sage tells the king to take refuge in the Goddess. Suratha and the merchant make a clay image of her on a river bank and worship her for three years. She appears and grants each his wish: the king asks for his kingdom back and for a kingdom in his next birth, and is promised both and a later birth as the Manu Savarni; the merchant asks for knowledge that ends the sense of ‘mine’ and ‘I’. The chapter closes the Devi Mahatmya.",
      "ऋषि राजा से कहते हैं कि देवी की शरण लो। सुरथ और वैश्य नदी-तट पर देवी की मिट्टी की मूर्ति बनाकर तीन वर्ष उनकी आराधना करते हैं। देवी प्रकट होकर दोनों को उनका वर देती हैं: राजा अपना राज्य और अगले जन्म में भी राज्य माँगता है, और उसे दोनों तथा आगे चलकर मनु सावर्णि के जन्म का वचन मिलता है; वैश्य उस ज्ञान को माँगता है जो ‘मेरा’ और ‘मैं’ के बन्धन को काटता है। अध्याय देवी माहात्म्य का समापन करता है।"),
}


def _clean(x):
    x = re.sub(r"(?<=\S)-(?=\S)", "", x)                      # hyphens inside compounds
    x = re.sub(r"-\s*(?=[।॥])", " ", x)                        # hyphen at the end of a line (compound runs on)
    x = re.sub(r"(दुः|निः) (?=[क-ह])", r"\1", x)              # visarga + space inside a word (दुः खी, निः श्वासो)
    return x


def dm():
    C = chapters(); G = gretil()
    log = []
    for ch, n, a, b, why in FIXES:
        vs = [v for v in C[ch][0] if v["n"] == n]
        assert len(vs) == 1, (ch, n)
        assert a in vs[0]["x"], (ch, n, a)
        vs[0]["x"] = vs[0]["x"].replace(a, b); log.append((ch, n, a, b, why))
    for ch, (V, colo, rev) in C.items():
        for v in V: v["x"] = _clean(v["x"])
    # the remaining differences against GRETIL, after the fixes
    d = diffs(C, G)
    return C, log, d


def dm_verses(V):
    """site verses: the page's numbers run 1..N in order (checked), so no explicit n"""
    assert [v["n"] for v in V] == list(range(1, len(V) + 1))
    out = []
    for v in V:
        o = {"k": "shloka", "x": v["x"]}
        if v.get("sp"): o["sp"] = v["sp"]
        out.append(o)
    return out


def ratri(C):
    """chapter 81 verses 53..67 (Brahma's praise), checked against the separate Ratri Sukta page"""
    V = [v for v in C[81][0] if 53 <= v["n"] <= 67]
    assert len(V) == 15
    out = []
    for v in V:
        o = {"k": "shloka", "x": v["x"]}
        out.append(o)
    return out
