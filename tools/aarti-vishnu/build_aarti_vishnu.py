#!/usr/bin/env python3 -I
"""Builds src/aarti-vishnu.js (round 3, aartis of Vishnu and his forms).
Run:  python3 -I tools/aarti-vishnu/build_aarti_vishnu.py        (from the repo root; fetches only through the shared ws.py, cached)
Sources: see sources.json.  Tukaram's aartis: tukaram_lib.py (decode + FIXES).  Nityanemavali pieces: nn_lib.py (TEXTS + FIXES, proven against the transcription)."""
import sys, os, json, re, subprocess, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import tukaram_lib as T, nn_lib as N
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
SRC = json.load(open(os.path.join(HERE, "sources.json")))
dv = N.dv
q = lambda s: urllib.parse.quote(s, safe="/:?=&%")

# ---------------------------------------------------------------- Tukaram
raw = subprocess.run(["python3", "-I", N.WS, "url", SRC["tukaram_wikisource"]["url_raw"]], capture_output=True, text=True, check=True).stdout
ITEMS = T.split_items(raw)
TK_URL = "https://mr.wikisource.org/wiki/" + q("तुकाराम_गाथा/गाथा_१५०१_ते_१८००") + "?oldid=156754"
TK_LIC = "CC BY-SA 4.0 (transcription); the work is public domain"
CAT = lambda why: "font" if "legacy font" in why else ("dehu" if "Dehu reading" in why else "typo")

# n -> (id, god, form, tags, title en/hi, about en/hi, signature note key)
TK = {
1565: ("tukaram-aarti-jai-dev-pandharinatha", "vishnu", ("Vitthal", "विठ्ठल"), ["occasion:ekadashi"],
  ("Jai Dev Jai Dev Jai Pandharinatha", "जय देव जय देव जय पंढरिनाथा"),
  ("One of the thirteen aartis that stand together in Tukaram's Gatha. It addresses the lord of the world as Pandharinatha. The refrain says that no sin remains when the name Vitthal is spoken, and the stanzas describe him as beyond merit and sin yet close to faith and devotion. The last stanza ends with Tuka asking for shelter.",
   "तुकाराम की गाथा में एक साथ रखी गई तेरह आरतियों में से एक। इसमें जगत के स्वामी को पंढरिनाथ कहकर पुकारा गया है। टेक कहती है कि विठ्ठल नाम लेने पर पाप नहीं रहता, और पदों में उन्हें पुण्य और पाप से परे, फिर भी श्रद्धा और भक्ति के निकट बताया गया है। अन्तिम पद में तुका शरण माँगता है।"), "tuka"),
1566: ("tukaram-aarti-jai-dev-garudadhvaja", "vishnu", ("Garudadhvaja", "गरुडध्वज"), ["festival:janmashtami"],
  ("Jai Dev Jai Dev Jai Garudadhvaja", "जय देव जय देव जय गरुडध्वजा"),
  ("An aarti to the lord whose banner bears Garuda. The first stanza says that the earth was weighed down by demons and he was born as Gopala. Later stanzas call him without form, name or quality, name his forms as fish, tortoise, boar and Narasimha, and describe the conch, discus and mace. The last stanza is signed Tuka.",
   "गरुड़ध्वज भगवान की आरती। पहले पद में कहा गया है कि दैत्यों के भार से पृथ्वी पीड़ित हुई तो वे गोपाल बनकर जन्मे। आगे के पदों में उन्हें रूप, नाम और गुण से रहित कहा गया है, मत्स्य, कूर्म, वराह और नरसिंह उनके रूप गिनाए गए हैं, और शंख, चक्र, गदा का वर्णन है। अन्तिम पद में तुका का नाम है।"), "tuka"),
1567: ("tukaram-aarti-jai-dev-pandhariraya", "vishnu", ("Vitthal", "विठ्ठल"), ["occasion:ekadashi"],
  ("Jai Dev Jai Dev Jai Pandhariraya", "जय देव जय देव जय पंढरिराया"),
  ("A Pandharpur aarti whose refrain offers the body as a sacrifice to the Lord. The stanzas speak of the power of the name and of seeing his feet, praise the morning aarti, and honour fasting and keeping vigil on Ekadashi. The last stanza is signed Tuka.",
   "पंढरपुर की आरती, जिसकी टेक में प्रभु पर शरीर न्योछावर करने की बात है। पदों में नाम की महिमा और चरण-दर्शन, मंगल आरती की स्तुति, और एकादशी के उपवास और जागरण का गौरव कहा गया है। अन्तिम पद में तुका का नाम है।"), "tuka"),
1568: ("tukaram-aarti-jai-dev-vishwarupa", "krishna", ("Vishwarupa", "विश्वरूप"), ["festival:janmashtami"],
  ("Jai Dev Jai Dev Jai Vishwarupa", "जय देव जय देव जय विश्वरूपा"),
  ("An aarti on Krishna's birth. It says he came to Gokul after Kamsa had killed seven children, that he appeared differently to demons, to Time and to Yashoda, and that he herds the cowherds' cattle. The last stanza says even the Shrutis fall silent when they try to describe his greatness. It is signed Tukayabandhu.",
   "श्रीकृष्ण के जन्म की आरती। कंस द्वारा सात गर्भ मारे जाने के बाद वे गोकुल आए, दैत्यों, काल और यशोदा को वे अलग-अलग रूप में दिखे, और वे गोपों के पशु चराते हैं। अन्तिम पद कहता है कि उनकी महिमा कहने में श्रुतियाँ भी थक जाती हैं। इसमें ‘तुकयाबंधु’ नाम है।"), "bandhu"),
1569: ("tukaram-aarti-jaya-ji-shripati", "vishnu", ("Shripati", "श्रीपति"), [],
  ("Jai Dev Jai Dev Jaya Ji Shripati", "जय देव जय देव जया जी श्रीपती"),
  ("An aarti to Vishnu as the lord of Shri, built on strings of his names in every stanza: Achyuta, Ananta, Hari, Govinda, Gopala, Madhusudana, Narayana and others. The last stanza asks to be carried across and is signed Tukayabandhu.",
   "श्रीपति विष्णु की आरती, जिसके हर पद में उनके नामों की लड़ी है: अच्युत, अनन्त, हरि, गोविन्द, गोपाल, मधुसूदन, नारायण आदि। अन्तिम पद पार उतारने की प्रार्थना है और उसमें ‘तुकयाबंधु’ नाम है।"), "bandhu"),
1570: ("tukaram-aarti-jai-deva-pandurangaa", "vishnu", ("Pandurang", "पांडुरंग"), ["occasion:ekadashi"],
  ("Jai Deva Pandurangaa Jai Anathanatha", "जय देवा पांडुरंगा जय अनाथनाथा"),
  ("A short aarti with stanzas of three lines. It calls Pandharpur holy ground on the Bhima, which flows south, with the Chandrabhaga as its tirtha, and says that the great joy of Vaikuntha has come down to the earth. The last stanza wonders how Pundalik brought this joy and ends with Tuka holding the feet.",
   "तीन-तीन पंक्तियों के पदों वाली छोटी आरती। इसमें पंढरी को भीमा के दक्षिणवाहिनी तट की पुण्यभूमि और चन्द्रभागा को वहाँ का तीर्थ कहा गया है, और वैकुण्ठ का महासुख धरती पर उतर आने की बात है। अन्तिम पद में आश्चर्य है कि पुण्डलीक यह सुख कैसे ले आए, और तुका चरण पकड़े रहता है।"), "tuka"),
1571: ("tukaram-aarti-jai-deva-krishnanatha", "krishna", ("Krishnanatha", "कृष्णनाथ"), ["festival:janmashtami"],
  ("Jai Deva Krishnanatha Jai Rakhumaikanta", "जय देवा कृष्णनाथा जय रखुमाईकांता"),
  ("An aarti to Krishna, the son of Devaki and the husband of Rakhumai. The stanzas tell of his birth in Gokul to save the people, his radiance, the killing of demons, and his help to the Pandavas in trouble. The last stanza is signed Tuka.",
   "देवकी के पुत्र और रखुमाई के पति कृष्ण की आरती। पदों में लोगों को तारने के लिए गोकुल में अवतार, उनका तेज, दैत्यों का संहार और संकट में पाण्डवों की सहायता कही गई है। अन्तिम पद में तुका का नाम है।"), "tuka"),
1572: ("tukaram-aarti-jai-deva-chaturbhuja", "vishnu", ("Chaturbhuja", "चतुर्भुज"), [],
  ("Jai Deva Chaturbhuja Jaya Lavanyateja", "जय देवा चतुर्भुजा जया लावण्यतेजा"),
  ("An aarti to the four-armed form. It describes the beauty of the body, the mark on the forehead, the crown and the earrings. The last stanza says no comparison fits him and that he plays as a child. It is signed Tuka.",
   "चतुर्भुज रूप की आरती। इसमें देह की शोभा, माथे का तिलक, मुकुट और कुण्डलों का वर्णन है। अन्तिम पद कहता है कि उन्हें किसी से उपमा नहीं दी जा सकती और वे बाललीला करते हैं। इसमें तुका का नाम है।"), "tuka"),
1573: ("tukaram-aarti-jai-deva-jagadishwara", "vishnu", ("Vitthal", "विठ्ठल"), ["occasion:ekadashi"],
  ("Jai Deva Jagadishwara Dhanya Rakhumaivara", "जय देवा जगदीश्वरा धन्य रखुमाईवरा"),
  ("An aarti to the lord of the world, the husband of Rakhumai. It describes the dark, tender form with a crown of peacock feathers and earrings, and says that the Shrutis stop at neti, not this, when they try to describe his greatness. It is signed Tukayabandhu.",
   "जगदीश्वर, रखुमाई के वर की आरती। इसमें साँवले कोमल रूप, मोरपंख के मुकुट और कुण्डलों का वर्णन है, और कहा गया है कि महिमा बताते-बताते श्रुतियाँ ‘नेति’ पर रुक गईं। इसमें ‘तुकयाबंधु’ नाम है।"), "bandhu"),
1576: ("tukaram-aarti-ovalu-ge-maye", "krishna", ("Vitthal", "विठ्ठल"), ["occasion:ekadashi"],
  ("Ovalu Ge Maye Sabahya Sajira", "ओंवाळूं गे माये सबाह्य साजिरा"),
  ("A short aarti of two-line stanzas, in the voice of a woman waving the lamp. The refrain names the husband of Rahi, Rakhumai and Satyabhama. The stanzas describe the golden plate and the jewelled lamps, and the last says the mind stood still while the lamp was waved. It is signed Tukaya.",
   "दो-दो पंक्तियों के पदों वाली छोटी आरती, जिसमें कोई स्त्री दीप ओवारती हुई बोलती है। टेक में राही, रखुमाई और सत्यभामा के वर का नाम है। पदों में सोने की थाली और रत्नदीपों की शोभा है, और अन्तिम पद कहता है कि आरती करते हुए मन ठहर गया। इसमें ‘तुकया’ नाम है।"), "tukaya"),
1577: ("tukaram-aarti-ovalu-pandharinatha", "vishnu", ("Vitthal", "विठ्ठल"), ["occasion:ekadashi"],
  ("Ovalu Aarti Majhya Pandharinatha", "ओंवाळूं आरती माझ्या पंढरीनाथा"),
  ("A short aarti in which the devotee offers the lamp to Pandharinatha with both hands joined. The wick is knowledge born of devotion and the five breaths are offered with it. The last stanza is signed Tuka and shows the Lord standing on the brick.",
   "छोटी आरती, जिसमें भक्त दोनों हाथ जोड़कर पंढरीनाथ को दीप ओवारता है। भक्ति से उपजा ज्ञान ही बाती है और पाँच प्राण उसके साथ अर्पित हैं। अन्तिम पद में तुका का नाम है और प्रभु ईंट पर खड़े दिखते हैं।"), "tuka"),
}
SIGN = {  # author field by the signature in the last stanza
 "tuka":   ({"en": "Tukaram (printed in his Gatha; the last stanza is signed 'Tuka')", "hi": "तुकाराम (उनकी गाथा में छपी; अन्तिम पद में ‘तुका’ नाम है)"}),
 "tukaya": ({"en": "Tukaram (printed in his Gatha; the last stanza is signed 'Tukaya')", "hi": "तुकाराम (उनकी गाथा में छपी; अन्तिम पद में ‘तुकया’ नाम है)"}),
 "bandhu": ({"en": "Printed in Tukaram's Gatha; the last stanza is signed 'Tukayabandhu' (brother of Tuka), so the poet is not certain", "hi": "तुकाराम की गाथा में छपी; अन्तिम पद में ‘तुकयाबंधु’ (तुका का भाई) नाम है, इसलिए कवि निश्चित नहीं"}),
}

def verse_list(refrain, stanzas):
    v = []
    if refrain: v.append({"k": "refrain", "x": T.verse_x(refrain)})
    v += [{"k": "stanza", "x": T.verse_x(s)} for s in stanzas]
    return v

records, report = [], []
for n, (rid, god, form, tags, title, about, sig) in TK.items():
    text = T.decode(ITEMS[n]); cats = {"font": 0, "typo": 0, "dehu": 0}
    for (i, a, b, why) in T.FIXES:
        if i != n: continue
        assert a in text, (n, a); text = text.replace(a, b); cats[CAT(why)] += 1
    refrain, stanzas = T.structure(text)
    k = sum(cats.values())
    en = (f"The Wikisource page is a transcription that still carries damage from an old font (H for क्त, I for क्ष्, a lost reph, a misplaced ि). It was repaired by fixed rules (tools/aarti-vishnu/tukaram_lib.py) and every line was then compared with the Government of Bombay edition of 1950 (item {n + 5} there, scan on the Internet Archive). "
          f"{k} place{'' if k == 1 else 's'} {'was' if k == 1 else 'were'} changed after the repair: {cats['font']} leftover {'piece of ' if cats['font'] == 1 else ''}font damage, {cats['typo']} typing slip{'' if cats['typo'] == 1 else 's'}, {cats['dehu']} where the transcription gives a Dehu manuscript reading and the print's main text is used instead. Other readings are as in the transcription, including variants that the print records. "
          f"The printed shorthand 'जय०' (repeat the opening words) is not repeated. Verse numbers are not typed. The page does not say which edition it follows. Single transcription plus one print, compared by eye.")
    hi = (f"विकिस्रोत का पृष्ठ एक प्रतिलिपि है जिसमें पुराने फ़ॉन्ट की गड़बड़ियाँ बची थीं (क्त, क्ष् की जगह अन्य चिह्न, खोया रेफ़, गलत जगह की ि)। उन्हें निश्चित नियमों से ठीक किया गया (tools/aarti-vishnu/tukaram_lib.py)।"[0:0] +
          f"विकिस्रोत का पृष्ठ एक प्रतिलिपि है जिसमें पुराने अक्षर-रूप की गड़बड़ियाँ बची थीं (क्त और क्ष् की जगह अन्य चिह्न, खोया रेफ, गलत जगह की ‘ि’ मात्रा)। उन्हें निश्चित नियमों से ठीक किया गया, फिर हर पंक्ति को १९५० के मुम्बई सरकार के संस्करण (वहाँ क्रमांक {dv(n + 5)}, इंटरनेट आर्काइव पर स्कैन) से मिलाया गया। "
          f"मरम्मत के बाद {dv(k)} स्थान बदले गए: {dv(cats['font'])} में बचा हुआ अक्षर-रूप का दोष, {dv(cats['typo'])} टंकण की चूकें, {dv(cats['dehu'])} में प्रतिलिपि देहू की पोथी का पाठ देती है और उसकी जगह मुद्रित संस्करण का मुख्य पाठ लिया गया। बाकी पाठ प्रतिलिपि के अनुसार है, मुद्रित संस्करण के बताए पाठान्तर समेत। "
          f"छपा संक्षेप ‘जय०’ (आरम्भ के शब्द दोहराना) दोहराया नहीं गया। पद-संख्या टंकित नहीं है। पृष्ठ यह नहीं बताता कि वह किस संस्करण पर आधारित है। एक प्रतिलिपि और एक मुद्रित संस्करण, आँख से मिलाया गया।")
    records.append({
        "id": rid, "kind": "aarti", "god": god, "form": {"en": form[0], "hi": form[1]},
        "tags": tags, "t": {"en": title[0], "hi": title[1]}, "about": {"en": about[0], "hi": about[1]},
        "v": verse_list(refrain, stanzas), "refrain": refrain[0], "lang": "mr", "src": "wikisource-raw",
        "srcNote": {"en": "Text: Marathi Wikisource transcription of Tukaram's Gatha (CC BY-SA 4.0), repaired from old-font damage and compared line by line with the 1950 Government of Bombay edition.",
                    "hi": "पाठ: तुकाराम गाथा की मराठी विकिस्रोत प्रतिलिपि, पुराने अक्षर-रूप की गड़बड़ी ठीक करके १९५० के मुम्बई सरकार के संस्करण से पंक्ति-दर-पंक्ति मिलाई गई।"},
        "credit": {
            "author": SIGN[sig],
            "text": [{"en": f"Marathi Wikisource, 'तुकाराम गाथा/गाथा १५०१ ते १८००', item {n} (section 'आरत्या'), revision 156754",
                      "hi": f"मराठी विकिस्रोत, ‘तुकाराम गाथा/गाथा १५०१ ते १८००’, क्रमांक {dv(n)} (खण्ड ‘आरत्या’), संशोधन १५६७५४",
                      "url": TK_URL, "lic": TK_LIC}],
            "checked": [{"en": f"Compared with Tukaram's Gatha, Government of Bombay edition 1950 (reprint 1973), item {n + 5}, scan on the Internet Archive",
                         "hi": f"तुकाराम की गाथा, मुम्बई सरकार का संस्करण १९५० (पुनर्मुद्रण १९७३), क्रमांक {dv(n + 5)}, इंटरनेट आर्काइव पर स्कैन से मिलाया गया",
                         "url": SRC["tukaram_print"]["url"]}],
            "how": {"en": en, "hi": hi},
            "edition": {"en": "Item number on Wikisource; the 1950 print numbers the same aarti " + str(n + 5) + ".", "hi": f"विकिस्रोत का क्रमांक; १९५० के संस्करण में यही आरती क्रमांक {dv(n + 5)} है।"}}})
    report.append((rid, "tukaram", len(stanzas), k, cats))

# ---------------------------------------------------------------- Nityanemavali
PAGES = N.fetch_pages()
NN_BOOK = {"en": "Nityanemavali (1987, compiled by Ramchandra Dattatreya Ranade), page scan on Wikimedia Commons", "hi": "नित्यनेमावली (१९८७, रामचंद्र दत्तात्रेय रानडे), विकिमीडिया कॉमन्स पर पृष्ठ-स्कैन"}
COMMONS = "https://commons.wikimedia.org/wiki/File:" + q("नित्यनेमावली.pdf")
NN_LIC = "CC BY-SA 4.0 (transcription and scan, released by the rights holder through Commons)"
def pg_src(nums):
    en = "; ".join(f"page {n} (revision {PAGES[n][0]})" for n in nums); hi = "; ".join(f"पृष्ठ {dv(n)} (संशोधन {dv(PAGES[n][0])})" for n in nums)
    return {"en": "Marathi Wikisource, 'नित्यनेमावली.pdf', " + en, "hi": "मराठी विकिस्रोत, ‘नित्यनेमावली’, " + hi,
            "url": "https://mr.wikisource.org/wiki/" + q("पान:नित्यनेमावली.pdf/" + dv(nums[0])) + "?oldid=" + str(PAGES[nums[0]][0]), "lic": NN_LIC}
def scan(nums):
    return {"en": "Page scan of the same book, pages " + ", ".join(map(str, nums)) + " of the file; read against the transcription", "hi": "उसी पुस्तक का पृष्ठ-स्कैन, फ़ाइल के पृष्ठ " + ", ".join(dv(n) for n in nums) + "; प्रतिलिपि से मिलाया गया", "url": COMMONS}
def nn_how(key, extra_en, extra_hi):
    fx = N.diff(key, PAGES); c = len(fx)
    en = (f"Single transcription of a printed book, compared word by word with the page scan: {c} difference(s). " + (" ".join(f"'{a}' became '{b}' ({w.split(';')[0]})." for a, b, w in fx) + " " if fx else "")
          + "The print runs stanzas together in a paragraph; the line breaks here follow the print's own punctuation. The closing danda after the last line of each stanza is added. Verse numbers are not typed. " + extra_en)
    hi = (f"मुद्रित पुस्तक की एक ही प्रतिलिपि, पृष्ठ-स्कैन से शब्द-दर-शब्द मिलाई गई: {dv(c)} अन्तर। " + ("बदले गए शब्द: " + "; ".join(f"‘{a}’ की जगह ‘{b}’" for a, b, w in fx) + "। " if fx else "")
          + "छपाई में पद एक अनुच्छेद में सटे हैं; यहाँ पंक्तियाँ छपाई के अपने विराम-चिह्नों के अनुसार तोड़ी गई हैं। हर पद की अन्तिम पंक्ति के बाद का पूर्ण-विराम जोड़ा गया है। पद-संख्या टंकित नहीं है। " + extra_hi)
    return {"en": en, "hi": hi}
def nn_rec(key, rid, kind, god, form, tags, title, about, short, lang, author, nums, extra_en, extra_hi, checked_more=()):
    refrain, stanzas = N.TEXTS[key]
    rec = {"id": rid, "kind": kind, "god": god, "form": {"en": form[0], "hi": form[1]}, "tags": tags, "t": {"en": title[0], "hi": title[1]},
           "about": {"en": about[0], "hi": about[1]}, "v": verse_list(refrain, stanzas)}
    if short: rec["refrain"] = short
    rec.update({"lang": lang, "src": "wikisource",
                "srcNote": {"en": "Text: Marathi Wikisource transcription of the 1987 Nityanemavali (CC BY-SA 4.0), compared with the page scan of the book; a single source.",
                            "hi": "पाठ: १९८७ की नित्यनेमावली की मराठी विकिस्रोत प्रतिलिपि, पुस्तक के पृष्ठ-स्कैन से मिलाई गई; एक ही स्रोत।"},
                "credit": {"author": author, "text": [pg_src(nums)], "checked": [scan(nums)] + list(checked_more), "how": nn_how(key, extra_en, extra_hi),
                           "edition": NN_BOOK}})
    records.append(rec); report.append((rid, "nityanemavali", len(stanzas), len(N.FIXES[key]), None))

NOSIG = "The book gives no author for this piece."
NOSIG_HI = "पुस्तक इस रचना के कवि का नाम नहीं देती।"
nn_rec("kakad", "kakad-aarti-uthoniya-pratahkali", "aarti", "vishnu", ("Vitthal", "विठ्ठल"), ["occasion:morning"],
  ("Kakad Aarti: Uthoniya Pratahkali", "काकड आरती: उठोनिया प्रातःकाळीं"),
  ("The dawn aarti of Vitthal in six stanzas of four lines. Devotees are called to get up and go to the temple, the Lord is woken, and the aarti is performed with drums and conches at the great gate. The last line names Nama. This is the form printed in the 1987 Nityanemavali; the 1894 Namdev Gatha prints the abhang in a different arrangement.",
   "विठ्ठल की प्रातःकालीन आरती, चार-चार पंक्तियों के छह पद। भक्तों को उठकर मन्दिर जाने को कहा गया है, प्रभु को जगाया जाता है, और महाद्वार पर ढोल और शंख के साथ आरती होती है। अन्तिम पंक्ति में ‘नामा’ नाम है। यह १९८७ की नित्यनेमावली में छपा रूप है; १८९४ की नामदेव गाथा में यही अभंग भिन्न क्रम में छपा है।"),
  None, "mr",
  {"en": "Namdev (the last line names Nama; the 1894 Namdev Gatha prints the abhang as his, item 2094)", "hi": "नामदेव (अन्तिम पंक्ति में ‘नामा’ नाम है; १८९४ की नामदेव गाथा इसे उनका अभंग, क्रमांक २०९४, छापती है)"},
  [40],
  "There is no typed refrain: the print gives none. The 1894 Namdev Gatha (OCR text read, not checked against its page image) prints the same abhang as a refrain of four lines ('उठा उठा साधुसंत...') followed by five stanzas, with different wording in several lines (for example 'देखिलिया' there, 'देखिल्या' here). The two arrangements were not merged; this record follows the 1987 book only.",
  "इसमें टेक अलग से नहीं दी गई, क्योंकि छपाई में नहीं है। १८९४ की नामदेव गाथा (उसका ओसीआर पाठ पढ़ा, पृष्ठ-चित्र से नहीं मिलाया) वही अभंग चार पंक्तियों की टेक (‘उठा उठा साधुसंत...’) और पाँच पदों के साथ छापती है, कई पंक्तियों में शब्द भिन्न हैं (जैसे वहाँ ‘देखिलिया’, यहाँ ‘देखिल्या’)। दोनों रूप मिलाए नहीं गए; यह पाठ केवल १९८७ की पुस्तक का है।",
  checked_more=[{"en": "Compared in general with the Namdev Gatha, Tatvavivechak edition 1894, abhang 2094 (scan on the Internet Archive, OCR text)", "hi": "नामदेव गाथा, तत्त्वविवेचक संस्करण १८९४, अभंग २०९४ (इंटरनेट आर्काइव पर स्कैन, ओसीआर पाठ) से सामान्य मिलान", "url": SRC["namdev_print"]["url"]}])
nn_rec("shejarti", "shejarti-ata-swami-sukhe-nidra-kara", "aarti", "vishnu", ("Dattatreya (Narasimha Saraswati)", "दत्तात्रेय (नृसिंह सरस्वती)"), ["occasion:evening"],
  ("Shejarti: Ata Swami Sukhe Nidra Kara", "शेजारती: आतां स्वामी सुखें निद्रा करा"),
  ("The bedtime aarti, sung at night when the Lord is put to rest. The refrain asks the avadhuta Narasimha Saraswati to go and sleep in the peace of his own being. The six stanzas prepare the bed: the floor swept with detachment, sprinkled with love, lamps of knowledge, a cot hung in the sky of the heart, and patience and compassion standing as maidservants. The identification of Narasimha Saraswati with the Datta tradition is popular practice, not stated in the text.",
   "रात की शेजारती, जब प्रभु को शयन कराया जाता है। टेक में अवधूत नृसिंह सरस्वती से चिन्मय सुखधाम में जाकर एकान्त में सोने की प्रार्थना है। छह पदों में शय्या सजाई जाती है: वैराग्य की झाड़ू, प्रेम का छिड़काव, ज्ञान के दीप, हृदयाकाश में टँगा पलंग, और क्षमा, दया, शान्ति दासियों की तरह खड़ी। नृसिंह सरस्वती का दत्त परम्परा से सम्बन्ध लोक-प्रचलन है, पाठ में नहीं कहा गया।"),
  "आतां स्वामी सुखें निद्रा करा अवधुता", "mr", None, [93],
  NOSIG + " The print itself reads 'दुर्बूद्धीच्या' in stanza 4 (a misprint); the transcription and this record read 'दुर्बुद्धीच्या'.",
  NOSIG_HI + " चौथे पद में छपाई में ही ‘दुर्बूद्धीच्या’ छपा है (छपाई की भूल); प्रतिलिपि और यह पाठ ‘दुर्बुद्धीच्या’ पढ़ते हैं।")
nn_rec("dhava", "aarti-krishna-dhanv-ba-lavakari", "aarti", "krishna", ("Ekadashi aarti", "एकादशी की आरती"), ["occasion:ekadashi"],
  ("Krishna Dhanv Ba Lavakari", "कृष्णा धांव बा लवकरी"),
  ("The book's heading says it is said on Ekadashi. The seven stanzas tell how the Pandavas were in exile, Durvasa and his sages came at night asking for food when there was none, and Draupadi called Krishna to come quickly; he heard her cry and came. The last lines sign the piece with the name Uddhavachidghana.",
   "पुस्तक के शीर्षक के अनुसार इसे एकादशी को कहा जाता है। सात पदों में बताया गया है कि पाण्डव वनवास में थे, रात को दुर्वासा और ऋषि भोजन माँगने आए जब अन्न नहीं था, और द्रौपदी ने कृष्ण को शीघ्र आने को पुकारा; उन्होंने करुण पुकार सुनी और आए। अन्तिम पंक्तियों में रचना पर ‘उद्धवचिद्घन’ नाम है।"),
  "कृष्णा धांव बा लवकरी", "mr",
  {"en": "Uddhavachidghana (the name in the last line; the book gives no further detail)", "hi": "उद्धवचिद्घन (अन्तिम पंक्ति में आया नाम; पुस्तक और विवरण नहीं देती)"}, [93, 94],
  "The print has 'दोपदी' where the story needs Draupadi; the transcription has 'दौपदी'; both are slips and the name is set right here.",
  "छपाई में ‘दोपदी’ है जहाँ कथा के अनुसार द्रौपदी चाहिए; प्रतिलिपि में ‘दौपदी’ है; दोनों चूकें हैं और यहाँ नाम ठीक किया गया है।")
nn_rec("palna-krishna", "palna-nijasukh-krishna", "bhajan", "krishna", ("Cradle song (palna)", "पाळणा"), ["festival:janmashtami"],
  ("Nijasukh Palna: Krishna's Cradle Song", "निजसुख पाळणा: कृष्ण का पाळणा"),
  ("A cradle song for the infant Krishna, in four stanzas. The devotee rocks him in a sandalwood cradle set with jewels, with a pearl ball above, a golden finial and chimes on the chains, and the girls of Braj rock Gopala. The last stanza names Trimbak.",
   "बालकृष्ण का पाळणा, चार पदों में। भक्त उन्हें रत्नजड़ित चन्दन के पालने में झुलाता है, जिसके ऊपर मोती की गेंद, सोने का कलश और साँकलों की मधुर झंकार है, और ब्रज की बालाएँ गोपाल को झुलाती हैं। अन्तिम पद में ‘त्रिंबक’ नाम है।"),
  "निजसुख पाळणा, पाळणा, हालविते मी कृष्णा", "mr", None, [106],
  NOSIG + " The last stanza names Trimbak without saying who he is.", NOSIG_HI + " अन्तिम पद में ‘त्रिंबक’ नाम है, पर वह कौन है यह नहीं बताया गया।")
nn_rec("palna-rama", "palna-jo-jo-jo-jo-re-shrirama", "bhajan", "rama", ("Cradle song (palna)", "पाळणा"), [],
  ("Jo Jo Jo Jo Re Shrirama: Rama's Cradle Song", "जो जो जो जो रे श्रीरामा: राम का पाळणा"),
  ("A cradle song for the infant Rama, in five two-line stanzas. It says that sages meditate on him, that he lies in Kausalya's lap, and that Shankar repeats his name day and night. It ends with the singer, the servant, singing the cradle song to Rama and Lakshmana.",
   "बालराम का पाळणा, दो-दो पंक्तियों के पाँच पद। इसमें मुनि और योगी उनका ध्यान करते हैं, वे कौसल्या की गोद में हैं, और शंकर रात-दिन मन में उनका जप करते हैं। अन्त में दास राम और लक्ष्मण को पाळणा गाकर सुनाता है।"),
  "जो जो जो जो रे श्रीरामा", "mr", None, [107], NOSIG, NOSIG_HI)

# ---------------------------------------------------------------- write
hdr = ("/* Aartis of Vishnu and his forms (round 3). Generated by tools/aarti-vishnu/build_aarti_vishnu.py from Marathi Wikisource (Tukaram's Gatha, items 1565-1577;\n"
       "   Nityanemavali, 1987, pages 40, 93, 94, 106, 107). Every record carries a `credit`: the sources, what was compared and every change made. */\n")
body = ",\n".join(json.dumps(r, ensure_ascii=False, indent=0) for r in records)
open(os.path.join(ROOT, "src", "aarti-vishnu.js"), "w", encoding="utf-8").write(hdr + "window.TEXTS.push(\n" + body + "\n);\n")
for r in report: print(*r)
print(len(records), "records")
