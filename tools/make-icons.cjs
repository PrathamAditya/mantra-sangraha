// Renders the app icons from the site's favicon design (build.mjs: a #c2410c rounded square with a white ॐ) using headless
// Chrome and the self-hosted Noto Serif Devanagari font, into assets/icons/. pages/reminders.mjs copies them into public/.
//   node tools/make-icons.cjs [path to playwright-core]
// Output: icon-192.png, icon-512.png (rounded, like the favicon), maskable-512.png and apple-touch-icon.png (full square,
// the glyph inside the safe zone), badge-96.png (white ॐ on transparent, for the Android status bar).
const path = require("path"), fs = require("fs");
const PW = process.argv[2] || "/home/amoeba/Downloads/amoebax-outreach/tools/node_modules/playwright-core";
const { chromium } = require(PW);
const ROOT = path.join(__dirname, ".."), OUT = path.join(ROOT, "assets", "icons");
const font = "data:font/woff2;base64," + fs.readFileSync(path.join(ROOT, "assets", "fonts", "noto-serif-deva.woff2")).toString("base64");
const BG = "#c2410c";
// kind: round = favicon shape; full = square, glyph smaller (maskable safe zone is the central 80%); badge = glyph only
const svg = (kind) => {
  const r = kind === "round" ? 22 : 0, fill = kind === "badge" ? "none" : BG;
  // baselines put the ink of the glyph in the middle (it sits 0.42 em above the baseline in this font)
  const size = kind === "round" ? 64 : kind === "full" ? 56 : 74, y = (50 + 0.42 * size).toFixed(1);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%"><rect width="100" height="100" rx="${r}" fill="${fill}"/>` +
    `<text x="50" y="${y}" font-size="${size}" text-anchor="middle" fill="#fff" font-family="NSD">ॐ</text></svg>`;
};
const files = [["icon-192.png", 192, "round"], ["icon-512.png", 512, "round"], ["maskable-512.png", 512, "full"], ["apple-touch-icon.png", 180, "full"], ["badge-96.png", 96, "badge"]];
(async () => {
  const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
  for (const [name, px, kind] of files) {
    const page = await browser.newPage({ viewport: { width: px, height: px }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><style>@font-face{font-family:NSD;src:url(${font}) format("woff2")}html,body{margin:0;background:transparent}svg{display:block;width:${px}px;height:${px}px}</style>${svg(kind)}`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT, name), omitBackground: true, clip: { x: 0, y: 0, width: px, height: px } });
    await page.close();
    console.log(name, fs.statSync(path.join(OUT, name)).size, "bytes");
  }
  await browser.close();
})();
