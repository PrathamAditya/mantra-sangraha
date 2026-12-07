"""Audit helper: compares every existing text on the site with its free witness (a Wikisource page read through the shared fetcher).
Nothing is copied from the witness; the output is a list of differences to read by hand.

  python3 -I compare.py <texts.json> <map.json> <raw dir> <report.json>

texts.json  from export_texts.cjs (all site texts)
map.json    {id: {"wiki": "sa", "titles": ["page title", ...], "start": optional marker, "end": optional marker}}
raw dir     the shared cache (ws.py get writes <raw>/<wiki>/<hash>_<title>.json with revid)

Comparison key ("skeleton"): Devanagari letters and signs only; spaces, danda, digits, ZWJ/ZWNJ, avagraha dropped; nukta
forms folded; anusvara and the class nasal before its own class folded (spelling variants, not differences of reading).
"""
import json, os, re, sys, hashlib, difflib, unicodedata
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "stotra"))
from witness import poem_text

NASAL = {"ङ": "ग-क", "ञ": "च-छ-ज-झ", "ण": "ट-ठ-ड-ढ", "न": "त-थ-द-ध", "म": "प-फ-ब-भ"}
def skel(s):
    s = unicodedata.normalize("NFC", s)
    s = s.replace("‍", "").replace("‌", "").replace("ꣳ", "ं").replace("ँ", "ं")
    s = unicodedata.normalize("NFD", s)
    s = s.replace("़", "")                      # nukta
    s = unicodedata.normalize("NFC", s)
    s = re.sub(r"[^ऀ-ॿ]", "", s)
    s = re.sub(r"[।॥ऽ०-९।॥]", "", s)
    out = []
    i = 0
    while i < len(s):
        c = s[i]
        # class nasal + virama + consonant of its class  ->  anusvara + consonant
        if c in NASAL and i + 2 < len(s) and s[i + 1] == "्" and s[i + 2] in NASAL[c]:
            out.append("ं"); i += 2; continue
        out.append(c); i += 1
    return "".join(out)

def cache_file(raw, wiki, title):
    d = os.path.join(raw, wiki)
    fp = os.path.join(d, hashlib.sha1(title.encode()).hexdigest()[:10] + "_" + "".join(c if c.isalnum() else "_" for c in title)[:60] + ".json")
    return fp if os.path.exists(fp) else None

def site_text(t):
    parts = []
    for v in t["v"]:
        parts.append(v["x"])
    return "\n".join(parts)

def classify(o):
    """cause of one difference, mechanical; 'other' ones are read by hand"""
    a, b = o["site"], o["witness"]
    if o["tag"] == "insert" and len(b) >= 8: return "witness-only text (title, colophon, label, variant line)"
    if o["tag"] == "delete" and len(a) >= 8: return "site-only text (speaker, invocation, repeated line)"
    pairs = [("ि", "ी"), ("ु", "ू"), ("ृ", "ॄ")]
    if o["tag"] == "replace" and any((a, b) == p or (b, a) == p for p in pairs): return "vowel length"
    nas = {"ं", "म्", "न्", "ङ्", "ण्", "ञ्", "ड्", "म", "ः"}
    if o["tag"] == "replace" and a in nas and b in nas: return "anusvara or nasal spelling"
    if o["tag"] in ("insert", "delete") and (a or b) in ("ं", "्", "ः", "ा", "म्", "ऽ"): return "halant, anusvara, visarga or matra dropped or added"
    if o["tag"] == "replace" and {a, b} <= {"श", "ष", "स", "छ", "च्छ", "क्ष", "ख"}: return "sibilant or cha spelling"
    if o["tag"] in ("insert", "delete") and len(a + b) <= 2: return "conjunct or matra spelling (short)"
    return "other (read by hand)"

def ops(a, b, ctx=8):
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    res = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal": continue
        res.append({"cause": None, "tag": tag, "site": a[i1:i2], "witness": b[j1:j2], "site_ctx": a[max(0, i1 - ctx):i2 + ctx], "witness_ctx": b[max(0, j1 - ctx):j2 + ctx]})
    for r in res: r["cause"] = classify(r)
    return sm.ratio(), res

if __name__ == "__main__":
    texts = {t["id"]: t for t in json.load(open(sys.argv[1], encoding="utf-8"))}
    mp = json.load(open(sys.argv[2], encoding="utf-8")); raw = sys.argv[3]
    report = {}
    for id, m in mp.items():
        t = texts[id]; site = skel(site_text(t))
        rec = {"witnesses": []}
        for pf in m.get("parse_files", []):          # rendered page (action=parse) for pages that only transclude scan pages
            d = json.load(open(pf, encoding="utf-8"))["parse"]
            html = re.sub(r"<(?:style|script)[^>]*>.*?</(?:style|script)>", "", d["text"], flags=re.S)
            html = re.sub(r"<span class=\"pagenum[^>]*>.*?</span>", "", html, flags=re.S)
            html = re.sub(r"<[^>]+>", "\n", html)
            import html as H
            w = H.unescape(html)
            ws = skel(w)
            ratio, o = ops(site, ws)
            rec["witnesses"].append({"title": d["title"], "revid": d["revid"], "timestamp": "", "site_len": len(site), "witness_len": len(ws), "ratio": round(ratio, 4), "diffs": o})
        for title in m["titles"]:
            fp = cache_file(raw, m["wiki"], title)
            if not fp: rec["witnesses"].append({"title": title, "missing_in_cache": True}); continue
            d = json.load(open(fp, encoding="utf-8"))
            if d.get("missing"): rec["witnesses"].append({"title": title, "missing": True}); continue
            w = poem_text(d["wikitext"])
            if m.get("start") and m["start"] in w: w = w[w.index(m["start"]):]
            if m.get("end") and m["end"] in w: w = w[:w.index(m["end"])]
            if m.get("end_nth"):                      # [marker, n]: cut after the n-th occurrence of marker
                mk, n = m["end_nth"]; pos = -1
                for _ in range(n): pos = w.index(mk, pos + 1)
                w = w[:pos + len(mk)]
            ws = skel(w)
            ratio, o = ops(site, ws)
            rec["witnesses"].append({"title": d["title"], "revid": d["revid"], "timestamp": d["timestamp"], "site_len": len(site), "witness_len": len(ws), "ratio": round(ratio, 4), "diffs": o})
        report[id] = rec
    json.dump(report, open(sys.argv[4], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for id, rec in report.items():
        for w in rec["witnesses"]:
            if "ratio" in w: print(f"{id:32} {w['title'][:34]:36} rev {w['revid']}  ratio {w['ratio']}  diffs {len(w['diffs'])}")
            else: print(f"{id:32} {w['title'][:34]:36} {'missing' if w.get('missing') else 'not cached'}")
