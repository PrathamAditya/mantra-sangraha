#!/usr/bin/env node
/* Checks assets/akash.js: node tools/akash-test.cjs   (a few seconds)
   1. every graha's longitude and the lagna equal what the kundli engine gives for the same moment and place;
   2. independently of that formula, the rising point worked out here really is on the eastern horizon (Astronomy Engine's own
      Horizon(), without refraction);
   3. the lagna table covers sunrise to sunrise without a gap, visits the twelve signs in order, and each boundary is a change;
   4. the next change of rashi and the turning days hold on both sides of the moment found. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const A_ = path.join(__dirname, "..", "assets");
for (const f of ["vendor/astronomy.min.js", "kundli.js", "akash.js"]) vm.runInThisContext(fs.readFileSync(path.join(A_, f), "utf8"), { filename: f });
const { Kundli: K, Akash: S, Astronomy: A } = globalThis;
let ok = 0; const bad = [];
const t = (c, m) => (c ? ok++ : bad.push(m));
const d180 = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const PL = { delhi: [28.6139, 77.209, 330], chennai: [13.0827, 80.2707, 330], london: [51.5074, -0.1278, 0], sydney: [-33.8688, 151.2093, 600], newyork: [40.7128, -74.006, -300], singapore: [1.3521, 103.8198, 480] };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const start = Date.UTC(1950, 0, 1), span = Date.UTC(2080, 0, 1) - start;

for (let i = 0; i < 120; i++) {
  const ms = Math.floor((start + rnd() * span) / 60000) * 60000, k = Object.keys(PL)[i % 6], [lat, lo, off] = PL[k];
  const l = new Date(ms + off * 60000), r = K.compute({ y: l.getUTCFullYear(), m: l.getUTCMonth() + 1, d: l.getUTCDate(), h: l.getUTCHours(), mi: l.getUTCMinutes(), off, lat, lon: lo });
  for (const p of K.P) t(d180(S.lon(p, ms), r.planets[p].lon) < 1e-6, `lon ${p} ${new Date(ms).toISOString()}`);
  const a = S.asc(ms, lat, lo);
  t(d180(a, r.asc.lon) < 1e-6, `asc ${k} ${new Date(ms).toISOString()}`);
  // the rising point as a direction in the sky: tropical longitude of date, latitude 0 → equator of date → horizon
  const tm = A.MakeTime(new Date(ms)), tilt = A.e_tilt(tm), L = ((a + K.ayanamsa(tm.tt / 36525) + tilt.dpsi / 3600) * Math.PI) / 180, e = (tilt.tobl * Math.PI) / 180;
  const ra = ((Math.atan2(Math.sin(L) * Math.cos(e), Math.cos(L)) * 12) / Math.PI + 24) % 24, dec = (Math.asin(Math.sin(L) * Math.sin(e)) * 180) / Math.PI;
  const h = A.Horizon(tm, new A.Observer(lat, lo, 0), ra, dec, null);
  t(Math.abs(h.altitude) < 0.02, `altitude ${h.altitude.toFixed(4)} ${k}`);
  t(h.azimuth > 0 && h.azimuth < 180, `azimuth ${h.azimuth.toFixed(1)} ${k}: not in the east`);
}
for (const k of Object.keys(PL)) for (const day of [Date.UTC(2026, 11, 25), Date.UTC(2027, 5, 21), Date.UTC(2027, 2, 21)]) {
  const [lat, lo, off] = PL[k], d0 = day - off * 60000, a = S.riseSet("Su", d0, lat, lo).rise, b = S.riseSet("Su", d0 + 864e5, lat, lo).rise, L = S.lagnas(a, b, lat, lo);
  t(L[0].from === a && L[L.length - 1].to === b, `${k} ends`);
  t(L.length === 13 || L.length === 12, `${k} has ${L.length} rows`);
  L.forEach((x, i) => { if (i) { t(x.from === L[i - 1].to, `${k} gap`); t(x.sign === (L[i - 1].sign + 1) % 12, `${k} order`); t(Math.floor(S.asc(x.from - 5000, lat, lo) / 30) === L[i - 1].sign, `${k} boundary`); } });
  // at sunrise the Sun is on the rising point, but for refraction and the disc: 0.85 degrees of height, which is up to 3.5
  // degrees along the zodiac where it rises at a low slant (London in December)
  t(d180(S.asc(a, lat, lo), S.lon("Su", a)) < 3.6, `${k} sun at sunrise ${d180(S.asc(a, lat, lo), S.lon("Su", a)).toFixed(2)}`);
}
for (const p of K.P) for (const ms of [Date.UTC(2026, 11, 25, 6), Date.UTC(2027, 6, 1)]) {
  const n = S.nextSign(p, ms); t(n, `${p} no next sign`); if (!n) continue;
  const s0 = Math.floor(S.lon(p, ms) / 30); t(Math.floor(S.lon(p, n.ms - 60000) / 30) === s0 && Math.floor(S.lon(p, n.ms + 60000) / 30) === n.sign && n.sign !== s0, `${p} next sign`);
}
for (const p of ["Ma", "Me", "Ju", "Ve", "Sa"]) { const ms = Date.UTC(2026, 11, 25, 6), x = S.turn(p, ms); t(x && S.back(p, x - 36e5 * 20) === S.back(p, ms) && S.back(p, x + 36e5 * 20) !== S.back(p, ms), `${p} turn`); if (process.argv.includes("-v")) console.log(p, S.back(p, ms) ? "retrograde until" : "direct until", new Date(x).toISOString()); }
if (process.argv.includes("-v")) { const [lat, lo] = PL.delhi, d0 = Date.UTC(2026, 11, 25) - 330 * 60000; const f = (m) => new Date(m + 330 * 60000).toISOString().slice(5, 16); console.log(S.lagnas(S.riseSet("Su", d0, lat, lo).rise, S.riseSet("Su", d0 + 864e5, lat, lo).rise, lat, lo).map((x) => K.SIGNS[x.sign][1] + " " + f(x.from)).join("\n")); }
console.log(`${ok} passed, ${bad.length} failed`); bad.slice(0, 12).forEach((b) => console.log("  FAIL", b));
process.exit(bad.length ? 1 : 0);
