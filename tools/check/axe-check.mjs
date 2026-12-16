// axe-core accessibility audit over every built page.
// Usage: node axe-check.mjs [--width 1280] [--lang en|hi] [--theme light|dark] [--filter substr] [--limit n] [--base url]
import { chromium } from "playwright-core";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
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
const LIMIT = Number(arg("limit", 0));
const FILTER = arg("filter", "");
const CHROME = process.env.CHROME || "/usr/bin/google-chrome";
const require = createRequire(import.meta.url);
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith(".html") ? [join(dir, e.name)] : []);
}
const pages = walk(ROOT).map((f) => "/" + f.slice(ROOT.length + 1).replace(/index\.html$/, "")).filter((p) => p.includes(FILTER)).sort().slice(0, LIMIT || undefined);

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 900 }, reducedMotion: "reduce" });
await ctx.addInitScript(([lang, theme]) => {
  localStorage.setItem("lang", lang);
  localStorage.setItem("theme", theme);
  localStorage.setItem("place", "delhi");
}, [LANG, THEME]);
const page = await ctx.newPage();
const tally = {};
for (const p of pages) {
  await page.goto(BASE + p, { waitUntil: "load", timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(150);
  const res = await page.evaluate(async (axeSrc) => {
    if (!window.axe) new Function(axeSrc)();
    const r = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"] } });
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, sample: v.nodes[0]?.target?.join(" "), help: v.help }));
  }, AXE);
  for (const v of res) {
    const t = (tally[v.id] = tally[v.id] || { pages: 0, nodes: 0, impact: v.impact, sample: v.sample, help: v.help, example: p });
    t.pages++;
    t.nodes += v.nodes;
  }
}
for (const [id, t] of Object.entries(tally).sort((a, b) => b[1].pages - a[1].pages)) {
  console.log(`${id} [${t.impact}] pages=${t.pages} nodes=${t.nodes}\n   ${t.help}\n   e.g. ${t.example}: ${t.sample}`);
}
console.log(`\n${LANG}/${THEME}/${WIDTH}px: ${pages.length} pages audited`);
await browser.close();
