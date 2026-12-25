// Load every built page and assert: HTTP 200, no JS errors, no horizontal scroll.
// Usage: node page-check.mjs [--width 1280] [--lang en|hi] [--theme light|dark] [--filter substr] [--limit n] [--base url] [--roman] [--jobs 6] [--pages file]
import { chromium } from "playwright-core";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const arg = (name, def) => {
  const i = process.argv.indexOf("--" + name);
  if (i < 0) return def;
  const v = process.argv[i + 1];
  return v === undefined || v.startsWith("--") ? true : v;
};
const ROOT = resolve(arg("dir", join(import.meta.dirname, "../../public")));
const BASE = arg("base", "http://127.0.0.1:8123");
const LANG = arg("lang", "en");
const THEME = arg("theme", "light");
const WIDTH = Number(arg("width", 1280));
const HEIGHT = WIDTH < 500 ? 844 : 900;
const LIMIT = Number(arg("limit", 0));
const FILTER = arg("filter", "");
const CHECK_ROMAN = !!arg("roman", false);
const CHROME = process.env.CHROME || "/usr/bin/google-chrome";

// every .html file under public/, as a URL path ("/read/foo/" for an index.html)
const LIST = arg("pages", "") ? new Set(readFileSync(arg("pages"), "utf8").split(/\s+/).filter(Boolean)) : null;   // only the addresses in this file
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith(".html") ? [join(dir, e.name)] : []);
}
const pages = walk(ROOT).map((f) => "/" + f.slice(ROOT.length + 1).replace(/index\.html$/, "")).filter((p) => p.includes(FILTER) && (!LIST || LIST.has(p))).sort().slice(0, LIMIT || undefined);

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const ctx = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, reducedMotion: "reduce" });
await ctx.addInitScript(([lang, theme]) => {
  localStorage.setItem("lang", lang);
  localStorage.setItem("theme", theme);
  localStorage.setItem("place", "delhi");
}, [LANG, THEME]);

let bad = 0, next = 0;
const t0 = Date.now();
// several tabs share the list (--jobs, default 6): run one full check at a time, two together overload a laptop
const JOBS = Math.max(1, Number(arg("jobs", 6)));
await Promise.all(Array.from({ length: Math.min(JOBS, pages.length) }, async () => {
const page = await ctx.newPage();
while (next < pages.length) {
  const p = pages[next++];
  if (next % 200 === 0) console.error(`${next} of ${pages.length}, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  const errors = [];
  const onErr = (e) => errors.push(String(e));
  const onConsole = (m) => { if (m.type() === "error") errors.push(m.text()); };
  page.on("pageerror", onErr);
  page.on("console", onConsole);
  let status = 0, overflow = 0, roman = [];
  try {
    const resp = await page.goto(BASE + p, { waitUntil: "load", timeout: 20000 });
    status = resp ? resp.status() : 0;
    await page.waitForTimeout(250);
    overflow = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));
    if (CHECK_ROMAN) {
      roman = await page.evaluate(() => {
        const out = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const t = walker.currentNode.textContent.trim();
          if (!t || !/[A-Za-z]/.test(t)) continue;
          const el = walker.currentNode.parentElement;
          if (!el || el.closest("script,style,.rom,.l-en,code,[translate=no],[data-setlang],.seg")) continue;
          const s = getComputedStyle(el);
          if (s.display === "none" || s.visibility === "hidden") continue;
          const r = el.getBoundingClientRect();
          if (r.width && r.height) out.push(t.slice(0, 60));
        }
        return out.slice(0, 5);
      });
    }
  } catch (e) {
    errors.push("NAV: " + e.message.split("\n")[0]);
  }
  page.off("pageerror", onErr);
  page.off("console", onConsole);
  const jsErr = errors.filter((e) => !/favicon|404 \(|net::ERR_ABORTED|Failed to load resource/.test(e));
  if (status !== 200 || jsErr.length || overflow > 1 || roman.length) {
    bad++;
    console.log(JSON.stringify({ p, status, overflow, err: jsErr.slice(0, 3), roman }));
  }
}
await page.close();
}));
console.log(`\n${LANG}/${THEME}/${WIDTH}px: ${pages.length} pages, ${bad} bad, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
await browser.close();
