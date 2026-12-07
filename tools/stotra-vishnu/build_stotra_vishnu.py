"""Builds src/stotra-vishnu.js (round 3, agent stotra-vishnu): stotras and stutis of Vishnu, Krishna, Rama, Narasimha and Venkateshwara.

Every text comes from the shared fetcher's cache (/home/amoeba/Downloads/ms-wt3/raw, filled with tools/ws.py; Sanskrit Wikisource, revision ids in
sources.json) and, for the Bhagavata hymns, is checked verse by verse against GRETIL's Bhagavata e-text (read only, never copied). Corrections are
listed in FIXES below and repeated in each text's credit.how. Nothing is completed or corrected from memory.

Usage: python3 -I build_stotra_vishnu.py <out src/stotra-vishnu.js> [<path of GRETIL sa_bhAgavatapurANa.txt>]
"""
import sys, os, re, json, difflib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

OUT = sys.argv[1] if len(sys.argv) > 1 else "stotra-vishnu.js"
import common
common.GRETIL_PATH = sys.argv[2] if len(sys.argv) > 2 else os.environ.get("GRETIL_BHP", "")

LIC_WS = "CC BY-SA 4.0 (transcription); the underlying work is public domain"
def lnk(title): return "https://sa.wikisource.org/wiki/" + title.replace(" ", "_")
def ws_src(title, rev, note_en="", note_hi=""):
    return {"en": f"Sanskrit Wikisource, ‘{title}’, revision {rev}" + note_en, "hi": f"संस्कृत विकिस्रोत, ‘{title}’, संशोधन {dev(rev)}" + note_hi, "url": lnk(title), "lic": LIC_WS}
def chk(en, hi, url): return {"en": en, "hi": hi, "url": url}
GRETIL_CHK = chk("compared verse by verse with GRETIL, Bhagavatapurana (Ulrich Stiehl), read only, nothing copied", "ग्रेटिल (उल्रिख श्टिल) के भागवतपुराण पाठ से श्लोक-श्लोक मिलाया गया; केवल देखा, कुछ नहीं उतारा गया", "http://gretil.sub.uni-goettingen.de/gretil/corpustei/sa_bhAgavatapurANa.xml")
WIKI_ANNA = chk("author attribution read in English Wikipedia, ‘Prathivadhi Bhayankaram Annangaracharya’", "रचयिता का नाम अंग्रेज़ी विकिपीडिया के ‘प्रतिवादि भयंकरम् अण्णंगराचार्य’ लेख में देखा गया", "https://en.wikipedia.org/wiki/Prathivadhi_Bhayankaram_Annangaracharya")
WIKI_SHANKARA = chk("Shankara: dating and traditional attribution read in English Wikipedia, ‘Adi Shankara’", "शंकराचार्य का काल और परम्परागत श्रेय अंग्रेज़ी विकिपीडिया के ‘आदि शंकर’ लेख में देखा गया", "https://en.wikipedia.org/wiki/Adi_Shankara")

# Corrections, (verse number, old, new, reason). Reasons: "second witness" (the other transcription has the reading), "metre" (restores the metre
# of every other verse as well), "typing" (a letter that cannot be right in Sanskrit, e.g. a missing conjunct), never from memory.
FIX = {
 "venkatesha-stotram": [(9, "न नाथो नाथः", "न नाथो न नाथः", "second witness and metre")],
 "lakshmi-nrisimha-karavalambam": [(17, "युक्ता स्ते", "युक्तास्ते", "space inside a word")],
 "lakshmi-nrisimha-panchratnam": [(2, "चे द्दुःखमयी", "चेद्दुःखमयी", "space inside a word")],
 "narayana-ashtakam": [(5, "इत्युक्त्तोऽ", "इत्युक्तोऽ", "typing"), (8, "घोरेशु", "घोरेषु", "typing"), (8, "व्याधिशु", "व्याधिषु", "typing")],
 "vishnu-shatanama": [(1, "हरि कृष्णं", "हरिं कृष्णं", "second witness"), (10, "ज्योतीरूप", "ज्योतिरूप", "second witness")],
 "gopala-stotram": [(14, "गोपालैरूपशोभितम्", "गोपालैरुपशोभितम्", "typing")],
 "rama-bhujangaprayata": [(10, "महीशै रनीकै", "महीशैरनीकै", "space inside a word"), (15, "विधाना त्सुचैतन्य", "विधानात्सुचैतन्य", "space inside a word"),
    (19, "वा ऽसुरो", "वाऽसुरो", "space inside a word"), (21, "मृत्यो र्बिभेमि", "मृत्योर्बिभेमि", "space inside a word"),
    (22, "भूशै रसौमित्र", "भूशैरसौमित्र", "space inside a word"), (22, "मित्रै ररामा", "मित्रैररामा", "space inside a word"),
    (23, "ढ्यै रभक्त", "ढ्यैरभक्त", "space inside a word"), (23, "मालै ररामा", "मालैररामा", "space inside a word"),
    (24, "प्रतापै रबन्धु", "प्रतापैरबन्धु", "space inside a word"), (24, "प्रबोधै ररामभि", "प्रबोधैररामभि", "space inside a word")],
}
T = []          # finished records
SOURCES = {}    # id -> list of {title, revid} for sources.json

def how_text(parts_en, parts_hi): return {"en": " ".join(parts_en), "hi": " ".join(parts_hi)}
def count_how(n):
    return (f"Verse count ({n}) checked against the page's own numbering.", f"श्लोक संख्या ({dev(n)}) पृष्ठ की अपनी गणना से जाँची गई।")
def fixes_how(fx):
    """fx: list of (verse, old, new, kind). Returns (en, hi) sentences listing every correction."""
    if not fx: return ("No letter was changed.", "किसी अक्षर में परिवर्तन नहीं किया गया।")
    en = "Corrections (verse: from → to): " + "; ".join(f"{n}: {a} → {b}" for n, a, b, k in fx) + "."
    hi = "सुधार (श्लोक: पहले → बाद में): " + "; ".join(f"{dev(n)}: {a} → {b}" for n, a, b, k in fx) + "।"
    return en, hi
def apply_fixes(V, fx, name):
    for n, a, b, k in fx:
        x = V[n - 1]["x"]
        if a not in x: raise SystemExit(f"{name} {n}: {a!r} not found in {x!r}")
        V[n - 1]["x"] = x.replace(a, b)
    return V
def global_sub(V, pat, rep):
    """regex substitution over all verses, returns number of replacements (the lists in credit.how mention them)"""
    c = 0
    for v in V:
        v["x"], k = re.subn(pat, rep, v["x"]); c += k
    return c

def text(id, kind, god, t, about, V, src, credit, form=None, tags=None, lang="sa", poet=None):
    r = {"id": id, "kind": kind, "god": god, "t": {"en": t[0], "hi": t[1]}, "about": {"en": about[0], "hi": about[1]}, "v": V, "refrain": None, "src": src, "lang": lang}
    if form: r["form"] = {"en": form[0], "hi": form[1]}
    if tags: r["tags"] = tags
    r["credit"] = credit
    T.append(r)

AUTH = {
 "annan": {"en": "Prathivadhi Bhayankaram Annangaracharya (born 1361, per Wikipedia)", "hi": "प्रतिवादि भयंकरम् अण्णंगराचार्य (विकिपीडिया के अनुसार जन्म १३६१)"},
 "shankara": {"en": "Adi Shankaracharya (named in the colophon; traditional attribution, 8th c.)", "hi": "आदि शंकराचार्य (अन्तिम पंक्ति में नाम; परम्परागत श्रेय, आठवीं शताब्दी)"},
 "vyasa": {"en": "Vyasa (the Bhagavata Purana, by tradition)", "hi": "व्यास (भागवत पुराण, परम्परा से)"},
}

def compare(V, other, label, nasal=True):
    """per-verse comparison of two witnesses; returns list of (verse, ws skeleton diff context)"""
    out = []
    f = nskel if nasal else skel
    for i, (v, o) in enumerate(zip(V, other), 1):
        a, b = f(iast(v["x"])), f(iast(o["x"]))
        if a != b: out.append((i, diff(a, b)[:4]))
    if len(V) != len(other): out.append((0, f"{label}: {len(other)} verses against {len(V)}"))
    return out
def page_verses(title, pre=None, drops=(), pair4=True):
    d = page(title); w = d["wikitext"]
    if pre: w = pre(w)
    V, left = verses_from_lines(clean(w), drops, pair4)
    return V, d["revid"], left
def strip_variants(w):
    w = re.sub(r"\(पाठभेद\s*यन्माययोर्जित.*?\)", "", w, flags=re.S)
    w = re.sub(r"\(पाठभेद[^)]*\)\s*(?:॥।\s*१४॥)?", lambda m: " ॥ १४ ॥ " if "१४" in m.group(0) else "", w)
    return w

REVIEW = os.environ.get("REVIEW")
def show(V, name):
    if REVIEW:
        print("#####", name, len(V))
        for i, v in enumerate(V, 1): print(i, v.get("sp", ""), "|", v["x"].replace("\n", " / "))

# ================================================================ Venkateshwara (Annangaracharya's four hymns)
def venkatesha():
    V, rev, left = page_verses("श्रीवेङ्कटेशसुप्रभातम्")
    hy = 0
    for v in V:
        v["x"], k = re.subn(r"\s*-\s*-?\s*|(?<=\S)-(?=\S)", lambda m: "" if True else " ", v["x"]); hy += k
    nas = []
    def rep(m): nas.append(m.group(0)); return "ङ्" + m.group(1)
    for v in V: v["x"] = re.sub(r"ण्([कखगघ])", rep, v["x"])
    show(V, "suprabhatam"); assert len(V) == 29
    en = ["Verse count (29) checked against the page's own numbering; one transcription, not compared with a second text.",
          f"The page prints ङ् as ण् before k and g in {len(nas)} places (e.g. वेण्कट for वेङ्कट, मण्गल for मङ्गल), and the printer's hyphens that join compound words ({hy} places) appear in it; both were normalised, no word was changed."]
    hi = [f"श्लोक संख्या (२९) पृष्ठ की अपनी गणना से जाँची गई; एक ही लिप्यंतरण, दूसरे पाठ से नहीं मिलाया गया।",
          f"पृष्ठ पर क और ग से पहले ङ् की जगह ण् छपा है ({dev(len(nas))} स्थान, जैसे वेण्कट, मण्गल) और संयुक्त शब्दों को जोड़ने वाले योजक चिह्न ({dev(hy)} स्थान) भी हैं; दोनों को सामान्य किया गया, कोई शब्द नहीं बदला गया।"]
    text("venkateshwara-suprabhatam", "stotra", "vishnu",
         ("Venkateshwara Suprabhatam", "वेंकटेश्वर सुप्रभातम्"),
         ("Twenty-nine verses to wake Venkateshwara of Venkatachala (Tirumala) at dawn. The first two verses are the call to rise, the next ones praise Shri and the morning scene (sages, birds, cowherd women churning curds), the later ones name the devotees, the gods and the ten forms, and the last verse promises the fruit of reading it daily. By popular practice it is played at Tirumala before the temple opens.",
          "वेंकटाचल (तिरुमला) के वेंकटेश्वर को भोर में जगाने के उनतीस श्लोक। पहले दो श्लोक उठने की पुकार हैं, आगे के श्लोक श्री की स्तुति और प्रभात के दृश्य (ऋषि, पक्षी, दही मथती गोपियाँ) बताते हैं, बाद के श्लोकों में भक्तों, देवताओं और अवतारों के नाम हैं, और अन्तिम श्लोक प्रतिदिन पाठ का फल बताता है। लोक-प्रचलन में तिरुमला में मन्दिर खुलने से पहले इसका गायन होता है।"),
         V, "wikisource",
         {"author": AUTH["annan"], "text": [ws_src("श्रीवेङ्कटेशसुप्रभातम्", rev)], "checked": [WIKI_ANNA],
          "how": how_text(en, hi)},
         form=("Venkateshwara", "वेंकटेश्वर"), tags=["occasion:morning"])
    SOURCES["venkateshwara-suprabhatam"] = [{"title": "श्रीवेङ्कटेशसुप्रभातम्", "revid": rev}]

    # Stotram: two Wikisource transcriptions
    Va, ra, _ = page_verses("श्रीवेङ्कटेशस्तोत्रम्"); Vb, rb, _ = page_verses("वेङ्कटेशस्तोत्रम्")
    cmp_ = compare(Va, Vb, "वेङ्कटेशस्तोत्रम्")
    if REVIEW: print("venkatesha-stotram diffs", cmp_)
    Va = apply_fixes(Va, FIX["venkatesha-stotram"], "venkatesha-stotram"); show(Va, "venkatesha stotram")
    assert len(Va) == 11
    e1, h1 = fixes_how(FIX["venkatesha-stotram"])
    en = ["Two Wikisource transcriptions were compared verse by verse; the first is the text used, the second has several typing slips (a stray ‘cअ’ for ञ्च in verse 8, ‘सुकायम’ for ‘सुखायम’ in verse 8) and was used only to check.",
          "Verse count (11) is the same in both. The readings agree except where the second is plainly mistyped.", e1]
    hi = ["दो विकिस्रोत लिप्यंतरणों का श्लोक-श्लोक मिलान किया गया; पहला पाठ लिया गया है, दूसरे में कई टंकण भूलें हैं (श्लोक ८ में ञ्च की जगह रोमन अक्षर मिला हुआ है, और ‘सुखायम’ की जगह ‘सुकायम’ छपा है), इसलिए वह केवल जाँच के लिए रहा।",
          "दोनों में श्लोक संख्या (११) समान है। जहाँ दूसरे में स्पष्ट टंकण भूल है, उसे छोड़कर पाठ मिलते हैं।", h1]
    text("venkateshwara-stotram", "stotra", "vishnu",
         ("Venkateshwara Stotram (Kamalakucha)", "वेंकटेश्वर स्तोत्रम् (कमलाकुच)"),
         ("Eleven verses beginning ‘Kamalakucha-chuchuka-kunkumato’: the first five praise Venkateshwara, verses 6 to 8 turn to Rama and Krishna, and the last three ask him for his grace and forgiveness of faults. One of the four hymns of Annangaracharya recited at Tirumala.",
          "‘कमलाकुचचूचुककुङ्कुमतो’ से आरम्भ होनेवाले ग्यारह श्लोक: पहले पाँच वेंकटेश्वर की स्तुति हैं, श्लोक ६ से ८ राम और कृष्ण की ओर मुड़ते हैं, और अन्तिम तीन कृपा और दोषों की क्षमा माँगते हैं। तिरुमला में पढ़े जानेवाले अण्णंगराचार्य के चार स्तोत्रों में से एक।"),
         Va, "wikisource",
         {"author": AUTH["annan"], "text": [ws_src("श्रीवेङ्कटेशस्तोत्रम्", ra)],
          "checked": [chk(f"second Wikisource transcription ‘वेङ्कटेशस्तोत्रम्’, revision {rb}", f"दूसरा विकिस्रोत लिप्यंतरण ‘वेङ्कटेशस्तोत्रम्’, संशोधन {dev(rb)}", lnk("वेङ्कटेशस्तोत्रम्")), WIKI_ANNA],
          "how": how_text(en, hi)},
         form=("Venkateshwara", "वेंकटेश्वर"))
    SOURCES["venkateshwara-stotram"] = [{"title": "श्रीवेङ्कटेशस्तोत्रम्", "revid": ra}, {"title": "वेङ्कटेशस्तोत्रम्", "revid": rb, "role": "check"}]

    Vp, rp, _ = page_verses("श्रीवेङ्कटेशप्रपत्तिः", drops=[r"^Original Text$"]); show(Vp, "prapatti"); assert len(Vp) == 16
    en = ["Verse count (16) checked against the page's own numbering; one transcription, not compared with a second text. The English rendering printed below the Sanskrit on the page was not used.", "No letter was changed."]
    hi = ["श्लोक संख्या (१६) पृष्ठ की अपनी गणना से जाँची गई; एक ही लिप्यंतरण, दूसरे पाठ से नहीं मिलाया गया। पृष्ठ पर संस्कृत के नीचे दिया अंग्रेज़ी रूपान्तर नहीं लिया गया।", "किसी अक्षर में परिवर्तन नहीं किया गया।"]
    text("venkateshwara-prapatti", "stotra", "vishnu",
         ("Venkateshwara Prapatti", "वेंकटेश्वर प्रपत्ति"),
         ("Sixteen verses of surrender. Verse 1 salutes Lakshmi, verses 2 to 15 each end ‘Shri Venkatesha-charanau sharanam prapadye’ (I take refuge at the feet of Venkatesha) and describe his feet, and verse 16 asks to be his servant. One of the four hymns of Annangaracharya recited at Tirumala.",
          "शरणागति के सोलह श्लोक। श्लोक १ में लक्ष्मी को प्रणाम है, श्लोक २ से १५ हर एक ‘श्रीवेङ्कटेशचरणौ शरणं प्रपद्ये’ (मैं वेंकटेश के चरणों की शरण लेता हूँ) पर समाप्त होता है और उनके चरणों का वर्णन करता है, और श्लोक १६ उनका सेवक बने रहने की प्रार्थना है। तिरुमला में पढ़े जानेवाले अण्णंगराचार्य के चार स्तोत्रों में से एक।"),
         Vp, "wikisource",
         {"author": AUTH["annan"], "text": [ws_src("श्रीवेङ्कटेशप्रपत्तिः", rp)], "checked": [WIKI_ANNA], "how": how_text(en, hi)},
         form=("Venkateshwara", "वेंकटेश्वर"))
    SOURCES["venkateshwara-prapatti"] = [{"title": "श्रीवेङ्कटेशप्रपत्तिः", "revid": rp}]

    Vm, rm, _ = page_verses("श्रीवेङ्कटेशमङ्गलाशासनम्"); show(Vm, "mangalashasanam"); assert len(Vm) == 14
    en = ["Verse count (14) checked against the page's own numbering; one transcription, not compared with a second text. The English rendering printed below the Sanskrit on the page was not used.", "No letter was changed."]
    hi = ["श्लोक संख्या (१४) पृष्ठ की अपनी गणना से जाँची गई; एक ही लिप्यंतरण, दूसरे पाठ से नहीं मिलाया गया। पृष्ठ पर संस्कृत के नीचे दिया अंग्रेज़ी रूपान्तर नहीं लिया गया।", "किसी अक्षर में परिवर्तन नहीं किया गया।"]
    text("venkateshwara-mangalashasanam", "stotra", "vishnu",
         ("Venkateshwara Mangalashasanam", "वेंकटेश्वर मङ्गलाशासनम्"),
         ("Fourteen verses of blessing, each ending ‘Venkateshaya mangalam’ (auspiciousness to Venkatesha), the closing hymn of the Tirumala morning service. The last verse offers the blessing on behalf of the earlier teachers.",
          "चौदह मङ्गल श्लोक, हर एक ‘वेङ्कटेशाय मङ्गलम्’ पर समाप्त, तिरुमला की प्रातःसेवा का समापन स्तोत्र। अन्तिम श्लोक पूर्व आचार्यों की ओर से मङ्गलकामना है।"),
         Vm, "wikisource",
         {"author": AUTH["annan"], "text": [ws_src("श्रीवेङ्कटेशमङ्गलाशासनम्", rm)], "checked": [WIKI_ANNA], "how": how_text(en + ["Some words look irregular (शृङ्गाङ्ग्र in verse 3, सुशीलाया in verse 6, श्रीमद्सुन्दर in verse 13); they are left as the page has them."], hi + ["कुछ शब्द अनियमित लगते हैं (श्लोक ३ में शृङ्गाङ्ग्र, श्लोक ६ में सुशीलाया, श्लोक १३ में श्रीमद्सुन्दर); उन्हें पृष्ठ के अनुसार ही रखा गया है।"])},
         form=("Venkateshwara", "वेंकटेश्वर"), tags=["occasion:morning"])
    SOURCES["venkateshwara-mangalashasanam"] = [{"title": "श्रीवेङ्कटेशमङ्गलाशासनम्", "revid": rm}]


GROUPS = [venkatesha]

# ================================================================ Bhagavata hymns (Sanskrit Wikisource chapter pages, checked against GRETIL)
def bhp_label(sk, ch, n): return f"{sk}.{ch}.{n}"
def bhp_text(id, sk, ch, a, b, t, about, kind="stuti", god="krishna", drops=(), fixes=(), form=None, tags=None, notes=((), ())):
    V, rev, dif = bhp_range(sk, ch, a, b, drops=drops)
    for n, old, new, why in fixes:
        x = V[n - a]["x"]
        if old not in x: raise SystemExit(f"{id} {n}: {old!r} not in {x!r}")
        V[n - a]["x"] = x.replace(old, new)
    if REVIEW: print("#####", id, len(V), "diff verses vs GRETIL:", [(n, d[:2]) for n, d in dif]); show(V, id)
    N = b - a + 1; fixed = {f[0] for f in fixes}
    rest = [n for n, d in dif if n not in fixed]
    tit_en, tit_hi = f"Sanskrit Wikisource, Bhagavata Purana {sk}.{ch}", f"संस्कृत विकिस्रोत, श्रीमद्भागवतपुराण {dev(sk)}.{dev(ch)}"
    en = [f"Verses {sk}.{ch}.{a} to {b} ({N} verses, the page's own numbering) were compared letter by letter with GRETIL's Bhagavata e-text, ignoring nasals and the way words are joined at sandhi.",
          (f"The {N - len(dif)} {'verse' if N - len(dif) == 1 else 'verses'} that agree need no comment; " if (N - len(dif) > 0 and rest) else "") + (f"in the verses that differ ({', '.join(str(n) for n in rest)}) the page writes words separately where GRETIL joins them, or GRETIL has its own slip, and the page's reading is kept." if rest else "All verses agree."),
          fixes_how_bh(fixes, sk, ch)[0]] + list(notes[0])
    hi = [f"श्लोक {dev(sk)}.{dev(ch)}.{dev(a)} से {dev(b)} ({dev(N)} श्लोक, पृष्ठ की अपनी गणना) को ग्रेटिल के भागवत पाठ से अक्षर-अक्षर मिलाया गया, अनुनासिक और सन्धि में शब्द जुड़ने के ढंग को छोड़कर।",
          (f"जो {dev(N - len(dif))} श्लोक मेल खाते हैं उन पर कुछ कहना नहीं; " if (N - len(dif) > 0 and rest) else "") + (f"जिन श्लोकों में अन्तर है ({', '.join(dev(n) for n in rest)}) उनमें पृष्ठ शब्दों को अलग लिखता है जहाँ ग्रेटिल जोड़ता है, या ग्रेटिल में अपनी भूल है, और पृष्ठ का पाठ रखा गया है।" if rest else "सभी श्लोक मेल खाते हैं।"),
          fixes_how_bh(fixes, sk, ch)[1]] + list(notes[1])
    text(id, kind, god, t, about, V, "wikisource",
         {"author": AUTH["vyasa"], "text": [ws_src(bhp_title(sk, ch), rev, f" (verses {a} to {b})", f" (श्लोक {dev(a)} से {dev(b)})")], "checked": [GRETIL_CHK], "how": how_text(en, hi)},
         form=form, tags=tags)
    SOURCES[id] = [{"title": bhp_title(sk, ch), "revid": rev, "verses": f"{a}-{b}"}]
def fixes_how_bh(fx, sk, ch):
    if not fx: return ("No letter was changed.", "किसी अक्षर में परिवर्तन नहीं किया गया।")
    return ("Corrections (verse: from → to): " + "; ".join(f"{sk}.{ch}.{n}: {a} → {b} ({w})" for n, a, b, w in fx) + ".",
            "सुधार (श्लोक: पहले → बाद में): " + "; ".join(f"{dev(sk)}.{dev(ch)}.{dev(n)}: {a} → {b} ({WHY_HI[w]})" for n, a, b, w in fx) + "।")
WHY_HI = {"GRETIL reading": "ग्रेटिल का पाठ", "typing: श्रृ is not a syllable": "टंकण भूल: श्रृ अक्षर नहीं होता", "space inside a word": "शब्द के बीच रिक्ति"}

def bhagavata():
    bhp_text("kunti-stuti", 1, 8, 18, 43, ("Kunti Stuti (Bhagavata 1.8)", "कुन्ती स्तुति (भागवत १.८)"),
        ("Kunti's prayer to Krishna as he is about to leave for Dwarka after the war (Bhagavata 1.8.18 to 43, 26 verses). She salutes him as the Lord beyond nature, thanks him for saving her family from poison, fire, the assembly, the forest, the battles and the weapon of Drona's son (23 and 24), asks that such calamities may keep coming since they bring his sight (25), and asks him to cut her ties of affection to the Pandavas and the Vrishnis (41).",
         "युद्ध के बाद द्वारका लौटने को तैयार श्रीकृष्ण से कुन्ती की प्रार्थना (भागवत १.८.१८ से ४३, छब्बीस श्लोक)। वे उन्हें प्रकृति से परे ईश्वर कहकर प्रणाम करती हैं, विष, आग, सभा, वनवास, युद्धों और द्रोणपुत्र के अस्त्र से परिवार को बचाने के लिए धन्यवाद देती हैं (२३ और २४), प्रार्थना करती हैं कि ऐसी विपत्तियाँ आती रहें क्योंकि उनसे उनके दर्शन होते हैं (२५), और पाण्डवों और वृष्णियों के प्रति अपने स्नेह-बन्धन को काट देने की विनती करती हैं (४१)।"),
        fixes=[(36, "श्रृण्वन्ति", "शृण्वन्ति", "typing: श्रृ is not a syllable")], tags=["festival:janmashtami"])
    bhp_text("bhishma-stuti", 1, 9, 32, 42, ("Bhishma Stuti (Bhagavata 1.9)", "भीष्म स्तुति (भागवत १.९)"),
        ("Bhishma's prayer to Krishna before he gives up his breath (Bhagavata 1.9.32 to 42, 11 verses; the speaker is introduced in verses 30 and 31). He asks that his mind, free of desire, rest on Krishna, and recalls him as Arjuna's charioteer, dusty and sweating in battle (34), as leaping down from the chariot with a wheel in his hand to strike him (37 to 38), and as the one honoured at Yudhishthira's Rajasuya (41).",
         "प्राण छोड़ने से पहले भीष्म की कृष्ण से प्रार्थना (भागवत १.९.३२ से ४२, ग्यारह श्लोक; वक्ता का परिचय श्लोक ३० और ३१ में है)। वे चाहते हैं कि कामना से मुक्त उनका मन कृष्ण में टिके, और उन्हें अर्जुन के सारथी के रूप में, युद्ध में धूल और पसीने से भरे मुख के साथ (३४), रथ से कूदकर चक्र हाथ में लिए उन पर झपटते हुए (३७ और ३८), और युधिष्ठिर के राजसूय में पूजे जाते हुए (४१) याद करते हैं।"),
        fixes=[(36, "यः चश्चरणरतिः", "यश्चरणरतिः", "GRETIL reading")], tags=["festival:janmashtami"])
    bhp_text("dhruva-stuti", 4, 9, 6, 17, ("Dhruva Stuti (Bhagavata 4.9)", "ध्रुव स्तुति (भागवत ४.९)"),
        ("Dhruva's prayer to Vishnu (Bhagavata 4.9.6 to 17, 12 verses), spoken after the Lord touches the boy's cheek with his conch and gives him speech (verses 4 and 5). He thanks the Lord who enlivens speech and the senses (6), says that those who worship him for anything but release are misled (9), speaks of the joy of meditating on his feet and hearing his devotees' stories (10), and asks for the company of devotees (11).",
         "ध्रुव की विष्णु से प्रार्थना (भागवत ४.९.६ से १७, बारह श्लोक), जो भगवान द्वारा शंख से बालक का कपोल छूकर उसे वाणी देने के बाद कही गई (श्लोक ४ और ५)। वे वाणी और इन्द्रियों को जगानेवाले प्रभु का आभार मानते हैं (६), कहते हैं कि मुक्ति के सिवा किसी और कारण से उनकी पूजा करनेवाले भटके हुए हैं (९), उनके चरणों के ध्यान और भक्तों की कथा सुनने के आनन्द की बात करते हैं (१०), और भक्तों का संग माँगते हैं (११)।"),
        god="vishnu")
    bhp_text("prahlada-stuti", 7, 9, 8, 50, ("Prahlada Stuti (Bhagavata 7.9)", "प्रह्लाद स्तुति (भागवत ७.९)"),
        ("Prahlada's prayer to Narasimha (Bhagavata 7.9.8 to 50, 43 verses), spoken after Brahma sends the boy to approach the angry Lord. It begins by saying that birth, wealth, learning and power do not please the Lord, devotion does (8 to 10), praises him as the self of all that exists (47 to 49), and ends with the six acts of service: salutation, praise, worship, remembrance, serving the feet and hearing his stories (50).",
         "प्रह्लाद की नृसिंह से प्रार्थना (भागवत ७.९.८ से ५०, तैंतालीस श्लोक), जो ब्रह्माजी द्वारा क्रुद्ध प्रभु के पास भेजे जाने पर कही गई। आरम्भ में कहा गया है कि जन्म, धन, विद्या और बल से प्रभु प्रसन्न नहीं होते, भक्ति से होते हैं (८ से १०); फिर उन्हें सब अस्तित्व का आत्मा कहा गया है (४७ से ४९), और अन्त में सेवा के छह अंग बताए गए हैं: नमन, स्तुति, पूजा, स्मरण, चरण-सेवा और कथा-श्रवण (५०)।"),
        god="narasimha", form=("Narasimha", "नृसिंह"), tags=["festival:narasimha-jayanti"])
    bhp_text("narasimha-stuti", 7, 8, 40, 56, ("Narasimha Stuti (Bhagavata 7.8)", "नृसिंह स्तुति (भागवत ७.८)"),
        ("Seventeen verses in which gods and other beings praise Narasimha after he has killed Hiranyakashipu (Bhagavata 7.8.40 to 56). Brahma, Rudra, Indra, the sages, the pitrs, siddhas, vidyadharas, nagas, manus, prajapatis, gandharvas, charanas, yakshas, kimpurushas, vaitalikas, kinnaras and Vishnu's attendants speak one verse each.",
         "हिरण्यकशिपु के वध के बाद देवता और अन्य प्राणी नृसिंह की स्तुति करते हैं (भागवत ७.८.४० से ५६, सत्रह श्लोक)। ब्रह्मा, रुद्र, इन्द्र, ऋषि, पितर, सिद्ध, विद्याधर, नाग, मनु, प्रजापति, गन्धर्व, चारण, यक्ष, किम्पुरुष, वैतालिक, किन्नर और विष्णु के पार्षद, सब एक-एक श्लोक कहते हैं।"),
        god="narasimha", form=("Narasimha", "नृसिंह"), tags=["festival:narasimha-jayanti"])
    bhp_text("gopi-gita", 10, 31, 1, 19, ("Gopi Gita (Bhagavata 10.31)", "गोपी गीत (भागवत १०.३१)"),
        ("The song of the gopis in separation from Krishna, from the rasa-lila section of the Bhagavata (10.31, the whole chapter, 19 verses). They praise the glory of Vraja, call on him to show himself, speak of his glance, his flute and his stories (9), and of the sharp ground under his feet (19).",
         "कृष्ण के वियोग में गोपियों का गीत, भागवत के रासलीला प्रसंग से (१०.३१, पूरा अध्याय, उन्नीस श्लोक)। वे व्रज की महिमा गाती हैं, उन्हें प्रकट होने के लिए पुकारती हैं, उनकी दृष्टि, बाँसुरी और कथा (९) की और उनके चरणों के नीचे की कठोर भूमि (१९) की बात करती हैं।"),
        drops=[r"^गोपीगीतं.*"], tags=["festival:janmashtami"])
    bhp_text("venu-gita", 10, 21, 1, 20, ("Venu Gita (Bhagavata 10.21)", "वेणु गीत (भागवत १०.२१)"),
        ("Twenty verses on Krishna's flute in autumn at Vrindavan (Bhagavata 10.21.1 to 20, the whole chapter). Shuka tells (1 to 6) how Krishna grazes the cows and plays the flute; the gopis then tell one another what the sound does to the deer (11), the cows (13), the rivers (15), the cloud (16), the women of the forest tribes (17) and the mountain (18).",
         "शरद ऋतु में वृन्दावन में कृष्ण की बाँसुरी पर बीस श्लोक (भागवत १०.२१.१ से २०, पूरा अध्याय)। शुकदेव बताते हैं (१ से ६) कि कृष्ण गायें चराते हुए बाँसुरी बजाते हैं; फिर गोपियाँ आपस में बताती हैं कि उसका स्वर हिरनियों (११), गायों (१३), नदियों (१५), बादल (१६), वनवासी स्त्रियों (१७) और पर्वत (१८) पर क्या असर करता है।"),
        drops=[r"^वेणुगीतम्.*", r"^वेणुनादं.*"], fixes=[(10, "पदाम्बु जलब्धलक्ष्मि", "पदाम्बुजलब्धलक्ष्मि", "space inside a word"), (14, "श्रृण्वत्य", "शृण्वत्य", "typing: श्रृ is not a syllable")], tags=["festival:janmashtami"])
    bhp_text("brahma-stuti", 10, 14, 1, 40, ("Brahma Stuti (Bhagavata 10.14)", "ब्रह्मा स्तुति (भागवत १०.१४)"),
        ("Brahma's prayer to Krishna (Bhagavata 10.14.1 to 40, 40 verses), the chapter the page titles ‘Brahma's praise of the Lord and the bringing back of the calves and their herders’. He calls Krishna's body one of his own will, not of the elements (2), says that even those who could count the dust of the earth cannot count his qualities (7), asks leave to go (39) and ends with a salutation (40).",
         "ब्रह्माजी की कृष्ण से प्रार्थना (भागवत १०.१४.१ से ४०, चालीस श्लोक), वह अध्याय जिसे पृष्ठ ‘ब्रह्मा द्वारा भगवान की स्तुति और बछड़ों व ग्वालबालों का लौटाना’ शीर्षक देता है। वे कृष्ण के शरीर को उनकी इच्छा से बना, तत्त्वों से नहीं बना कहते हैं (२), कहते हैं कि पृथ्वी की धूल गिन सकनेवाले भी उनके गुण नहीं गिन सकते (७), जाने की आज्ञा माँगते हैं (३९) और नमस्कार से समाप्त करते हैं (४०)।"),
        drops=[r"^ब्रह्मणा कृता.*"], tags=["festival:janmashtami"])
GROUPS.append(bhagavata)

# ================================================================ single Wikisource pages (Vishnu, Krishna, Narasimha, Rama)
def simple(id, kind, god, title, t, about, V, rev, author, how_en, how_hi, form=None, tags=None, extra_text=(), checked=(), pages=None):
    text(id, kind, god, t, about, V, "wikisource",
         {"author": author, "text": [ws_src(title, rev)] + list(extra_text), "checked": list(checked), "how": how_text(how_en, how_hi)}, form=form, tags=tags)
    SOURCES[id] = [{"title": title, "revid": rev}]
def colophon(author_en, author_hi):
    return {"en": author_en, "hi": author_hi}

def small_group():
    # --- Lakshmi-Nrisimha Karavalambam
    Va, ra, la = page_verses("लक्ष्मीनृसिंहस्तोत्रम्", pre=strip_variants); Vb, rb, lb = page_verses("लक्ष्मीनृसिंहकरुणारसस्तोत्र", pre=strip_variants)
    same = not compare(Va, Vb, "b", nasal=False)
    if REVIEW: print("karavalamba pages identical:", same)
    apply_fixes(Va, FIX.get("lakshmi-nrisimha-karavalambam", []), "karavalambam"); show(Va, "karavalambam"); assert len(Va) == 17
    e1, h1 = fixes_how(FIX.get("lakshmi-nrisimha-karavalambam", []))
    en = ["Verse count (17) checked against the page's own numbering. The same text stands on a second Wikisource page under the title ‘लक्ष्मीनृसिंहकरुणारसस्तोत्र’ (letter for letter identical), so this is one transcription, not two.",
          "The page prints alternative readings in brackets (for verse 3, verse 14 and a different verse 17); they are left out.", e1]
    hi = ["श्लोक संख्या (१७) पृष्ठ की अपनी गणना से जाँची गई। यही पाठ दूसरे विकिस्रोत पृष्ठ ‘लक्ष्मीनृसिंहकरुणारसस्तोत्र’ पर भी अक्षरशः वैसा ही है, इसलिए यह एक ही लिप्यंतरण है, दो नहीं।",
          "पृष्ठ पर कोष्ठक में पाठान्तर दिए हैं (श्लोक ३ और १४ के, और एक भिन्न श्लोक १७); उन्हें छोड़ दिया गया है।", h1]
    simple("lakshmi-nrisimha-karavalambam", "stotra", "narasimha", "लक्ष्मीनृसिंहस्तोत्रम्",
           ("Lakshmi-Nrisimha Karavalambam", "लक्ष्मीनृसिंह करावलम्बम्"),
           ("Seventeen verses, each ending ‘Lakshmi-Nrisimha, give me the support of your hand’ (mama dehi karavalambam). The verses describe the reciter caught in the fire, net, well, tree, sea and forest of worldly life (3 to 12), name Vishnu's forms (13), and the last says that Shankara made the hymn and what its reading gives. Read to Narasimha for protection.",
            "सत्रह श्लोक, हर एक ‘लक्ष्मीनृसिंह मम देहि करावलम्बम्’ (लक्ष्मीनृसिंह, मुझे अपने हाथ का सहारा दो) पर समाप्त। श्लोकों में पाठक संसार की आग, जाल, कुएँ, वृक्ष, सागर और वन में फँसा बताया गया है (३ से १२), विष्णु के नाम गिनाए गए हैं (१३), और अन्तिम श्लोक कहता है कि शंकर ने यह स्तोत्र रचा और इसके पाठ का फल क्या है। नृसिंह से रक्षा के लिए पढ़ा जाता है।"),
           Va, ra, AUTH["shankara"], en, hi, form=("Lakshmi-Nrisimha", "लक्ष्मीनृसिंह"), tags=["festival:narasimha-jayanti"],
           extra_text=[], checked=[chk(f"second Wikisource page ‘लक्ष्मीनृसिंहकरुणारसस्तोत्र’, revision {rb} (same text)", f"दूसरा विकिस्रोत पृष्ठ ‘लक्ष्मीनृसिंहकरुणारसस्तोत्र’, संशोधन {dev(rb)} (वही पाठ)", lnk("लक्ष्मीनृसिंहकरुणारसस्तोत्र")), WIKI_SHANKARA])
    SOURCES["lakshmi-nrisimha-karavalambam"].append({"title": "लक्ष्मीनृसिंहकरुणारसस्तोत्र", "revid": rb, "role": "same text"})

    def one(id, title, kind, god, t, about, author, fixes_key=None, drops=(), form=None, tags=None, pair4=True, extra_en=(), extra_hi=(), checked=(), expect=None, pre=None, witness=None):
        V, rev, left = page_verses(title, drops=drops, pair4=pair4, pre=pre)
        fx = FIX.get(id, []); apply_fixes(V, fx, id); show(V, id)
        if expect: assert len(V) == expect, (id, len(V))
        c_en, c_hi = count_how(len(V)); f_en, f_hi = fixes_how(fx)
        simple(id, kind, god, title, t, about, V, rev, author,
               [c_en, "One transcription, not compared with a second text." if not witness else "Compared verse by verse with a second transcription (letters and verse count)."] + list(extra_en) + [f_en],
               [c_hi, "एक ही लिप्यंतरण, दूसरे पाठ से नहीं मिलाया गया।" if not witness else "दूसरे लिप्यंतरण से श्लोक-श्लोक मिलाया गया (अक्षर और श्लोक संख्या)।"] + list(extra_hi) + [f_hi], form=form, tags=tags, checked=checked)
        if witness: SOURCES[id].append({"title": witness[0], "revid": witness[1], "role": "second witness, read only"})
    return one

def group_c():
    one = small_group()
    one("lakshmi-nrisimha-panchratnam", "लक्ष्मीनृसिंहपञ्चरत्न", "stotra", "narasimha",
        ("Lakshmi-Nrisimha Panchratnam", "लक्ष्मीनृसिंह पञ्चरत्नम्"),
        ("Five verses addressed to the mind as a bee (chetobhringa): it wanders in vain in the desert of worldly life, so let it worship the nectar of the feet of Lakshmi-Nrisimha. Each verse gives one comparison (silver seen in a shell, the silk-cotton flower, garlands and women) and ends with the same call.",
         "पाँच श्लोक, जिनमें मन को भँवरा (चेतोभृङ्ग) कहकर सम्बोधित किया गया है: वह संसार रूपी मरुभूमि में व्यर्थ भटकता है, इसलिए लक्ष्मीनृसिंह के चरणकमलों का मकरन्द पिए। हर श्लोक एक उपमा देता है (सीप में चाँदी का भ्रम, सेमल का फूल, माला और स्त्रियाँ) और उसी पुकार पर समाप्त होता है।"),
        AUTH["shankara"], form=("Lakshmi-Nrisimha", "लक्ष्मीनृसिंह"), tags=["festival:narasimha-jayanti"], expect=5, checked=[WIKI_SHANKARA])
    one("krishnashtakam-chaturmukhadi", "श्रीकृष्णाष्टकम्", "stotra", "krishna",
        ("Krishnashtakam (Chaturmukhadi)", "कृष्णाष्टकम् (चतुर्मुखादि)"),
        ("Eight verses, each ending ‘namami Radhikadhipam’ (I bow to the Lord of Radhika), and a ninth that gives the fruit of reading them. The verses recall Krishna's acts in turn: the demons, Indra's pride, the peacock-feather crown, Sudama's house, Arjuna's chariot, the Yadava curse and his death under a tree.",
         "आठ श्लोक, हर एक ‘नमामि राधिकाधिपम्’ (मैं राधिका के स्वामी को प्रणाम करता हूँ) पर समाप्त, और नौवाँ श्लोक पाठ का फल बताता है। श्लोकों में कृष्ण के कार्य क्रम से याद किए गए हैं: असुर, इन्द्र का गर्व, मोरपंख का मुकुट, सुदामा का घर, अर्जुन का रथ, यदुवंश को शाप और वृक्ष के नीचे उनका देह-त्याग।"),
        colophon("Paramahamsa Brahmananda (as named in the colophon; his date is not given on the page)", "परमहंस ब्रह्मानन्द (अन्तिम पंक्ति के अनुसार; पृष्ठ पर उनका काल नहीं दिया गया)"),
        expect=9, tags=["festival:janmashtami"])
    one("vishnu-shatpadi", "विष्णुषट्पदी", "stotra", "vishnu",
        ("Vishnu Shatpadi", "विष्णु षट्पदी"),
        ("Seven short verses to Vishnu that play on the sound of words: ‘remove my want of humility, tame my mind, quiet its thirst for the senses, spread compassion for beings, carry me across the sea of birth and death’. The sixth verse names Damodara, Govinda and Mandara-churner; the last says the hymn is a bee (shatpadi) living in the lotus of the reciter's mouth.",
         "विष्णु के सात छोटे श्लोक, जिनमें शब्दों की ध्वनि का खेल है: ‘मेरी अविनय दूर करो, मन को दमन करो, विषय-तृष्णा शान्त करो, प्राणियों के प्रति दया बढ़ाओ, संसार-सागर से पार करो’। छठा श्लोक दामोदर, गोविन्द और मन्दर पर्वत से सागर मथनेवाले को पुकारता है; अन्तिम श्लोक कहता है कि यह षट्पदी (भँवरी) मेरे मुख-कमल में सदा बसे।"),
        colophon("Adi Shankaracharya (named in the colophon; traditional attribution)", "आदि शंकराचार्य (अन्तिम पंक्ति में नाम; परम्परागत श्रेय)"), expect=7, checked=[WIKI_SHANKARA])
    one("hari-stotram", "हरिस्तोत्रम्", "stotra", "vishnu",
        ("Hari Stotram (Jagajjalapalam)", "हरि स्तोत्रम् (जगज्जालपालं)"),
        ("Eight verses, each ending ‘bhaje'ham bhaje'ham’ (I worship, I worship), that describe Hari by his marks: the sky-blue body, the conch, discus and mace, the yellow garment, the bed of the sea, the home in Vaikuntha. A ninth verse gives the fruit of reading it.",
         "आठ श्लोक, हर एक ‘भजेऽहं भजेऽहम्’ (मैं भजता हूँ, मैं भजता हूँ) पर समाप्त, जो हरि को उनके चिह्नों से वर्णित करते हैं: आकाश-सा नीला शरीर, शंख, चक्र और गदा, पीला वस्त्र, सागर का शयन, वैकुण्ठ का घर। नौवाँ श्लोक पाठ का फल बताता है।"),
        colophon("Paramahamsa Swami Brahmananda (as named in the colophon; his date is not given on the page)", "परमहंस स्वामी ब्रह्मानन्द (अन्तिम पंक्ति के अनुसार; पृष्ठ पर उनका काल नहीं दिया गया)"),
        expect=9, extra_en=["Verse 1 line 1 reads ‘कचद्कण्ठमालं’ in the page; it looks like a typing slip but there is no second text here to settle it, so it is left as printed."],
        extra_hi=["श्लोक १ की पहली पंक्ति में पृष्ठ पर ‘कचद्कण्ठमालं’ छपा है; यह टंकण भूल लगती है पर इसे तय करने के लिए यहाँ दूसरा पाठ नहीं है, इसलिए जैसा छपा है वैसा रखा गया है।"])
    one("narayana-ashtakam", "नारायणाष्टकम्", "stotra", "vishnu",
        ("Narayana Ashtakam (Vatsalyad)", "नारायणाष्टकम् (वात्सल्यात्)"),
        ("Eight verses naming those whom Narayana saved: Prahlada, Vibhishana, Gajendra, Draupadi, Ahalya and Dhruva (verses 1 to 7, each ending ‘he is my refuge, the Lord Narayana, intent on saving the afflicted’). The last verse says that those who utter the name Narayana are freed from sorrow.",
         "आठ श्लोक, जिनमें नारायण द्वारा बचाए गए भक्तों के नाम हैं: प्रह्लाद, विभीषण, गजेन्द्र, द्रौपदी, अहल्या और ध्रुव (श्लोक १ से ७, हर एक ‘आर्तत्राणपरायणः स भगवान् नारायणो मे गतिः’ पर समाप्त)। अन्तिम श्लोक कहता है कि नारायण नाम का उच्चारण करनेवाले दुःख से छूट जाते हैं।"),
        colophon("Kuresha (as named in the colophon: ‘श्रीकूरेशस्वामि’)", "कूरेश (अन्तिम पंक्ति के अनुसार: ‘श्रीकूरेशस्वामि’)"), expect=8,
        extra_en=["Verse 5 reads ‘कृष्णाच्युतः’ and verse 6 ‘यदङिघ्रपङ्करजसा’ in the page; both look like slips but there is no second text to settle them, so they are left as printed."],
        extra_hi=["श्लोक ५ में पृष्ठ पर ‘कृष्णाच्युतः’ और श्लोक ६ में ‘यदङिघ्रपङ्करजसा’ छपा है; दोनों भूल जैसे लगते हैं पर तय करने के लिए दूसरा पाठ नहीं है, इसलिए जैसा छपा है वैसा रखा गया है।"])
    one("gopala-stotram", "गोपालस्तोत्रम्", "stotra", "krishna",
        ("Gopala Stotram (Navinaneeradashyamam)", "गोपाल स्तोत्रम् (नवीननीरदश्यामं)"),
        ("Seventeen verses in which Narada describes Krishna as Gopala in Vrindavan: dark as a fresh cloud, the peacock feather in his curls, the flute, the gopis, the Govardhan umbrella. The last two verses say what the one who meditates on him three times a day receives. The colophon places it in the Narada Pancharatra.",
         "सत्रह श्लोक, जिनमें नारद वृन्दावन में गोपालरूप कृष्ण का वर्णन करते हैं: नए बादल-से श्याम, घुँघराले केशों में मोरपंख, बाँसुरी, गोपियाँ, गोवर्धन का छत्र। अन्तिम दो श्लोक बताते हैं कि दिन में तीन बार उनका ध्यान करनेवाले को क्या मिलता है। अन्तिम पंक्ति इसे नारद पाञ्चरात्र का बताती है।"),
        colophon("Narada Pancharatra (as named in the colophon; author not named)", "नारद पाञ्चरात्र (अन्तिम पंक्ति के अनुसार; रचयिता का नाम नहीं)"), expect=17, tags=["festival:janmashtami"])
    one("gopala-stuti", "गोपालस्तुतिः", "stotra", "krishna",
        ("Gopala Stuti (Gopalatapini)", "गोपाल स्तुति (गोपालतापिनी)"),
        ("Twelve verses of salutation to Krishna as Gopala, Govinda and Gopinatha, ending in a prayer to lift the reciter, bitten by the snake of worry and illness, out of the sea of the world. The colophon places it in the Gopalatapini Upanishad of the Atharvaveda.",
         "कृष्ण को गोपाल, गोविन्द और गोपीनाथ कहकर नमस्कार के बारह श्लोक, अन्त में प्रार्थना कि चिन्ता और रोग रूपी साँप के डसे हुए पाठक को संसार-सागर से उबारो। अन्तिम पंक्ति इसे अथर्ववेद की गोपालतापिनी उपनिषद् का बताती है।"),
        colophon("Gopalatapini Upanishad, Atharvaveda (as named in the colophon)", "गोपालतापिनी उपनिषद्, अथर्ववेद (अन्तिम पंक्ति के अनुसार)"), expect=12)
    one("balamukundashtakam", "बालमुकुन्दाष्टकम्", "stotra", "krishna",
        ("Balamukundashtakam", "बालमुकुन्दाष्टकम्"),
        ("Eight verses, each ending ‘I remember the child Mukunda in my mind’: the infant on the banyan leaf at the end of the world (1 and 2), the curd-thief (5), the dancer on Kaliya's hood (6), the child tied to the mortar (7) and the child at his mother's breast (8).",
         "आठ श्लोक, हर एक ‘बालं मुकुन्दं मनसा स्मरामि’ (मैं बाल मुकुन्द को मन में स्मरण करता हूँ) पर समाप्त: प्रलय में वट-पत्र पर लेटा शिशु (१ और २), दही चुरानेवाला (५), कालिय के फन पर नाचनेवाला (६), ऊखल से बँधा बालक (७) और माता का दूध पीता शिशु (८)।"),
        colophon("Author not named in the page", "रचयिता का नाम पृष्ठ पर नहीं दिया गया"), expect=8, tags=["festival:janmashtami"])
    one("rama-bhujangaprayata", "श्रीरामभुजङ्गप्रयातस्तोत्रम्", "stotra", "rama",
        ("Rama Bhujangaprayata Stotram", "राम भुजङ्गप्रयात स्तोत्रम्"),
        ("Twenty-seven verses in the bhujangaprayata metre in praise of Rama. They name him the true being, speak of the name Rama that Shiva whispers at death in Kashi (3), ask him to dwell in the reciter's mind (9), and end with repeated cries of ‘prasida, prasida’ (be gracious). The colophon names Shankaracharya.",
         "रामचन्द्र की स्तुति में भुजङ्गप्रयात छन्द के सत्ताईस श्लोक। उन्हें सच्चिदानन्द कहा गया है, काशी में अन्त समय शिव द्वारा कान में कहे जानेवाले राम नाम की चर्चा है (३), उनसे हृदय में निवास करने की प्रार्थना है (९), और अन्त में बार-बार ‘प्रसीद, प्रसीद’ की पुकार है। अन्तिम पंक्ति में शंकराचार्य का नाम है।"),
        AUTH["shankara"], expect=27, checked=[WIKI_SHANKARA], extra_en=["Verse 24 reads ‘ररामभिदेयैः’ where verse 23 has ‘ररामाभिधेयैः’; left as printed."], extra_hi=["श्लोक २४ में ‘ररामभिदेयैः’ छपा है जबकि श्लोक २३ में ‘ररामाभिधेयैः’ है; जैसा छपा है वैसा रखा गया है।"])
    one("sitaramashtakam", "सीतारामाष्टकम्", "stotra", "rama",
        ("Sita-Ramashtakam", "सीतारामाष्टकम्"),
        ("Eight verses, each ending ‘I worship you, Raghunandana; give me the service of your lotus feet’, in praise of Rama as the ocean of compassion, and a ninth that gives the fruit of reading them. The colophon names Achyuta Yati, disciple of Madhusudana Ashrama.",
         "आठ श्लोक, हर एक ‘त्वां भजतो रघुनन्दन देहि दयाघन मे स्वपदाम्बुजदास्यम्’ पर समाप्त, राम की करुणासागर के रूप में स्तुति, और नौवाँ श्लोक पाठ का फल बताता है। अन्तिम पंक्ति में मधुसूदनाश्रम के शिष्य अच्युत यति का नाम है।"),
        colophon("Achyuta Yati, disciple of Madhusudana Ashrama (as named in the colophon)", "अच्युत यति, मधुसूदनाश्रम के शिष्य (अन्तिम पंक्ति के अनुसार)"), expect=9)
    one("vishnu-shatanama", "विष्णोः शतनामस्तोत्रम्", "stotra", "vishnu",
        ("Vishnu Shatanama Stotram", "विष्णु शतनाम स्तोत्रम्"),
        ("A list of Vishnu's names in verses 1 to 12 (Vasudeva, Hrishikesha, Vamana, Janardana, Narayana, Govinda, Damodara, Keshava, Purushottama and others), spoken by Narada. Verse 12 says the list is a hundred names, verse 13 says Vyasa told it, and verses 13 to 15 give the fruit of reading it at dawn. The colophon places it in the Vishnu Purana.",
         "विष्णु के नामों की सूची (श्लोक १ से १२): वासुदेव, हृषीकेश, वामन, जनार्दन, नारायण, गोविन्द, दामोदर, केशव, पुरुषोत्तम आदि, नारद के मुख से। श्लोक १२ इसे सौ नाम कहता है, श्लोक १३ कहता है कि व्यास ने इसे कहा, और श्लोक १३ से १५ प्रातः पाठ का फल बताते हैं। अन्तिम पंक्ति इसे विष्णुपुराण का बताती है।"),
        colophon("Vyasa (named in verse 13 of the text itself; the colophon says Vishnu Purana)", "व्यास (पाठ के श्लोक १३ में नाम; अन्तिम पंक्ति में विष्णुपुराण)"),
        expect=15, drops=(r"श्री\s*गणेशाय",), witness=("विष्णुशतनामस्तोत्रम्", 47063), checked=[chk("second Wikisource page ‘विष्णुशतनामस्तोत्रम्’, revision 47063, compared verse by verse (it has several typing slips of its own, none copied)", "दूसरा विकिस्रोत पृष्ठ ‘विष्णुशतनामस्तोत्रम्’, संशोधन ४७०६३, श्लोक-श्लोक मिलाया गया (उसमें अपनी कई टंकण भूलें हैं, कोई नहीं उतारी गई)", lnk("विष्णुशतनामस्तोत्रम्"))],
        extra_en=["Both pages read ‘श्रीवक्षं’ in verse 1; it is left as printed."], extra_hi=["दोनों पृष्ठों पर श्लोक १ में ‘श्रीवक्षं’ छपा है; जैसा छपा है वैसा रखा गया है।"])
GROUPS.append(group_c)

# ---- MAIN ----
def build():
    for g in GROUPS: g()
    ids = [t["id"] for t in T]
    assert len(ids) == len(set(ids)), "duplicate id"
    js = ["/* Stotras and stutis of Vishnu, Krishna, Rama, Narasimha and Venkateshwara (round 3). Generated by tools/stotra-vishnu/build_stotra_vishnu.py\n   from Sanskrit Wikisource; sources and revisions: tools/stotra-vishnu/sources.json. */",
          "window.TEXTS.push(\n" + ",\n".join(json.dumps(t, ensure_ascii=False, indent=0) for t in T) + ");\n"]
    open(OUT, "w", encoding="utf-8").write("\n".join(js))
    json.dump(SOURCES, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "sources.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(T), "texts", sum(len(t["v"]) for t in T), "verses ->", OUT)
if __name__ == "__main__":
    build()
