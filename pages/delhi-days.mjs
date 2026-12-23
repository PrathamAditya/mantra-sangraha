// New Delhi's panchang worked out at build time, so the home page shows today at once without downloading the engine
// (assets/delhi-days.js reads /assets/delhi-days.json; every other place still uses assets/panchang.js in the browser).
// The values are the engine's own (Panchang.day and Panchang.events). The window is the month of the build plus 400 days;
// past it the home page goes back to the engine. Kept in .cache/delhi/<hash>.json, worked out once a month.
//
// Format: base "YYYY-MM-DD" (day 0); cols: one array per value, one entry per day (that way the file compresses well):
// tithi 1..30, its end, nakshatra, end, yoga, end, karana, end (ends to the nearest minute after that day's midnight, IST), sunrise,
// sunset (milliseconds after midnight, each as the change from the day before), lunar month (+12 if adhika, -1 none);
// s0 = sunset of the day before day 0 and s1 = sunrise of the day after the last (the muhurtas need them), in milliseconds;
// vikram: [[from day, year]];
// ev: [[day, index into names]] for every day listed by Panchang.events; names: [[id, kind, en, hi, href]].
// notes (when assets/panchang-day.js is there), from Panchang.dayNotes, only what the home page writes out:
// { day: [[0, Bhadra start, end] | [1] (Panchak) | [2, sutak or eclipse start, 1 if the Sun's]] }, in minutes as above.
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export default function (H) {
  const { fs, path, ASSETS, OUT, ROOT } = H;
  const ctx = globalThis;
  const engine = ["vendor/astronomy.min.js", "kundli.js", "panchang.js"];
  for (const [g, f] of [["Astronomy", engine[0]], ["Kundli", engine[1]], ["Panchang", engine[2]]])
    if (!ctx[g]) vm.runInThisContext(fs.readFileSync(path.join(ASSETS, f), "utf8"), { filename: f });
  // the day's eclipse, Bhadra and Panchak notes on the home page come from the day tools, where the site has them
  if (fs.existsSync(path.join(ASSETS, "panchang-day.js"))) {
    engine.push("panchang-day.js");
    if (!ctx.Panchang.dayNotes) vm.runInThisContext(fs.readFileSync(path.join(ASSETS, "panchang-day.js"), "utf8"), { filename: "panchang-day.js" });
  }
  const P = ctx.Panchang, DAY = 864e5, IST = 5.5 * 36e5, DAYS = 431, AHEAD = 90;
  const now = new Date(Date.now() + IST);
  const base = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) - DAY;          // the day before the 1st of this month
  const hash = crypto.createHash("sha256");
  for (const f of engine) hash.update(fs.readFileSync(path.join(ASSETS, f)));
  hash.update(fs.readFileSync(fileURLToPath(import.meta.url))).update(String(base));
  const file = path.join(ROOT, ".cache", "delhi", hash.digest("hex").slice(0, 12) + ".json");
  let json;
  if (fs.existsSync(file)) json = fs.readFileSync(file, "utf8");
  else {
    const civil = (i) => { const d = new Date(base + i * DAY); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; };
    const names = [], nameIx = new Map(), days = [], vikram = [], notes = {};
    for (let i = 0; i < DAYS; i++) {
      const D = P.day("delhi", ...civil(i)), t0 = base + i * DAY - IST, s = (ms) => ms - t0, min = (ms) => Math.round((ms - t0) / 60000);
      const a = D.tithi[0], n = D.nakshatra[0], y = D.yoga[0], k = D.karana[0];
      days.push([a.n, min(a.end), n.i, min(n.end), y.i, min(y.end), k.i, min(k.end), s(D.sunrise), s(D.sunset), D.masa ? D.masa.i + (D.masa.adhika ? 12 : 0) : -1]);
      if (P.dayNotes) {
        const list = P.dayNotes(P.PLACES.delhi, D).map((x) => (x.id === "bhadra" ? [0, min(x.start), min(x.end)] : x.id === "panchak" ? [1] : [2, min(x.start), x.e.body === "sun" ? 1 : 0]));
        if (list.length) notes[i] = list;
      }
      if (D.samvat && (!vikram.length || vikram[vikram.length - 1][1] !== D.samvat.vikram)) vikram.push([i, D.samvat.vikram]);
    }
    const prev = P.sun(P.PLACES.delhi, ...civil(-1)), next = P.sun(P.PLACES.delhi, ...civil(DAYS));
    const ev = P.events("delhi", base - IST, base + (DAYS + AHEAD) * DAY - IST).map((e) => {
      const row = [e.id, e.kind, e.en, e.hi, e.href], key = row.join("\u0000");
      if (!nameIx.has(key)) { nameIx.set(key, names.length); names.push(row); }
      return [(Date.UTC(e.y, e.m - 1, e.d) - base) / DAY, nameIx.get(key)];
    });
    const pl = P.PLACES.delhi, pairs = (list) => list.map((x) => [x[0], x[1]]);
    json = JSON.stringify({
      base: new Date(base).toISOString().slice(0, 10), place: { en: pl.en, hi: pl.hi, lat: pl.lat, lon: pl.lon, tz: pl.tz },
      tithi: Array.from({ length: 30 }, (_, i) => { const t = P.tithiName(i + 1); return [t.en, t.hi]; }),
      nak: pairs(P.NAKSHATRA), yoga: pairs(P.YOGA), karana: pairs(P.KARANA), masa: pairs(P.MASA), rahu: P.RAHU_PART,
      s0: prev.ss - (base - DAY - IST), s1: next.sr - (base + DAYS * DAY - IST),
      cols: days[0].map((_, c) => days.map((r, i) => (c === 8 || c === 9 ? r[c] - (i ? days[i - 1][c] : 0) : r[c]))), vikram, ev, names,
      ...(P.dayNotes ? { notes } : {})
    });
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, json);
  }
  fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });
  fs.writeFileSync(path.join(OUT, "assets", "delhi-days.json"), json);
}
