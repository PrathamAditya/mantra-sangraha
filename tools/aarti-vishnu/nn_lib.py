"""Aartis and cradle songs from the 'Nityanemavali' (1987, R. D. Ranade), read in the Marathi Wikisource transcription of the book's pages
(Page: namespace, revision ids in PAGES) and checked by eye against the page scan of the same book (Commons PDF, page numbers in PAGES).

TEXTS holds the final text of each piece (lines as printed, without the closing danda; verse_x() adds it).
FIXES lists (word in the transcription, word printed in the scan, cause); diff() proves that TEXTS equals the transcription plus exactly these fixes.
"""
import re, json, subprocess, urllib.parse, os, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
WS = os.path.join(HERE, "..", "..", "..", "tools", "ws.py")
WS = "/home/amoeba/Downloads/ms-wt3/tools/ws.py"
dv = lambda n: str(n).translate(str.maketrans("0123456789", "०१२३४५६७८९"))
PAGE_NUMS = [40, 93, 94, 106, 107]

def fetch_pages():
    ts = "|".join("पान:नित्यनेमावली.pdf/%s" % dv(n) for n in PAGE_NUMS)
    u = "https://mr.wikisource.org/w/api.php?" + urllib.parse.urlencode(dict(action="query", prop="revisions", rvprop="content|ids", rvslots="main", titles=ts, format="json", formatversion="2"))
    out = subprocess.run(["python3", "-I", WS, "url", u], capture_output=True, text=True, check=True).stdout
    pages = {}
    for p in json.loads(out)["query"]["pages"]:
        n = int(p["title"].rsplit("/", 1)[1].translate(str.maketrans("०१२३४५६७८९", "0123456789")))
        r = p["revisions"][0]; pages[n] = (r["revid"], r["slots"]["main"]["content"])
    return pages

def body(content):
    t = re.sub(r"<noinclude>.*?</noinclude>", "", content, flags=re.S)
    t = re.sub(r"\{\{center\|(?:[^{}]|\{\{[^{}]*\}\})*\}\}", " ", t)      # headings and page-number lines
    t = t.replace("{{gap}}", "").replace("{{Block center|", "").replace("}}", " ")
    return re.sub(r"</?poem>|<br>", " ", t)

def words(s):
    s = re.sub(r"-\s*\n\s*", "", s)                              # hyphen at a line end joins the word
    s = re.sub(r"ध्र[ुू][०.]?", " ", s)                              # refrain marker
    s = re.sub(r"[०-९0-9]+", " ", s)
    s = re.sub(r"[।॥|,.;:()\-]", " ", s)
    return unicodedata.normalize("NFC", s).split()

def seg(t, a, b):
    i = t.find(a); j = t.find(b, i) + len(b)
    assert i >= 0 and j > i, (a, b)
    return t[i:j]

# id -> (page numbers, start marker, end marker)
SEGS = {
    "kakad": ([40], "उठोनिया प्रातःकाळीं", "नामा चरणीं वंदितो"),
    "shejarti": ([93], "आतां स्वामी", "निजीं निजेला"),
    "dhava": ([93, 94], "कृष्णा धाव", "उद्धवचिद्धन जाणा"),
    "palna-krishna": ([106], "निजसुख पाळणा", "वेळां"),
    "palna-rama": ([107], "जो जो जो जो रे श्रीरामा", "राम लक्षूमणा"),
}

# (word in the transcription, word in the print, cause)
FIXES = {
    "kakad": [],
    "shejarti": [
        ("सुखे", "सुखें", "anusvara lost in the transcription"),
        ("चिन्मयसुखधामी", "चिन्मयसुखधामीं", "anusvara lost in the transcription"),
        ("पहुड़ा", "पहुडा", "stray nukta in the transcription"),
        ("एकान्ता", "एकांता", "spelling: the print writes the anusvara"),
        ("हृदयाकाशी", "हृदयाकाशीं", "anusvara lost in the transcription"),
    ],
    "dhava": [
        ("धाव", "धांव", "anusvara lost in the transcription"),
        ("कळले", "कळलें", "anusvara lost in the transcription"),
        ("आता", "आतां", "anusvara lost in the transcription"),
        ("आता", "आतां", "anusvara lost in the transcription"),
        ("आता", "आतां", "anusvara lost in the transcription"),
        ("दौपदी", "द्रौपदी", "typing slip; the print itself reads दोपदी (a misprint), the name is certain from the story"),
        ("उद्धवचिद्धन", "उद्धवचिद्घन", "typing slip (घ read as ध)"),
    ],
    "palna-krishna": [], "palna-rama": [],
}

# final text: (refrain lines, [stanza lines])
TEXTS = {
 "kakad": (None, [
  ["उठोनिया प्रातःकाळीं", "वेगें जाऊ राउळासी", "जळतिल पातकांच्या राशी", "काकडआरती देखिल्या"],
  ["उठा उठा हो साधुजन", "साधा आपुलालें हित", "गेला गेला नरदेह", "मग कैंचा भगवंत"],
  ["उठोनिया पहाटे", "विठोबा पाहूं बा नीट", "चरण तयाचे अमोलिक", "अवलोकूं दृष्टीं या"],
  ["जागे करा रुक्मिणीवरा", "देव निजले निजमंदिरां", "वेगीं निंबलोण करा", "दृष्ट होईल तयासी"],
  ["ढोल दमामें गर्जतीं", "पुढें वाजंत्री वाजती", "काकडआरती होते", "पांडुरंगरायाची"],
  ["सिंहशंखनादभेरो", "गजर होतो महाद्वारीं", "केशवराज विटेवरी", "नामा चरणीं वंदितो"]]),
 "shejarti": (["आतां स्वामी सुखें निद्रा करा अवधुता", "नरसिंहसरस्वति अवधुता", "चिन्मयसुखधामीं जाउनि पहुडा एकांता"], [
  ["वैराग्याचा कुंचा घेउनि चौक झाडिला", "तयावरी सप्रेमाचा शिडकावा केला"],
  ["पायघड्या घातल्या सुंदर नवविधा भक्ती", "ज्ञानाच्या समया उजळुनि लाविल्या ज्योती"],
  ["भावार्थाचा मंचक हृदयाकाशीं टांगिला", "मनाचीं सुमनें जोडुनि केलें शेजेला"],
  ["द्वैताचें कपाट लावुनि एकत्र केलें", "दुर्बुद्धीच्या गांठी सोडुनि पडदे सोडिले"],
  ["आशातृष्णा कल्पनांचा सांडुनि गलबला", "क्षमा दया शांती दासी उभ्या सेवेला"],
  ["अलक्ष्य उन्मनि घेउनि नाजुक दुशेला", "निरंजनीं सद्गुरु माझा निजीं निजेला"]]),
 "dhava": (["कृष्णा धांव बा लवकरी, संकट पडले भारी", "हरि तूं आमुचा कैवारी, आलें विघ्न निवारी"], [
  ["पांडव असता, वनवासी, कळलें कौरवांसी", "त्यांनीं पाठविले, ते ऋषी, सत्व हरायासी"],
  ["रात्र झालीसे, दोन प्रहर, आले ऋषीश्वर", "भोजन मागती सत्वर, करूं कैसा विचार"],
  ["साठी सहस्त्र, खंडी अन्न, दुर्वास, भोजन", "सत्व जातील, घेऊन, अंतर पडता जाण"],
  ["आजि निष्ठुर कां, झालासी, कोठें गुंतलासी", "माझी होईल बा, गत कैसी, अनाथ मी परदेशी"],
  ["कंठ शोषला अनंता, प्राण जाईल आतां", "पदर पसरीते, तुज आतां, पाव रुक्मिणी कांता"],
  ["आतां न लावी उशीर, धर्म चिंतातूर", "अनर्थ करील, तो फार, एवढा करी उपकार"],
  ["ऐकुनि बहिणीची करुणा, आला यादवराणा", "द्रौपदी लोळतसे, हरिचरणा, उद्धवचिद्घन जाणा"]]),
 "palna-krishna": (["निजसुख पाळणा, पाळणा, हालविते मी कृष्णा", "क्षणभरि करि शयना, करि शयना, लागो दे तुज नयना"], [
  ["चंदन काष्ठाचा, काष्ठाचा, रंगित भवरंगाचा", "जडीत रत्नांचा, रत्नांचा, वर चेंडू मोत्याचा"],
  ["कळस सोन्याचा, सोन्याचा, चौकोनी रुप्याचा", "साखळदंडाचा, दंडाचा, मंजुळ शब्दसुखाचा"],
  ["दोरी निजहातीं, निजहातीं, तुजला गाती गीतीं", "सखया हालविती, हालविती, घे बाळा विश्रांति"],
  ["ऐशा ब्रजबाळा, ब्रजबाळा, हालविती गोपाळा", "त्रिंबक प्रभुलीला प्रभुलीला, वर्णित वेळोवेळां"]]),
 "palna-rama": (["जो जो जो जो रे श्रीरामा", "निजसुखगुणविश्रामा"], [
  ["ध्याती मुनियोगी तुजलागीं", "कौसल्यावोसंगीं"],
  ["वेदशास्त्रींची मति जाण", "स्वरूपिं झाली लीन"],
  ["चारी मुक्तींचा विचार", "चरणीं पाहती थोर"],
  ["भोळा शंकर निशिदिनीं", "तुजला जपतो मनीं"],
  ["दास गातसे पाळणा", "राम लक्षूमणा"]]),
}

def diff(key, pages):
    """-> list of (word in transcription, word in final text) differences, after applying FIXES; raises if anything else differs"""
    pnums, a, b = SEGS[key]
    t = " \n".join(body(pages[n][1]) for n in pnums)
    ws = words(seg(t, a, b))
    ref, sts = TEXTS[key]
    fin = words("\n".join((ref or []) + [l for s in sts for l in s]))
    # apply the listed fixes in order of first occurrence
    w2 = list(ws)
    for old, new, why in FIXES[key]:
        k = w2.index(old); w2[k] = new
    # refrain position differs from the transcription for none of these pieces
    assert w2 == fin, (key, [(x, y) for x, y in zip(w2, fin) if x != y][:6], len(w2), len(fin))
    return FIXES[key]
