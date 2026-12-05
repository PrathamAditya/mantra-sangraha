"""Clean F. S. Growse's English translation of Sundarkand (Book V, 'The Beautiful') from two archive.org OCR texts.
Base: sixth edition, Allahabad: Ram Narain Lal, 1914 (archive.org rmyanaoftuls00tulauoft, _djvu.txt).
Check: first edition, Allahabad 1883 (archive.org in.ernet.dli.2015.43864, _djvu.txt). Growse died in 1893; both are public domain.
The two editions have the same wording in Book V; OCR damage in the 1914 text is repaired with the fix list (growse_fixes.py),
looked up in the 1883 OCR where the 1914 reading was unclear, then the whole text was read through by hand. Footnotes, page headers and printer's marks are dropped; accents on proper names
(Rámá, Hanumán) are written without diacritics. Output: JSON {"sloka":[3 paragraphs], "groups":{doha number:
{"chaupai": text, "chhand": [texts], "doha": text}}, "colophon": text}.
Usage: python3 -I growse_clean.py <1914 djvu.txt> <1883 djvu.txt> <out.json> [manual_fixes.py]"""
import re, sys, json, difflib

def book5(path, start_pat, end_pat):
    L = open(path, encoding="utf-8", errors="replace").read().split("\n")
    s = next(i for i, l in enumerate(L) if re.match(start_pat, l.strip()))
    e = next(i for i, l in enumerate(L) if i > s and re.match(end_pat, l.strip()))
    return L[s + 1:e]

MARK = re.compile(r"^\W{0,3}(?P<k>Sanskrit\s+Invocation|[CG][hl]?[ilau]{1,3}[un]?p?[dai][iu]?|Do[hl][bdai]{0,2}[a-z]?|[CG]hh?[aiu]nd|Sor[a-z]*)\W{0,3}\s*(?P<n>[\dA-Za-z^]{0,3})\W*\s*$")
def kind_of(k):
    k = k.lower()
    if k.startswith("sanskrit"): return "sloka"
    if k.startswith("do"): return "doha"
    if k.startswith(("chh", "ghh")) or re.match(r"^[cg]hh?[aiu]nd$", k): return "chhand"
    if k.startswith("sor"): return "sortha"
    return "chaupai"

# marker lines damaged by OCR in the 1914 text (exact line -> marker)
MARKER_FIX = {"Doha  5/": "Doha 5.", "Dohd  10.       I  \\": "Doha 10.", "DohdU,": "Doha 11.", "Dohd  16.        \\  T": "Doha 16.",
              "Ghhand  1--2.": "Chhand 1.", "Doha  35.      ^  ^": "Doha 35.", "Vohd  37.": "Doha 37.", "DohdAQ.": "Doha 46.",
              "Doha  ^9.        i^l'   ^": "Doha 49.", "Ghhind  8.": "Chhand 8."}
def strip_furniture(lines):
    out, skip = [], False
    lines = [MARKER_FIX.get(l.strip(), l) for l in lines]
    for i, l in enumerate(lines):
        t = l.strip()
        if skip:
            if not t: skip = False
            continue
        if re.match(r"^(\d+\s+)?THE\s+BE[A-Z]{3,8}[.,]?\s*(\d+)?$", t) or re.match(r"^BOOK\s+V\.?$", t): continue
        if re.match(r"^[A-Z]?-?\d+(-\d+)?$", t) or re.match(r"^\d{3}$", t): continue
        prev = lines[i - 1].strip() if i else ""
        if re.match(r"^[1-4*]\s+[A-Z][a-z]", t) and not prev:      # footnote block
            skip = True; continue
        out.append(l)
    return out

def segments(lines):
    segs, cur = [], None
    for l in lines:
        t = l.strip()
        m = MARK.match(t) if len(t) < 32 else None
        if m:
            cur = {"k": kind_of(m.group("k")), "n": m.group("n"), "lines": []}; segs.append(cur); continue
        if cur is None: continue
        cur["lines"].append(t)
    for s in segs:
        txt = ""
        for t in s["lines"]:
            if not t: txt += "\n"; continue
            if txt.endswith("-") and t[:1].islower(): txt = txt[:-1] + t
            else: txt += (" " if txt and not txt.endswith("\n") else "") + t
        s["text"] = re.sub(r"[ \t]+", " ", txt).strip()
    return segs

# accented proper names as the OCR renders them -> plain spelling (Growse's own forms, without diacritics)
NAMES = [
 (r"\bR(?:d|\^|4|ji|»i|n|<i|i|6|t|ai|ii|i\^|&)ma(?=\b|'|’)", "Rama"), (r"\bRami's", "Rama's"),
 (r"\b(?:Rd|RA|R\^|Ri|Ba|R6|R4|R&|Rdl)va[nu](?=\b|'|’)", "Ravan"),
 (r"\b(?:Hanum(?:d|A|\^|4)n|Hanuraan|llanumdn|Elanum\^n)(?=\b|'|’)", "Hanuman"),
 (r"\bLank(?:d|ii|fi|i)(?=\b|'|’)", "Lanka"), (r"\bS(?:f|l)ta\b", "Sita"), (r"\bVibh(?:f|l)shan\b", "Vibhishan"),
 (r"\bBr(?:d|ji)hma(?=\b|'|’)", "Brahma"), (r"\b(?:Brdhman|Bn\\hman|Br\^hman)(s?)\b", r"Brahman\1"),
 (r"\bJ(?:d|\^|A)naki\b", "Janaki"), (r"\bUmd\b", "Uma"), (r"\bPur\^nas\b", "Puranas"), (r"\bNdgas\b", "Nagas"),
 (r"\bRagh(?:und|nnd|un\^)th\b", "Raghunath"), (r"\bRaghur(?:di|iii)\b", "Raghurai"), (r"\bRaghu-riiya\b", "Raghu-raya"),
 (r"\bJ\^mbav(?:A|d)n\b", "Jambavan"), (r"\b(?:J\^|Jd)mavant\b", "Jamavant"), (r"\bMain\^ka\b", "Mainaka"), (r"\bSuras(?:d|\^)", "Surasa"),
 (r"\bTulsi (?:D\^s|Dds)\b", "Tulsi Das"), (r"\bTrijat(?:i|A)\b", "Trijata"), (r"\btoTrijata\b", "to Trijata"), (r"\bR\^mchandra", "Ramchandra"),
 (r"\bKhar\^ri\b", "Kharari"), (r"\bNdrad\b", "Narad"), (r"\bGar(?:A|d)r\b", "Garur"), (r"\bMeghn\^d\b", "Meghnad"), (r"\bDiishan\b", "Dushan"),
 (r"\b8ahasra-bhuj\b", "Sahasra-bhuj"), (r"\bSeshn(?:i|\^)g", "Seshnag"), (r"\bSdrad\b", "Sarad"), (r"\bBhav(?:d|6|\^|fi)ni\b", "Bhavani"),
 (r"\bM(?:\^|A)lyav(?:d|\^)n\b", "Malyavan"), (r"\bK\^madeva\b", "Kamadeva"), (r"\bAgastyds\b", "Agastya's"), (r"\bRahu-ndyak\b", "Raghu-nayak"),
 (r"\bSugrfva\b", "Sugriva"), (r"\bLakshma's\b", "Lakshman's"), (r"\bKosaU\b", "Kosala"), (r"\bR\^ghu\b", "Raghu"), (r"\bVibhi- ?shan\b", "Vibhishan"),
]
def apply_fixes(t, fixes):
    t = re.sub(r"\s+", " ", t).strip()
    for pat, rep in NAMES: t = re.sub(pat, rep, t)
    done = set()
    for i, (a, b) in enumerate(fixes):              # pass 1: fixes written against the raw OCR
        if a in t: t = t.replace(a, b); done.add(i)
    t = re.sub(r"(?<=\s)(?:[\\^•♦/|]+|\W*\^\W*)(?=\s)", " ", " " + t + " ")   # printer's marks / OCR junk tokens
    t = re.sub(r"(?<=[a-z,;.!?:])[\^]+", "", t)
    t = re.sub(r"\s+", " ", t).strip()
    for pat, rep in NAMES: t = re.sub(pat, rep, t)
    for i, (a, b) in enumerate(fixes):              # pass 2: fixes written against the text after junk removal
        if i not in done: t = t.replace(a, b)
    # quotes and spacing: the OCR leaves a space inside quotes and before punctuation
    t = re.sub(r'([?!])\s+"', r'\1"', t)            # the OCR puts a space before ? and ! and before the closing quote after them
    t = re.sub(r'(^|[\s(—])["“]\s*(?=[A-Za-z])', lambda m: m.group(1) + "“", t)
    t = re.sub(r"(^|[\s(—])['‘]\s*(?=[A-Za-z])", lambda m: m.group(1) + "‘", t)
    t = re.sub(r'\s*["”](?=\s|$|\)|,)', "”", t)
    t = re.sub(r"(?<=[.,!?;:])\s*'(?=\s|$|\))", "’", t)
    t = re.sub(r"(?<=\w)'(?=\w)", "’", t)
    t = re.sub(r"\s+([;:,.!?])", r"\1", t)
    t = re.sub(r"([;:])(?=[A-Za-z“‘])", r"\1 ", t)
    return t

if __name__ == "__main__":
    base = segments(strip_furniture(book5(sys.argv[1], r"^BOOK\s+V\.$", r"^BOOK\s+VI\.?$")))
    fixes = []
    if len(sys.argv) > 4:
        ns = {}; exec(open(sys.argv[4], encoding="utf-8").read(), ns); fixes = ns["FIXES"]
    for s in base: s["clean"] = apply_fixes(s["text"], fixes)
    json.dump([{k: s[k] for k in ("k", "n", "clean")} for s in base], open(sys.argv[3], "w"), ensure_ascii=False, indent=1)
    print(len(base), "segments", file=sys.stderr)
