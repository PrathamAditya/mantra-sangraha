// The screenshots shown in the browser's install sheet (manifest "screenshots"), in both languages, into assets/screenshots/.
// Run after a design change:  node build.mjs && python3 -m http.server 8123 -d public &
//                             node tools/app/shots.cjs http://127.0.0.1:8123 && node build.mjs
// Needs tools/check/node_modules (npm install there once) and Google Chrome (CHROME=/path to override).
const path = require("path"), fs = require("fs");
const { chromium } = require(path.join(__dirname, "..", "check", "node_modules", "playwright-core"));
const BASE = (process.argv[2] || "http://127.0.0.1:8123").replace(/\/$/, "");
const OUT = path.join(__dirname, "..", "..", "assets", "screenshots");
const SHOTS = [["home", "/", 390, 844, 2], ["read", "/read/hanuman-chalisa/", 390, 844, 2], ["japa", "/japa/", 390, 844, 2], ["wide", "/", 1280, 800, 1]];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome" });
  for (const lang of ["en", "hi"]) for (const [name, url, width, height, scale] of SHOTS) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, timezoneId: "Asia/Kolkata", colorScheme: "light", reducedMotion: "reduce", serviceWorkers: "block", hasTouch: width < 800, isMobile: width < 800 });
    // the phone shots are of the installed app, which is what the sheet is offering
    await ctx.addInitScript(([lang, app]) => {
      localStorage.setItem("lang", lang);
      if (app) Object.defineProperty(navigator, "standalone", { get: () => true });
    }, [lang, width < 800]);
    const page = await ctx.newPage();
    await page.goto(`${BASE}${url}?sky=day`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(2500);
    const cdp = await ctx.newCDPSession(page);
    const { data } = await cdp.send("Page.captureScreenshot", { format: "webp", quality: 78, clip: { x: 0, y: 0, width, height, scale } });
    const file = path.join(OUT, `${name}-${lang}.webp`);
    fs.writeFileSync(file, Buffer.from(data, "base64"));
    console.log(path.basename(file), Math.round(fs.statSync(file).size / 1024), "KB");
    await ctx.close();
  }
  await browser.close();
})();
