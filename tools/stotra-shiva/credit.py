"""Builds the bilingual `credit` records. All Hindi strings are Devanagari only (numbers through dev())."""
from core import dev, rec, bsr_pages
import core

LIC_WS = "CC BY-SA 4.0 (transcription); the underlying work is public domain"
def wsurl(title): return "https://sa.wikisource.org/wiki/" + title.replace(" ", "_")

def ws_src(title, hi=None):
    r = rec(title)
    return {"en": "Sanskrit Wikisource, ‘%s’, revision %s" % (title, r["revid"]),
            "hi": "संस्कृत विकिस्रोत, ‘%s’, संशोधन %s" % (hi or title, dev(r["revid"])), "url": wsurl(title), "lic": LIC_WS}
def bsr_src(a, b, stub):
    r = rec(stub); pg = bsr_pages(a, b); lv = sorted({p["q"] for p in pg})
    lvl_en = "validated (level 4)" if lv == [4] else ("proofread (level 3)" if lv == [3] else "proofread, levels %s" % "/".join(map(str, lv)))
    lvl_hi = "सत्यापित (स्तर ४)" if lv == [4] else ("एक बार जाँचा गया (स्तर ३)" if lv == [3] else "जाँचे गए (स्तर %s)" % "/".join(map(dev, lv)))
    page1 = core.BSR + dev(a)
    pages_en = "page %d" % a if a == b else "pages %d to %d" % (a, b)
    pages_hi = "पृष्ठ %s" % dev(a) if a == b else "पृष्ठ %s से %s" % (dev(a), dev(b))
    return {"en": "Sanskrit Wikisource, Page namespace: ‘बृहत्स्तोत्ररत्नाकरः (प्रथमः भागः)’ scan, %s, %s; read through the page ‘%s’ (revision %s)" % (pages_en, lvl_en, stub, r["revid"]),
            "hi": "संस्कृत विकिस्रोत, पृष्ठ-नामस्थान: ‘बृहत्स्तोत्ररत्नाकरः (प्रथमः भागः)’ का स्कैन, %s, %s; ‘%s’ पृष्ठ (संशोधन %s) के माध्यम से" % (pages_hi, lvl_hi, stub, dev(r["revid"])),
            "url": "https://sa.wikisource.org/wiki/" + page1.replace(" ", "_"), "lic": LIC_WS}
BSR_EDITION = {"en": "Brihat Stotra Ratnakara, part 1, ed. Ramaswami Sastri (Vavilla Press, Madras, 1953), as given on the Wikisource Index page",
               "hi": "बृहत्स्तोत्ररत्नाकर, भाग १, सम्पादक रामस्वामी शास्त्री (वाविल्ला मुद्रणालय, मद्रास, १९५३), जैसा विकिस्रोत के अनुक्रमणिका पृष्ठ पर दिया है"}
def chk(en, hi, url): return {"en": en, "hi": hi, "url": url}

def fixlist(fixes, lang):
    items = []
    for f in fixes:
        n, a, b = f[0], f[1], f[2]
        a = a.replace("\n", " / "); b = b.replace("\n", " / ")
        if n == "*": items.append(("everywhere: ‘%s’ → ‘%s’" % (a, b)) if lang == "en" else ("सब जगह: ‘%s’ → ‘%s’" % (a, b)))
        else: items.append(("v%s: ‘%s’ → ‘%s’" % (n, a, b)) if lang == "en" else ("श्लोक %s: ‘%s’ → ‘%s’" % (dev(n), a, b)))
    return "; ".join(items)

def make_how(n, anomalies, fixes, norm, level, compared=None, extra_en="", extra_hi="", count_basis=None):
    """level: 'single' or 'two'; compared = (en, hi) description of the comparison"""
    en = []; hi = []
    if level == "single":
        en.append("Single source, verse count checked: %d verses%s." % (n, " (%s)" % count_basis[0] if count_basis else ", as numbered in the source"))
        hi.append("एक ही स्रोत; श्लोक-संख्या जाँची गई: %s श्लोक%s।" % (dev(n), " (%s)" % count_basis[1] if count_basis else ", जैसा स्रोत में गिना गया है"))
    else:
        en.append("%d verses, as numbered in the source." % n); hi.append("%s श्लोक, जैसा स्रोत में गिना गया है।" % dev(n))
    if compared: en.append(compared[0]); hi.append(compared[1])
    if anomalies:
        en.append("The source's own numbering is irregular (%s); verses here are counted in order." % ", ".join("%d is numbered %d" % (i, k) for i, k in anomalies[:3]) + ("..." if len(anomalies) > 3 else ""))
        hi.append("स्रोत की अपनी संख्या में गड़बड़ी है (%s); यहाँ श्लोक क्रम से गिने गए हैं।" % ", ".join("%s की जगह %s" % (dev(i), dev(k)) for i, k in anomalies[:3]) + ("..." if len(anomalies) > 3 else ""))
    if fixes:
        en.append("Corrections (certain slips only; everything else is as the source reads): " + fixlist(fixes, "en") + ".")
        hi.append("सुधार (केवल निश्चित भूलें; शेष पाठ स्रोत के अनुसार): " + fixlist(fixes, "hi") + "।")
    else:
        en.append("No corrections were made; the text is as the source reads."); hi.append("कोई सुधार नहीं किया गया; पाठ स्रोत के अनुसार है।")
    ne, nh = [], []
    if norm.get("colon"): ne.append("ASCII colons used as visarga were written ः (%d)" % norm["colon"]); nh.append("विसर्ग की जगह लिखे गए सादे कोलन ः में बदले गए (%s)" % dev(norm["colon"]))
    if norm.get("avagraha"): ne.append("Latin ‘s’ or ‘%%’ standing for avagraha were written ऽ (%d)" % norm["avagraha"]); nh.append("अवग्रह की जगह लिखे गए लैटिन अक्षर या चिह्न ऽ में बदले गए (%s)" % dev(norm["avagraha"]))
    if ne: en.append("Typing conventions normalised: " + "; ".join(ne) + "."); hi.append("लिखावट की एकरूपता: " + "; ".join(nh) + "।")
    if extra_en: en.append(extra_en); hi.append(extra_hi)
    if level == "single":
        en.append("Not compared with a second witness."); hi.append("किसी दूसरी प्रति से मिलान नहीं किया गया।")
    return {"en": " ".join(en), "hi": " ".join(hi)}

def credit(author, texts, fixes=(), checked=(), level="single", compared=None, extra=("", ""), edition=None, count_basis=None):
    def f(n, anomalies, norm):
        c = {"author": author, "text": list(texts), "checked": list(checked),
             "how": make_how(n, anomalies, fixes, norm, level, compared, extra[0], extra[1], count_basis)}
        if edition: c["edition"] = edition
        return c
    return f

def as_checked(d): return {"en": d["en"], "hi": d["hi"], "url": d["url"]}
