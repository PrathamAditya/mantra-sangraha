#!/usr/bin/env python3 -I
"""Fetch rendered Wikisource pages (action=parse: gives the transcluded text of Page: namespace scans in ONE request)
through the shared polite fetcher ws.py (one lock, 2.2 s spacing, cached by URL in ../raw/url).
Usage: fetch_parse.py <wiki: sa|hi|en> <outdir> <title> [<title> ...]
Writes <outdir>/<sha1(title)[:10]>.json = {"title","revid","html"}; skips titles already written."""
import sys, os, json, subprocess, urllib.parse, hashlib
WS = "/home/amoeba/Downloads/ms-wt3/tools/ws.py"
HOST = {"sa": "sa.wikisource.org", "hi": "hi.wikisource.org", "en": "en.wikisource.org"}
def fetch(wiki, outdir, title):
    fp = os.path.join(outdir, hashlib.sha1((wiki + title).encode()).hexdigest()[:10] + ".json")
    if os.path.exists(fp): return fp
    q = urllib.parse.urlencode(dict(action="parse", page=title, prop="text|revid", format="json", formatversion="2", disablelimitreport="1", redirects="1"))
    raw = subprocess.run(["python3", "-I", WS, "url", "https://%s/w/api.php?%s" % (HOST[wiki], q)], capture_output=True, check=True).stdout
    d = json.loads(raw)
    if "error" in d: rec = {"title": title, "error": d["error"]}
    else: rec = {"title": d["parse"]["title"], "revid": d["parse"]["revid"], "html": d["parse"]["text"]}
    os.makedirs(outdir, exist_ok=True); json.dump(rec, open(fp, "w", encoding="utf-8"), ensure_ascii=False)
    return fp
if __name__ == "__main__":
    wiki, outdir = sys.argv[1], sys.argv[2]
    for t in sys.argv[3:]:
        print(t, fetch(wiki, outdir, t), flush=True)
