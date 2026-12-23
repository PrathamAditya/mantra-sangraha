"""Extracts the Hindi translation of all 700 Gita verses from Lokmanya Tilak's Gita Rahasya, Hindi translation by
Madhavrao Sapre (1st Hindi ed. 1917; text of the 7th printing, 1933, hindikosh digital edition, public domain):
https://archive.org/details/tilak-gita-rahasya-hindi_202010

  pdftotext -enc UTF-8 gr.pdf gr.txt
  python3 tools/extract_tilak_hindi.py gr.txt vocab.txt > src/gita-hi.js

Takes each "(c.v)" translation up to Tilak's commentary "[ ... ]", the next verse's Sanskrit or the next translation;
keeps his own glosses in round brackets; drops page markers. The PDF's text layer splits some letters off their word
("के वल", "कु छ"); a split is rejoined only when the joined word is in vocab.txt (words from other Hindi texts) or the
fragment cannot stand alone. Verses translated together (4.30–31 and so on) get the joint translation on the last
verse of the group and a pointer on the others."""
import json
import os
import re
import sys

text = open(sys.argv[1], encoding="utf-8").read()
vocab = set(open(sys.argv[2], encoding="utf-8").read().split()) if len(sys.argv) > 2 else set()
# some sources write postpositions joined on ("पुत्रोंने", "कर्ममें"); keep those out so "पुत्रों ने" stays apart
POST = ("ने", "से", "में", "को", "का", "की", "के", "पर", "तक")
vocab = {w for w in vocab if not any(w.endswith(p) and w[: -len(p)] in vocab for p in POST)}
VERSES = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 34, 27, 20, 24, 28, 78]

body = text[text.find("\n(1.1)") - 200:].replace("\x0c", "\n")
body = re.sub(r"\n[ \t]*पृ\.\s*\d+\.?[ \t]*\n", "\n", body)   # page markers on their own line
body = re.sub(r"\s*पृ\.\s*\d+\.?\s*", " ", body)                # and mid-sentence
lines = body.split("\n")

START = re.compile(r"^(?P<sp>[^\(\[§]{0,40}?ने (?:कहा|पूछा))?\s*[–-]?\s*\((?P<c>\d{1,2})\.(?P<v>\d{1,2})(?:\s*[–-]\s*(?P<w>\d{1,2}))?\)\s*(?P<rest>.*)$")
SANSKRIT = re.compile(r"॥\s*\d+\.\d+\s*॥|उवाच\s*$|^§§|^इति श्रीमद्")
candidates = {}   # (chapter, verse) -> every place a "(c.v)" opens a line, in page order
k = 0
pending_sp = ""
while k < len(lines):
    ln = lines[k].strip()
    sp_only = re.match(r"^([^\(\[§]{0,40}?ने (?:कहा|पूछा))\s*[–-]?\s*$", ln)
    if sp_only:
        pending_sp = sp_only.group(1); k += 1; continue
    m = START.match(ln)
    if not m:
        k += 1; continue
    c, v = int(m["c"]), int(m["v"]); w = int(m["w"]) if m["w"] else v
    sp = m["sp"] or pending_sp
    pending_sp = ""
    at = k
    parts = [m["rest"]]
    k += 1
    while k < len(lines):
        nx = lines[k].strip()
        if not nx:
            k += 1; continue
        if nx.startswith("[") or SANSKRIT.search(nx) or START.match(nx) or re.match(r"^[^\(\[§]{0,40}?ने (?:कहा|पूछा)\s*[–-]?\s*$", nx):
            break
        if "[" in nx:                                      # commentary starting mid-line
            parts.append(nx.split("[")[0]); k += 1; break
        parts.append(nx); k += 1
    t = " ".join(parts)
    t = re.sub(r"\s+", " ", t).strip()
    if 1 <= c <= 18 and 1 <= v <= VERSES[c - 1]:
        candidates.setdefault((c, v), []).append((at, {"w": w, "sp": (sp or "").strip(), "t": t}))

# Tilak's commentary also opens lines with cross-references such as "(10.42)", sometimes pages before the translation.
# The translation is the first candidate after the one chosen for the verse before it.
found, last = {}, -1
for key in sorted(candidates):
    later = [x for x in candidates[key] if x[0] > last]
    last, found[key] = later[0] if later else candidates[key][0]

# rejoin letters the PDF split off their word
FRAG = re.compile(r"(\S*[कफछ][ुूृेैॅँ]{1,2})\s+(\S+)")
# syllables the text layer leaves on their own ("छू टने", "फँ सता", "कृ ष्ण"); "के" is also a real word, so it is
# joined only when the result is a known word
PIECES = ("कु", "कू", "कृ", "कै", "फु", "फू", "फूँ", "फँ", "फै", "कँ", "छू", "छु")
FIXES = {"कछु वा": "कछुवा"}   # splits the rules above cannot decide


def join(s):
    """One pass over the words, left to right, so chains of split pieces are rejoined too."""
    core = lambda x: re.sub(r"[^\u0900-\u097F]", "", x)
    toks, out, k = s.split(" "), [], 0
    while k < len(toks):
        a = toks[k]
        if k + 1 < len(toks):
            b = toks[k + 1]
            cb, ca = core(b), core(a)
            joinit = False
            if ca in PIECES and cb and re.search(r"[\u0900-\u097F]$", a):    # a bare piece is never a word
                joinit = True
            elif cb in POST or not ca or not cb or not re.search(r"[\u0900-\u097F]$", a):
                joinit = False
            elif re.fullmatch(r"[कफ][,;।!?)]*", b):                       # a lone क or फ ("युद्धेच्छु क")
                joinit = True
            elif re.search(r"[कफछ][ुूृेैॅँ]{1,2}$", a):                    # a split piece at the end of a ("कु छ", "के वल")
                joinit = ca in PIECES or core(a + b) in vocab or (ca.endswith(PIECES) and ca not in vocab)
            elif re.fullmatch(r"[\u0900-\u097F]+", a):                    # any other split that makes a known word
                joinit = core(a + b) in vocab and (ca not in vocab or cb not in vocab)
            if joinit:
                toks[k + 1] = a + b; k += 1; continue
        out.append(a); k += 1
    s = " ".join(out)
    for x, y in FIXES.items():
        s = s.replace(x, y)
    return s


out = []
missing = []
for c in range(1, 19):
    ch = []
    for v in range(1, VERSES[c - 1] + 1):
        e = found.get((c, v))
        ch.append(e)
        if e is None:
            missing.append(f"{c}.{v}")
    out.append(ch)
# covered by a joint translation: the text goes on the last verse of the group
for c in range(18):
    for v, e in enumerate(out[c]):
        if e and e["w"] > v + 1:
            for u in range(v + 1, e["w"]):
                if out[c][u] is None:
                    missing.remove(f"{c + 1}.{u + 1}")
                out[c][u] = None
            out[c][e["w"] - 1] = dict(e, group=[v + 1, e["w"]])
            out[c][v] = {"see": e["w"]}
            for u in range(v + 1, e["w"] - 1):
                out[c][u] = {"see": e["w"]}

# slips in the 1933/2020 retyping, corrected from the 1917 first edition (Hindi Wikisource scan, page 888)
CORRECTIONS = {(18, 73): ("हे पार्थ!", "हे अच्युत!"),
               # 2.13: the digital edition prints मोक्ष where the verse says न मुह्यति (corrected from the Sanskrit; 1917 page not checked)
               (2, 13): ("मोक्ष नहीं होता", "मोह नहीं होता")}


# the page layout puts the next verse's Sanskrit, or the next speaker, right after a translation: cut it off
DROP = re.compile(r"[\s।॥,.;:!?()\[\]'\"‘’“”\-—–०-९0-9]")
SA_LINES = [n for n in (DROP.sub("", x) for s_ in re.findall(r'"x":\s*("(?:[^"\\]|\\.)*")', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "gita.js"), encoding="utf-8").read())
                        for x in json.loads(s_).split("\n")) if len(n) >= 14]


def trim(t):
    keep = [i for i, ch in enumerate(t) if not DROP.match(ch)]
    plain = "".join(t[i] for i in keep)
    hits = [keep[plain.find(l)] for l in SA_LINES if l in plain]
    if hits:
        t = t[: min(hits)]
    return re.sub(r"\s*(श्रीभगवानुवाच|अर्जुन उवाच|स[ञं]जय उवाच)\s*$", "", t.strip()).strip()


def render(c, v, e):
    if e is None:
        return None
    if "see" in e:
        return f"(श्लोक {v}–{e['see']} का अर्थ एक साथ, श्लोक {e['see']} के नीचे)"
    t = trim(join(e["t"]))
    if (c, v) in CORRECTIONS:
        a, b = CORRECTIONS[(c, v)]
        assert a in t, (c, v)
        t = t.replace(a, b)
    sp = join(e["sp"])
    return (sp + " — " if sp else "") + t

js = [[render(c + 1, v + 1, e) for v, e in enumerate(out[c])] for c in range(18)]
dev = str.maketrans("0123456789", "०१२३४५६७८९")
js = [[(x.translate(dev) if x else x) for x in ch] for ch in js]
print("// Hindi meaning of each verse: Lokmanya Tilak, Gita Rahasya, Hindi translation by Madhavrao Sapre (1st Hindi ed.")
print("// 1917; text of the 7th printing, 1933, hindikosh digital edition). Public domain. Extracted by tools/extract_tilak_hindi.py")
print("window.GITA_HI_SRC = " + json.dumps({"en": "Hindi meaning: Lokmanya Bal Gangadhar Tilak, Gita Rahasya, Hindi translation by Madhavrao Sapre (first Hindi edition 1917; text of the 7th printing, 1933). Public domain.",
      "hi": "हिन्दी अर्थ: लोकमान्य बाल गंगाधर तिलक, श्रीमद्भगवद्गीतारहस्य, हिन्दी अनुवाद माधवराव सप्रे (प्रथम हिन्दी संस्करण १९१७; पाठ सप्तम मुद्रण, १९३३)। सार्वजनिक।",
      "url": "https://archive.org/details/tilak-gita-rahasya-hindi_202010"}, ensure_ascii=False) + ";")
print("window.GITA_HI = " + json.dumps(js, ensure_ascii=False, indent=0) + ";")
print(f"missing: {missing}", file=sys.stderr)
