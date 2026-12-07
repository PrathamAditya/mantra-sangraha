"""Helpers to pull verses out of Sanskrit Wikisource wikitext and compare two witnesses.
Used by build_stotra_more.py. Comparison texts (GRETIL Bhagavata, a second Wikisource page) are read, never copied."""
import re, unicodedata, difflib

def poem_text(wt):
    t = "\n".join(re.findall(r"<poem>(.*?)</poem>", wt, re.S)) or wt
    t = re.sub(r"<span[^>]*>|</span>|'''|''", "", t)
    t = re.sub(r"\[https?://\S+ ([^\]]*)\]", r"\1", t)       # keep link text
    t = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1", t)
    t = re.sub(r"\{\{[^}]*\}\}", "", t)
    t = t.replace("|", "।").replace("..", "॥").replace(" .", " ।")
    t = unicodedata.normalize("NFC", t)
    return t

NUM = r"[०-९0-9]+"
def verses_numbered(t):
    """split at ॥N॥ / ।।N।। markers; returns list of (number, text-without-number)"""
    t = t.replace("।।", "॥")
    parts = re.split(r"(॥\s*(?:" + NUM + r")\s*॥)", t)
    out, buf = [], ""
    for p in parts:
        m = re.fullmatch(r"॥\s*(" + NUM + r")\s*॥", p)
        if m:
            n = int(m.group(1).translate(str.maketrans("०१२३४५६७८९", "0123456789")))
            out.append((n, buf.strip())); buf = ""
        else: buf += p
    return out, buf.strip()

# Devanagari -> IAST (enough for comparison with GRETIL)
V = {"अ":"a","आ":"ā","इ":"i","ई":"ī","उ":"u","ऊ":"ū","ऋ":"ṛ","ॠ":"ṝ","ऌ":"ḷ","ए":"e","ऐ":"ai","ओ":"o","औ":"au"}
M = {"ा":"ā","ि":"i","ी":"ī","ु":"u","ू":"ū","ृ":"ṛ","ॄ":"ṝ","ॢ":"ḷ","े":"e","ै":"ai","ो":"o","ौ":"au"}
C = {"क":"k","ख":"kh","ग":"g","घ":"gh","ङ":"ṅ","च":"c","छ":"ch","ज":"j","झ":"jh","ञ":"ñ","ट":"ṭ","ठ":"ṭh","ड":"ḍ","ढ":"ḍh","ण":"ṇ",
     "त":"t","थ":"th","द":"d","ध":"dh","न":"n","प":"p","फ":"ph","ब":"b","भ":"bh","म":"m","य":"y","र":"r","ल":"l","ळ":"ḷ","व":"v",
     "श":"ś","ष":"ṣ","स":"s","ह":"h"}
def iast(s):
    out = []; i = 0; s = unicodedata.normalize("NFC", s)
    while i < len(s):
        c = s[i]
        if c in C:
            out.append(C[c]); n = s[i + 1] if i + 1 < len(s) else ""
            if n == "्": i += 2; continue
            if n in M: out.append(M[n]); i += 2; continue
            out.append("a"); i += 1; continue
        if c in V: out.append(V[c])
        elif c == "ं": out.append("ṃ")
        elif c == "ः": out.append("ḥ")
        elif c == "ँ": out.append("m̐")
        elif c == "ऽ": out.append("'")
        elif c == "ॐ": out.append("oṃ")
        else: out.append(c)
        i += 1
    return "".join(out)

def skel(s):
    """letters only, sandhi-neutral enough for spotting typing errors"""
    s = s.lower().replace("ṃ", "m").replace("ṅ", "m").replace("ñ", "m").replace("ṇ", "n")
    return re.sub(r"[^a-zāīūṛṝḷṭḍśṣḥ]", "", s).replace("ḥ", "")

def diff(a, b):
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    return [(a[max(0, i1 - 6):i2 + 6], b[max(0, j1 - 6):j2 + 6]) for t, i1, i2, j1, j2 in sm.get_opcodes() if t != "equal"]
