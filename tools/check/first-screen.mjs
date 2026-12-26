// How far down a phone does each page begin to answer? (26 Dec 2026)
// For every page below: the distance from the top to the thing people open it for, whether that thing is on the first
// screen (390 x 844, above the bottom bar), and how many screens long the page is without the footer.
// Usage: node tools/check/first-screen.mjs [--base http://127.0.0.1:8140] [--json out.json]   (serve public/ first)
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const BASE = arg("base", "http://127.0.0.1:8140"), H = 844, BAR = 60;

// [page, what people open it for, selectors of it (the first visible one counts)]
const PAGES = [
  ["/panchang/", "tithi, sunrise and sunset", ".pc-leaf-sun"],
  ["/panchang/", "what is running now", ".pn-now .pn-head, .pn-now .pn-lines"],
  ["/festivals/", "the third festival ahead", ".fgroup .fest:nth-of-type(3)"],
  ["/vrat/", "the next vrat", "[data-vr-next] a, .vr-next a, .vr-row"],
  ["/muhurta/", "the first good day", ".mh-day"],
  ["/sadhana/", "a way to start", "[data-sd-quickadd], [data-sd-today] [data-sd-openadd]"],
  ["/saved/", "something to do", "[data-sv-none] .result"],
  ["/who/", "the box to find a person", "[data-wq]"],
  ["/who/", "the two epics", "main .wrap a[href='/who/ramayana/'], a[href='/who/ramayana/']"],
  ["/tirtha/", "the first circuit", "main a[href^='/tirtha/']:not(.fam a)"],
  ["/calendar/", "the first month", "main table, .cal-month"],
  ["/gita/", "chapter 1", "main a[href='/gita/1/']"],
  ["/kundli/", "the birth date", "main input[type=date], main .dt-f select"],
  ["/listen/", "a recording to play", "main .playall, #listen-today button, main .track"],
  ["/reminders/", "a button to press", "main [data-rm-google]"],
  ["/dhyana/", "Begin", "main .btn.primary"],
  ["/japa/", "the mala", "[data-mala-page] svg, [data-mala-page] canvas, [data-mala-page] button"]
];
const b = await chromium.launch({ executablePath: arg("chrome", "/usr/bin/google-chrome"), args: ["--no-sandbox"] });
const jobs = PAGES.flatMap((p, i) => ["en", "hi"].map((lang) => [i, lang, ...p])), out = [];
await Promise.all([...Array(6)].map(async () => { while (jobs.length) {
  const [i, lang, path, what, sel] = jobs.shift();
  const c = await b.newContext({ viewport: { width: 390, height: H }, serviceWorkers: "block", reducedMotion: "reduce" });
  await c.addInitScript((l) => localStorage.setItem("lang", l), lang); await c.route("**/api/**", (r) => r.abort());
  const p = await c.newPage(); await p.goto(BASE + path, { waitUntil: "load" }); await p.waitForTimeout(1500);
  const r = await p.evaluate((s) => { const seen = [...document.querySelectorAll(s)].filter((e) => !e.closest(".fam, .tabbar, footer, header.top") && e.getClientRects().length && e.getBoundingClientRect().height > 8).map((e) => e.getBoundingClientRect()).sort((a, b) => a.top - b.top)[0]; const f = document.querySelector("footer"); return { top: seen ? Math.round(seen.top + scrollY) : null, h: seen ? Math.round(Math.min(seen.height, 70)) : 0, len: f.getBoundingClientRect().top + scrollY }; }, sel);
  out.push({ i, path, lang, what, top: r.top, first: r.top !== null && r.top + r.h <= H - BAR, screens: +(r.len / H).toFixed(1) }); await c.close();
} }));
await b.close(); out.sort((a, b) => a.i - b.i || (a.lang > b.lang ? 1 : -1));
for (const r of out) console.log(`${r.first ? "first screen" : r.top === null ? "NOT FOUND   " : "below       "} ${String(r.top).padStart(5)} px  ${String(r.screens).padStart(5)} screens  ${r.path} ${r.lang}: ${r.what}`);
console.log(`\n${out.filter((r) => r.first).length} of ${out.length} answers begin on the first screen`);
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(out, null, 1));
