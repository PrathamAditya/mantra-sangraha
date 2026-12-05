// The same date must get the same festivals and observances whatever window it is asked in.
// Compares festivals() and events() over 1-, 7- and 21-day windows with one 400-day window, for several places, and month() with
// events() over the month.   node tools/panchang_window_check.cjs
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..", "assets") + path.sep;
globalThis.window = globalThis;
vm.runInThisContext(fs.readFileSync(root + "vendor/astronomy.min.js", "utf8"));
vm.runInThisContext(fs.readFileSync(root + "kundli.js", "utf8"));
vm.runInThisContext(fs.readFileSync(root + "panchang.js", "utf8"));
const P = globalThis.Panchang, DAY = 864e5;
const key = (x) => `${x.y}-${String(x.m).padStart(2, "0")}-${String(x.d).padStart(2, "0")} ${x.id} ${x.en || ""}`;
let bad = 0, n = 0;
for (const place of ["delhi", "chennai", "london", "newyork", "sydney"]) {
  const pl = P.PLACES[place], t0 = Date.UTC(2026, 11, 1), t1 = t0 + 400 * DAY;
  const midnight = (ms) => { const l = P.local(pl, ms); const g = Date.UTC(l.y, l.m - 1, l.d); let o = P.offsetMin(pl.tz, g); o = P.offsetMin(pl.tz, g - o * 60000); return g - o * 60000; };
  const fBig = new Set(P.festivals(place, t0, t1).map((x) => key(x)));
  const eBig = new Set(P.events(place, midnight(t0), t1).map(key));
  for (const len of [1, 7, 21]) {
    for (let s = midnight(t0 + DAY); s + len * DAY < t1 - 30 * DAY; s += (len === 1 ? 3 : len) * DAY) {
      const e = s + len * DAY - 1, f = local0 => local0;
      const inWin = (k) => { const d = k.slice(0, 10); const a = P.local(pl, s), b = P.local(pl, e); const ds = (x) => `${x.y}-${String(x.m).padStart(2, "0")}-${String(x.d).padStart(2, "0")}`; return d >= ds(a) && d <= ds(b); };
      const fs_ = new Set(P.festivals(place, s, e).map((x) => key(x)).filter(inWin)), es = new Set(P.events(place, s, e).map(key));
      for (const k of fBig) if (inWin(k) && !fs_.has(k)) { bad++; console.log("festivals() lost", place, len + "d", k); }
      for (const k of eBig) if (inWin(k) && !es.has(k)) { bad++; console.log("events() lost", place, len + "d", k); }
      for (const k of es) if (!eBig.has(k)) { bad++; console.log("events() extra", place, len + "d", k); }
      n++;
    }
  }
  // month() against events() over the same days
  for (let mo = 0; mo < 12; mo++) {
    const d0 = new Date(Date.UTC(2027, mo, 1)), y = d0.getUTCFullYear(), m = d0.getUTCMonth() + 1;
    const days = P.month(place, y, m), got = new Set(days.flatMap((x) => x.events.map(key)));
    for (const k of eBig) if (k.startsWith(`${y}-${String(m).padStart(2, "0")}-`) && !got.has(k)) { bad++; console.log("month() lost", place, k); }
  }
}
console.log(`${n} windows checked, ${bad} differences`);
process.exit(bad ? 1 : 0);
