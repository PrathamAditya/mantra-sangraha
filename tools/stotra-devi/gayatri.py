"""Gayatri Sahasranama (Devi Bhagavata Purana 12.6): two Wikisource transcriptions."""
import re, difflib
from lib import *
TA = "गायत्रीसहस्रनामस्तोत्रम् (देवीभागवतम्)"
TB = "श्रीगायत्रीसहस्रनामस्तोत्रम्"

def parse(title):
    d = page(title); t = d["wikitext"]
    t = re.sub(r"</?poem>|\[\[वर्गः[^\]]*\]\]|<[^>]+>", "", t)
    t = re.sub(r"\.\.\s*([०-९]+)\s*\.\.", r"॥ \1॥", t)            # the second page writes the danda as a full stop
    t = re.sub(r"(?<=\S) ?\.(?=\s|$)", " ।", t)
    parts = re.split(r"॥\s*([०-९]+)\s*॥", t)
    V = {}
    for k in range(0, len(parts) - 1, 2):
        body, n = parts[k], int(parts[k + 1].translate(D2A))
        lines, sp = [], None
        for l in body.split("\n"):
            l = clean_line(l)
            if not l: continue
            m = re.match(r"^(.*?उवाच)\s*[-–]?$", l)
            if m and len(l) < 30: sp = m.group(1).strip(); continue
            if l.startswith("ध्यानम्"): l = re.sub(r"^ध्यानम्\s*[-–]?\s*", "", l)
            if not l or l.startswith("इति श्री") and n > 165: continue
            lines.append(l)
        V[n] = {"lines": lines, "sp": sp, "raw": body}
    return V, d["revid"]


def gayatri():
    A, ra = parse(TA); B, rb = parse(TB)
    assert sorted(A) == list(range(1, 166)) and sorted(B) == list(range(1, 166))
    def key(V, n): return skel(iast(re.sub(r"[।॥\s\-]", "", "".join(V[n]["lines"]))))
    differ = [n for n in sorted(A) if key(A, n) != key(B, n)]
    V = []
    for n in range(1, 166):
        a = A[n]; lines = list(a["lines"])
        if n == 9:      # the dhyana: the page breaks the two long lines in six
            lines = ["रक्तश्वेतहिरण्यनीलधवलैर्युक्ता त्रिनेत्रोज्ज्वलां रक्तां रक्तनवस्रजं मणिगणैर्युक्तां कुमारीमिमाम्",
                     "गायत्रीं कमलासनां करतलव्यानद्धकुण्डाम्बुजां पद्माक्षी च वरस्रजं च दधतीं हंसाधिरूढां भजे"]
        v = {"k": "shloka", "x": fmt(lines), "n": n}
        if n == 1: v["sp"] = a["sp"]
        if n == 5: v["sp"] = "श्रीनारायण उवाच"
        if n == 9: v["k"] = "dhyana"; v["h"] = {"en": "Dhyana", "hi": "ध्यान"}
        if n == 10: v["h"] = {"en": "The names", "hi": "नाम"}
        if n == 156: v["h"] = {"en": "Closing and the fruit of reading", "hi": "समापन और पाठ का फल"}; v["k"] = "phala"
        if n > 156: v["k"] = "phala"
        V.append(v)
    V[158 - 1]["x"] = V[158 - 1]["x"]       # left as the pages have it
    log = fix(V, [(159, "भूसु राय", "भूसुराय")], "gayatri")
    return V, ra, rb, differ, log
