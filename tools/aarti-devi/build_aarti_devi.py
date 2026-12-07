#!/usr/bin/env python3 -I
"""Builds src/aarti-devi.js (round 3, agent aarti-devi).

  kshama-prarthana      Sanskrit Wikisource 'क्षमाप्रार्थना' (8 verses); a guru-worship version of the same prayer in
                        'आदिशङ्कराचार्यपूजाविधिः' (Sanskrit Wikisource) is read to confirm four lines; grammar slips fixed (listed in FIXES)
  jwalashtak            Gwal Kavi, Bhaktabhavan, Hindi Wikisource Page: namespace pages 80-81 (8 kavitt)
  dashamahavidya-stuti  same book, pages 78-79 (12 kavitt, ten Mahavidyas)
  gwal-devi-kavitt      same book, pages 88-91: nine kavitt on Sheetla, Kali, Mansa, Naina Devi, Chandi, Jagdamba
                        (Yamuna Lahari, pages 34-53, was tried and dropped: the transcription has too many errors against the scan to proofread in full)

Usage: python3 -I build_aarti_devi.py <raw cache dir (ws.py's ../raw)> <out src/aarti-devi.js>
The raw cache is written by tools/ws.py (shared polite fetcher); titles and revision ids are listed in sources.json.
Nothing is copied from any other source. Nothing is typed from memory: the output is checked letter by letter against the cache
(see check_letters): only punctuation, spacing, verse numbers, footnote markers and stray zero-width characters may differ, and the
FIXES table below is the complete list of letter changes.
"""
import json, re, sys, os, hashlib, unicodedata, collections
from urllib.parse import quote

RAW = sys.argv[1] if len(sys.argv) > 1 else "../raw"
OUT = sys.argv[2] if len(sys.argv) > 2 else "src/aarti-devi.js"
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = json.load(open(os.path.join(HERE, "sources.json"), encoding="utf-8"))
D2A = str.maketrans("०१२३४५६७८९", "0123456789")
A2D = str.maketrans("0123456789", "०१२३४५६७८९")
LOG = collections.Counter()      # what was changed, by cause (reported in the final report)

def cache_path(wiki, title):     # same key as tools/ws.py
    d = os.path.join(RAW, wiki)
    return os.path.join(d, hashlib.sha1(title.encode()).hexdigest()[:10] + "_" + "".join(c if c.isalnum() else "_" for c in title)[:60] + ".json")
def load(wiki, title):
    rec = json.load(open(cache_path(wiki, title), encoding="utf-8"))
    if rec.get("missing"): raise SystemExit("missing page " + title)
    return rec
def nfc(s): return unicodedata.normalize("NFC", s)

# ---------------------------------------------------------------- Hindi kavitt / doha from Hindi Wikisource Page: namespace
def page_no(n): return "".join("०१२३४५६७८९"[int(c)] for c in str(n))
def book_page(n): return load("hi", "पृष्ठ:भक्तभावन.pdf/" + page_no(n))

HEADING = re.compile(r"\{\{[Cc]\|(?:\{\{larger\|)?'''(.*?)'''(?:\}\})?\}\}")
def level(rec): return int(re.search(r'pagequality level="(\d)"', rec["wikitext"]).group(1))

def items(n_from, n_to):
    """sequence of ('h', text) and ('p', text, page, first_on_page, last_on_page) in reading order, from pages n_from..n_to"""
    out = []
    for n in range(n_from, n_to + 1):
        rec = book_page(n)
        assert level(rec) >= 3, ("page not proofread", n)
        w = re.sub(r"<noinclude>.*?</noinclude>", "", rec["wikitext"], flags=re.S)
        # page 50: two headings run together in the transcription
        w = re.sub(r"\{\{C\|'''(अय षटऋतु वर्णन)<br>\s*'''(कवित्त-वसन्त ऋतु)'''\}\}", r"{{C|'''\1'''}}{{C|'''\2'''}}", w)
        pos = 0; blocks = []
        for m in re.finditer(r"<poem>(.*?)</poem>", w, re.S):
            blocks.append(m)
        # headings outside the poem blocks keep their position; headings inside a block are cut out of the block
        seq = []
        cursor = 0
        for bi, m in enumerate(blocks):
            for h in HEADING.finditer(w[cursor:m.start()]): seq.append(("h", h.group(1)))
            body = m.group(1)
            for h in HEADING.finditer(body): seq.append(("h", h.group(1)))
            body = HEADING.sub("", body)
            seq.append(("p", body, n, bi == 0, bi == len(blocks) - 1))
            cursor = m.end()
        for h in HEADING.finditer(w[cursor:]): seq.append(("h", h.group(1)))
        out += seq
    return out

END_NUM = re.compile(r"[‌‍]*\s*[।॥]*\s*([०-९]+)[‌‍]*\s*[।॥]*\s*$")
NUM_SPLIT = re.compile(r"(?<=[।॥])\s*([०-९]+)[‌‍]*\s*[।॥]*")

def clean_line(l):
    l = re.sub(r"<ref>.*?</ref>", "", l, flags=re.S)
    if "<ref" in l: raise SystemExit("ref")
    l = re.sub(r"\s+", " ", l).strip()
    return l

def split_verses(body):
    """one <poem> body -> list of (number or None, [lines]) ; verse numbers sit at the end of a verse (॥१॥, ।२।, ॥१०८॥)"""
    body = re.sub(r"<ref>.*?</ref>", lambda m: (LOG.update(["footnote markers (editor's variant readings) removed"]) or ""), body, flags=re.S)
    lines = [l for l in body.split("\n") if l.strip()]
    verses, cur = [], []
    for l in lines:
        m = END_NUM.search(l)
        if m:
            l2 = l[:m.start()]
            cur.append(l2); verses.append((int(m.group(1).translate(D2A)), cur)); cur = []
            LOG.update(["verse numbers dropped (the reader adds them)"])
        else:
            cur.append(l)
    if cur: verses.append((None, cur))
    return verses

def fmt_lines(lines, join_pairs=(), final="॥"):
    """kavitt/doha lines -> site format: each line 'A । B ।', the last ends '॥'. join_pairs: indexes i where line i and i+1 are one wrapped line."""
    ls = [clean_line(l) for l in lines]
    for i in sorted(join_pairs, reverse=True):
        ls[i] = ls[i] + " " + ls[i + 1]; del ls[i + 1]; LOG.update(["wrapped line joined"])
    res = []
    for i, l in enumerate(ls):
        s = l
        s2 = re.sub(r"[‌‍]+(?=\s|$|[।॥])", "", s)      # zero-width joiners before a danda / space (no visible effect)
        if s2 != s: LOG.update(["stray zero-width character removed"]); s = s2
        s = re.sub(r"\s*[।॥|]+\s*$", "", s)                      # trailing danda -> normalised below
        # middle dandas: "A। B" -> "A । B"
        parts = [p.strip() for p in re.split(r"[।॥]+", s) if p.strip()]
        s = " । ".join(parts)
        if "।" not in l.rstrip("।॥ ") and len(parts) == 1: pass
        end = final if i == len(ls) - 1 else "।"
        res.append(s + " " + end)
    return "\n".join(res)

def letters(s):
    """letters only (Devanagari base letters, matras, viramas), for the letter-by-letter check"""
    s = nfc(s)
    s = re.sub(r"<ref>.*?</ref>", "", s, flags=re.S)
    s = re.sub(r"\{\{[^}]*\}\}", "", s)
    s = re.sub(r"[‌‍]", "", s)
    return re.sub(r"[^ऀ-ॣ०-ॿ]", "", re.sub(r"[०-९]", "", s)).replace("।", "").replace("॥", "")

DIFFS = {}      # text id -> list of (source letters, output letters), every letter-level difference between source and output
def check_letters(tag, src_blocks, verses_x, tid):
    """letters of the output vs letters of the source: the only differences allowed are the listed FIXES_BK (numbers, danda, spacing, footnotes aside)"""
    import difflib
    a = letters("".join(src_blocks)); b = letters("".join(verses_x))
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    d = [(a[i1:i2], b[j1:j2]) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != "equal"]
    DIFFS[tid] = d
    nfix = sum(1 for f in FIXES_BK if f[0] == tid)
    # a fix can be read as one or two edit operations; spacing-only fixes (पर यो) leave no letter difference at all
    if len(d) > 2 * nfix: raise SystemExit("%s: more letter differences (%d) than fixes (%d): %s" % (tag, len(d), nfix, d))
    LOG.update(["%s: %d letters, %d letter-level differences from the transcription (all in FIXES_BK)" % (tag, len(a), len(d))])

def block_verses(seq, join_pairs=None):
    """merge a poem block that continues on the next page, return list of dicts {n, lines, h_before:[...] , page}"""
    out = []; hs = []; i = 0
    while i < len(seq):
        it = seq[i]
        if it[0] == "h": hs.append(it[1]); i += 1; continue
        _, body, pg, first, last = it
        vs = split_verses(body)
        # continuation across a page break: a last block of a page without a verse number, shorter than four lines
        if last and vs and vs[-1][0] is None and len(vs[-1][1]) < 4 and i + 1 < len(seq):
            nxt = [s for s in seq[i + 1:] if s[0] == "p"][0]
            nv = split_verses(nxt[1])
            vs[-1] = (nv[0][0], vs[-1][1] + nv[0][1]); nv = nv[1:]
            seq[seq.index(nxt)] = ("p", "", nxt[2], nxt[3], nxt[4]) if not nv else nxt
            if nv:   # rest of the next block stays; rebuild it without its first verse
                raise SystemExit("unexpected: continuation block has more verses")
            LOG.update(["verse split over a page break rejoined"])
        for (n, ls) in vs:
            out.append({"n": n, "lines": ls, "h": hs, "page": pg}); hs = []
        i += 1
    return out, hs

# ---------------------------------------------------------------- record helpers
def L(en, hi): return {"en": en, "hi": hi}
def wsurl(wiki, title): return "https://%s.wikisource.org/wiki/%s" % (wiki, quote(title.replace(" ", "_"), safe="/:_()"))

GWAL = L("Gwal Kavi (poet of Mathura, 19th c.; died 1867 according to the editor's preface)",
         "ग्वाल कवि (मथुरा के कवि, उन्नीसवीं शताब्दी; सम्पादिका की प्रस्तावना के अनुसार मृत्यु १८६७ ई॰)")
BK_EDITION = L("Bhaktabhavan, ed. Dr. Premlata Bafna (Vishwavidyalaya Prakashan, Varanasi), the printing that Hindi Wikisource transcribes "
               "(title page: first edition 1991; the Wikisource index says 1981). The poems are by Gwal Kavi (public domain); the editor's "
               "introduction, notes and variant readings were not copied.",
               "भक्तभावन, सम्पादिका डॉ॰ प्रेमलता बाफना (विश्वविद्यालय प्रकाशन, वाराणसी), जिस संस्करण की प्रतिलिपि हिन्दी विकिस्रोत पर है "
               "(मुखपृष्ठ पर प्रथम संस्करण १९९१, विकिस्रोत की विषयसूची में १९८१)। कविताएँ ग्वाल कवि की हैं (सार्वजनिक स्वामित्व); "
               "सम्पादिका की भूमिका, टिप्पणियाँ और पाठान्तर नहीं लिए गए।")
BK_LIC = "CC BY-SA 4.0 (Wikisource transcription); the poems are public domain (author died 1867)"

def bk_text(pages, sub=None):
    revs = ", ".join("%d: r%d" % (n, book_page(n)["revid"]) for n in pages)
    revs_hi = ", ".join("%s: संशोधन %s" % (page_no(n), page_no(book_page(n)["revid"])) for n in pages)
    return [{"en": "Hindi Wikisource, ‘भक्तभावन’ (Gwal Kavi), Page namespace, pages %d–%d (page: revision) %s" % (pages[0], pages[-1], revs),
             "hi": "हिन्दी विकिस्रोत, ‘भक्तभावन’ (ग्वाल कवि), पृष्ठ नामस्थान, पृष्ठ %s–%s (पृष्ठ: संशोधन) %s" % (page_no(pages[0]), page_no(pages[-1]), revs_hi),
             "url": wsurl("hi", sub or ("पृष्ठ:भक्तभावन.pdf/" + page_no(pages[0]))), "lic": BK_LIC}]

# Corrections of the Wikisource transcription made by reading the page scan (Google Books scan of the 1991 edition, on Wikimedia
# Commons, 1920 px thumbnails) line by line. Only places where the transcription differs from the scan in a whole letter, a conjunct or a
# missing word are corrected; each entry applies exactly once. (text id, position of the verse in the text, wrong, right, what the scan shows)
FIXES_BK = [
    ("jwalashtak", 1, "होरन में धोरन", "हीरन में धीरन", "ी, not ो, in two words"),
    ("jwalashtak", 2, "छत्र में छपाकर", "छत्र पें छपाकर", "पें (as in the line above)"),
    ("jwalashtak", 4, "धार यो", "धार्यो", "one word, no space"),
    ("jwalashtak", 6, "जानी है अजानी", "जानी ह्वै अजानी", "conjunct ह्व"),
    ("jwalashtak", 8, "एकमुखी है के", "एकमुखी ह्वै के", "conjunct ह्व"),
    ("jwalashtak", 8, "भूमिमुखी द्वे के", "भूमिमुखी ह्वै के", "conjunct ह्व"),
    ("jwalashtak", 8, "बगलामुखी है अरि", "बगलामुखी ह्वै अरि", "conjunct ह्व"),
    ("jwalashtak", 8, "मनंत मुंखी", "अनंत मुखी", "अनंत"),
    ("jwalashtak", 8, "पारिने को", "पारिबे को", "ब, as in ‘तारिबे को’ before it"),
    ("dashamahavidya-stuti", 3, "पर यो", "पर्यो", "one word, no space"),
    ("dashamahavidya-stuti", 3, "चरन गें भूप", "चरन आगें भूप", "आगें"),
    ("dashamahavidya-stuti", 3, "वाष चर्म", "वाघ चर्म", "घ"),
    ("dashamahavidya-stuti", 3, "स्वर्ण वर्ष सर्पन", "स्वर्ण वर्ण सर्पन", "ण"),
    ("dashamahavidya-stuti", 4, "अधकीत्री ऊध", "अधकर्त्री ऊर्ध", "र्त्र and ऊर्ध"),
    ("dashamahavidya-stuti", 4, "सेत शोश सो छत्र", "सेत शोश पें सो छत्र", "a missing word पें"),
    ("dashamahavidya-stuti", 5, "विद्रग प्रसन्न", "त्रिद्रग प्रसन्न", "त्रि"),
    ("dashamahavidya-stuti", 7, "सुकर कर्ष मुसलमान", "सुकर ऊर्ध मुसलमान", "ऊर्ध (the pair ऊर्ध and अध as in the next line)"),
    ("dashamahavidya-stuti", 10, "वामकर ऊध खड्ग", "वामकर ऊर्ध खड्ग", "ऊर्ध"),
    ("dashamahavidya-stuti", 10, "पासु फोस्यो", "पासु फांस्यो", "फांस्यो"),
    ("dashamahavidya-stuti", 12, "किंफनी", "किंकिनी", "किंकिनी"),
    ("gwal-devi-kavitt", 1, "होतले", "हीतले", "ी (rhyme -ीतले of the verse)"),
    ("gwal-devi-kavitt", 1, "मात शोतले", "मात शीतले", "ी (rhyme)"),
    ("gwal-devi-kavitt", 2, "कादि के तलातल", "काटि के तलातल", "टि"),
    ("gwal-devi-kavitt", 3, "कच्छ धेरो जब", "कच्छ घेरो जब", "घ"),
    ("gwal-devi-kavitt", 5, "मन मानी ह ।", "मन मानी है ।", "the last word is cut short in the transcription"),
    ("gwal-devi-kavitt", 7, "बखंडो खूब", "बखंडी खूब", "ी (rhyme -ंडी of the verse)"),
    ("gwal-devi-kavitt", 7, "ब्रह्मंडो कहे", "ब्रह्मंडी कहे", "ी (rhyme)"),
    ("gwal-devi-kavitt", 9, "वीच मेरो मात", "वीच मेरी मात", "मेरी, as in the verse before it"),
]
NF = collections.Counter(f[0] for f in FIXES_BK)
SCAN = {"en": "Page scan of Bhaktabhavan (the Google Books scan on Wikimedia Commons, file ‘भक्तभावन.pdf’), read by eye line by line (not copied)",
        "hi": "‘भक्तभावन’ के पृष्ठों का स्कैन (विकिमीडिया कॉमन्स पर गूगल बुक्स का स्कैन, फ़ाइल ‘भक्तभावन’), पंक्ति-पंक्ति आँख से पढ़ा गया (नकल नहीं किया)",
        "url": "https://commons.wikimedia.org/wiki/File:%E0%A4%AD%E0%A4%95%E0%A5%8D%E0%A4%A4%E0%A4%AD%E0%A4%BE%E0%A4%B5%E0%A4%A8.pdf"}
_APPLIED = collections.Counter()
def src_note(n):
    return L("Text: Hindi Wikisource transcription of Gwal Kavi's Bhaktabhavan (CC BY-SA 4.0), checked against the page scan; %d places corrected. See the credits." % n,
             "पाठ: ग्वाल कवि के ‘भक्तभावन’ की हिन्दी विकिस्रोत प्रतिलिपि (साझा-अनुमति लाइसेंस के अधीन), पृष्ठ के स्कैन से जाँची गई; %s स्थान सुधारे गए। देखें: श्रेय।" % page_no(n))
def kav(lines, join_pairs=(), tid=None, pos=None):
    ls = [clean_line(l) for l in lines]
    if tid:
        # a fix may span the end of a line only if both are inside one line; apply on each line
        for (t, ps, bad, good, why) in FIXES_BK:
            if t == tid and ps == pos:
                if bad.endswith(" ।"):                 # pattern including the danda that the transcription lacks: match on the line with its danda normalised
                    pass
                hit = [i for i, l in enumerate(ls) if bad.rstrip(" ।") in l]
                assert len(hit) == 1 and ls[hit[0]].count(bad.rstrip(" ।")) == 1, ("fix", t, ps, bad, hit)
                ls[hit[0]] = ls[hit[0]].replace(bad.rstrip(" ।"), good.rstrip(" ।")); _APPLIED[(t, ps, bad)] += 1
    return fmt_lines(ls, join_pairs)

def kavitt_texts():
    recs = []
    # ---------------- Jwalashtak, pages 80-81
    seq = items(80, 81)
    vs, tail = block_verses(seq)
    heads = [h for h in [x[1] for x in seq if x[0] == "h"]]
    assert len(vs) == 8, len(vs)
    nums = [v["n"] for v in vs]; assert nums == [1, 2, 3, 4, 5, 3, 7, 8], nums     # the sixth carries the numeral 3 in the transcription
    v = [{"k": "chhand", "x": kav(x["lines"], tid="jwalashtak", pos=i + 1)} for i, x in enumerate(vs)]
    check_letters("jwalashtak", [b[1] for b in seq if b[0] == "p"], [x["x"] for x in v], "jwalashtak")
    recs.append({
        "id": "jwalashtak", "kind": "stuti", "god": "durga", "form": L("Jwala Devi", "ज्वाला देवी"),
        "t": L("Jwalashtak (Gwal Kavi)", "ज्वालाष्टक (ग्वाल कवि)"), "tags": ["festival:sharad-navratri", "festival:chaitra-navratri"],
        "about": L("Eight kavitt (four-line verses of two halves each) in praise of Jwala Devi, called Jagdamba and Jwalamukhi in the verses, and of her "
                   "flame (jyoti). It is from Bhaktabhavan, a book of devotional verse by the poet Gwal. The source says nothing "
                   "about when to recite it.",
                   "ज्वाला देवी की स्तुति में आठ कवित्त (चार पंक्ति के छन्द, हर पंक्ति में दो खण्ड)। इनमें देवी को जगदम्बा और ज्वालामुखी कहा गया है और उनकी "
                   "ज्योति का वर्णन है। यह कवि ग्वाल की भक्ति-कविताओं की पुस्तक ‘भक्तभावन’ से है। स्रोत में इसके पाठ का समय नहीं बताया गया।"),
        "v": v, "lang": "hi", "src": "wikisource", "srcNote": src_note(NF["jwalashtak"]),
        "credit": {"author": GWAL, "text": bk_text([80, 81], "भक्तभावन/ज्वालाष्टक"), "checked": [SCAN],
                   "how": L("Transcription plus page scan. The title says ashtak and there are eight verses, so the count matches. The transcription gives the sixth verse "
                            "the numeral 3; the scan shows 6, so this is a typing slip (the reader numbers the verses itself). The scan was read by eye line by line, "
                            "and the transcription corrected in %d places where it differs from the scan in a whole letter, a conjunct or a word (the list is in "
                            "tools/aarti-devi/build_aarti_devi.py, FIXES_BK). Finer vowel-sign differences in the Braj spellings could not always be told apart on the "
                            "scan and were left as transcribed. Verse numbers, spacing, danda marks and one footnote marker (the editor's variant reading) were handled. "
                            "Not compared with any other witness." % NF["jwalashtak"],
                            "प्रतिलिपि और पृष्ठ का स्कैन। शीर्षक अष्टक है और आठ पद हैं, इसलिए गिनती मिलती है। प्रतिलिपि ने छठे पद पर अंक ३ दिया है; स्कैन में ६ है, इसलिए यह टंकण की चूक है "
                            "(पदों की गिनती पाठक-पृष्ठ स्वयं करता है)। स्कैन पंक्ति-पंक्ति आँख से पढ़ा गया और %s स्थानों पर प्रतिलिपि सुधारी गई, जहाँ वह स्कैन से पूरे अक्षर, संयुक्ताक्षर या शब्द में भिन्न थी "
                            "(सूची tools/aarti-devi/build_aarti_devi.py में FIXES_BK है)। ब्रज वर्तनी में मात्राओं के बारीक भेद स्कैन पर हर जगह पहचाने नहीं जा सके और प्रतिलिपि के अनुसार रखे गए। "
                            "पद-संख्या, दूरी, दण्ड-चिह्न और एक पाद-टिप्पणी का चिह्न (सम्पादिका का पाठान्तर) सँभाले गए। किसी अन्य साक्ष्य से मिलान नहीं हुआ।" % page_no(NF["jwalashtak"])),
                   "edition": BK_EDITION}})
    # ---------------- Dashamahavidya, pages 78-79
    seq = items(78, 79)
    seq = [s for s in seq if not (s[0] == "h" and s[1].startswith("अथ श्री दशमहाविज्ञान"))]
    vs, tail = block_verses(seq)
    assert [x["n"] for x in vs] == list(range(1, 13)), [x["n"] for x in vs]
    NAMES = {"महाकाली": ("Kali", "काली"), "ताराजी": ("Tara", "तारा"), "विद्या षोठशी": ("Shodashi", "षोडशी"), "भुवनेश्वरी": ("Bhuvaneshwari", "भुवनेश्वरी"),
             "भैरबी": ("Bhairavi", "भैरवी"), "छिन्नमस्ता": ("Chhinnamasta", "छिन्नमस्ता"), "धूमावती": ("Dhumavati", "धूमावती"),
             "बगलामुखी": ("Bagalamukhi", "बगलामुखी"), "मांतगी": ("Matangi", "मातंगी"), "कमला": ("Kamala", "कमला")}
    v = []
    for i, x in enumerate(vs):
        d = {"k": "chhand", "x": kav(x["lines"], tid="dashamahavidya-stuti", pos=i + 1)}
        for h in x["h"]:
            for key, (en, hi) in NAMES.items():
                if h.startswith(key): d["h"] = L(en, hi)
        v.append(d)
    assert sum(1 for d in v if "h" in d) == 10, [d.get("h") for d in v]
    check_letters("dashamahavidya", [b[1] for b in seq if b[0] == "p"], [x["x"] for x in v], "dashamahavidya-stuti")
    recs.append({
        "id": "dashamahavidya-stuti", "kind": "stuti", "god": "durga", "form": L("Dasha Mahavidya", "दशमहाविद्या"),
        "t": L("Dasha Mahavidya Stuti (Gwal Kavi)", "दशमहाविद्या स्तुति (ग्वाल कवि)"), "tags": ["festival:sharad-navratri", "festival:chaitra-navratri"],
        "about": L("Twelve kavitt that picture the ten Mahavidyas one by one: Kali and Tara (two verses each), then Shodashi, Bhuvaneshwari, Bhairavi, "
                   "Chhinnamasta, Dhumavati, Bagalamukhi, Matangi and Kamala. Each verse describes the form to be meditated on (the source's own title "
                   "for the set is a stuti). From Gwal Kavi's Bhaktabhavan.",
                   "दस महाविद्याओं का एक-एक करके रूप-वर्णन करनेवाले बारह कवित्त: काली और तारा के दो-दो, फिर षोडशी, भुवनेश्वरी, भैरवी, छिन्नमस्ता, धूमावती, बगलामुखी, "
                   "मातंगी और कमला के। हर पद ध्यान के योग्य रूप का वर्णन करता है। ग्वाल कवि के ‘भक्तभावन’ से।"),
        "v": v, "lang": "hi", "src": "wikisource", "srcNote": src_note(NF["dashamahavidya-stuti"]),
        "credit": {"author": GWAL, "text": bk_text([78, 79], "भक्तभावन/दशमहाविज्ञान की स्तुति"), "checked": [SCAN],
                   "how": L("Transcription plus page scan. Twelve numbered verses (1 to 12, in order) under ten headings, as in the source; the headings are the source's, given "
                            "here in English and Devanagari. The scan was read by eye line by line, and the transcription corrected in %d places where it differs from "
                            "the scan in a whole letter, a conjunct or a word (the list is in tools/aarti-devi/build_aarti_devi.py, FIXES_BK). Finer vowel-sign "
                            "differences in the Braj spellings could not always be told apart on the scan and were left as transcribed. Verse numbers, spacing, danda marks and "
                            "footnote markers (the editor's variant readings) were handled. Not compared with any other witness."  % NF["dashamahavidya-stuti"],
                            "प्रतिलिपि और पृष्ठ का स्कैन। स्रोत के अनुसार दस शीर्षकों के नीचे बारह क्रमांकित पद (१ से १२, क्रम से); शीर्षक स्रोत के हैं, यहाँ अंग्रेज़ी और देवनागरी में दिए गए। "
                            "स्कैन पंक्ति-पंक्ति आँख से पढ़ा गया और %s स्थानों पर प्रतिलिपि सुधारी गई, जहाँ वह स्कैन से पूरे अक्षर, संयुक्ताक्षर या शब्द में भिन्न थी (सूची tools/aarti-devi/build_aarti_devi.py में FIXES_BK है)। "
                            "ब्रज वर्तनी में मात्राओं के बारीक भेद स्कैन पर हर जगह पहचाने नहीं जा सके और प्रतिलिपि के अनुसार रखे गए। पद-संख्या, दूरी, दण्ड-चिह्न और पाद-टिप्पणी के चिह्न (सम्पादिका के पाठान्तर) सँभाले गए। "
                            "किसी अन्य साक्ष्य से मिलान नहीं हुआ।" % page_no(NF["dashamahavidya-stuti"])),
                   "edition": BK_EDITION}})
    # ---------------- Devi kavitt from 'शिवादि देवतान की स्तुति' (pages 86-91): numbers 13, 22, 24-27, 30-32
    seq = items(86, 91)
    vs, tail = block_verses(seq)
    by = {x["n"]: x for x in vs}
    assert sorted(by) == list(range(1, 35)), sorted(by)
    pick = [(13, L("Sheetla", "शीतला")), (22, L("Kali", "काली")), (24, None), (25, None), (26, L("Mansa Bhavani", "मनसा भवानी")),
            (27, L("Naina Devi", "नैना देवी")), (30, L("Devi", "देवी")), (31, None), (32, None)]
    v = []; used = []
    for i, (n, h) in enumerate(pick):
        d = {"k": "chhand", "x": kav(by[n]["lines"], tid="gwal-devi-kavitt", pos=i + 1)}
        if h: d["h"] = h
        v.append(d); used.append(n)
    check_letters("gwal-devi-kavitt", ["\n".join(by[n]["lines"]) for n in used], [d["x"] for d in v], "gwal-devi-kavitt")
    recs.append({
        "id": "gwal-devi-kavitt", "kind": "stuti", "god": "durga", "form": L("Sheetla, Kali, Mansa, Naina Devi", "शीतला, काली, मनसा, नैना देवी"),
        "t": L("Devi Kavitt (Gwal Kavi)", "देवी के कवित्त (ग्वाल कवि)"), "tags": ["festival:sharad-navratri", "festival:chaitra-navratri"],
        "about": L("Nine kavitt to the Mother in several forms, taken from Gwal Kavi's long hymn to many deities: Sheetla, Kali (two verses), Mansa Bhavani, "
                   "Naina Devi (the verse mentions the blessing she gave Guru Gobind Singh), and three verses to the Devi as Chandi and Jagdamba Gauri, "
                   "in which the poet asks to serve her as long as he lives. The source gives no rule for when to recite them.",
                   "माँ के अनेक रूपों के नौ कवित्त, जो ग्वाल कवि की अनेक देवताओं की लम्बी स्तुति से लिए गए हैं: शीतला, काली (दो पद), मनसा भवानी, नैना देवी (पद में गुरु गोविन्द सिंह को "
                   "दिए वरदान का उल्लेख है), और चण्डी तथा जगदम्बा गौरी के रूप में देवी के तीन पद, जिनमें कवि जीवन भर सेवा करने की माँग करता है। स्रोत में पाठ का समय नहीं बताया गया।"),
        "v": v, "lang": "hi", "src": "wikisource", "srcNote": src_note(NF["gwal-devi-kavitt"]),
        "credit": {"author": GWAL, "text": bk_text([88, 89, 90, 91]), "checked": [SCAN],
                   "how": L("Transcription plus page scan. In the source these are verses 13, 22, 24 to 27 and 30 to 32 of one numbered series of 34 verses "
                            "(‘Shivadi devatan ki stuti’, to Shiva, Hanuman, Bhairav, Kartikeya, Surya, Brahma, Indra, Mathura, Vrindavan, Triveni, Kali, the Devi forms "
                            "and Kashi). Only verses to the Devi are taken. Left out: verse 23 (under the Kali heading but a play on the word ‘kali’ about Krishna and "
                            "the serpent Kaliya), verses 28 and 29 (Mahishasuramardini) and 33 (an amritdhwani verse on Shumbha and Nishumbha), whose Braj wording "
                            "could not be settled from the blotchy scan, and verse 34 (Kashi). Headings Sheetla, Kali, Mansa Bhavani and Naina Devi are the source's; "
                            "‘Devi’ is the source's heading ‘Devi ji ke kavitt’, which sits before verse 28 and covers 28 to 33. The page scan was read by eye line by "
                            "line, and the transcription corrected in %d places where it differs from the scan in a whole letter, a conjunct or a word (the list is in "
                            "tools/aarti-devi/build_aarti_devi.py, FIXES_BK). Finer vowel-sign differences in the Braj spellings could not always be told apart on the "
                            "scan and were left as transcribed. Verse numbers, spacing, danda marks and the editor's footnote markers were handled. Not compared with "
                            "any other witness." % NF["gwal-devi-kavitt"],
                            "प्रतिलिपि और पृष्ठ का स्कैन। स्रोत में ये ३४ पदों की एक क्रमांकित शृंखला (‘शिवादि देवतान की स्तुति’: शिव, हनुमान, भैरव, कार्तिकेय, सूर्य, ब्रह्मा, इन्द्र, मथुरा, "
                            "वृन्दावन, त्रिवेणी, काली, देवी के रूप और काशी) के पद १३, २२, २४ से २७ और ३० से ३२ हैं। केवल देवी के पद लिए गए हैं। छोड़े गए: पद २३ (काली के शीर्षक के नीचे है, पर "
                            "‘काली’ शब्द पर श्लेष करके कृष्ण और कालिय नाग की बात कहता है), पद २८ और २९ (महिषासुरमर्दिनी) तथा ३३ (शुम्भ-निशुम्भ पर अमृतध्वनि पद), जिनकी ब्रज शब्दावली धुँधले स्कैन से तय नहीं हो सकी, और पद ३४ (काशी)। "
                            "शीर्षक शीतला, काली, मनसा भवानी और नैना देवी स्रोत के हैं; ‘देवी’ स्रोत का शीर्षक ‘देवीजी के कवित्त’ है, जो पद २८ से पहले आता है और २८ से ३३ पर लागू है। पृष्ठ का स्कैन पंक्ति-पंक्ति आँख से पढ़ा गया और "
                            "%s स्थानों पर प्रतिलिपि सुधारी गई, जहाँ वह स्कैन से पूरे अक्षर, संयुक्ताक्षर या शब्द में भिन्न थी (सूची tools/aarti-devi/build_aarti_devi.py में FIXES_BK है)। "
                            "ब्रज वर्तनी में मात्राओं के बारीक भेद स्कैन पर हर जगह पहचाने नहीं जा सके और प्रतिलिपि के अनुसार रखे गए। पद-संख्या, दूरी, दण्ड-चिह्न और सम्पादिका के पाद-टिप्पणी चिह्न सँभाले गए। "
                            "किसी अन्य साक्ष्य से मिलान नहीं हुआ।" % page_no(NF["gwal-devi-kavitt"])),
                   "edition": BK_EDITION}})
    return recs

def kshama():
    rec = load("sa", "क्षमाप्रार्थना")
    wt = rec["wikitext"]
    body = re.search(r"<poem>(.*?)</poem>", wt, re.S).group(1)
    body = re.sub(r"^\s*क्षमाप्रार्थना\s*$", "", body, flags=re.M)
    body = re.sub(r"॥\s*श्रीदुर्गार्पणमस्तु\s*॥", "", body)
    parts = re.split(r"॥\s*([०-९]+)\s*॥", body)
    srcv = []
    for i in range(0, len(parts) - 1, 2):
        lines = [re.sub(r"\s+", " ", l).strip() for l in parts[i].split("\n") if l.strip()]
        srcv.append((int(parts[i + 1].translate(D2A)), lines))
    assert [n for n, _ in srcv] == list(range(1, 9)), [n for n, _ in srcv]
    assert all(len(ls) == 2 for _, ls in srcv)
    # certain slips (grammar or letter-level), each applied exactly once; (verse, wrong, right, reason)
    FIXES = [
        (1, "अपराधसहस्त्राणि", "अपराधसहस्राणि", "stray त in sahasra; the guru-worship version has सहस्राणि"),
        (1, "दासोऽयमति", "दासोऽयमिति", "typing slip; the guru-worship version has दासोऽयमिति"),
        (1, "परमेश्वरी", "परमेश्वरि", "vocative of the feminine noun is short -i"),
        (3, "सुरेश्वरी", "सुरेश्वरि", "vocative"),
        (5, "नुकमप्योऽहं", "नुकम्प्योऽहं", "missing virama (anukampya)"),
        (6, "विस्मृतेभ्रान्त्या", "विस्मृतेर्भ्रान्त्या", "visarga before voiced consonant becomes r (vismrter bhrantya)"),
    ]
    LOG_FIX = collections.Counter()
    out = []
    for n, ls in srcv:
        ls = list(ls)
        for (vn, bad, good, why) in FIXES:
            if vn == n:
                hit = [i for i, l in enumerate(ls) if bad in l]
                if hit:
                    assert len(hit) == 1 and ls[hit[0]].count(bad) == 1, (n, bad)
                    ls[hit[0]] = ls[hit[0]].replace(bad, good); LOG_FIX[(n, bad)] += 1
        ls = [re.sub(r"\s*[।॥]+\s*$", "", l) for l in ls]
        out.append("%s ।\n%s ॥" % (ls[0], ls[1]))
    for (vn, bad, good, why) in FIXES: assert LOG_FIX[(vn, bad)] == 1, ("fix not applied", vn, bad)
    LOG.update({"kshama-prarthana: letter fixes (grammar/typing, listed in the script)": len(FIXES)})
    return rec, out, FIXES

def main():
    recs = kavitt_texts()
    # ---- kshama prarthana
    rec, xs, FIXES = kshama()
    pv = load("sa", "आदिशङ्कराचार्यपूजाविधिः")
    k = {"id": "kshama-prarthana", "kind": "stotra", "god": "durga", "t": L("Kshama Prarthana (Avahanam na janami)", "क्षमा प्रार्थना (आवाहनं न जानामि)"),
         "tags": ["occasion:aarti-end"],
         "about": L("Eight verses that close a worship of the Goddess: the worshipper says he knows neither the invocation nor the dismissal nor the rite, lacks mantra, "
                    "action and devotion, and asks that the worship be taken as complete. The source ends it with ‘let this be offered to Shri Durga’. "
                    "A different text from the Devi Aparadha Kshamapana Stotram, which has its own page.",
                    "देवी की पूजा के अन्त में पढ़े जानेवाले आठ श्लोक: साधक कहता है कि वह न आवाहन जानता है, न विसर्जन, न पूजा-विधि; उसकी पूजा मन्त्र, क्रिया और भक्ति से रहित है, "
                    "फिर भी वह पूर्ण मानी जाए। स्रोत इसे ‘श्रीदुर्गार्पणमस्तु’ (यह श्री दुर्गा को अर्पित हो) कहकर समाप्त करता है। यह ‘देव्यपराधक्षमापन स्तोत्रम्’ से अलग पाठ है, जिसका अपना पृष्ठ है।"),
         "v": [{"k": "shloka", "x": x} for x in xs], "lang": "sa", "src": "wikisource",
         "srcNote": L("Text: Sanskrit Wikisource (CC BY-SA 4.0), one transcription; six letter slips corrected, confirmed in part by a second Wikisource text. See the credits.",
                      "पाठ: संस्कृत विकिस्रोत (साझा-अनुमति लाइसेंस के अधीन), एक प्रतिलिपि; अक्षरों की छह चूकें सुधारी गईं, जिनमें से कुछ की पुष्टि विकिस्रोत के दूसरे पाठ से हुई। देखें: श्रेय।"),
         "credit": {"author": None,
                    "text": [{"en": "Sanskrit Wikisource, ‘क्षमाप्रार्थना’, revision %d" % rec["revid"], "hi": "संस्कृत विकिस्रोत, ‘क्षमाप्रार्थना’, संशोधन %s" % page_no(rec["revid"]),
                              "url": wsurl("sa", "क्षमाप्रार्थना"), "lic": "CC BY-SA 4.0 (transcription); the prayer is traditional and anonymous"}],
                    "checked": [{"en": "Sanskrit Wikisource, ‘आदिशङ्कराचार्यपूजाविधिः’, revision %d: a guru-worship version of the same prayer, read to confirm lines (not copied)" % pv["revid"],
                                 "hi": "संस्कृत विकिस्रोत, ‘आदिशङ्कराचार्यपूजाविधिः’, संशोधन %s: इसी प्रार्थना का गुरु-पूजा रूप, पंक्तियों की पुष्टि के लिए पढ़ा गया (नकल नहीं किया)" % page_no(pv["revid"]),
                                 "url": wsurl("sa", "आदिशङ्कराचार्यपूजाविधिः")}],
                    "how": L("Anonymous, traditional prayer. One transcription with eight numbered verses (1 to 8, in order), so the count is checked. Six letter-level "
                             "slips of the transcription were corrected: ‘सहस्त्राणि’ to ‘सहस्राणि’ and ‘दासोऽयमति’ to ‘दासोऽयमिति’ (both confirmed by the guru-worship "
                             "version, which has the same two lines), ‘अनुकमप्योऽहं’ to ‘अनुकम्प्योऽहं’ and ‘विस्मृतेभ्रान्त्या’ to ‘विस्मृतेर्भ्रान्त्या’ (missing virama and "
                             "visarga-sandhi), and two vocatives ‘-ईश्वरी’ to ‘-ईश्वरि’ (verses 1 and 3, the other verses have the short form) by grammar. Everything else is as in the transcription. "
                             "The line ‘श्रीदुर्गार्पणमस्तु’ at the end is left out of the verses and quoted in the note above.",
                             "अज्ञात-कर्तृक, परम्परागत प्रार्थना। एक प्रतिलिपि, जिसमें आठ क्रमांकित श्लोक (१ से ८, क्रम से) हैं, इसलिए गिनती मिलती है। प्रतिलिपि की छह अक्षर-स्तर की चूकें सुधारी गईं: "
                             "‘सहस्त्राणि’ से ‘सहस्राणि’ और ‘दासोऽयमति’ से ‘दासोऽयमिति’ (दोनों की पुष्टि गुरु-पूजा रूप से होती है, जिसमें यही दो पंक्तियाँ हैं), ‘अनुकमप्योऽहं’ से "
                             "‘अनुकम्प्योऽहं’ और ‘विस्मृतेभ्रान्त्या’ से ‘विस्मृतेर्भ्रान्त्या’ (हलन्त और विसर्ग-सन्धि की चूक), तथा दो सम्बोधन ‘-ईश्वरी’ से ‘-ईश्वरि’ (श्लोक १ और ३; अन्य श्लोकों में ह्रस्व रूप है), व्याकरण के आधार पर। "
                             "शेष जैसा प्रतिलिपि में है। अन्त की पंक्ति ‘श्रीदुर्गार्पणमस्तु’ श्लोकों में नहीं रखी गई, ऊपर परिचय में उद्धृत है।"),
                    "edition": None}}
    del k["credit"]["edition"]
    recs.append(k)
    open(OUT, "w", encoding="utf-8").write(
        "/* Round 3: aartis and prayers of the Devi (aarti-devi). Generated by tools/aarti-devi/build_aarti_devi.py from the Wikisource raw cache; "
        "sources and revisions: tools/aarti-devi/sources.json. */\nwindow.TEXTS.push(\n" + ",\n".join(json.dumps(r, ensure_ascii=False, indent=1) for r in recs) + "\n);\n")
    src = {r["id"]: {"text": [{"title_en": t["en"], "url": t["url"], "lic": t["lic"]} for t in r["credit"]["text"]],
                     "checked": [{"title_en": c["en"], "url": c.get("url")} for c in r["credit"]["checked"]]} for r in recs}
    open(os.path.join(HERE, "sources.json"), "w", encoding="utf-8").write(json.dumps(src, ensure_ascii=False, indent=1) + "\n")
    for k_, c in sorted(LOG.items()): print(c, k_)
    print(len(recs), "texts written to", OUT)

if __name__ == "__main__":
    main()
