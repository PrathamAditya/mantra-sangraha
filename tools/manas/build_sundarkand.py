"""Builds src/manas.js: Sundarkand (Shri Ramcharitmanas, Book 5) for the /read/sundarkand/ reader.

Text: Belvedere Press edition, Prayag 1925 (ed. with Hindi commentary by Mahavir Prasad Malviya 'Veer'), scan pages 850-921
= printed pages 781-848, as transcribed on Hindi Wikisource (Index: रामचरितमानस.pdf; pages fetched with
fetch_wikisource_pages.py, revision ids are kept in the raw JSON). Corrections: fixes_sundarkand.py (each one checked against
a second text, the metre, the scan or the edition's own commentary). The commentary itself is not used.
English: F. S. Growse's translation (growse_clean.py output), attached per doha group as Growse translates by passage.

Usage: python3 -I build_sundarkand.py <raw page dir> <growse.json> <out src/manas.js>
"""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixes_sundarkand import FIXES, SHLOKAS, COLOPHON

DEV = str.maketrans("0123456789", "०१२३४५६७८९")
def num(s): return int(s.translate(str.maketrans("०१२३४५६७८९", "0123456789")))

# ---- 1. moola lines from the Wikisource pages (the commentary is skipped)
def moola_lines(raw):
    SKIP = {852, 853, 866, 867}   # picture pages; their captions repeat verses
    out = []
    def clean(l):
        l = re.sub(r"\{\{(?:block center|larger|center|c)\|", "", l)
        return l.replace("}}", "").replace("'''", "").replace("<poem>", "").replace("</poem>", "").strip()
    for n in range(851, 922):
        if n in SKIP: continue
        t = re.sub(r"<noinclude>.*?</noinclude>", "", json.load(open(os.path.join(raw, f"{n:04d}.json")))["text"], flags=re.S)
        for m in re.finditer(r"<poem>(.*?)</poem>|\{\{x-larger\|'''(.*?)'''\}\}|^\{\{block center\|\{\{larger\|'''(.*?)'''\}\}\}\}\s*$", t, re.S | re.M):
            if m.group(1) is not None:
                for l in m.group(1).split("\n"):
                    c = clean(l)
                    if c: out.append([n, "L", re.sub(r"\s+", " ", c)])
            elif m.group(2) is not None: out.append([n, "H", m.group(2).strip()])
            else: out.append([n, "L", clean(m.group(3))])
    J = []
    for r in out:   # one line is split in two on page 870
        if J and J[-1][2].endswith("मानहुँ"): J[-1][2] += " " + r[2]; continue
        J.append(r)
    seen = [0] * len(FIXES); used = [0] * len(FIXES)
    for r in J:
        for i, f in enumerate(FIXES):
            pg, a, b = f[:3]; occ = f[3] if len(f) > 3 else None
            if r[0] == pg and a in r[2]:
                seen[i] += 1
                if occ is None or seen[i] == occ: r[2] = r[2].replace(a, b); used[i] += 1
    bad = [FIXES[i] for i, u in enumerate(used) if u != 1]
    if bad: raise SystemExit(f"fixes not applied exactly once: {bad}")
    return J

PREFIX = re.compile(r"^(चौ|दो|सो)\s*(?:[॰०°o.]\s*[-—–=]?|[-—–=])\s*")
TRAIL = re.compile(r"[\s।॥|.]*(?:[\d०-९]+[\s।॥|.]*)?$")
def tnum(s):
    m = re.search(r"[॥।|]\s*([\d०-९]+)\s*[॥।|]*\s*$", s)
    return num(m.group(1)) if m else None
def body(s):
    s = PREFIX.sub("", s.strip())
    s = re.sub(r"[\"':;]", "", s)
    return TRAIL.sub("", s).strip()
def charans(s):
    """split a chaupai line into its two halves"""
    b = body(s).replace(",", " ")
    parts = [p.strip() for p in re.split(r"\s*[।|]\s*", b) if p.strip()]
    if len(parts) != 2: raise SystemExit(f"chaupai line without two halves: {s}")
    return [re.sub(r"\s+", " ", p) for p in parts]
def comma_line(s):
    b = re.sub(r"\s*[।|]\s*", " ", body(s))
    b = re.sub(r"\s*,\s*", ", ", b)
    return re.sub(r"\s+", " ", b).strip(" ,")

# ---- 2. structure
def parse(rows):
    V = [{"k": "shloka", "x": x, "lang": "sa"} for x in SHLOKAS]
    i = next(j for j, r in enumerate(rows) if r[2].startswith("चौ"))   # skip shloka 3 lines on page 851
    rows = rows[i:]
    group, ci, chh, mode, buf = 1, 0, 0, "c", []
    def flush_chaupai():
        nonlocal buf, ci
        if not buf: return
        ci += 1
        lines = []
        for l in buf:
            a, b = charans(l); lines += [a + " ।", b + " ॥"]
        V.append({"k": "chaupai", "x": "\n".join(lines), "n": f"{group}.{ci}"}); buf = []
    k = 0
    while k < len(rows):
        pg, kind, s = rows[k]
        if kind == "H":
            if "छन्द" in s: flush_chaupai(); mode = "h"
            k += 1; continue
        if s.startswith("इति ") or s.startswith("ज्ञान ") or s.startswith("समाप्तः"): k += 1; continue
        if re.match(r"^(दो|सो)", s) and PREFIX.match(s):
            flush_chaupai()
            kk = "sortha" if s.startswith("सो") else "doha"
            pair = [s, rows[k + 1][2]]; k += 2
            n = tnum(pair[1])
            x = comma_line(pair[0]) + " ।\n" + comma_line(pair[1]) + " ॥" + (f" {str(n).translate(DEV)} ॥" if n else "")
            V.append({"k": kk, "x": x, "dn": group, **({"n": str(n)} if n else {})})
            if n is not None:
                if n != group: raise SystemExit(f"doha number {n} where {group} was expected: {pair}")
                group += 1; ci = 0; mode = "c"
            else:
                mode = "d"   # a second doha follows (dohas 39, 49, 56)
            continue
        if mode == "d":   # second line pair of a double doha without its own prefix
            pair = [s, rows[k + 1][2]]; k += 2
            n = tnum(pair[1])
            V.append({"k": "doha", "x": comma_line(pair[0]) + " ।\n" + comma_line(pair[1]) + " ॥" + (f" {str(n).translate(DEV)} ॥" if n else ""), "dn": group, "n": str(n)})
            if n != group: raise SystemExit(f"double doha {group}: {pair}")
            group += 1; ci = 0; mode = "c"; continue
        if mode == "h":   # harigitika chhand: four lines
            quad = [r[2] for r in rows[k:k + 4]]; k += 4
            chh += 1
            ends = [" ।", " ॥", " ।", " ॥"]
            V.append({"k": "chhand", "x": "\n".join(comma_line(q) + e for q, e in zip(quad, ends)), "n": str(chh), "dn": group})
            nxt = rows[k][2] if k < len(rows) else ""
            if PREFIX.match(nxt): mode = "c"
            continue
        # chaupai line
        buf.append(s); k += 1
        if tnum(s) is not None or len(buf) == 2: flush_chaupai()
    flush_chaupai()
    V.append({"k": "stanza", "x": COLOPHON, "lang": "sa"})
    if group != 61: raise SystemExit(f"ended at group {group}")
    return V

# ---- 3. episode headings (the site's own, to help find a place in the text)
HEADS = [
 ("shloka:0", "Invocation", "मंगलाचरण"),
 ("जामवन्त के बचन सुहाये", "Hanuman leaps across the ocean", "हनुमानजी का समुद्र लाँघना"),
 ("मसक समान रूप कपि धरी", "Lankini; the search in Lanka", "लंकिनी; लंका में खोज"),
 ("लङ्का निसिचर निकर निवासा", "Hanuman meets Vibhishana", "विभीषण से भेंट"),
 ("जानतहूँ अस स्वामि विसारी", "Sita in the Ashoka grove", "अशोक वाटिका में सीताजी"),
 ("तरु पल्लव महँ रहा लुकाई", "Ravana threatens Sita; Trijata’s dream", "रावण की धमकी और त्रिजटा का स्वप्न"),
 ("त्रिजटा सन बोली कर जोरी", "Rama’s ring and message", "श्रीराम की मुद्रिका और सन्देश"),
 ("चलेउ नाइ सिर पैठेउ बागा", "The grove laid waste; Meghnad binds Hanuman", "वाटिका का विध्वंस; मेघनाद हनुमानजी को बाँधता है"),
 ("कह लङ्केस कवन", "In Ravana’s court", "रावण की सभा में"),
 ("बचन सुनत कपि मन मुसुकाना", "Lanka burnt", "लंका दहन"),
 ("मातु मोहि दीजै कछु चीन्हा", "Sita’s jewel; the return", "सीताजी की चूड़ामणि; हनुमानजी का लौटना"),
 ("जामवन्त कह सुनु रघुराया", "Hanuman reports to Rama", "श्रीराम को हनुमानजी का समाचार"),
 ("प्रभु पद-पङ्कज नावहिं सीसा", "The army marches to the sea", "सेना का समुद्र-तट तक प्रयाण"),
 ("उहाँ निसाचर रहहिं ससङ्का", "Mandodari’s counsel", "मन्दोदरी की सीख"),
 ("सोइ रावन कह बनी सहाई", "Vibhishana’s counsel and Ravana’s anger", "विभीषण की सीख और रावण का क्रोध"),
 ("अस कहि चला बिभीषन जबहीं", "Vibhishana takes refuge with Rama", "विभीषण की शरणागति"),
 ("जबहिँ बिभीषन प्रभु पहिं आये", "Ravana’s spy Shuka", "रावण का दूत शुक"),
 ("बिनय न मानत जलधि जड़", "Rama and the ocean", "श्रीराम और समुद्र"),
]
def add_heads(V):
    for key, en, hi in HEADS:
        if key.startswith("shloka:"): v = V[int(key[7:])]
        else:
            hits = [v for v in V if key in v["x"]]
            if len(hits) != 1: raise SystemExit(f"heading key {key!r}: {len(hits)} hits")
            v = hits[0]
        v["h"] = {"en": en, "hi": hi}

# ---- 4. Growse's English, per doha group
def add_growse(V, segs):
    sl = segs[0]["clean"]
    parts = re.split(r"\s(?=O Raghupati, there is no other desire)|\s(?=I reverence the home of immeasurable strength)", sl)
    if len(parts) != 3: raise SystemExit("could not split the invocation")
    for v, p in zip(V[:3], parts): v["m"] = {"en": p.strip()}
    # split Doha 37, which swallowed the next 'Chaupai' marker, and the closing colophon off Doha 60
    flat = []
    for s in segs[1:]:
        if s["k"] == "doha" and s["n"] == "37" and "Ghaupoi." in s["clean"]:
            a, b = s["clean"].split("Ghaupoi.", 1)
            flat += [{"k": "doha", "n": "37", "clean": a.strip()}, {"k": "chaupai", "n": "", "clean": b.strip()}]
        elif s["k"] == "doha" and s["n"] == "60" and "[Thus endeth" in s["clean"]:
            a, b = s["clean"].split("[Thus endeth", 1)
            flat += [{"k": "doha", "n": "60", "clean": a.strip()}, {"k": "colophon", "n": "", "clean": ("[Thus endeth" + b).strip()}]
        else: flat.append(s)
    # walk groups
    gi, pending = 1, {"chaupai": [], "chhand": []}
    for s in flat:
        if s["k"] in ("chaupai", "chhand"): pending[s["k"]].append(s["clean"]); continue
        if s["k"] == "colophon": V[-1]["m"] = {"en": s["clean"]}; continue
        n = int(s["n"])
        if n != gi: raise SystemExit(f"Growse doha {n}, expected {gi}")
        grp = [v for v in V if v.get("dn") == n or (v["k"] == "chaupai" and v["n"].split(".")[0] == str(n))]
        chau = [v for v in grp if v["k"] == "chaupai"]; chhs = [v for v in grp if v["k"] == "chhand"]
        dohas = [v for v in grp if v["k"] in ("doha", "sortha")]
        if pending["chaupai"]:
            if not chau: raise SystemExit(f"group {n}: Growse has chaupai text but the text has none")
            chau[-1]["m"] = {"en": " ".join(pending["chaupai"])}
        if pending["chhand"]:
            if not chhs: raise SystemExit(f"group {n}: chhand text without chhand")
            chhs[-1]["m"] = {"en": " ".join(pending["chhand"])}
        dohas[-1]["m"] = {"en": s["clean"]}
        pending = {"chaupai": [], "chhand": []}; gi += 1
    if gi != 61: raise SystemExit(f"Growse ended at {gi}")

ABOUT = {
 "en": "Sundarkand (also spelt Sunderkand, Sundar Kand), Book 5 of Goswami Tulsidas’s Shri Ramcharitmanas, in Awadhi. "
       "Hanuman crosses the ocean, finds Sita in the Ashoka grove, gives her Rama’s ring, burns Lanka and returns; Vibhishana takes "
       "refuge with Rama and the army reaches the sea. Three Sanskrit shlokas, then 60 dohas with their chaupais, six chhands and one soratha. "
       "Many families read it on Tuesdays and Saturdays, or when facing a difficulty (popular practice).",
 "hi": "सुन्दरकाण्ड (सुंदरकांड), गोस्वामी तुलसीदास कृत श्रीरामचरितमानस का पाँचवाँ सोपान, अवधी में। हनुमानजी समुद्र लाँघकर अशोक वाटिका में "
       "सीताजी को खोजते हैं, उन्हें श्रीराम की मुद्रिका देते हैं, लंका जलाकर लौटते हैं; विभीषण श्रीराम की शरण आते हैं और सेना समुद्र-तट तक पहुँचती है। "
       "आरम्भ में तीन संस्कृत श्लोक, फिर ६० दोहे, उनकी चौपाइयाँ, छह छन्द और एक सोरठा। अनेक परिवार मंगलवार और शनिवार को, या संकट के समय, इसका पाठ करते हैं (प्रचलित परम्परा)।",
}
SRCNOTE = {
 "en": "Text: the Belvedere Press edition of the Ramcharitmanas (Prayag, 1925; edited with a Hindi commentary by Mahavir Prasad Malviya), "
       "printed pages 781–848, as transcribed on Hindi Wikisource. Transcription errors were corrected line by line against a second, "
       "modern text, the metre and the page scans. In some places the wording differs from the Gita Press gutka used in many homes "
       "(for example रघुपतिवरदूतं in the third shloka); this page keeps the 1925 reading. "
       "English: F. S. Growse, The Rámáyana of Tulsi Dás (1883; text of the sixth edition, 1914), public domain. Growse translates by "
       "passage, so his English is given after each group of verses, not line by line. A Hindi meaning is not included yet. "
       "Section headings are this site’s own.",
 "hi": "पाठ: श्रीरामचरितमानस का बेलवेडियर प्रेस संस्करण (प्रयाग, १९२५; महावीरप्रसाद मालवीय की हिन्दी टीका सहित), छपे पृष्ठ ७८१–८४८, "
       "हिन्दी विकिस्रोत पर टंकित रूप। टंकण की भूलें एक दूसरे, आधुनिक पाठ, छन्द और मूल स्कैन से पंक्ति-पंक्ति मिलाकर सुधारी गईं। कुछ स्थानों पर शब्द "
       "अनेक घरों में पढ़े जानेवाले गीता प्रेस के गुटके से भिन्न हैं (जैसे तीसरे श्लोक में ‘रघुपतिवरदूतं’); यहाँ १९२५ का पाठ रखा गया है। "
       "हिन्दी अर्थ अभी नहीं जोड़ा गया है। प्रसंगों के शीर्षक इस साइट के अपने हैं।",
}

if __name__ == "__main__":
    raw, growse, out = sys.argv[1:4]
    V = parse(moola_lines(raw))
    add_heads(V)
    add_growse(V, json.load(open(growse, encoding="utf-8")))
    for v in V: v.pop("dn", None)
    T = {"id": "sundarkand", "kind": "paath", "god": "hanuman",
         "t": {"en": "Sundarkand", "hi": "सुन्दरकाण्ड"},
         "poet": {"en": "Goswami Tulsidas", "hi": "गोस्वामी तुलसीदास"},
         "about": ABOUT, "srcNote": SRCNOTE, "src": "edition", "lang": "hi", "refrain": None, "v": V}
    js = ("/* Sundarkand (Shri Ramcharitmanas, Book 5). Generated by tools/manas/build_sundarkand.py: Awadhi text from the Belvedere Press\n"
          "   edition (Prayag 1925) via Hindi Wikisource, corrected (tools/manas/fixes_sundarkand.py); English by F. S. Growse (public domain).\n"
          "   Extra verse fields used by the reader if supported: n (number label: doha, or doha.chaupai), h (section heading),\n   m.en (Growse, per passage), lang (sa for the Sanskrit shlokas and colophon). */\n"
          "window.TEXTS.push(" + json.dumps(T, ensure_ascii=False, indent=0) + ");\n"
          "(function () { var b = (window.BOOKS || []).find(function (b) { return b.id === \"ramcharitmanas\"; });\n"
          "  if (b) { b.texts = b.texts || []; if (b.texts.indexOf(\"sundarkand\") < 0) b.texts.unshift(\"sundarkand\"); } })();\n")
    open(out, "w", encoding="utf-8").write(js)
    kinds = {}
    for v in V: kinds[v["k"]] = kinds.get(v["k"], 0) + 1
    print(len(V), "verses", kinds, "with meaning:", sum(1 for v in V if "m" in v))
