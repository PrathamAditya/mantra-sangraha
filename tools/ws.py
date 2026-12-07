#!/usr/bin/env python3 -I
"""Shared, polite Wikimedia fetcher for all round-3 agents (one lock, one cache, >= 2 s between ANY two requests, backs off on 429).
Usage:
  ws.py get  <wiki> <title> [<title> ...]     print wikitext of each page; cached in ../raw/<wiki>/<title>.json (with revid)
  ws.py find <wiki> <query>                   title search (prefix + full text), 20 hits
  ws.py list <wiki> <prefix>                  all titles under a prefix (e.g. 'श्रीविष्णुसहस्रनाम')
  ws.py links <wiki> <title>                  links on a page (to walk an index page)
<wiki>: sa (sa.wikisource.org), hi (hi.wikisource.org), en (en.wikisource.org), commons.
Output of get: JSON lines {"title","revid","timestamp","wikitext"}.  Cache key = wiki + title; delete the file to refresh.
Other sites (archive.org etc.): use ws.py url <url> (same lock/spacing, cached by URL hash, text or bytes saved to ../raw/url/)."""
import sys, os, json, time, fcntl, urllib.request, urllib.parse, urllib.error, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(HERE, "..", "raw"); os.makedirs(RAW, exist_ok=True)
UA = "MantraSangrahaTextCheck/1.0 (non-commercial devotional text project; polite single-lane fetcher)"
HOST = {"sa": "sa.wikisource.org", "hi": "hi.wikisource.org", "en": "en.wikisource.org", "commons": "commons.wikimedia.org"}
GAP = 2.2
def throttled(url):
    lock = open(os.path.join(RAW, ".lock"), "a+"); stamp = os.path.join(RAW, ".last")
    fcntl.flock(lock, fcntl.LOCK_EX)
    try:
        for attempt in range(6):
            try: last = float(open(stamp).read())
            except Exception: last = 0
            w = GAP - (time.time() - last)
            if w > 0: time.sleep(w)
            try:
                req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Encoding": "identity"})
                with urllib.request.urlopen(req, timeout=60) as r: data = r.read()
                open(stamp, "w").write(str(time.time())); return data
            except urllib.error.HTTPError as e:
                open(stamp, "w").write(str(time.time()))
                if e.code in (429, 503):
                    ra = e.headers.get("Retry-After"); time.sleep(min(int(ra) if ra and ra.isdigit() else 30 * (attempt + 1), 240)); continue
                raise
        raise RuntimeError("gave up (rate limited): " + url)
    finally:
        fcntl.flock(lock, fcntl.LOCK_UN); lock.close()
def api(wiki, **p):
    p.update(format="json", formatversion="2", maxlag="5")
    return json.loads(throttled("https://%s/w/api.php?%s" % (HOST[wiki], urllib.parse.urlencode(p))))
def cache_path(wiki, title):
    d = os.path.join(RAW, wiki); os.makedirs(d, exist_ok=True)
    return os.path.join(d, hashlib.sha1(title.encode()).hexdigest()[:10] + "_" + "".join(c if c.isalnum() else "_" for c in title)[:60] + ".json")
def get(wiki, titles):
    out, need = {}, []
    for t in titles:
        fp = cache_path(wiki, t)
        if os.path.exists(fp): out[t] = json.load(open(fp, encoding="utf-8"))
        else: need.append(t)
    for i in range(0, len(need), 20):                       # batches: one request for up to 20 pages
        chunk = need[i:i + 20]
        r = api(wiki, action="query", prop="revisions", rvprop="content|ids|timestamp", rvslots="main", titles="|".join(chunk), redirects="1")
        for pg in r["query"]["pages"]:
            if pg.get("missing"): rec = {"title": pg["title"], "missing": True}
            else:
                rv = pg["revisions"][0]; rec = {"title": pg["title"], "revid": rv["revid"], "timestamp": rv["timestamp"], "wikitext": rv["slots"]["main"]["content"]}
            for t in chunk:
                if t == pg["title"] or t.replace("_", " ") == pg["title"]: json.dump(rec, open(cache_path(wiki, t), "w", encoding="utf-8"), ensure_ascii=False); out[t] = rec
        for t in chunk:                                       # redirects / normalised titles
            if t not in out:
                for pg in r["query"]["pages"]:
                    if not pg.get("missing") and t not in out and len(chunk) == 1: out[t] = {"title": pg["title"], "revid": pg["revisions"][0]["revid"], "timestamp": pg["revisions"][0]["timestamp"], "wikitext": pg["revisions"][0]["slots"]["main"]["content"]}; json.dump(out[t], open(cache_path(wiki, t), "w", encoding="utf-8"), ensure_ascii=False)
    return [out.get(t, {"title": t, "missing": True}) for t in titles]
def main(a):
    if not a: print(__doc__); return
    c = a[0]
    if c == "get":
        for rec in get(a[1], a[2:]): print(json.dumps(rec, ensure_ascii=False))
    elif c == "find":
        r = api(a[1], action="query", list="search", srsearch=a[2], srlimit="20", srnamespace="0"); r2 = api(a[1], action="query", list="prefixsearch", pssearch=a[2], pslimit="20")
        for x in r2["query"]["prefixsearch"]: print("prefix", x["title"])
        for x in r["query"]["search"]: print("text  ", x["title"])
    elif c == "list":
        tok = None
        while True:
            p = dict(action="query", list="allpages", apprefix=a[2], aplimit="500")
            if tok: p["apcontinue"] = tok
            r = api(a[1], **p)
            for x in r["query"]["allpages"]: print(x["title"])
            tok = r.get("continue", {}).get("apcontinue")
            if not tok: break
    elif c == "links":
        r = api(a[1], action="query", prop="links", titles=a[2], pllimit="500")
        for pg in r["query"]["pages"]:
            for l in pg.get("links", []): print(l["title"])
    elif c == "url":
        fp = os.path.join(RAW, "url"); os.makedirs(fp, exist_ok=True); fp = os.path.join(fp, hashlib.sha1(a[1].encode()).hexdigest()[:16])
        if not os.path.exists(fp): open(fp, "wb").write(throttled(a[1]))
        sys.stdout.buffer.write(open(fp, "rb").read())
main(sys.argv[1:])
