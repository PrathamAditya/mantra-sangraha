// Checks the shraddha and janma-tithi tools (assets/sanskar.js) against Drik Panchang, offline, from the answers saved in
// tools/sanskar_drik_ref.json (Drik's Shraddha Tithi Calculator: the tithi, paksha and lunar month at a moment, the next annual
// shraddha day after the day it was asked, and that year's Pitru Paksha day; Drik's own coordinates and time zone for each place).
//   node tools/sanskar_drik_check.cjs        table of every case
// Drik has no Hindu-birthday tool, so birth cases check the tithi, paksha and month at the moment of birth (the input of the
// birthday rule) through the same calculator, and its annual-shraddha day for that tithi as one more shraddha case.
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..", "assets") + path.sep;
globalThis.window = globalThis;
for (const f of ["vendor/astronomy.min.js", "kundli.js", "panchang.js", "sanskar.js"]) vm.runInThisContext(fs.readFileSync(root + f, "utf8"), { filename: f });
const P = globalThis.Panchang, C = globalThis.SanskarCalc.calc;
const REF = JSON.parse(fs.readFileSync(path.join(__dirname, "sanskar_drik_ref.json"), "utf8"));
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const norm = (s) => String(s || "").toLowerCase().replace(/w/g, "v").replace(/aa/g, "a").replace(/[^a-z]/g, "");
const ymd = (o) => `${o.y}-${String(o.m).padStart(2, "0")}-${String(o.d).padStart(2, "0")}`;
const parseDate = (s) => { const m = String(s).match(/([A-Z][a-z]+) (\d{1,2}), (\d{4})/); return m ? `${m[3]}-${String(MON.indexOf(m[1]) + 1).padStart(2, "0")}-${m[2].padStart(2, "0")}` : null; };
const TNAME = ["pratipada", "dvitiya", "tritiya", "chaturthi", "panchami", "shashthi", "saptami", "ashtami", "navami", "dashami", "ekadashi", "dvadashi", "trayodashi", "chaturdashi"];
const rows = [];
let ok = 0, all = 0;
for (const r of REF.cases) {
  const pl = { lat: r.drik.lat, lon: r.drik.lon, tz: r.drik.tz, en: r.city };
  const [y, m, d] = r.date.split("-").map(Number), [h, mi, s] = r.time.split(":").map(Number);
  const ms = C.instant(pl, y, m, d, h, mi, s || 0);
  const mo = C.moment(ms), tn = P.tithiName(mo.tithi);
  const ours = {
    tithi: tn.en, paksha: mo.tithi <= 15 ? "Shukla" : "Krishna",
    amanta: (mo.amanta.adhika ? "Adhika " : "") + P.MASA[mo.amanta.i][0], purnimanta: (mo.purnimanta.adhika ? "Adhika " : "") + P.MASA[mo.purnimanta.i][0]
  };
  const asked = Date.parse(r.fetched);
  const sh = C.shraddha(ms, pl, asked, 1);
  ours.annual = sh.list[0] ? ymd(sh.list[0]) : null;
  const ppYear = r.drik.pitru ? +r.drik.pitru.slice(0, 4) : null;
  const pp = ppYear ? C.shraddha(ms, pl, Date.UTC(ppYear, 0, 1), 1).pitru[0] : null;
  ours.pitru = pp ? ymd(pp.days[pp.days.length > 1 ? 0 : 0]) : null;
  ours.pitruAll = pp ? pp.days.map(ymd) : [];
  const checks = [
    ["tithi", norm(r.drik.tithi) === norm(ours.tithi)],
    ["paksha", !r.drik.paksha || norm(r.drik.paksha) === norm(ours.paksha)],
    ["amanta", norm(r.drik.amanta) === norm(ours.amanta)],
    ["purnimanta", norm(r.drik.purnimanta) === norm(ours.purnimanta)],
    ["annual", !r.drik.annual || r.drik.annual === ours.annual],
    ["pitru", !r.drik.pitru || ours.pitruAll.includes(r.drik.pitru)]
  ];
  for (const [, v] of checks) { all++; if (v) ok++; }
  const bad = checks.filter(([, v]) => !v).map(([k]) => k);
  rows.push(`${bad.length ? "DIFF" : "ok  "} ${r.id.padEnd(4)} ${r.city.padEnd(10)} ${r.date} ${r.time}  ${ours.purnimanta} ${ours.paksha} ${ours.tithi}` +
    `  annual ${ours.annual}${r.drik.annual && r.drik.annual !== ours.annual ? " (Drik " + r.drik.annual + ")" : ""}  pitru ${ours.pitruAll.join("/")}${r.drik.pitru && !ours.pitruAll.includes(r.drik.pitru) ? " (Drik " + r.drik.pitru + ")" : ""}` +
    (bad.length ? `  [${bad.join(", ")}: Drik ${bad.map((k) => r.drik[k]).join(" | ")}]` : "") + (r.note ? `  ${r.note}` : ""));
}
console.log(rows.join("\n"));
console.log(`\n${ok} of ${all} checks agree (${REF.cases.length} cases).`);

// Part 2. The afternoon (aparahna) rule against Drik's Darsha Amavasya days, the shraddha day of every Amavasya: New Delhi, 2026 and
// 2027, from tools/panchang_drik_ref.json (Drik's Amavasya lists, fetched 5 Dec 2026 for the panchang checks).
{
  const R = JSON.parse(fs.readFileSync(path.join(__dirname, "panchang_drik_ref.json"), "utf8"));
  const dd = R.days.find((x) => x.place === "delhi"), pl = { lat: dd.lat, lon: dd.lon, tz: "Asia/Kolkata" };
  const drik = []; for (const y of Object.keys(R.lists.amavasya)) for (const e of R.lists.amavasya[y]) if (e.names.some((x) => /Darsha Amavasya/.test(x))) drik.push(e.date);
  let n2 = 0, ok2 = 0; const diffs = [];
  for (const M of P.months(Date.UTC(2025, 11, 1), Date.UTC(2028, 0, 31))) {
    const day = C.parvanaDay(pl, C.span(M, 30)).day, k = ymd(day);
    if (day.y < 2026 || day.y > 2027) continue;
    n2++; if (drik.includes(k)) ok2++; else diffs.push(k);
  }
  console.log(`Darsha Amavasya, New Delhi 2026-27: ${ok2} of ${n2} days agree with Drik${diffs.length ? " (ours, not Drik's: " + diffs.join(", ") + ")" : ""}.`);
  if (ok2 !== n2) process.exitCode = 1;
}

// Part 3. The janma-tithi input (tithi, paksha, both month names and the birth star at a moment) against Drik's day panchang pages
// saved in tools/panchang_drik_ref.json (5 places, 20 days): the moment one hour after sunrise on each day.
{
  const R = JSON.parse(fs.readFileSync(path.join(__dirname, "panchang_drik_ref.json"), "utf8"));
  const TZ = { delhi: "Asia/Kolkata", mumbai: "Asia/Kolkata", chennai: "Asia/Kolkata", london: "Europe/London", newyork: "America/New_York" };
  const toMs = (pl, str) => { const [d, t] = str.split(" "), [y, m, dd] = d.split("-").map(Number), [h, mi] = t.split(":").map(Number); return C.instant(pl, y, m, dd, h, mi, 0); };
  let n3 = 0, ok3 = 0; const diffs = [];
  for (const r of R.days) {
    const pl = { lat: r.lat, lon: r.lon, tz: TZ[r.place] }, t = toMs(pl, r.sunrise) + 3600000;
    if (r.tithi[0].end && toMs(pl, r.tithi[0].end) < t + 600000) continue;
    if (r.nakshatra[0].end && toMs(pl, r.nakshatra[0].end) < t + 600000) continue;
    const mo = C.moment(t), tn = P.tithiName(mo.tithi);
    const adh = (x) => (/\(Adhik\)/.test(x) ? "Adhika " + x.replace(/\s*\(Adhik\)/, "") : x);
    const got = [tn.en, mo.tithi <= 15 ? "Shukla" : "Krishna", (mo.amanta.adhika ? "Adhika " : "") + P.MASA[mo.amanta.i][0], (mo.purnimanta.adhika ? "Adhika " : "") + P.MASA[mo.purnimanta.i][0], P.NAKSHATRA[mo.nak][0]];
    const want = [r.tithi[0].name, r.paksha.replace(/ Paksha$/, ""), adh(r.amanta), adh(r.purnimanta), r.nakshatra[0].name];
    n3++; const same = got.every((g, i) => norm(g) === norm(want[i]) || (i === 4 && norm(g).slice(0, 5) === norm(want[i]).slice(0, 5)));
    if (same) ok3++; else diffs.push(`${r.place} ${r.date}: ours ${got.join("/")}, Drik ${want.join("/")}`);
  }
  console.log(`Tithi, paksha, months and star at a moment (Drik day pages): ${ok3} of ${n3} agree.${diffs.length ? "\n  " + diffs.join("\n  ") : ""}`);
  if (ok3 !== n3) process.exitCode = 1;
}
if (require.main === module && ok !== all) process.exitCode = 1;
module.exports = { parseDate, TNAME };
