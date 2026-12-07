"""Build helpers for src/stotra-acharya.js: extraction, declared fixes, the proof-read diff, record + credit assembly."""
import re, json, urllib.parse, unicodedata, difflib
from common import *

DEV = "०१२३४५६७८९"
def dn(n): return "".join(DEV[int(c)] for c in str(n))
WS = "https://sa.wikisource.org"
def wsurl(title, rev=None, wiki="sa"):
    host = {"sa": "sa.wikisource.org", "hi": "hi.wikisource.org", "en": "en.wikisource.org"}[wiki]
    t = urllib.parse.quote(title.replace(" ", "_"))
    return "https://%s/w/index.php?title=%s&oldid=%s" % (host, t, rev) if rev else "https://%s/wiki/%s" % (host, t)

def halves(lines):
    """printed lines of a verse -> lines of the site verse. One printed line per pada is kept as one line (4 lines); when a word is
    split by a line-end hyphen the lines are joined, and a verse that is then left with 3 lines is set as 2 (pairs of padas)."""
    ls = [l.strip() for l in lines if l.strip()]
    merged = []
    for l in ls:
        if merged and merged[-1].endswith("-"): merged[-1] = merged[-1][:-1] + l
        else: merged.append(l)
    if len(merged) in (2, 4, 1): return merged
    if len(ls) == 4: return [join2(ls[0], ls[1]), join2(ls[2], ls[3])]
    raise ValueError("odd line count %d: %r" % (len(ls), ls))

def join2(a, b):
    a = a.rstrip()
    if a.endswith("-"): return a[:-1] + b.lstrip()
    return a + " " + b.lstrip()

def clean(l):
    """normalise punctuation of one source line (counted as 'auto')"""
    l = l.replace(":", "ः").replace("ऺ", "ं")
    l = re.sub(r"-\s*", "", l)                       # compound hyphens inside a line
    l = re.sub(r"\s+", " ", l).strip()
    return l

class Text:
    """one text under construction: raw verses (list of line-lists), final verses, declared fixes with causes"""
    def __init__(self, id): self.id = id; self.raw = []; self.V = []; self.fixes = []; self.auto = {"colon": 0, "hyphen": 0}
    def load(self, raw_verses, pairs=True):
        self.raw = raw_verses
        for lines in raw_verses:
            lines = [l for l in lines if l.strip()]
            self.auto["colon"] += sum(l.count(":") for l in lines)
            self.auto["hyphen"] += sum(l.count("-") for l in lines)
            self.auto["stray_sign"] = self.auto.get("stray_sign", 0) + sum(l.count("ऺ") for l in lines)
            hv = halves(lines) if pairs else lines
            hv = [clean(h) for h in hv]
            self.V.append(hv)
        return self
    def x(self, i):
        hv = [re.sub(r"[\s।॥|!,.\-]+$", "", h).strip() for h in self.V[i]]
        n = len(hv); mid = 1 if n == 4 else 0     # 4 padas: danda after the 2nd; 2 lines: danda after the 1st
        return "\n".join(h + (" ॥" if k == n - 1 else " ।" if (n > 1 and k == mid) else "") for k, h in enumerate(hv))
    def fix(self, n, old, new, cause, whole=True):
        """replace `old` by `new` in verse n (1-based). whole: old must be a whole space-delimited token run. Must match exactly once."""
        s = "\n".join(self.V[n - 1])
        pat = (r"(?<![^\s])" + re.escape(old) + r"(?![^\s])") if whole else re.escape(old)
        m = list(re.finditer(pat, s))
        if len(m) != 1: raise SystemExit("%s v%d: %r found %d times in %r" % (self.id, n, old, len(m), s))
        s = s[:m[0].start()] + new + s[m[0].end():]
        self.V[n - 1] = s.split("\n"); self.fixes.append((n, old, new, cause)); return self

def proof(T):
    """Diff every final verse against its raw source lines (colon->visarga and hyphen joins are the only automatic normalisations).
    Every word-level difference must be a declared fix; returns counts by cause and the unexplained ones."""
    diffs = []
    for n, (raw, fin) in enumerate(zip(T.raw, T.V), 1):
        rj = re.sub(r"-\s*\n", "", "\n".join(l.strip() for l in raw if l.strip()) + "\n")
        rj = re.sub(r"-\s*", "", rj.replace("\n", " ").replace(":", "ः").replace("ऺ", "ं"))
        a = [w for w in re.split(r"[\s।॥|\.,!]+", rj) if w]
        b = [w for w in re.split(r"[\s।॥|\.,!]+", " ".join(fin)) if w]
        sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
        for t, i1, i2, j1, j2 in sm.get_opcodes():
            if t != "equal": diffs.append((n, " ".join(a[i1:i2]), " ".join(b[j1:j2])))
    decl = {(n, o, nw) for n, o, nw, c in T.fixes}
    unexplained, by = [], {}
    for n, o, nw in diffs:
        hit = [f for f in T.fixes if f[0] == n and (f[1] in o or f[2] in nw) ]
        if hit:
            for f in hit: by[f[3]] = by.get(f[3], 0) + 1 if False else by.get(f[3], 0)
        elif o.replace(" ", "") == nw.replace(" ", ""): by["word spacing"] = by.get("word spacing", 0) + 1
        else: unexplained.append((n, o, nw))
    for f in T.fixes: by[f[3]] = by.get(f[3], 0) + 1
    return {"verses": len(T.V), "word_diffs": len(diffs), "declared_fixes": len(T.fixes), "by_cause": by, "colon_to_visarga": T.auto["colon"],
            "hyphen_joins": T.auto["hyphen"], "unexplained": unexplained}
