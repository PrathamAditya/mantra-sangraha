"""Shared helpers for build_stotra_shiva.py: read cached Sanskrit Wikisource pages (fetched with ws.py) and turn them into verses.
Nothing is completed or corrected from memory: only the explicit fixes listed in the build script are applied to the source text."""
import json, glob, re, unicodedata, os, hashlib

LASTCHK = None
RAW = os.environ.get("RAW", "/home/amoeba/Downloads/ms-wt3/raw/sa")
D2A = str.maketrans("०१२३४५६७८९", "0123456789")
A2D = str.maketrans("0123456789", "०१२३४५६७८९")
def dev(n): return str(n).translate(A2D)

_cache = None
NORM = {}
def recs():
    global _cache
    if _cache is None:
        _cache = {}
        for f in glob.glob(os.path.join(RAW, "*.json")):
            try: r = json.load(open(f, encoding="utf-8"))
            except Exception: continue
            _cache[r["title"]] = r
    return _cache
def rec(title):
    r = recs().get(title)
    if not r or "wikitext" not in r: raise SystemExit("not in cache: " + title)
    return r

def unwrap_templates(t):
    for _ in range(4):
        t = re.sub(r"\{\{(?:center|bold|big|c|larger|x-larger|xx-larger)\|((?:[^{}]|\{\{[^{}]*\}\})*)\}\}", r"\1", t)
    t = re.sub(r"\{\{(?:gap|rh|RunningHeader)[^{}]*\}\}", "", t)
    return t

def clean(wt):
    wt = re.sub(r"\{\{header.*?\n\}\}", "", wt, flags=re.S)
    wt = re.sub(r"<noinclude>.*?</noinclude>", "", wt, flags=re.S)
    t = "\n".join(re.findall(r"<poem>(.*?)</poem>", wt, re.S)) or wt
    t = unwrap_templates(t)
    t = re.sub(r"<br\s*/?>", "", t)
    t = t.replace("'''", "").replace("''", "")
    t = re.sub(r"<[^>]+>", "", t)
    t = re.sub(r"\[\[वर्गः[^\]]*\]\]", "", t)
    t = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1", t)
    t = t.replace("\u200b", "").replace("\u200c", "").replace("\u200d", "").replace("\u00a0", " ")
    DEV = "[\u0900-\u097F]"
    NORM["colon"] = NORM.get("colon", 0) + len(re.findall("(?<=" + DEV + "):", t))
    t = re.sub("(?<=" + DEV + "):", "\u0903", t)
    NORM["avagraha"] = NORM.get("avagraha", 0) + len(re.findall("(?<=" + DEV + ")[sS%](?=" + DEV + ")", t))
    t = re.sub("(?<=" + DEV + ")[sS%](?=" + DEV + ")", "\u093d", t)
    return unicodedata.normalize("NFC", t)

BSR = "पृष्ठम्:बृहत्स्तोत्ररत्नाकरः (प्रथमः भागः).pdf/"
def bsr_pages(a, b):
    out = []
    for n in range(a, b + 1):
        r = rec(BSR + dev(n)); w = r["wikitext"]
        q = re.search(r'pagequality level="(\d)"', w)
        out.append({"n": n, "q": int(q.group(1)) if q else 0, "revid": r["revid"], "text": clean(w)})
    return out
def bsr_text(a, b, dropre=()):
    lines = []
    for p in bsr_pages(a, b):
        for l in p["text"].split("\n"):
            s = l.strip()
            if not s or re.fullmatch(r"[०-९0-9\s\-–—]+", s) or "बृहत्स्तोत्ररत्नाकर" in s or re.fullmatch(r"-+", s): continue
            if any(re.search(d, s) for d in dropre): continue
            lines.append(s)
    return "\n".join(lines)

NUMRE = re.compile(r"(?:॥|।।|\|\||\.\.)\s*(?:१\.[०-९]+\.)?([०-९0-9](?:\s?[०-९0-9])*)\s*(?:॥|।।|\|\||\.\.|\.|।)?")
def split_numbered(t):
    out = []; last = 0
    for m in NUMRE.finditer(t):
        n = int(re.sub(r"\s", "", m.group(1)).translate(D2A))
        out.append((n, t[last:m.start()])); last = m.end()
    return out, t[last:]

SPEAKER = re.compile(r"^(?:\S+\s){0,3}\S*वाच\s*[।॥:.]*$")
def lines_of(chunk):
    ls = []
    for l in chunk.split("\n"):
        l = l.replace("।।", "॥").replace("||", "॥").replace("|", "।")
        for part in re.split(r"[।॥]", l):
            p = re.sub(r"\s+", " ", part).strip(" \t.,:;")
            p = re.sub(r"\s+-$", "-", p)
            if p: ls.append(p)
    return ls
def fmt(ls, style="auto"):
    n = len(ls)
    if n == 1: return ls[0] + " ॥"
    if n == 2: return ls[0] + " ।\n" + ls[1] + " ॥"
    if n == 4: return ls[0] + "\n" + ls[1] + " ।\n" + ls[2] + "\n" + ls[3] + " ॥"
    return "\n".join(ls[:-1]) + "\n" + ls[-1] + " ॥"

def apply_fixes(chunks, fixes, name):
    for n, a, b in fixes:
        if n == "*":
            k = sum(txt.count(a) for _, txt in chunks)
            if not k: raise SystemExit("%s: global fix not applied: %r" % (name, a))
            chunks[:] = [(num, txt.replace(a, b)) for num, txt in chunks]; continue
        hit = False
        for i, (num, txt) in enumerate(chunks):
            if num == n or (isinstance(n, tuple) and (num, i) == n):
                if a not in txt: continue
                chunks[i] = (num, txt.replace(a, b, 1)); hit = True; break
        if not hit: raise SystemExit("%s: fix not applied: v%s %r" % (name, n, a))
    return chunks

def build_verses(raw, name, fixes=(), expect=None, start_after=None, end_before=None, renumber=False, speakers=True, tail="drop", headdrop=("^श्रीगणेशाय ?नमः$", "^ॐ नमः$"), viniyoga=True, kind="shloka", strip_leading=(), sp0=None):
    t = raw
    headdrop = tuple(h.replace("^॥ ", "^").replace(" ॥$", "$") for h in headdrop)
    if start_after:
        i = t.index(start_after); t = t[i + len(start_after):]
    if end_before:
        i = t.index(end_before); t = t[:i]
    chunks, tailtxt = split_numbered(t)
    nums = [n for n, _ in chunks]
    anomalies = []
    if not renumber and nums != list(range(1, len(nums) + 1)):
        raise SystemExit("%s: numbering %s" % (name, nums))
    if renumber and nums != list(range(1, len(nums) + 1)):
        anomalies = [(i + 1, n) for i, n in enumerate(nums) if n != i + 1]
    # unnumbered fixes use position; keep num as 1-based position when renumbering
    chunks = [((i + 1) if renumber else n, txt) for i, (n, txt) in enumerate(chunks)]
    chunks = apply_fixes(chunks, fixes, name)
    V = []; pending_sp = sp0
    for idx, (n, txt) in enumerate(chunks):
        ls = lines_of(txt)
        ls2 = []
        for l in ls:
            if any(re.search(d, l) for d in headdrop): continue
            if speakers and SPEAKER.match(l) and len(l) < 40: pending_sp = l; continue
            ls2.append(l)
        ls = ls2
        if viniyoga:
            # a mantra-header ("asya shri ... viniyogah") before verse 1 becomes a dhyana block
            j0 = next((i for i, l in enumerate(ls) if re.match(r"^(?:ॐ |ओं |ॐ)?अस्य ", l)), None)
            if j0 is not None:
                j1 = next((i for i in range(j0, len(ls)) if "विनियोग" in ls[i]), None)
                if j1 is not None:
                    V.append({"k": "dhyana", "x": "\n".join(ls[j0:j1 + 1]) + " ॥"}); ls = ls[:j0] + ls[j1 + 1:]
        ls = [l for l in ls if not (l.startswith("इति ") and re.search("सम्पूर्ण|संपूर्ण|समाप्त|कृतौ|प्रोक्त|विरचित|कथन", l)) and l not in ("ॐ तत्सत्",)]
        if not ls: raise SystemExit("%s: empty verse %s" % (name, n))
        v = {"k": kind, "x": fmt(ls)}
        if pending_sp: v["sp"] = re.sub(r"\s*[।॥:.]+$", "", pending_sp).strip(); pending_sp = None
        V.append(v)
    global LASTCHK
    LASTCHK = (t, V, chunks)
    if tail == "phala1":
        ls = [l for l in lines_of(tailtxt) if not l.startswith("इति") and not l.startswith("समाप्त")]
        if ls: V.append({"k": "phala", "x": "\n".join(l + (" ।" if i == len(ls) - 2 else "") for i, l in enumerate(ls[:-1])) + "\n" + ls[-1] + " ॥"})
    if tail == "phala":
        ls = [l for l in lines_of(tailtxt) if not l.startswith("इति") and not l.startswith("समाप्त")]
        ls = [l for l in ls if l]
        for i in range(0, len(ls), 2):
            V.append({"k": "phala", "x": fmt(ls[i:i + 2])})
    nverse = len(chunks)
    if expect is not None and nverse != expect: raise SystemExit("%s: %d verses, expected %d" % (name, nverse, expect))
    return V, nverse, anomalies, tailtxt.strip()

def skeleton(s):
    s = re.sub(r"[^\u0900-\u097F]", "", s)
    return re.sub(r"[\u0964\u0965\u0966-\u096F]", "", s)
def diffcheck(V=None):
    """letters of the source segment vs letters of the output: what was dropped, added or changed (fixes, headers, colophons)"""
    import difflib
    t, V0, chunks = LASTCHK
    src = "".join(txt for _, txt in chunks)
    out = "".join(v["x"] for v in V0)
    a, b = skeleton(src), skeleton(out)
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    res = []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op != "equal": res.append((op, a[max(0, i1 - 8):i2 + 8], a[i1:i2], b[j1:j2]))
    return res
