"""Lalita Sahasranama: names from Sanskrit Wikisource 'श्रीललितासहस्रनामस्तोत्रम्' (A, numbered, with nyasa and dhyana),
compared with 'श्री ललितासहस्रनामस्तोत्रम्' (B, a second transcription, many typing slips) and with the verse lines of
Bhaskararaya's Saubhagyabhaskara edition on Wikisource (C), whose commentary is NOT copied. Phalashruti: C only."""
import re, unicodedata, difflib
from lib import *

TA = "श्रीललितासहस्रनामस्तोत्रम्"
TB = "श्री ललितासहस्रनामस्तोत्रम्"
TC = "श्रीललितासहस्रनामस्तोत्रम् (सौभाग्यभास्करव्याख्यासहितम्)"

def norm(s):
    s = unicodedata.normalize("NFC", s)
    return re.sub(r"[\s।॥|\-–ऽ\.]|<br\s*/?>|[०-९]", "", s)

def nas(s):   # nasal spelling: anusvara vs class nasal, for comparison only
    return re.sub(r"[ङञणन]्(?=[कखगघचछजझटठडढतथदधपफबभ])", "ं", s)

MATRA = {"अ": "", "आ": "ा", "इ": "ि", "ई": "ी", "उ": "ु", "ऊ": "ू", "ऋ": "ृ", "ए": "े", "ऐ": "ै", "ओ": "ो", "औ": "ौ"}

def join_split_sandhi(x, log):
    """A writes 'मूलप्रकृतिर् अव्यक्ता' (sandhi shown with a space); the other witnesses and the printed edition join it."""
    def rep(m):
        a, b = m.group(1), m.group(2)
        out = a + MATRA[b] if b in MATRA else a + "्" + b
        log.append((m.group(0), out)); return out
    return re.sub(r"([रस])् ([अ-औ]|[क-ह])", lambda m: rep(m) if (m.group(2) in MATRA and m.group(1) == "र") or m.group(2) not in MATRA else m.group(0), x)

def lalita(C_pages=None):
    a = page(TA); b = page(TB); c = page(TC)
    # ---- A: numbered verses
    t = a["wikitext"]; t = t[t.index("ॐ श्रीमाता"):]; body = t[:t.index("</poem>")].replace("<br>", "")
    vs, buf = [], ""
    for line in body.split("\n"):
        buf += line + "\n"
        m = re.search(r"॥\s*([०-९]+)\s*॥", line)
        if m:
            vs.append((int(m.group(1).translate(D2A)), buf)); buf = ""
    assert [n for n, _ in vs] == list(range(1, 183)), "A verse numbers"
    variants = []
    V = []
    split_log = []
    for n, raw in vs:
        raw = re.sub(r"॥\s*[०-९]+\s*॥\s*ओर्\s*\S+(\s\S+)?", "", raw)       # number + alternate-reading note ("ओर् X")
        raw = re.sub(r"(\S+ ।)\s*ओर्\s*\S+(\s\S+)?", r"\1", raw)
        if "ओर्" in raw: raise SystemExit("variant note left in %d: %r" % (n, raw))
        ls = [l for l in raw.split("\n") if l.strip()]
        if n == 112: ls = [l for l in ls if l.strip() != "बर्बरालका"]     # 111's alternate-reading note runs on to the next line
        x = fmt(ls); x = join_split_sandhi(x, split_log)
        V.append({"k": "shloka", "x": x})
    for n, raw in vs:
        m = re.findall(r"ओर्\s*(\S+(?:\s\S+)?)", raw)
        if m: variants.append(n)
    # certain spelling slip: क्ळिप्त (ळ + ि) for कॢप्त (the vowel ḷ), found at two places; the edition (C) has कॢप्त
    fixlog = []
    for i, v in enumerate(V):
        if "क्ळिप्त" in v["x"]: fixlog.append((i + 1, "क्ळिप्त", "कॢप्त")); v["x"] = v["x"].replace("क्ळिप्त", "कॢप्त")
    # closing verse (A, unnumbered): half-verse 'श्रीशिवा ...' + 'एवं श्रीललिता देव्या नाम् नां ...'
    last = ["श्रीशिवा शिवशक्त्यैक्यरूपिणी ललिताम्बिका", "एवं श्रीललितादेव्या नाम्नां साहस्रकं जगुः"]
    V.append({"k": "shloka", "x": fmt(last)})
    # ---- nyasa and dhyana (A, compared with B and C)
    nyasa = ["अस्य श्रीललितासहस्रनामस्तोत्रमाला मन्त्रस्य वशिन्यादिवाग्देवता ऋषयः",
             "अनुष्टुप् छन्दः", "श्रीललितापरमेश्वरी देवता", "श्रीमद्वाग्भवकूटेति बीजम्", "मध्यकूटेति शक्तिः", "शक्तिकूटेति कीलकम्",
             "श्रीललितामहात्रिपुरसुन्दरीप्रसादसिद्धिद्वारा चिन्तितफलावाप्त्यर्थे जपे विनियोगः"]
    dhy = ["सिन्दूरारुणविग्रहां त्रिनयनां माणिक्यमौलिस्फुरत्", "तारानायकशेखरां स्मितमुखीमापीनवक्षोरुहाम्",
           "पाणिभ्यामलिपूर्णरत्नचषकं रक्तोत्पलं बिभ्रतीं", "सौम्यां रत्नघटस्थरक्तचरणां ध्यायेत्परामम्बिकाम्"]
    pre = [{"k": "dhyana", "x": "\n".join(nyasa[:-1]) + "\n" + nyasa[-1] + " ॥", "h": {"en": "Nyasa (viniyoga)", "hi": "न्यास (विनियोग)"}},
           {"k": "dhyana", "x": fmt(dhy), "h": {"en": "Dhyana", "hi": "ध्यान"}}]
    # ---- phalashruti from C, units numbered 234-320 in the edition
    Ct = c["wikitext"]; phala = []
    ptr = 0
    for n in range(234, 321):
        pat = re.compile(r"।।\s*" + devnum(n) + r"\s*।।")
        got = None
        for m in pat.finditer(Ct, ptr):
            s = Ct.rfind("\n\n", 0, m.start()) + 2
            blk = Ct[s:m.start()]
            lines = blk.split("\n")
            if len(lines) <= 3 and not any(l.startswith("\t") for l in lines) and len(blk) < 200:
                got = [l for l in lines if l.strip()]; ptr = m.end(); break
        if got is None:
            if n == 263:                         # the edition prints 'आयाति स्वसमीपं ...' without a number (commentary follows it)
                got = ["आयाति स्वसमीपं सा यद्यप्यन्तःपुरं गता"]
            else: raise SystemExit("phala unit %d not found" % n)
        phala.append({"k": "phala", "x": fmt(got)})
    assert len(phala) == 87
    phfix = fix(phala, [(256 - 233, "प्रङश्यन्ति", "प्रणश्यन्ति"), (262 - 233, "पठेनानामसहस्रकम्", "पठेन्नामसहस्रकम्"),
                        (273 - 233, "नामसाहस्रंषण्मासं", "नामसाहस्रं षण्मासं"), (297 - 233, "ब्रह्मज्ञनमवाप्नोति", "ब्रह्मज्ञानमवाप्नोति")], "lalita phala")
    for v in phala: v["x"] = re.sub(r" {2,}", " ", v["x"])
    phala[0]["h"] = {"en": "Phala-shruti (the fruit of reciting)", "hi": "फलश्रुति"}
    allv = pre + V + phala
    return dict(V=allv, nnames=len(V), nphala=len(phala), variants=variants, split_log=split_log, fixlog=fixlog,
                phfix=phfix, revs=(a["revid"], b["revid"], c["revid"]), Ctext=c["wikitext"], Btext=b["wikitext"], vs=vs)

def compare_stats(r):
    """lines of the names text vs the edition's verse lines, spelling-insensitive (spaces, dandas, avagraha, nasal spelling).
    The edition breaks a line where its commentary starts, so a line also counts as found when its two parts are found."""
    Cn = nas(norm(r["Ctext"]))
    nm = [v for v in r["V"][:-0 or None] if v["k"] == "shloka"]
    lines = []
    for v in nm[:-1]:
        for l in v["x"].split("\n"): lines.append(re.sub(r"\s*[।॥].*$", "", l))
    miss = []
    for l in lines:
        if nas(norm(l)) in Cn: continue
        ws = l.split()
        if any(nas(norm(" ".join(ws[:k]))) in Cn and nas(norm(" ".join(ws[k:]))) in Cn for k in range(1, len(ws))): continue
        miss.append(l)
    return len(lines), len(miss), miss
