#!/usr/bin/env python3 -I
"""Writes src/veda-upanishads.js: six principal Upanishads (Kena, Katha, Prashna, Mundaka, Aitareya, Shvetashvatara) from
Sanskrit Wikisource (CC BY-SA 4.0 transcriptions of public-domain texts).

  python3 -I tools/upanishads/build_upanishads.py            # write src/veda-upanishads.js
  python3 -I tools/upanishads/build_upanishads.py --dump T   # print the cleaned text of page T (to choose anchors)
  python3 -I tools/upanishads/build_upanishads.py --show ID  # print the verses of one text, with their numbers

Pages are read through tools/ws.py (the shared polite fetcher; its cache in raw/ is not committed). sources.json holds, for each
text, the page titles with the revision ids that were read, the anchors that cut each section out of its page, patches (verse
numbers the source leaves out), corrections and the expected verse count of each section. The build stops if a cached page has
a different revision, if an anchor or a correction does not match exactly once, or if a section has the wrong number of verses.

Taittiriya Upanishad is left out: its three Wikisource pages mix Shankara's commentary into the text (see sources.json "_skipped").
Verse counts are checked; the wording was NOT proof-read word by word against a printed edition (src "wikisource-raw")."""
import json, os, re, subprocess, sys, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
WS = os.path.join(ROOT, "tools", "ws.py")
OUT = os.path.join(ROOT, "src", "veda-upanishads.js")
SOURCES = json.load(open(os.path.join(HERE, "sources.json"), encoding="utf-8"))
DEV = str.maketrans("0123456789", "०१२३४५६७८९")
def dev(n): return str(n).translate(DEV)
LIC = "CC BY-SA 4.0 (transcription); the work is public domain"

_cache = {}
def page(title, revid=None):
    """Wikitext of a Sanskrit Wikisource page, through tools/ws.py (cached in raw/)."""
    if title not in _cache:
        out = subprocess.run([sys.executable, "-I", WS, "get", "sa", title], capture_output=True, text=True, check=True).stdout
        rec = json.loads(out.strip().splitlines()[0])
        if rec.get("missing"): sys.exit("missing page: " + title)
        _cache[title] = rec
    rec = _cache[title]
    if revid is not None and rec["revid"] != revid:
        sys.exit("%s: cached revision %s, sources.json says %s. Re-check the text, then update sources.json." % (title, rec["revid"], revid))
    return rec

# characters that are typing slips rather than readings: Dravidian short e/o signs typed for Devanagari e/o, zero-width marks
NORM = [("\u094a", "\u094b", "eo"), ("\u0946", "\u0947", "eo"), ("\u090e", "\u090f", "eo"), ("\u0912", "\u0913", "eo"),
        ("\ua8f3", "\u0902", "anusvara"), ("|", "\u0964", "pipe"),
        ("\u200d", "", "zw"), ("\u200c", "", "zw"), ("\u200b", "", "zw"), ("\ufeff", "", "zw")]

def clean(w):
    """Wiki markup out, text in: templates, tags, footnotes, categories, links (keep their text), bold."""
    w = re.sub(r"<ref[^>]*>.*?</ref>", "", w, flags=re.S)
    w = re.sub(r"<!--.*?-->", "", w, flags=re.S)
    while re.search(r"\{\{[^{}]*\}\}", w): w = re.sub(r"\{\{[^{}]*\}\}", "", w)
    w = re.sub(r"\{\|[^\n]*\n\|", "", w)                                  # table start "{| ...\n|"
    w = re.sub(r"\[\[(?:वर्गः|en|Category)[^\]]*\]\]", "", w)              # categories, interwiki (also the malformed "[[en Aitareya ...]]")
    w = re.sub(r"\[https?://\S+ ([^\]]+)\]", r"\1", w)                     # external link: keep its text
    w = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]+)\]\]", r"\1", w)                 # wiki link: keep its text
    w = re.sub(r"<[^>]+>", "", w).replace("&nbsp;", " ").replace("'''", "").replace("''", "")
    w = w.replace("\t", " ")
    w = "\n".join(re.sub(r" {2,}", " ", l).strip() for l in w.split("\n"))
    return w

def normalise(x, counts):
    for a, b, key in NORM:
        n = x.count(a)
        if n: counts[key] = counts.get(key, 0) + n; x = x.replace(a, b)
    return x

def once(hay, needle, what):
    n = hay.count(needle)
    if n != 1: sys.exit("%s: %r found %d times (must be exactly once)" % (what, needle, n))
    return hay.index(needle)

NUM = re.compile(r"॥\s*([०-९]+(?:\.[०-९]+)*)\s*॥")

def split_verses(body, what):
    """Verses end with a number between double dandas. Nothing may be left before the first or after the last number."""
    out, pos = [], 0
    for m in NUM.finditer(body):
        x = body[pos:m.start()].strip()
        if not x: sys.exit("%s: empty verse before %s" % (what, m.group(0)))
        out.append((m.group(1), x)); pos = m.end()
    rest = body[pos:].strip()
    if rest: sys.exit("%s: text after the last verse number: %r" % (what, rest[:80]))
    return out

def fmt(x):
    """One verse: its lines, no blank lines, single spaces, ending with a double danda (the reader adds the number)."""
    lines = [l.strip() for l in x.split("\n") if l.strip()]
    x = "\n".join(lines)
    x = re.sub(r"\s*॥\s*$", "", x).rstrip(" ।") + " ॥"
    return x

def chant(tid, S, spec, where, counts, fixes_done):
    """The peace chant: the first occurrence of spec["from"] on its page, up to the end of spec["to"]."""
    rec = page(spec["page"], spec["revid"]); t = clean(rec["wikitext"])
    a = t.index(spec["from"]); b = t.index(spec["to"], a) + len(spec["to"])
    x = normalise(t[a:b], counts)
    for f in S.get("fix", []):
        if f[0] == where:
            once(x, f[1], tid + " fix " + where); x = x.replace(f[1], f[2]); fixes_done.add((tid, where, f[1]))
    if spec.get("break"): x = re.sub(r"([।॥]) +", r"\1\n", x)
    return "\n".join(l.strip() for l in x.split("\n") if l.strip())

def build_text(tid, S, counts, fixes_done):
    verses, total = [], 0
    for si, sec in enumerate(S["sections"]):
        rec = page(sec["page"], sec["revid"]); t = clean(rec["wikitext"])
        what = "%s section %s" % (tid, sec["n"])
        a = once(t, sec["from"], what + " from")
        b = (t.index(sec["to"], a) if sec.get("to") else len(t))
        if sec.get("to") and t.count(sec["to"], a) != 1: sys.exit(what + ": 'to' anchor must occur once after 'from'")
        body = t[a:b]
        for p in sec.get("patch", []):                              # verse numbers the source leaves out, etc.
            once(body, p[0], what + " patch"); body = body.replace(p[0], p[1])
        body = normalise(body, counts)
        vs = split_verses(body, what)
        if len(vs) != sec["count"]: sys.exit("%s: %d verses, expected %d" % (what, len(vs), sec["count"]))
        for i, (num, x) in enumerate(vs, 1):
            ref = "%s.%d" % (sec["n"], i)
            if num not in (dev(i), dev(ref)): sys.exit("%s: verse %d is numbered %s in the source" % (what, i, num))
            for f in S.get("fix", []):                               # corrections, keyed by verse number
                if f[0] == ref:
                    once(x, f[1], tid + " fix " + ref); x = x.replace(f[1], f[2]); fixes_done.add((tid, ref, f[1]))
            v = {"k": "shloka", "x": fmt(x), "n": ref}
            if i == 1 and sec.get("h"): v["h"] = sec["h"]
            verses.append(v)
        total += len(vs)
    return verses, total

def wsurl(title): return "https://sa.wikisource.org/wiki/" + urllib.parse.quote(title.replace(" ", "_"))
def ws_item(title, revid, note_en="", note_hi=""):
    return {"en": "Sanskrit Wikisource, ‘%s’, revision %s%s" % (title, revid, note_en),
            "hi": "संस्कृत विकिस्रोत, ‘%s’, संशोधन %s%s" % (title, dev(revid), note_hi), "url": wsurl(title)}

def fixlist(fixes, lang):
    lab = {"chant": ("peace chant", "शान्ति पाठ"), "chant_end": ("closing chant", "अन्त का शान्ति पाठ")}
    def ref(r): return lab[r][0 if lang == "en" else 1] if r in lab else (r if lang == "en" else dev(r))
    sep = " to " if lang == "en" else " से "
    return "; ".join("%s ‘%s’%s‘%s’" % (ref(f[0]), f[1].replace("\n", " / "), sep, f[2].replace("\n", " / ")) for f in fixes)

def main():
    if len(sys.argv) > 2 and sys.argv[1] == "--dump":
        print(clean(page(sys.argv[2])["wikitext"])); return
    from meta import META, how_text
    show = sys.argv[2] if len(sys.argv) > 2 and sys.argv[1] == "--show" else None
    texts = []
    for tid, S in SOURCES.items():
        if tid.startswith("_"): continue
        if show and tid != show: continue
        counts, fixes_done = {}, set()
        verses, total = build_text(tid, S, counts, fixes_done)
        if total != S["standard"]: sys.exit("%s: %d verses, the standard count is %d" % (tid, total, S["standard"]))
        open_c = chant(tid, S, S["chant"], "chant", counts, fixes_done)
        end = S.get("chant_end")                                     # true: the source repeats the chant, shown as at the start
        end_c = chant(tid, S, end, "chant_end", counts, fixes_done) if isinstance(end, dict) else open_c
        for f in S.get("fix", []):
            if (tid, f[0], f[1]) not in fixes_done: sys.exit("%s: correction for %s not applied: %r" % (tid, f[0], f[1]))
        v = [{"k": "dhyana", "x": open_c}] + verses + ([{"k": "dhyana", "x": end_c}] if end else [])
        if show:
            for x in v: print("[%s]" % x.get("n", x["k"]), x["x"].replace("\n", " / "))
            print(total, counts); return
        M = META[tid]
        pages = []
        for sec in S["sections"]:
            if (sec["page"], sec["revid"]) not in pages: pages.append((sec["page"], sec["revid"]))
        text = [dict(ws_item(p, r), lic=LIC) for p, r in pages]
        checked = [ws_item(w["page"], w["revid"], " " + w["en"], " " + w["hi"]) for w in S.get("checked", [])]
        how = how_text(tid, S, total, counts)
        t = {"id": tid, "kind": "veda", "god": "universal", "t": M["t"], "about": M["about"], "lang": "sa", "v": v,
             "src": "wikisource-raw", "book": "upanishads",
             "credit": {"author": M["author"], "text": text, "checked": checked, "how": how}}
        texts.append(t)
        print("%-26s %3d verses (%s) + %d chant(s); %d corrections; normalised %s" % (
            tid, total, " + ".join(str(s["count"]) for s in S["sections"]), len(v) - total, len(S.get("fix", [])), counts or "nothing"))
    if show: return
    open(OUT, "w", encoding="utf-8").write(
        "/* Principal Upanishads from Sanskrit Wikisource (CC BY-SA transcriptions; verse counts checked, not proof-read word by word).\n"
        "   Generated by tools/upanishads/build_upanishads.py from tools/upanishads/sources.json. Do not edit by hand. */\n"
        "window.VEDA_TEXTS.push(...\n" + json.dumps(texts, ensure_ascii=False, indent=0) + ");\n")
    print("wrote", os.path.relpath(OUT, ROOT))

if __name__ == "__main__":
    sys.path.insert(0, HERE)
    main()
