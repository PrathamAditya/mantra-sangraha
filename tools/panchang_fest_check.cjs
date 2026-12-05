// Checks the round-2 festivals, the regional solar calendars, the Raksha Bandhan window and the Mahadvadashis of assets/panchang.js
// against the dates Drik Panchang publishes, offline, from tools/panchang_fest_ref.json (fetched 5 and 6 Dec 2026; see "source").
//   node tools/panchang_fest_check.cjs          table of every date checked
//   node tools/panchang_fest_check.cjs -q       differences only
// Each festival is checked at the place Drik's page was for (New Delhi, or the regional city: Chennai, Thiruvananthapuram, Kolkata ...),
// with the coordinates of our PLACES entry for that city.
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..", "assets") + path.sep;
globalThis.window = globalThis;
vm.runInThisContext(fs.readFileSync(root + "vendor/astronomy.min.js", "utf8"));
vm.runInThisContext(fs.readFileSync(root + "kundli.js", "utf8"));
vm.runInThisContext(fs.readFileSync(root + "panchang.js", "utf8"));
const P = globalThis.Panchang;
const REF = JSON.parse(fs.readFileSync(path.join(__dirname, "panchang_fest_ref.json"), "utf8"));
const QUIET = process.argv.includes("-q");
const ymd = (x) => `${x.y}-${String(x.m).padStart(2, "0")}-${String(x.d).padStart(2, "0")}`;
const hm = (pl, ms) => { const l = P.local(pl, ms); return `${ymd(l)} ${String(l.h).padStart(2, "0")}:${String(l.mi).padStart(2, "0")}`; };
const toMs = (pl, s) => { const [d, t] = s.split(" "), [y, m, dd] = d.split("-").map(Number), [h, mi] = t.split(":").map(Number); const g = Date.UTC(y, m - 1, dd, h, mi); let o = P.offsetMin(pl.tz, g); o = P.offsetMin(pl.tz, g - o * 60000); return g - o * 60000; };
const rows = [["what", "place", "year", "ours", "Drik", ""]];
let bad = 0, n = 0;
const row = (what, place, year, ours, drik) => { n++; const ok = ours === drik; if (!ok) bad++; if (!ok || !QUIET) rows.push([what, place, String(year), ours, drik, ok ? "" : "DIFFERENT"]); };

/* ---------- festivals ---------- */
// ids that are not FEST ids: the Odia and Malayalam new year are checked as day 1 of the solar month
const ALIAS = { "oriya-newyear": ["odia", 0], "malayalam-newyear": ["malayalam", 0] };
for (const [id, list] of Object.entries(REF.festivals)) {
  for (const e of list) {
    const pl = P.PLACES[e.place];
    if (ALIAS[id]) { const [sys, i] = ALIAS[id], M = P.solarMonths(pl, Date.UTC(e.year, 0, 1), Date.UTC(e.year, 11, 31), sys).find((x) => x.i === i && x.start.y === e.year); row(id, e.place, e.year, M ? ymd(M.start) : "none", e.date); continue; }
    const got = P.festivals(pl, Date.UTC(e.year, 0, 1) - 864e5, Date.UTC(e.year + 1, 0, 1)).filter((x) => x.id === id && x.y === e.year);
    const x = got[0];
    row(id, e.place, e.year, x ? ymd(x) : "none", e.date);
    if (e.end) row(id + " (last day)", e.place, e.year, x && x.end ? ymd(x.end) : "none", e.end);
  }
}

/* ---------- Raksha Bandhan window ---------- */
for (const e of REF.rakhi || []) {
  const pl = P.PLACES[e.place], x = P.festivals(pl, Date.UTC(e.year, 6, 1), Date.UTC(e.year, 8, 30)).find((f) => f.id === "raksha-bandhan");
  const w = x && x.rakhi && x.rakhi.window;
  // Drik prints minutes; ours within a minute counts as the same
  const near = (ms, s) => (ms && Math.abs(ms - toMs(pl, s)) <= 60000 ? s : ms ? hm(pl, ms) : "none");
  row("raksha-bandhan window start", e.place, e.year, w ? near(w[0], e.window[0]) : "none", e.window[0]);
  row("raksha-bandhan window end", e.place, e.year, w ? near(w[1], e.window[1]) : "none", e.window[1]);
}

/* ---------- Mahadvadashi ---------- */
{
  const M = REF.mahadvadashi, pl = P.PLACES[M.place];
  const ev = P.events(pl, P._.localMidnight(pl, 2026, 1, 1), P._.localMidnight(pl, 2028, 1, 1) - 1).filter((e) => e.mahadvadashi);
  const ours = new Map(ev.map((e) => [ymd(e), e.mahadvadashi.type]));
  for (const e of M.list) row("Mahadvadashi " + e.type, M.place, +e.date.slice(0, 4), ours.get(e.date) === e.type ? e.date : ours.get(e.date) || "none", e.date);
  const extra = [...ours.keys()].filter((d) => !M.list.some((e) => e.date === d));
  for (const d of extra) row("Mahadvadashi " + ours.get(d) + " (not in Drik's list)", M.place, +d.slice(0, 4), d, "none");
}

/* ---------- regional solar calendars: day 1 of each month ---------- */
for (const [sys, s] of Object.entries(REF.solar)) {
  const pl = P.PLACES[s.place], ours = new Set(P.solarMonths(pl, Date.UTC(2025, 11, 1), Date.UTC(2028, 0, 31), sys).map((m) => ymd(m.start)));
  for (const d of s.starts) row(`${sys} month begins`, s.place, +d.slice(0, 4), ours.has(d) ? d : "none (" + [...ours].filter((x) => Math.abs(Date.parse(x) - Date.parse(d)) < 5 * 864e5).join(" ") + ")", d);
}

const w = [0, 1, 2, 3, 4, 5].map((i) => Math.max(...rows.map((r) => r[i].length)));
for (const r of rows) console.log(r.map((c, i) => c.padEnd(w[i])).join("  ").trimEnd());
console.log(`\n${n} dates checked against Drik Panchang, ${bad} different.`);
process.exit(bad ? 1 : 0);
