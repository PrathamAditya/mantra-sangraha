"""Shared helpers for build_stotra_devi.py. Reads pages from the shared Wikisource cache that
/home/amoeba/Downloads/ms-wt3/tools/ws.py fills (python3 -I ws.py get sa <title> ...).
Nothing here fetches; run ws.py first for any title the build needs."""
import json, os, re, sys, unicodedata, difflib, hashlib

RAW = os.environ.get("RAW_DIR", "/home/amoeba/Downloads/ms-wt3/raw")      # the shared cache that ws.py fills

def cache_path(wiki, title):          # same rule as ws.py
    d = os.path.join(RAW, wiki)
    return os.path.join(d, hashlib.sha1(title.encode()).hexdigest()[:10] + "_" + "".join(c if c.isalnum() else "_" for c in title)[:60] + ".json")
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "stotra"))
from witness import iast, skel         # noqa: E402

D2A = str.maketrans("०१२३४५६७८९", "0123456789")
A2D = str.maketrans("0123456789", "०१२३४५६७८९")

def page(title, wiki="sa"):
    fp = cache_path(wiki, title)
    if not os.path.exists(fp): raise SystemExit("not in cache, fetch first: %s" % title)
    d = json.load(open(fp, encoding="utf-8"))
    if d.get("missing"): raise SystemExit("missing page: %s" % title)
    return d

def wsurl(title, wiki="sa"):
    return "https://%s.wikisource.org/wiki/%s" % (wiki, title.replace(" ", "_"))

def clean_line(l):
    l = re.sub(r"<br\s*/?>", "", l)
    l = re.sub(r"\s+", " ", l.replace("\t", " ")).strip()
    return l

def fmt(lines):
    """lines of one verse -> site format: half-verses end with ' ।', the last with ' ॥' (reader adds the number)"""
    ls = [re.sub(r"[\s।॥|!]+$", "", clean_line(l)).strip() for l in lines if clean_line(l)]
    return "\n".join(l + (" ॥" if i == len(ls) - 1 else " ।") for i, l in enumerate(ls))

def devnum(n): return str(n).translate(A2D)

def fix(V, fixes, name):
    """fixes: (verse number 1-based, old, new); returns list of (n, old, new) applied"""
    log = []
    for n, a, b in fixes:
        x = V[n - 1]["x"]
        if a not in x: raise SystemExit(f"{name} {n}: {a!r} not found in {x!r}")
        V[n - 1]["x"] = x.replace(a, b); log.append((n, a, b))
    return log

def lic_ws(): return "CC BY-SA 4.0 (transcription); the work is public domain"

def src_ws(title, revid, wiki="sa", note_en="", note_hi=""):
    name = {"sa": "Sanskrit Wikisource", "hi": "Hindi Wikisource", "en": "English Wikisource"}[wiki]
    nhi = {"sa": "संस्कृत विकिस्रोत", "hi": "हिन्दी विकिस्रोत", "en": "अंग्रेज़ी विकिस्रोत"}[wiki]
    return {"en": f"{name}, ‘{title}’, revision {revid}{note_en}", "hi": f"{nhi}, ‘{title}’, संशोधन {devnum(revid)}{note_hi}",
            "url": wsurl(title, wiki), "lic": lic_ws()}
