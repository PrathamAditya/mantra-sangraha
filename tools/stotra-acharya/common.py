"""Shared helpers for tools/stotra-acharya: turn a Wikisource action=parse page into verses, compare two witnesses."""
import re, json, html, os, sys, hashlib, unicodedata, difflib
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "stotra"))
from witness import iast, skel
D2A = str.maketrans("०१२३४५६७८९", "0123456789")

def load(pagesdir, wiki, title):
    fp = os.path.join(pagesdir, hashlib.sha1((wiki + title).encode()).hexdigest()[:10] + ".json")
    return json.load(open(fp, encoding="utf-8"))

def page_text(rec):
    """rendered HTML -> plain text lines (only the content area, no navigation)"""
    h = rec["html"]
    h = re.sub(r"<(?:style|script)[^>]*>.*?</(?:style|script)>", "", h, flags=re.S)
    h = re.sub(r"<span class=\"pagenum[^>]*>.*?</span>", "", h, flags=re.S)
    h = re.sub(r"<sup[^>]*class=\"reference\".*?</sup>", "", h, flags=re.S)
    h = re.sub(r"<(?:br|/p|/div|/li|/tr|/dd|/dt)\b[^>]*>", "\n", h)
    t = re.sub(r"<[^>]+>", "", h)
    t = html.unescape(t).replace("\xa0", " ").replace("​", "").replace("‌", "").replace("‍", "")
    t = unicodedata.normalize("NFC", t)
    t = re.sub(r"[ \t]+", " ", t)
    return "\n".join(l.strip() for l in t.split("\n"))

# a verse-number marker at the end of a line: ॥ १० ॥ / ।। १३ । / || 12 || / ॥१००॥ (digits Devanagari or latin), optionally a trailing danda
MARK = re.compile(r"[॥।|]{0,2}\s*([०-९0-9]+)\s*[॥।|]{0,2}\s*$")

def verses_by_marker(t):
    """returns [(printed_number, [lines])] splitting after every line that ends in a number marker"""
    out, cur = [], []
    for l in t.split("\n"):
        l = l.strip()
        if not l: continue
        m = MARK.search(l)
        if m and (m.start() > 0 or True) and len(l) - len(m.group(0)) >= 0:
            body = l[:m.start()].strip()
            if body: cur.append(body)
            out.append((int(m.group(1).translate(D2A)), cur)); cur = []
        else: cur.append(l)
    return out, cur

def fmt(lines):
    """lines of one verse -> site format: each line but the last ends ' ।', the last ' ॥' (the reader adds the number)"""
    ls = [re.sub(r"[\s।॥|!,.-]+$", "", re.sub(r"\s+", " ", l)).strip() for l in lines if l.strip()]
    ls = [l for l in ls if l]
    return "\n".join(l + (" ॥" if i == len(ls) - 1 else " ।") for i, l in enumerate(ls))

def sk(x): return skel(iast(re.sub(r"[ऽ]", "", x)))

def diffs(a, b):
    """list of (a_snip, b_snip) where the sandhi-neutral skeletons of two readings differ"""
    sa, sb = sk(a), sk(b)
    if sa == sb: return []
    sm = difflib.SequenceMatcher(None, sa, sb, autojunk=False)
    return [(sa[max(0, i1 - 8):i2 + 8], sb[max(0, j1 - 8):j2 + 8]) for t, i1, i2, j1, j2 in sm.get_opcodes() if t != "equal"]

def inner_diffs(a, b):
    """diff of two skeleton strings, ignoring ragged start/end (window slack); returns [(a_part, b_part)]"""
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    ops = sm.get_opcodes()
    eq = [i for i, o in enumerate(ops) if o[0] == "equal" and o[2] - o[1] >= 6]
    if not eq: return [(a, b, a, b)]
    out = []
    for t, i1, i2, j1, j2 in ops[eq[0]:eq[-1] + 1]:
        if t != "equal": out.append((a[max(0, i1 - 5):i2 + 5], b[max(0, j1 - 5):j2 + 5], a[i1:i2], b[j1:j2]))
    return out

def norm_words(s):
    """normalisation used only for comparing: ASCII colon -> visarga, hyphens/danda out, anusvara before a stop -> that stop's nasal"""
    s = s.replace(":", "ः").replace("-", " ").replace("‍", "")
    return [w for w in re.split(r"[\s।॥|\.,!\[\]()]+", s) if w]

def nasal_key(w):
    """word -> comparison key: anusvara/nasal-conjunct merged, ऽ dropped"""
    w = unicodedata.normalize("NFC", w).replace("ऽ", "")
    for nas, groups in (("ङ", "कखगघ"), ("ञ", "चछजझ"), ("ण", "टठडढ"), ("न", "तथदध"), ("म", "पफबभ")):
        for g in groups: w = w.replace(nas + "्" + g, "ं" + g)
    return w

def word_diff(wa, wb):
    """opcodes on nasal_key'd words; returns [(a_words, b_words)] excluding equal"""
    ka, kb = [nasal_key(w) for w in wa], [nasal_key(w) for w in wb]
    sm = difflib.SequenceMatcher(None, ka, kb, autojunk=False)
    return [(wa[i1:i2], wb[j1:j2]) for t, i1, i2, j1, j2 in sm.get_opcodes() if t != "equal"]

def locate(verse_words, witness_words, hint=None, win=None):
    """cut from witness_words the stretch that best matches verse_words (anchors by skeleton words); hint = index of the witness
    position at which the verse ends (e.g. its number marker). Returns the sub-list."""
    n = len(verse_words); end = hint if hint is not None else len(witness_words)
    w = witness_words[max(0, end - n * 3 - 10):end + 3]
    ka = [sk(x) for x in verse_words]; kb = [sk(x) for x in w]
    sm = difflib.SequenceMatcher(None, ka, kb, autojunk=False)
    bl = [b for b in sm.get_matching_blocks() if b.size >= 1 and len(ka[b.a]) > 2]
    if not bl: return []
    # take the blocks, choose the dominant diagonal (b - a)
    from collections import Counter
    diag = Counter()
    for b in bl: diag[b.b - b.a] += b.size
    d0 = diag.most_common(1)[0][0]
    return w[max(0, d0):d0 + n + 2]

def locate_seq(verse_words, kb, bw, start=0):
    """find the verse in the witness word list bw (kb = skeleton of each word) by anchoring on 3 consecutive words (tries
    several anchors), searching forward from `start`. Returns (index_of_verse_start, window) or (None, [])."""
    n = len(verse_words); ka = [sk(w) for w in verse_words]
    for off in list(range(0, max(1, n - 2))):
        anc = ka[off:off + 3]
        if len(anc) < 3 or any(len(x) < 2 for x in anc): continue
        for i in range(start, len(kb) - 2):
            if kb[i] == anc[0] and kb[i + 1] == anc[1] and kb[i + 2] == anc[2]:
                s = max(0, i - off)
                return s, bw[s:s + n + 1]
    return None, []

def compare_report(V1, wit_text, start_marker=None, ignore=None):
    """V1 = [lines per verse] from the primary; wit_text = plain text of the second witness. Anchors each verse in the witness
    (in order) and returns [(verse_no, [(primary_words, witness_words)])] for word-level differences."""
    t = wit_text if start_marker is None else wit_text[wit_text.index(start_marker):]
    bw = norm_words(t); kb = [sk(w) for w in bw]
    pos, out = 0, []
    for i, lines in enumerate(V1):
        wa = norm_words(" ".join(lines))
        s, seg = locate_seq(wa, kb, bw, pos)
        if s is None: out.append((i + 1, "NOT FOUND")); continue
        pos = s
        d = word_diff(wa, seg)
        d = [(x, y) for x, y in d if not (y and all(re.fullmatch(r"[०-९0-9]+|प्|Bruha-\d+", z) for z in y) and not x)]
        if d and not d[-1][0]: d = d[:-1]
        if d: out.append((i + 1, d))
    return out
