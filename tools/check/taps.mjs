/* How far is everything? For a list of real tasks this finds the cheapest route from the home page on a phone, counting taps
   and how much has to be scrolled, by looking at where links really are on the rendered pages.
     node tools/check/taps.mjs [--base http://127.0.0.1:8140] [--lang en] [--json out.json] [--max 2.5]
   A tap costs 1. Scrolling costs the number of screens to bring the link into view (a screen is what is left between the
   header and the bottom bar). The menu counts as one tap from any page. The last leg is the scroll from the top of the page
   that opens to the thing itself (the first verse, the first field of the form, the date). With --max the run fails when a
   task costs more than that. A new visitor is assumed: nothing saved, nothing read before.
   The cheapest route is what a visitor who knows the site can do. The line "by looking alone" is about one who does not. */
import { chromium } from "playwright-core";
import fs from "node:fs";
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("base", "http://127.0.0.1:8140"), LANG = arg("lang", "en"), MAX = +arg("max", "0"), JSON_OUT = arg("json", "");
const W = 390, H = 844;
// [name, address, what the visitor came for on that page (the first of these that exists)]
export const TASKS = [
  ["Read the Hanuman Chalisa", "/read/hanuman-chalisa/", ".verse .vx"],
  ["Sing Om Jai Jagdish Hare", "/read/om-jai-jagdish-hare/", ".verse .vx"],
  ["Sing the Ganesh aarti", "/read/jai-ganesh-deva/", ".verse .vx"],
  ["Read the Shiv Chalisa", "/read/shiv-chalisa/", ".verse .vx"],
  ["Read the Durga Chalisa", "/read/durga-chalisa/", ".verse .vx"],
  ["Read the Ram Raksha Stotra", "/read/ram-raksha-stotram/", ".verse .vx"],
  ["Read Shri Suktam (Lakshmi)", "/read/shri-suktam/", ".verse .vx"],
  ["Read Gita chapter 2", "/gita/2/", ".verse .vx"],
  ["Count japa on the mala", "/japa/", ".ml-count, [data-ml-count], .ml-ring, .mala"],
  ["Do the daily puja", "/puja-vidhi/", ".step h2"],
  ["See today's tithi", "/", "[data-lunar]"],
  ["See Rahu kaal today", "/", ".dl-legend .k-bad, [data-sunline]"],
  ["Know if today is a vrat or festival", "/", '[data-today-event], [data-l="obs"]'],
  ["See the full panchang", "/panchang/", "[data-pc] h2, .pc-day h2, .pc-hd, .pc-card h2"],
  ["See the next vrats and festivals", "/", ".coming-list li"],
  ["Find the next Ekadashi", "/vrat/ekadashi/", ".vr-dates li, .vr-next, [data-vr-next]"],
  ["See festival dates", "/festivals/", ".fest"],
  ["Open the Hindu calendar", "/calendar/", ".cl-grid, table"],
  ["Make a kundli", "/kundli/", "form input"],
  ["Match two kundlis", "/kundli/match/", "form input"],
  ["Find a muhurta", "/muhurta/", "form select, form input, select, button.chip"],
  ["Sit in meditation", "/dhyana/", "button.btn, .dh-start"],
  ["Listen to recitations", "/listen/", "[data-yt-play], [data-yt-list]"],
  ["Read stories of Shiva", "/gods/shiva/", ".story h3"],
  ["Find the sankalp for today", "/sankalp/", ".sk-text, .sa, [data-sankalp]"],
  ["Find a shraddha date", "/sanskar/shraddha/", "form input, input, select"],
  ["Open what I saved", "/saved/", "h2"],
  ["Set a reminder", "/reminders/", "form input, .btn, button.chip, select"]
];
const strip = (h) => h.replace(/[#?].*$/, "");
const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, reducedMotion: "reduce", serviceWorkers: "block" });
await ctx.addInitScript((l) => { try { localStorage.setItem("lang", l); } catch (e) {} }, LANG);
await ctx.route(/^(?!http:\/\/127\.0\.0\.1|http:\/\/localhost)/, (r) => r.abort());

// every visible link of a page with the scroll it needs, the menu's too, and where the payoff is
async function look(path, wants) {
  const pg = await ctx.newPage();
  try {
    await pg.goto(BASE + path, { waitUntil: "load" });
    await pg.waitForFunction(() => document.readyState === "complete" && !document.querySelector(".leaf .dash"), null, { timeout: 6000 }).catch(() => {});
    await pg.waitForTimeout(500);
    return await pg.evaluate(async ({ wants, isHome }) => {
      const top = (document.querySelector("header.top") || { offsetHeight: 0 }).offsetHeight, bar = document.querySelector(".tabbar"), foot = bar && getComputedStyle(bar).display !== "none" ? bar.offsetHeight : 0;
      const room = innerHeight - top - foot;
      const shown = (el) => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 4 && r.height > 4 && s.visibility !== "hidden" && !el.closest("[hidden]") && (!el.closest("details:not([open])") || !!el.closest("summary")); };
      // scrolling needed so that the whole element (or its first 48 px) is above the bottom bar
      const need = (el) => { const r = el.getBoundingClientRect(), b = r.top + scrollY + Math.min(48, r.height); return Math.max(0, (b - (innerHeight - foot)) / room); };
      const fixed = (el) => !!el.closest("header.top, .tabbar");
      const links = [];
      const add = (href, cost, via) => links.push([href, +cost.toFixed(2), via]);
      for (const a of document.querySelectorAll("a[href]")) { if (a.closest("dialog, .foot") || a.origin !== location.origin || !shown(a)) continue; add(a.pathname, fixed(a) ? 0 : need(a), (a.innerText || a.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40)); }
      let menu = [];
      const mb = [...document.querySelectorAll("[data-menu]")].find(shown);
      if (isHome && mb) {
        mb.click(); await new Promise((r) => setTimeout(r, 700));
        const dlg = document.querySelector("#menu"), h = dlg.clientHeight, sc = [dlg, ...dlg.querySelectorAll("*")].find((x) => x.scrollHeight > x.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(x).overflowY)) || dlg;
        for (const a of dlg.querySelectorAll("a[href]")) { if (!shown(a)) continue; const r = a.getBoundingClientRect(), y = r.top + sc.scrollTop + Math.min(48, r.height); menu.push([a.pathname, +Math.max(0, (y - h) / h).toFixed(2), a.innerText.trim().split("\n")[0].slice(0, 40)]); }
        dlg.close();
      }
      const pay = {};
      for (const [i, sel] of wants) { const el = [...document.querySelectorAll("main " + sel.split(",").map((s) => s.trim()).join(", main "))].find(shown); pay[i] = el ? +need(el).toFixed(2) : null; }
      return { links, menu, pay, height: document.documentElement.scrollHeight };
    }, { wants, isHome: path === "/" });
  } finally { await pg.close(); }
}
const wantsOf = (p) => TASKS.map((t, i) => [i, t[2], t[1]]).filter((x) => x[2] === p).map(([i, s]) => [i, s]);
const seen = new Map();
const lookAll = async (paths) => { const q = [...new Set(paths)].filter((p) => !seen.has(p)); await Promise.all(Array.from({ length: 8 }, async () => { while (q.length) { const p = q.shift(); seen.set(p, null); try { seen.set(p, await look(p, wantsOf(p))); } catch (e) { console.error("could not open", p, String(e).slice(0, 80)); } } })); };

await lookAll(["/"]);
const home = seen.get("/"), dist = new Map([["/", { c: 0, taps: 0, scroll: 0, via: [] }]]);
const relax = (to, c, taps, scroll, via) => { const o = dist.get(to); if (!o || c < o.c - 1e-6) dist.set(to, { c, taps, scroll, via }); };
const spread = (from) => { const d = dist.get(from), l = seen.get(from); if (!d || !l) return;
  for (const [h, s, v] of l.links) relax(strip(h), d.c + 1 + s, d.taps + 1, d.scroll + s, [...d.via, v]);
  for (const [h, s, v] of home.menu) relax(strip(h), d.c + 2 + s, d.taps + 2, d.scroll + s, [...d.via, "Menu", v]); };
spread("/");
// hubs one step away that could lead to a task (reading pages and people are ends, not hubs)
const hub = (p) => !/^\/(read|who|assets|credits|sources|about|support|account)\b/.test(p) && p.split("/").length <= 5;
await lookAll([...dist.keys()].filter((p) => hub(p) && dist.get(p).c < 4.5));
for (const p of [...dist.keys()].sort((a, b) => dist.get(a).c - dist.get(b).c)) spread(p);
await lookAll(TASKS.map((t) => t[1]));

// the plain way: only links that are on the screen when a page opens, no search page and no menu. What a visitor can find by
// looking, without knowing where things are.
const plain = new Map([["/", 0]]);
for (let step = 1; step <= 2; step++) for (const [p, c] of [...plain]) { if (c !== step - 1) continue; if (!seen.has(p) && hub(p)) await lookAll([p]); const l = seen.get(p); if (!l || p === "/search/") continue;
  for (const [h, s] of l.links) if (s === 0 && strip(h) !== "/search/" && !plain.has(strip(h))) plain.set(strip(h), step); }
await browser.close();

let bad = 0, sum = 0, sumT = 0, n = 0; const rows = [];
for (const [i, [name, to]] of TASKS.entries()) {
  const d = dist.get(to), pay = seen.get(to) && seen.get(to).pay[i];
  if (!d) { rows.push({ name, to, cost: null }); bad++; continue; }
  const cost = +(d.c + (pay || 0)).toFixed(1);
  rows.push({ name, to, taps: d.taps, scroll: +(d.scroll + (pay || 0)).toFixed(1), cost, via: d.via.join(" > "), noPay: pay == null });
  sum += cost; sumT += d.taps; n++; if (MAX && cost > MAX) bad++;
}
for (const r of rows) console.log(r.cost == null ? `NO ROUTE            ${r.name}` : `${String(r.taps)} taps + ${r.scroll.toFixed(1)} screens = ${r.cost.toFixed(1).padStart(4)}  ${r.name.padEnd(38)} ${r.via}${r.noPay ? "   (nothing to aim at on the page)" : ""}`);
console.log(`\n${n} tasks: ${(sumT / n).toFixed(2)} taps and ${((sum - sumT) / n).toFixed(2)} screens on average; \n${TASKS.filter(([, to, ], i) => plain.has(to) && (to !== "/" || seen.get("/").pay[i] === 0)).length} of ${TASKS.length} tasks can be reached within two taps by looking alone (nothing to scroll, no search, no menu); ${new Set(home.links.filter((l) => l[1] === 0 && strip(l[0]) !== "/").map((l) => strip(l[0]))).size} places to go on the first screen\nhome page ${(home.height / H).toFixed(1)} screens long; menu ${home.menu.length} links`);
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(rows, null, 1));
process.exit(bad && MAX ? 1 : 0);
