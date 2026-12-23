// The 1200x630 pictures that WhatsApp and other apps show for a shared link (og:image), one per page worth sharing.
// Run after a build, then build again so that the pages point at them:
//   node build.mjs && node tools/share/cards.mjs && node build.mjs
// Titles, breadcrumbs and the deity are read from the built pages in public/; fonts and paintings come from assets/.
// Writes assets/share/<name>.jpg and assets/share/index.json (commit both). Only cards whose content changed are redrawn.
// Needs tools/check/node_modules (playwright-core), Chrome (set CHROME if it is not at /usr/bin/google-chrome) and
// Python with Pillow, which writes the JPEGs about a third smaller than Chrome does (as tools/people/images.py uses it).
import fs from "node:fs";
import os from "node:os";
import { execFileSync } from "node:child_process";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const { chromium } = await import(path.join(ROOT, "tools/check/node_modules/playwright-core/index.mjs"));
const PUB = path.join(ROOT, "public"), OUT = path.join(ROOT, "assets", "share");
// sections with hundreds of pages use their section's card (build.mjs falls back to it)
const SKIP = [/^\/who\/./, /^\/calendar\/./, /^\/404/, /^\/(account|saved|search)\/$/];

const pages = [];
(function walk(dir, url) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) walk(path.join(dir, e.name), url + e.name + "/");
    else if (e.name === "index.html" && !SKIP.some((re) => re.test(url))) pages.push(url);
  }
})(PUB, "/");
pages.sort();

const unesc = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const strip = (s) => unesc(s.replace(/<[^>]+>/g, "")).trim();
const data = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(ROOT, "assets", file)).toString("base64")}`;

function read(url) {
  const html = fs.readFileSync(path.join(PUB, url, "index.html"), "utf8");
  const full = unesc((html.match(/<title>([^<]*)<\/title>/) || [])[1] || "").replace(/ \| Mantra Sangraha$/, "");
  let [en, hi] = full.split(" · ");
  if (url === "/") { en = "Today’s panchang, prayers, Gita"; hi = "आज का पंचांग, पाठ, गीता"; }
  // the section the page sits in: the breadcrumbs between Home and the page itself
  const nav = (html.match(/<nav class="crumbs"[^>]*>([\s\S]*?)<\/nav>/) || [])[1] || "";
  const parts = [...nav.matchAll(/<a href="([^"]+)">([\s\S]*?)<\/a>/g)].filter((m) => m[1] !== "/");
  const last = parts.length ? parts[parts.length - 1][2] : "";
  const pick = (cls) => strip((last.match(new RegExp(`<span class="${cls}"[^>]*>([\\s\\S]*?)</span>`)) || [])[1] || "");
  let god = (url.match(/^\/gods\/([a-z-]+)\/$/) || [])[1] || "";
  if (!god && /^\/(mantra|read)\/./.test(url)) god = (html.match(/data-god="([a-z-]+)"/) || html.match(/<main[\s\S]*?href="\/gods\/([a-z-]+)\/"/) || [])[1] || "";
  if (god && !fs.existsSync(path.join(ROOT, "assets", "gods", `${god}-m.webp`))) god = "";
  return { en: en || "Mantra Sangraha", hi: hi || "", sec: { en: pick("l-en"), hi: pick("l-hi") }, god };
}

const FONTS = `
@font-face { font-family: D; src: url(${data("fonts/eczar-deva-800.woff2", "font/woff2")}); font-weight: 800; }
@font-face { font-family: D; src: url(${data("fonts/eczar-deva-600.woff2", "font/woff2")}); font-weight: 600; }
@font-face { font-family: D; src: url(${data("fonts/eczar-deva-400.woff2", "font/woff2")}); font-weight: 400; }
@font-face { font-family: H; src: url(${data("fonts/eczar-latin-800.woff2", "font/woff2")}); font-weight: 800; }
@font-face { font-family: H; src: url(${data("fonts/eczar-latin-600.woff2", "font/woff2")}); font-weight: 400 600; }`;
const CSS = `
html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #faf8f3; color: #1c1713; font-family: H, D, serif; }
.f { position: absolute; inset: 24px; border: 2px solid #dcd5c7; } .g { position: absolute; inset: 34px; border: 1px solid #dcd5c7; }
.bar { position: absolute; left: 24px; right: 24px; top: 24px; height: 12px; background: #a9301a; }
.txt { position: absolute; left: 84px; top: 140px; bottom: 120px; display: flex; flex-direction: column; justify-content: center; gap: 14px; }
.brand { position: absolute; left: 84px; top: 70px; font: 600 30px D, H; color: #a9301a; }
.sec { font: 400 28px H, D; color: #7a5714; }
.hi { font: 800 78px/1.32 D, H; } .en { font: 600 44px/1.3 H, D; color: #5e5549; }
.site { position: absolute; left: 84px; bottom: 62px; font: 400 27px H, D; color: #5e5549; }
.pic { position: absolute; right: 90px; top: 110px; width: 328px; height: 410px; object-fit: cover; border-radius: 180px 180px 10px 10px; box-shadow: 0 0 0 2px #7a5714, 0 0 0 10px #faf8f3, 0 0 0 11px #dcd5c7; }`;

function cardHtml(c) {
  const width = c.god ? 660 : 1030;
  return `<!doctype html><meta charset="utf-8"><style>${FONTS}${CSS}</style><body>
<div class="f"></div><div class="g"></div><div class="bar"></div>
<div class="brand">मन्त्र संग्रह</div>
<div class="txt" style="width:${width}px">${c.sec.en ? `<div class="sec">${esc(c.sec.hi)}${c.sec.hi ? " · " : ""}${esc(c.sec.en)}</div>` : ""}
${c.hi ? `<div class="hi" lang="hi">${esc(c.hi)}</div>` : ""}<div class="en">${esc(c.en)}</div></div>
<div class="site">mantra.amoebax.in</div>
${c.god ? `<img class="pic" alt="" src="${data(`gods/${c.god}-m.webp`, "image/webp")}">` : ""}</body>`;
}

fs.mkdirSync(OUT, { recursive: true });
const indexFile = path.join(OUT, "index.json");
const old = fs.existsSync(indexFile) ? JSON.parse(fs.readFileSync(indexFile, "utf8")) : {};
const next = {};
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ms-cards-")), jobs = [];
const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
let drawn = 0, bytes = 0;
for (const url of pages) {
  const c = read(url), name = (url === "/" ? "home" : url.slice(1, -1).replace(/\//g, "-")) + ".jpg", file = path.join(OUT, name);
  const h = crypto.createHash("sha1").update(JSON.stringify([c, CSS, "q66"])).digest("hex").slice(0, 12);
  next[url] = { f: name, h };
  if (!(old[url] && old[url].h === h && fs.existsSync(file))) {
    await tab.setContent(cardHtml(c), { waitUntil: "load" });
    // long titles are made smaller until they fit their box
    await tab.evaluate(async () => {
      await document.fonts.ready;
      const box = document.querySelector(".txt"), hi = box.querySelector(".hi"), en = box.querySelector(".en");
      const fits = () => box.scrollHeight <= box.clientHeight && box.scrollWidth <= box.clientWidth;
      for (let k = 0.92; !fits() && k > 0.45; k -= 0.08) { if (hi) hi.style.fontSize = 78 * k + "px"; en.style.fontSize = 44 * k + "px"; }
    });
    const png = path.join(tmp, name.replace(/jpg$/, "png"));
    await tab.screenshot({ path: png });
    jobs.push([png, file, !!c.god]);
    drawn++;
  }
}
await browser.close();
// the old prints are grainy; a light smoothing of the painting's box saves bytes that no preview would show
if (jobs.length) execFileSync("python3", ["-I", "-c", `
import json, sys
from PIL import Image, ImageFilter
for png, out, pic in json.load(sys.stdin):
    im = Image.open(png).convert("RGB")
    if pic:
        box = (782, 110, 1110, 520)
        im.paste(im.crop(box).filter(ImageFilter.SMOOTH), box)
    im.save(out, "JPEG", quality=66, optimize=True, progressive=True)
`], { input: JSON.stringify(jobs), maxBuffer: 1 << 26 });
fs.rmSync(tmp, { recursive: true, force: true });
for (const { f } of Object.values(next)) bytes += fs.statSync(path.join(OUT, f)).size;
for (const f of fs.readdirSync(OUT)) if (f.endsWith(".jpg") && !Object.values(next).some((x) => x.f === f)) fs.unlinkSync(path.join(OUT, f));
fs.writeFileSync(indexFile, "{\n" + Object.keys(next).sort().map((k) => `${JSON.stringify(k)}:${JSON.stringify(next[k])}`).join(",\n") + "\n}\n");
console.log(`${pages.length} cards, ${drawn} drawn, ${(bytes / 1048576).toFixed(1)} MB in assets/share/`);
