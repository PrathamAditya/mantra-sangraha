// Two looks at the pages people use most. node tools/check/probe.mjs narrow   320 px wide, normal and largest text, both languages:
// sideways scroll and cut buttons. node tools/check/probe.mjs cls   how much a page moves while its files arrive late (limit 0.1).
// The preview is on port 8140 unless BASE says otherwise.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core");
const B = process.env.BASE || "http://127.0.0.1:8140", mode = process.argv[2];
const PAGES = ["/", "/saved/", "/listen/", "/tirtha/", "/reminders/", "/calendar/", "/gita/11/", "/prayers/", "/aarti/", "/chalisa/", "/read/hanuman-chalisa/", "/gods/shiva/", "/gita/", "/gita/2/", "/panchang/", "/festivals/", "/vrat/", "/vrat/ekadashi/", "/puja-vidhi/", "/kundli/", "/muhurta/", "/japa/", "/saved/", "/search/"];
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const pool = async (jobs, n, f) => { const q = [...jobs]; await Promise.all([...Array(n)].map(async () => { while (q.length) await f(q.shift()); })); };
let bad = 0, n = 0;
if (mode === "narrow") {
  const jobs = []; for (const p of PAGES) for (const lang of ["en", "hi"]) for (const t of ["", "xl"]) jobs.push([p, lang, t]);
  await pool(jobs, 6, async ([p, lang, t]) => {
    const ctx = await b.newContext({ viewport: { width: 320, height: 640 }, reducedMotion: "reduce", serviceWorkers: "block" });
    await ctx.addInitScript(([l, t]) => { localStorage.setItem("lang", l); if (t) localStorage.setItem("textsize", t); }, [lang, t]);
    const pg = await ctx.newPage(), errs = []; pg.on("pageerror", (e) => errs.push(String(e)));
    await pg.goto(B + p, { waitUntil: "load" }); await pg.waitForTimeout(700);
    const r = await pg.evaluate(() => {
      const W = document.documentElement.clientWidth, out = [];
      if (document.documentElement.scrollWidth > W + 1) out.push("page scrolls sideways " + document.documentElement.scrollWidth);
      // text cut off or outside its own control
      for (const e of document.querySelectorAll("main .btn, .do a, .begin *, .prow, .hero *, .tbtn, .nextup *, .hgods-g a, .hmore a")) { if (!e.offsetParent || e.closest(".vh")) continue; const r = e.getBoundingClientRect(); if (!r.width) continue; if (r.right > W + 1 && !e.closest(".mine, .fam, .chips")) out.push("outside: " + (e.className || e.tagName) + " " + Math.round(r.right)); else if (e.matches(".btn, .do a, .tbtn") && e.scrollWidth > e.clientWidth + 2) out.push("cut: " + (e.className || e.tagName) + " " + e.textContent.trim().slice(0, 20)); }
      return [...new Set(out)].slice(0, 4);
    });
    n++; if (r.length || errs.length) { bad++; console.log(p, lang, t || "normal", r.join(" | "), errs.join(" ")); }
    await ctx.close();
  });
} else {
  const jobs = []; for (const p of ["/", "/read/hanuman-chalisa/", "/gita/2/", "/panchang/", "/puja-vidhi/", "/festivals/", "/sadhana/", "/saved/", "/muhurta/", "/who/", "/calendar/", "/listen/", "/reminders/", "/tirtha/"]) for (const [w, h] of [[390, 844], [1280, 900]]) for (const lang of ["en", "hi"]) jobs.push([p, w, h, lang]);
  await pool(jobs, 3, async ([p, width, height, lang]) => {
    const ctx = await b.newContext({ viewport: { width, height }, serviceWorkers: "block" });
    await ctx.addInitScript((l) => { localStorage.setItem("lang", l); window.__c = []; new PerformanceObserver((x) => { for (const e of x.getEntries()) if (!e.hadRecentInput) window.__c.push([+e.value.toFixed(4), e.sources.map((s) => s.node && (s.node.className || s.node.nodeName)).slice(0, 3).join(",")]); }).observe({ type: "layout-shift", buffered: true }); }, lang);
    const pg = await ctx.newPage();
    // a slow phone: the stylesheet, data and scripts come late
    await pg.route(/\.(css|js|json)(\?|$)/, async (r) => { await new Promise((k) => setTimeout(k, 250)); r.continue(); });
    await pg.goto(B + p, { waitUntil: "load" }); await pg.waitForTimeout(1600);
    const c = await pg.evaluate(() => window.__c), sum = c.reduce((a, x) => a + x[0], 0); n++;
    if (sum > 0.1) bad++; console.log(sum.toFixed(3), p, width, lang, sum > 0.02 ? c.sort((a, b) => b[0] - a[0]).slice(0, 2).map((x) => x.join(" ")).join(" ; ") : "");
    await ctx.close();
  });
}
console.log(`${mode}: ${n} loads, ${bad} bad`); await b.close();
