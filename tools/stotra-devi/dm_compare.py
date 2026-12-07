import re, collections, sys, difflib, unicodedata
sys.path.insert(0, '.')
from lib import *
from devi_mahatmya import chapters
GR = "/tmp/claude-1000/s/901237022508/scratchpad/stotra-devi/mp_gretil.txt"
def gretil():
    t = open(GR, encoding="utf-8").read(); t = t[t.index("# Text"):]
    vs = re.split(r"//\s*markp_(\d+)\.(\d+)\s*//", t)
    G = collections.defaultdict(dict)
    for k in range(0, len(vs) - 2, 3): G[int(vs[k + 1])][int(vs[k + 2])] = vs[k]
    return G
def gnorm(s):
    s = re.sub(r"\S*dhyāyaḥ-? ?\d+/", " ", s)
    s = re.sub(r"(?m)^\s*\S*(?:vāca|ūcuḥ)\s*$|^\s*\S+ (?:uvāca|ūcuḥ)\s*$", " ", s)      # speaker lines (kept separately in the site text)
    s = s.lower().replace("'", "").replace("ṃ", "m").replace("ṅ", "m").replace("ñ", "m").replace("ṇ", "n")
    s = re.sub(r"[^a-zāīūṛṝḷṭḍśṣḥ]", "", s).replace("ḥ", "")
    return s
def wnorm(s): return skel(iast(re.sub(r"[।॥\s\-]", "", s)))
def diffs(C, G):
    out = []
    for ch, (V, colo, rev) in sorted(C.items()):
        for v in V:
            g = G[ch].get(v["n"])
            if g is None: out.append((ch, v["n"], "NO GRETIL", None)); continue
            # drop GRETIL header lines of chapters and speaker lines
            g = re.sub(r"iti śrī\S* .*?\n", "", g); g = re.sub(r"\S*dhyāyaḥ.*?\n", "", g)
            a, b = wnorm(v["x"]), gnorm(g)
            if a == b: continue
            sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
            out.append((ch, v["n"], [(a[max(0, i1 - 7):i2 + 7], b[max(0, j1 - 7):j2 + 7]) for t, i1, i2, j1, j2 in sm.get_opcodes() if t != "equal"], v["x"]))
    return out
if __name__ == "__main__":
    C = chapters(); G = gretil(); d = diffs(C, G)
    tot = sum(len(V) for V, _, _ in C.values())
    print("verses", tot, "differing", len(d))
    for ch, n, df, x in d: print(ch, n, df)
