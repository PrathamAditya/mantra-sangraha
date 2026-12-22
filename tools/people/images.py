"""Pictures of the people of the two epics, for /who/ and /who/<id>/.

  python3 tools/people/images.py <folder> [<folder> ...]

Each folder holds <id>.jpg originals (1280px renderings downloaded from Wikimedia Commons) and an images.json made by the
researchers (see tools/people/README.md): for every id the Commons file, title, artist, date, licence (public domain or CC0
only), collection, alt text and a crop (left, top, right as fractions; the frame is 4:5 and its height follows from the
width). Writes assets/people/<id>.webp (720x900), <id>-m.webp (480x600), <id>-s.webp (240x300) and src/people-images.js
(window.PEOPLE_IMG), which pages/who.mjs reads. The researchers' records (images.json of each folder) are kept in
tools/people/images/; the 1280px originals are not kept in the repo (download them again from the "url" of each record). Needs Pillow. The credits travel with the picture onto every page."""
import json
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "assets", "people")
JS = os.path.join(ROOT, "src", "people-images.js")
OK_LIC = ("public domain", "cc0", "pd")
# pictures looked at and left out on purpose, with the reason
EXCLUDE = {"madri": "a Ravi Varma Press print titled Madri, but Commons records it was made from his genre painting of a Maharashtrian lady"}
MIN_W = 260  # narrowest crop kept: a person's page shows the picture 220px wide


def crop(im, box):
    W, H = im.size
    x0, top, x1 = box
    x0, x1 = max(0.0, min(x0, 1.0)), max(0.0, min(x1, 1.0))
    if x1 - x0 < 0.05:
        x0, x1 = 0.0, 1.0
    w = (x1 - x0) * W
    h = w * 1.25
    if h > H:  # the 4:5 frame is taller than the picture: narrow the width around the same centre
        h = H
        w = h / 1.25
        cx = (x0 + x1) / 2 * W
        x0, x1 = (cx - w / 2) / W, (cx + w / 2) / W
        if x0 < 0:
            x0, x1 = 0, w / W
        if x1 > 1:
            x0, x1 = 1 - w / W, 1
    t = max(0, min(top * H, H - h))
    return im.crop((round(x0 * W), round(t), round(x0 * W + w), round(t + h)))


def main(folders):
    os.makedirs(OUT, exist_ok=True)
    meta, skipped = {}, []
    if os.path.exists(JS):  # keep what earlier runs made
        txt = open(JS, encoding="utf-8").read()
        meta = json.loads(txt[txt.index("{"): txt.rindex("}") + 1])
    for folder in folders:
        rows = json.load(open(os.path.join(folder, "images.json"), encoding="utf-8"))
        for r in rows:
            pid, src = r["id"], os.path.join(folder, r["id"] + ".jpg")
            if pid in EXCLUDE:
                skipped.append(f"{pid}: {EXCLUDE[pid]}")
                meta.pop(pid, None)
                continue
            lic = (r.get("lic") or {}).get("en", "").lower()
            if not any(k in lic for k in OK_LIC):
                skipped.append(f"{pid}: licence {lic!r}")
                continue
            if not os.path.exists(src):
                skipped.append(f"{pid}: no file")
                continue
            im = Image.open(src).convert("RGB")
            c = crop(im, r.get("crop") or [0, 0, 1])
            if c.size[0] < MIN_W:  # a tiny detail blown up to a portrait looks smeared: leave it out
                skipped.append(f"{pid}: crop only {c.size[0]}px wide")
                continue
            c.resize((720, 900), Image.LANCZOS).save(os.path.join(OUT, pid + ".webp"), "WEBP", quality=72, method=6)
            c.resize((480, 600), Image.LANCZOS).save(os.path.join(OUT, pid + "-m.webp"), "WEBP", quality=68, method=6)
            c.resize((240, 300), Image.LANCZOS).save(os.path.join(OUT, pid + "-s.webp"), "WEBP", quality=74, method=6)
            meta[pid] = {k: r[k] for k in ("t", "by", "date", "lic", "where", "alt", "url", "file", "figure") if r.get(k)}
    with open(JS, "w", encoding="utf-8") as f:
        f.write("// Pictures of the people of the two epics: Wikimedia Commons, public domain or CC0. Made by tools/people/images.py\n")
        f.write("window.PEOPLE_IMG = " + json.dumps(meta, ensure_ascii=False, indent=1) + ";\n")
    print(f"{len(meta)} pictures in {os.path.relpath(JS, ROOT)}; skipped {len(skipped)}")
    for s in skipped:
        print("  skipped", s)


if __name__ == "__main__":
    main(sys.argv[1:])
