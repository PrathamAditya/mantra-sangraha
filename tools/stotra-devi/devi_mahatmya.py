"""Devi Mahatmya (Durga Saptashati), thirteen chapters = Markandeya Purana 81-93, from Sanskrit Wikisource."""
import re
from lib import *

PAGES = ["मार्कण्डेयपुराणम्/अध्यायः ०८१-०८५", "मार्कण्डेयपुराणम्/अध्यायः ०८६-०९०", "मार्कण्डेयपुराणम्/अध्यायः ९१-९३"]
SPFIX = {"ऋषिरूवाच": "ऋषिरुवाच", "ऋषीरुवाच": "ऋषिरुवाच", "राजौवाच": "राजोवाच"}     # typing slips in the speaker lines
SPEAKER = re.compile(r"^(?:;\s*)?([^\s।॥]+(?:\s[^\s।॥]+)?\s*(?:उवाच|ऊचुः|उवाचेति))\s*[।॥]?$")

def chapters():
    """returns {chapter 81..93: (verses, colophon, revid)} verses = [{"k","x","sp"?}] with the page's own number n in v["n"]"""
    out = {}
    for tp in PAGES:
        d = page(tp); t = d["wikitext"]; t = t[t.index("}}") + 2:]      # drop the {{header}}
        t = re.sub(r"<span[^>]*>|</span>|'''|''|</?poem>", "", t)
        # editors' notes on the page (not part of the text): <ref>..</ref>, {{टिप्पणी ..}}, picture lines, empty headings
        t = re.sub(r"<ref>.*?</ref>", "", t, flags=re.S)
        t = re.sub(r"\{\{.*?\}\}", "", t, flags=re.S)
        t = re.sub(r"\[\[File:[^\n]*\]\]\s*[।॥]?", "", t)
        t = re.sub(r"^==\s*==\s*[।॥]?\s*$", "", t, flags=re.M)
        # split into chapters at the colophon 'इति श्रीमार्कण्डेय...अध्यायः'
        pos = 0
        for m in re.finditer(r"^इति श्रीमार्कण्डेय[^\n]*$", t, re.M):
            seg = t[pos:m.start()]; colo = m.group(0).strip(); pos = m.end()
            ch = None
            nums = re.findall(r"॥\s*([८९][०-९])\s*\.\s*([०-९]+)\s*॥", seg)
            ch = int(nums[0][0].translate(D2A))
            out[ch] = (parse(seg, ch), colo, d["revid"])
    return out

def parse(seg, ch):
    seg = re.sub(r"^\s*\d+\(\d+\)\s*$", "", seg, flags=re.M)
    parts = re.split(r"॥\s*" + devnum(ch) + r"\s*\.\s*([०-९]+)\s*॥", seg)
    V = []; carry_sp = None
    for k in range(0, len(parts) - 1, 2):
        body, n = parts[k], int(parts[k + 1].translate(D2A))
        lines, sp = [], None
        for l in body.split("\n"):
            l = clean_line(l).lstrip("; ").strip()
            if not l: continue
            if re.search(r"(?:वाच|ऊचुः)\s*[।॥]?$", l) and len(l) < 40 and "।" not in l[:-1]:
                sp = re.sub(r"\s*[।॥]$", "", l); continue
            if re.match(r"^[०-९]+\s*[।॥]*$", l) or re.search(r"[ाऽ]ध्यायः\s*-?\s*[०-९]+\s*[।॥]?\s*$", l) or l.startswith("देवीमाहात्म्यम्"): continue
            lines.append(l)
        # a chapter heading that runs into the first verse line is dropped above; 87.1 carries it on its own first line
        v = {"k": "shloka", "x": fmt(lines), "n": n}
        if sp: v["sp"] = SPFIX.get(sp, sp)
        V.append(v)
    return V
