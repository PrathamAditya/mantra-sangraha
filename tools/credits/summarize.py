"""Turns compare.py reports into audit_counts.json: per text and witness, differences by mechanical cause.
Usage: python3 -I summarize.py <audit_counts.json> <report.json> [<report.json> ...]"""
import json, sys, collections
out = {}
for fn in sys.argv[2:]:
    for id, rec in json.load(open(fn, encoding="utf-8")).items():
        for w in rec["witnesses"]:
            if "diffs" not in w: continue
            c = collections.Counter()
            for d in w["diffs"]:
                k = d["cause"]
                c["witness_only" if k.startswith("witness-only") else "site_only" if k.startswith("site-only") else "other" if k.startswith("other") else "spelling"] += 1
            out.setdefault(id, []).append({"title": w["title"], "revid": w["revid"], "total": len(w["diffs"]), **{k: c.get(k, 0) for k in ("spelling", "other", "witness_only", "site_only")}})
json.dump(out, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(out), "texts")
