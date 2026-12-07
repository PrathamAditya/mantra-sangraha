"""Shared helpers for build_stotra_vishnu.py: page access through the shared Wikimedia fetcher (ws.py cache) and verse splitting."""
import sys, os, re, json, unicodedata, difflib
HERE = os.path.dirname(os.path.abspath(__file__))
WS_DIR = os.environ.get("MS_WS_DIR", os.path.join(HERE, "..", "..", "..", "tools"))   # /home/amoeba/Downloads/ms-wt3/tools
sys.path.insert(0, os.path.abspath(WS_DIR)); sys.path.insert(0, HERE)
_argv, _out = sys.argv, sys.stdout          # ws.py runs main(sys.argv) when imported: hide our own arguments and its usage text
sys.argv, sys.stdout = [_argv[0]], open(os.devnull, "w")
import ws                       # the shared, polite, cached fetcher (round 3)
sys.argv, sys.stdout = _argv, _out
from witness import iast, skel, diff

D2A = str.maketrans("०१२३४५६७८९", "0123456789")
def page(title, wiki="sa"):
    d = ws.get(wiki, [title])[0]
    if d.get("missing"): raise SystemExit("missing page: " + title)
    return d
def wt(title, wiki="sa"): return page(title, wiki)["wikitext"]

def clean(t):
    """wikitext of a Wikisource stotra page -> plain lines (header, tags, <br>, tabs removed)"""
    t = re.sub(r"\{\{header.*?\n\}\}", "", t, flags=re.S)
    t = re.sub(r"<noinclude>.*?</noinclude>", "", t, flags=re.S)
    t = re.sub(r"\{\{gap\}\}", "", t)
    t = re.sub(r"<br\s*/?>", "", t, flags=re.I)
    t = re.sub(r"</?(poem|pre|div[^>]*|span[^>]*)>", "", t)
    t = re.sub(r"\[\[वर्गः:[^\]]*\]\]", "", t)
    t = re.split(r"\n==\s*(?:सम्बद्ध|सम्बन्ध|संबंधित|आङ्ग्ल|बाह्य)", t)[0]          # link sections and English renderings are never copied
    t = re.sub(r"^==[^=\n]*==\s*$", "", t, flags=re.M)
    t = t.replace("\t", " ").replace("\u00a0", " ").replace("\u200c", "").replace("\u200d", "").replace("॥।", "॥").replace("।।", "॥")
    t = unicodedata.normalize("NFC", t)
    t = re.sub(r"[ ]{2,}", " ", t)
    keep = []
    for l in t.split("\n"):
        l = l.strip()
        if not l: continue
        if re.match(r"^॥\s*(?:अथ|श्री|ॐ)[^०-९0-9]*॥?$", l) and "इति" not in l: continue     # title lines such as ॥ अथ श्रीवेङ्कटेशस्तोत्रम् ॥
        keep.append(l)
    return "\n".join(keep)

NUMEND = re.compile(r"॥\s*([०-९0-9]+)\s*॥?\s*$|\|\|\s*([०-९0-9]+)\s*\|\|\s*$|\s([०-९0-9]+)\s*$")
def tidy(line):
    return re.sub(r"[\s।॥|!]+$", "", re.sub(r"\s+", " ", line)).strip()
def fmt(lines):
    """half-verse lines -> site format: ' ।' after each half-verse, ' ॥' after the last (the reader adds the number)"""
    ls = [tidy(l) for l in lines if tidy(l)]
    return "\n".join(l + (" ॥" if i == len(ls) - 1 else " ।") for i, l in enumerate(ls))

def split_numbered(text, pair4=True, strict=True):
    """lines ending with a verse number close a verse. Returns (verses as list of (number, [lines])), leftover lines"""
    out, buf = [], []
    for l in text.split("\n"):
        m = re.search(r"(?:॥\s*|\s)([०-९0-9]+)\s*[॥।]*\s*$", l)
        if m:
            n = int(m.group(1).translate(D2A)); l = l[:m.start()]
            if l.strip(): buf.append(l)
            out.append((n, buf)); buf = []
        else: buf.append(l)
    return out, buf
def halves(lines, pair4=True):
    ls = [tidy(l) for l in lines if tidy(l)]
    if pair4 and len(ls) == 4:
        ls = [ls[0] + " " + ls[1], ls[2] + " " + ls[3]]
    return ls

def fix(V, fixes, name):
    """fixes: (verse number, old, new) applied to V[n-1]['x']; refuses silently-missed replacements"""
    for n, a, b in fixes:
        x = V[n - 1]["x"]
        if a not in x: raise SystemExit(f"{name} {n}: {a!r} not found in {x!r}")
        V[n - 1]["x"] = x.replace(a, b)
    return V

# ---------------------------------------------------------------- Bhagavata chapters (Wikisource) and GRETIL comparison text
def bhp_title(sk, ch):
    if sk == 10: return f"श्रीमद्भागवतपुराणम्/स्कन्धः १०/{'पूर्वार्धः' if ch <= 49 else 'उत्तरार्धः'}/अध्यायः {dev(ch)}"
    return f"श्रीमद्भागवतपुराणम्/स्कन्धः {dev(sk)}/अध्यायः {dev(ch)}"
def dev(n): return str(n).translate(str.maketrans("0123456789", "०१२३४५६७८९"))
SPEAKER = re.compile(r"^\S*(?:\s\S+){0,2}\s?(?:वाच|ऊचुः|ऊच)\s*[।॥:\-]*\s*$")
def bhp_verses(sk, ch):
    """{verse number: (lines, speaker or None)} from the Wikisource chapter page; verse numbers are the page's own (॥ N ॥)"""
    d = page(bhp_title(sk, ch)); t = clean(d["wikitext"])
    t = re.sub(r"\{\{[^}]*\}\}", "", t)
    vs, left = split_numbered(t)
    out = {}
    for n, lines in vs:
        body, sp = [], None
        for l in lines:
            ll = tidy(l)
            if not ll or re.fullmatch(r"\([^)]*\)", ll): continue          # metre names such as (अनुष्टुप्)
            if SPEAKER.match(ll) and len(ll) < 40: sp = re.sub(r"[\s।॥:\-]+$", "", ll); continue
            if re.match(r"^इति\s*श्री", ll) or re.search(r"(?:संहितायां|स्कन्धे).*अध्यायः\s*$", ll): continue                         # chapter colophon (carries the chapter number)
            body.append(l)
        if body and n not in out: out[n] = (body, sp)          # the first occurrence of a number is the verse; later ones are the chapter colophon
    return out, d["revid"]
GRETIL = {}
def gretil_bhp(path):
    if GRETIL: return GRETIL
    t = open(path, encoding="utf-8").read()
    for m in re.finditer(r"(.*?)//\s*bhp_(\d\d)\.(\d\d)\.(\d{3})\*?\s*//", t[t.index("# Text"):], re.S):
        GRETIL.setdefault((int(m.group(2)), int(m.group(3)), int(m.group(4))), []).append(m.group(1))   # some numbers occur twice (starred verses)
    return GRETIL
def gskel(s): return skel(re.sub(r"bhp_\S+|[$&%/]", " ", s))
def nskel(s):
    """skeleton for comparing editions that differ in sandhi style: IAST letters only, nasals, visarga and 'r' before a vowel-initial word ignored"""
    s = skel(s)
    return re.sub(r"[mnṅñṇ]", "", s)

# ---------------------------------------------------------------- verse extraction used by build_stotra_vishnu.py
DROP = [r"^श्री\s*गणेशाय\s*नमः\s*[।॥]*$", r"^Original Text$", r"^ll\s.*\sll$", r"^॥?\s*फलश्रुति\s*[।॥]*$", r"^\(पाठभेद.*\)\s*[॥।]*$", r"^\(पाठभेद[^)]*$",
        r"^\s*ॐ\s*श्री.*अर्पणमस्तु\s*[।॥]*$", r"^----$"]
def verses_from_lines(text, drops=(), pair4=True):
    """cleaned page text -> ([{'x','sp'}], leftover lines). Speaker lines ('नारद उवाच') become sp of the next verse."""
    vs, left = split_numbered(text)
    out, pending_sp, expect = [], None, 1
    for n, lines in vs:
        body, sp = [], pending_sp
        for l in lines:
            ll = tidy(l)
            if not ll: continue
            if any(re.match(p, ll) for p in DROP + list(drops)): continue
            if SPEAKER.match(ll) and len(ll) < 40: sp = re.sub(r"[\s।॥:\-]+$", "", ll); continue
            body.append(l)
        if n != expect: raise SystemExit(f"verse number {n} where {expect} expected")
        expect += 1
        h = halves(body, pair4)
        v = {"k": "shloka", "x": fmt(h)}
        if sp: v["sp"] = sp
        out.append(v); pending_sp = None
    return out, left

def bhp_range(sk, ch, a, b, drops=(), nodrop_speaker=False):
    """verses a..b of a Bhagavata chapter as site verses, plus the GRETIL differences for review (list of (n, [(page ctx, gretil ctx)]))"""
    V, rev = bhp_verses(sk, ch)
    G = gretil_bhp(GRETIL_PATH)
    out, dif = [], []
    for n in range(a, b + 1):
        lines, sp = V[n]
        lines = [l for l in lines if not any(re.match(p, tidy(l)) for p in drops)]
        x = fmt(halves(lines)); v = {"k": "shloka", "x": x}
        if sp: v["sp"] = sp
        out.append(v)
        A = nskel(iast(x)); best = None
        for cand in G[(sk, ch, n)]:                      # pick the candidate GRETIL verse that fits best
            B = nskel(re.sub(r"bhp_\S+|[$&%/]", " ", cand))
            d = [(A[max(0, i1 - 5):i2 + 5], B[max(0, j1 - 5):j2 + 5]) for t, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes() if t in ("replace", "delete")]
            if best is None or len(d) < len(best): best = d
        if best: dif.append((n, best))
    return out, rev, dif
GRETIL_PATH = os.environ.get("GRETIL_BHP", "")
def gretil_diff(V, sk, ch, a):
    """compare an already built verse list with GRETIL verses a, a+1, ... of Bhagavata chapter sk.ch (same skeleton rules as bhp_range)"""
    G = gretil_bhp(GRETIL_PATH); dif = []
    for i, v in enumerate(V):
        A = nskel(iast(v["x"])); best = None
        for cand in G[(sk, ch, a + i)]:
            B = nskel(re.sub(r"bhp_\S+|[$&%/]", " ", cand))
            d = [(A[max(0, i1 - 5):i2 + 5], B[max(0, j1 - 5):j2 + 5]) for t, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes() if t in ("replace", "delete")]
            if best is None or len(d) < len(best): best = d
        if best: dif.append((i + 1, best))
    return dif
