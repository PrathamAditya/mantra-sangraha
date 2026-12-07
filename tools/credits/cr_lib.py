"""Helpers for credits_spec.py: bilingual source records and sentence builders (English + Devanagari Hindi)."""
import urllib.parse

DIG = str.maketrans("0123456789", "०१२३४५६७८९")
def dn(n): return str(n).translate(DIG)

DATE_EN, DATE_HI = "7 December 2026", "७ दिसम्बर २०२६"
LIC_WS = "CC BY-SA 4.0 (transcription); the work is public domain"

WIKI = {"sa": ("Sanskrit Wikisource", "संस्कृत विकिस्रोत", "sa.wikisource.org"),
        "hi": ("Hindi Wikisource", "हिन्दी विकिस्रोत", "hi.wikisource.org"),
        "en": ("English Wikisource", "अंग्रेज़ी विकिस्रोत", "en.wikisource.org")}

def wurl(wiki, title):
    return "https://%s/wiki/%s" % (WIKI[wiki][2], urllib.parse.quote(title.replace(" ", "_"), safe="/:"))

def ws(title, rev, wiki="sa", lic=LIC_WS, note=None):
    """one Wikisource page copied from; note = (en, hi) appended after the revision"""
    en = "%s, ‘%s’, revision %s" % (WIKI[wiki][0], title, rev)
    hi = "%s, ‘%s’, संशोधन %s" % (WIKI[wiki][1], title.translate(DIG), dn(rev))
    if note: en += "; " + note[0]; hi += "; " + note[1]
    return {"en": en, "hi": hi, "url": wurl(wiki, title), "lic": lic}

def chk(en, hi, url=None):
    d = {"en": en, "hi": hi}
    if url: d["url"] = url
    return d

def author(en, hi): return {"en": en, "hi": hi}

# ---- standard sentences ------------------------------------------------------------------------------------------
POP = ({"en": "Popular traditional version, typed in an earlier session; where it came from was not recorded (no free source is known for this wording)",
        "hi": "प्रचलित पारम्परिक रूप, पहले के कार्य-सत्र में टंकित; यह कहाँ से लिया गया, दर्ज नहीं है (इस पाठ का कोई मुक्त स्रोत ज्ञात नहीं)",
        "lic": "unknown"})

def cmp_how(rev, core, tail=None, first_copy=True):
    """core / tail are (en, hi) pairs. Standard frame for a text copied from a Wikisource page and re-compared on DATE."""
    en = "Compared on %s with revision %s of the page (the current revision that day). %s." % (DATE_EN, rev, core[0])
    hi = "%s को पृष्ठ के संशोधन %s (उस दिन का वर्तमान संशोधन) से मिलाया गया। %s।" % (DATE_HI, dn(rev), core[1])
    if first_copy:
        en += " The text was copied from this page in an earlier session and typo-corrected then (the corrections are listed in the build scripts under tools/); the revision copied then was not recorded."
        hi += " पाठ पहले के कार्य-सत्र में इसी पृष्ठ से लिया गया और तब टंकण की भूलें सुधारी गईं (सुधार निर्माण-स्क्रिप्टों में दर्ज हैं); तब कौन-सा संशोधन लिया गया, यह दर्ज नहीं किया गया।"
    else:
        en += " The page was used only for comparison: the site's wording is a popular version whose source was not recorded, so the page is not named as its source."
        hi += " पृष्ठ केवल मिलान के लिए देखा गया: साइट का पाठ प्रचलित रूप है जिसका स्रोत दर्ज नहीं है, इसलिए पृष्ठ को उसका स्रोत नहीं कहा गया।"
    if tail: en += " " + tail[0]; hi += " " + tail[1]
    en += " Not checked against a printed edition."
    hi += " छपे संस्करण से नहीं मिलाया गया।"
    return {"en": en, "hi": hi}

def spelling(n):
    return ("%d spelling differences (vowel length, nasal or anusvara, conjunct, visarga)" % n,
            "%s वर्तनी-भेद (ह्रस्व-दीर्घ, अनुस्वार या पञ्चमाक्षर, संयुक्ताक्षर, विसर्ग)" % dn(n))

NO_DIFF = ("The verses match the page word for word when spelling is ignored; the page's title and closing (colophon) lines are not on the site",
           "श्लोक वर्तनी को छोड़कर पृष्ठ से शब्दशः मिलते हैं; पृष्ठ की शीर्षक और समापन (पुष्पिका) की पंक्तियाँ साइट पर नहीं हैं")
