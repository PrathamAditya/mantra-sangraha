// Renders the app icons from the site's favicon design (build.mjs: a #c2410c rounded square with a white ॐ) using headless
// Chrome and the self-hosted Noto Serif Devanagari font, into assets/icons/. pages/reminders.mjs copies them into public/.
//   node tools/make-icons.cjs [path to playwright-core]
// Output: icon-192.png, icon-512.png (rounded, like the favicon), maskable-512.png and apple-touch-icon.png (full square,
// the glyph inside the safe zone), badge-96.png (white ॐ on transparent, for the Android status bar).
const path = require("path"), fs = require("fs");
const PW = process.argv[2] || path.join(__dirname, "check", "node_modules", "playwright-core");
const { chromium } = require(PW);
const ROOT = path.join(__dirname, ".."), OUT = path.join(ROOT, "assets", "icons");
const font = "data:font/woff2;base64," + fs.readFileSync(path.join(ROOT, "assets", "fonts", "noto-serif-deva.woff2")).toString("base64");
const BG = "#a9301a";   // the site's sindoor (--accent)
// kind: round = favicon shape; full = square, glyph smaller (maskable safe zone is the central 80%); badge = glyph only
const svg = (kind) => {
  const r = kind === "round" ? 22 : 0, fill = kind === "badge" ? "none" : BG;
  // baselines put the ink of the glyph in the middle (it sits 0.42 em above the baseline in this font)
  const size = kind === "round" ? 64 : kind === "full" ? 56 : 74, y = (50 + 0.42 * size).toFixed(1);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%"><rect width="100" height="100" rx="${r}" fill="${fill}"/>` +
    `<text x="50" y="${y}" font-size="${size}" text-anchor="middle" fill="#fff" font-family="NSD">ॐ</text></svg>`;
};
// the long-press shortcuts in the manifest: a line drawing on a full square, small enough to survive a round crop
const g = 'fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
const MARKS = {
  japa: '<g fill="#fff"><circle cx="12" cy="3.6" r="1.6"/><circle cx="17.4" cy="5.8" r="1.6"/><circle cx="19.6" cy="11.2" r="1.6"/><circle cx="17.4" cy="16.4" r="1.6"/><circle cx="6.6" cy="16.4" r="1.6"/><circle cx="4.4" cy="11.2" r="1.6"/><circle cx="6.6" cy="5.8" r="1.6"/><circle cx="12" cy="19.6" r="2.4"/></g>',
  panchang: `<g ${g}><rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></g><circle cx="15.5" cy="15" r="1.6" fill="#fff"/>`,
  prayers: `<path ${g} d="M3.5 5.5c3-1 6-1 8.5 1v13c-2.5-2-5.5-2-8.5-1zM20.5 5.5c-3-1-6-1-8.5 1v13c2.5-2 5.5-2 8.5-1z"/>`,
  sadhana: `<g ${g}><circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.7 2.7L16.2 9.5"/></g>`
};
const mark = (m) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="100%" height="100%"><rect width="48" height="48" fill="${BG}"/><g transform="translate(12 12)">${MARKS[m]}</g></svg>`;
const files = [["icon-192.png", 192, "round"], ["icon-512.png", 512, "round"], ["maskable-512.png", 512, "full"], ["apple-touch-icon.png", 180, "full"], ["badge-96.png", 96, "badge"],
  ...Object.keys(MARKS).map((m) => [`shortcut-${m}.png`, 96, "mark:" + m])];
(async () => {
  const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
  for (const [name, px, kind] of files) {
    const page = await browser.newPage({ viewport: { width: px, height: px }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><style>@font-face{font-family:NSD;src:url(${font}) format("woff2")}html,body{margin:0;background:transparent}svg{display:block;width:${px}px;height:${px}px}</style>${kind.startsWith("mark:") ? mark(kind.slice(5)) : svg(kind)}`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT, name), omitBackground: true, clip: { x: 0, y: 0, width: px, height: px } });
    await page.close();
    console.log(name, fs.statSync(path.join(OUT, name)).size, "bytes");
  }
  await browser.close();
})();
