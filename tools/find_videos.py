"""Find one good YouTube recitation per item (search page scrape + oEmbed check). Writes tools/video_picks.json.
   Low volume, one-off; generic user agent; results are reviewed by hand before use."""
import json, re, sys, time, math, urllib.request, urllib.parse, os
HERE = os.path.dirname(os.path.abspath(__file__))
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36"
TRUSTED = ["t-series bhakti sagar", "rajshri soul", "shemaroo bhakti", "sonotek", "times music spiritual", "saregama bhakti", "tips bhakti",
           "sounds of isha", "art of living", "iskcon", "spiritual mantra", "bhakti sagar", "zee music devotional", "ultra bhakti", "wings bhakti",
           "speed bhakti", "rajshri", "music nova", "devotional songs", "chinmaya", "bhaktisagar", "red ribbon", "agam", "uma mohan", "anuradha paudwal",
           "sri sri", "gita press", "bombay sisters", "m.s. subbulakshmi", "vedic chants", "manish vyas", "shailendra bhartti", "jagjit singh", "lata mangeshkar",
           "hari om sharan", "hariharan", "sharma bandhu", "shankar mahadevan", "sanskrit", "vedic"]
BAD = re.compile(r"lo-?fi|slowed|reverb|remix|\bdj\b|#shorts|\bshorts?\b|status|karaoke|\b8d\b|trap|reaction|ringtone|instrumental|flute|piano|guitar|cover by|beats|whatsapp|katha|pravachan|explained|meaning|lecture|summary|class|learn to|tutorial|\bpart \d", re.I)

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en-IN,en;q=0.9"})
    return urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")

def search(q):
    h = fetch("https://www.youtube.com/results?hl=en&gl=IN&search_query=" + urllib.parse.quote(q))
    m = re.search(r"var ytInitialData = (\{.*?\});</script>", h, re.S)
    if not m: return []
    out = []
    def walk(o):
        if isinstance(o, dict):
            if "videoRenderer" in o:
                v = o["videoRenderer"]
                runs = lambda k: "".join(r.get("text", "") for r in v.get(k, {}).get("runs", []))
                out.append({"v": v.get("videoId"), "t": runs("title"), "c": runs("ownerText") or runs("longBylineText"),
                            "d": v.get("lengthText", {}).get("simpleText", ""), "views": v.get("viewCountText", {}).get("simpleText", "")})
            for x in o.values(): walk(x)
        elif isinstance(o, list):
            for x in o: walk(x)
    walk(json.loads(m.group(1)))
    return out

def secs(d):
    try:
        p = [int(x) for x in d.split(":")]
        return p[-1] + (p[-2] * 60 if len(p) > 1 else 0) + (p[-3] * 3600 if len(p) > 2 else 0)
    except Exception: return 0

def norm(s):
    s = s.lower()
    s = re.sub(r"sh", "s", s); s = re.sub(r"aa", "a", s); s = re.sub(r"ee", "i", s); s = re.sub(r"oo", "u", s); s = re.sub(r"w", "v", s)
    return re.sub(r"[^a-z0-9ऀ-ॿ ]", " ", s)

STOP = {"om", "shri", "sri", "shree", "the", "of", "mantra", "stotram", "stotra", "namah", "ki", "ji", "jai", "aarti", "chalisa", "and", "chanting", "sukta", "suktam"}
def score(it, r):
    t = norm(r["t"]); keys = [k for k in norm(it["key"]).split() if k not in STOP and len(k) > 2]
    hit = sum(1 for k in keys if k in t) / max(1, len(keys))
    if it.get("hi"):
        hk = [k for k in re.sub(r"[^ऀ-ॿ ]", " ", it["hi"]).split() if len(k) > 1]
        hit = max(hit, sum(1 for k in hk if k in r["t"]) / max(1, len(hk)))
    if it.get("kind") == "gita":
        n = it["n"]
        if not re.search(rf"(chapter|adhyay|अध्याय)\s*0?{n}\b", r["t"], re.I): return -1
        hit = 1
    if hit < (0.34 if it.get("loose") else 0.5): return -1
    if it.get("kind") == "gita" and re.search(r"saar|सार|narration|hindi", r["t"], re.I): return -1
    s = secs(r["d"])
    if s and (s < 60 or s > 3 * 3600): return -1
    if BAD.search(r["t"]): return -1
    v = int(re.sub(r"\D", "", r["views"]) or 0)
    sc = hit * 4 + math.log10(v + 10)
    if any(tc in r["c"].lower() for tc in TRUSTED): sc += 2.5
    return sc

def embeddable(v):
    try:
        urllib.request.urlopen(urllib.request.Request("https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=" + v, headers={"User-Agent": UA}), timeout=20)
        return True
    except Exception: return False

items = json.load(open(os.path.join(HERE, "video_items.json"), encoding="utf-8"))
RETRY = os.path.join(HERE, "video_retry.json")
if os.path.exists(RETRY):   # second pass: sharper queries, looser title match
    rq = json.load(open(RETRY, encoding="utf-8"))
    for it in items:
        if it["id"] in rq: it["q"] = rq[it["id"]]; it["loose"] = True
out_path = os.path.join(HERE, "video_picks.json")
picks = json.load(open(out_path, encoding="utf-8")) if os.path.exists(out_path) else {}
for i, it in enumerate(items):
    if it["id"] in picks: continue
    try:
        res = search(it["q"])
    except Exception as e:
        print("ERR", it["id"], e, flush=True); time.sleep(10); continue
    ranked = sorted(((score(it, r), r) for r in res), key=lambda x: -x[0])
    chosen = None
    for sc, r in ranked[:5]:
        if sc < 0: break
        if embeddable(r["v"]): chosen = dict(r, score=round(sc, 2)); break
        time.sleep(0.5)
    picks[it["id"]] = chosen
    json.dump(picks, open(out_path, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(i, it["id"], "->", (chosen["c"] + " | " + chosen["t"][:70]) if chosen else "NONE", flush=True)
    time.sleep(2.5)
