// Checks Panchang.day() and Panchang.events() (assets/panchang.js) against Drik Panchang, offline, from the reference numbers in
// tools/panchang_drik_ref.json (fetched from drikpanchang.com on 5 Dec 2026; see "source" in that file).
//   node tools/panchang_drik_check.cjs            summary table
//   node tools/panchang_drik_check.cjs -v         also every difference over a minute
// Drik prints times to the minute, so a perfect match differs by up to half a minute.
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..", "assets") + path.sep;
globalThis.window = globalThis;
vm.runInThisContext(fs.readFileSync(root + "vendor/astronomy.min.js", "utf8"));
vm.runInThisContext(fs.readFileSync(root + "kundli.js", "utf8"));
vm.runInThisContext(fs.readFileSync(root + "panchang.js", "utf8"));
const P = globalThis.Panchang;
const REF = JSON.parse(fs.readFileSync(path.join(__dirname, "panchang_drik_ref.json"), "utf8"));
const VERBOSE = process.argv.includes("-v");
const TZ = { delhi: "Asia/Kolkata", mumbai: "Asia/Kolkata", chennai: "Asia/Kolkata", london: "Europe/London", newyork: "America/New_York" };
const NAME = { delhi: "New Delhi", mumbai: "Mumbai", chennai: "Chennai", london: "London", newyork: "New York" };

// "YYYY-MM-DD HH:MM" local at the place -> UTC ms
const toMs = (pl, s) => { const [d, t] = s.split(" "), [y, m, dd] = d.split("-").map(Number), [h, mi] = t.split(":").map(Number); const g = Date.UTC(y, m - 1, dd, h, mi); let o = P.offsetMin(pl.tz, g); o = P.offsetMin(pl.tz, g - o * 60000); return g - o * 60000; };
const fmt = (pl, ms) => { if (!ms) return "none"; const l = P.local(pl, ms); return `${l.y}-${String(l.m).padStart(2, "0")}-${String(l.d).padStart(2, "0")} ${String(l.h).padStart(2, "0")}:${String(l.mi).padStart(2, "0")}:${String(new Date(ms).getUTCSeconds()).padStart(2, "0")}`; };
const stats = {}, problems = [];
function diff(place, q, pl, drik, ours, label) {
  if (drik == null && ours == null) return;
  const k = place + "|" + q; stats[k] = stats[k] || { n: 0, max: 0 };
  if (drik == null || ours == null) { problems.push(`${label} ${q}: Drik ${drik || "none"}, ours ${ours ? fmt(pl, ours) : "none"}`); stats[k].bad = (stats[k].bad || 0) + 1; return; }
  const dm = (ours - toMs(pl, drik)) / 60000; stats[k].n++;
  if (Math.abs(dm) > Math.abs(stats[k].max)) stats[k].max = dm;
  if (VERBOSE && Math.abs(dm) > 1) console.log(`  ${label} ${q}: Drik ${drik}, ours ${fmt(pl, ours)} (${dm.toFixed(1)} min)`);
}
const same = (place, q, a, b, label) => { const k = place + "|" + q; stats[k] = stats[k] || { n: 0, max: 0, text: true }; stats[k].n++; if (a !== b) { stats[k].bad = (stats[k].bad || 0) + 1; problems.push(`${label} ${q}: Drik ${a}, ours ${b}`); } };
const norm = (s) => String(s).toLowerCase().replace(/w/g, "v").replace(/aa/g, "a").replace(/[^a-z]/g, "");

/* ---------- day pages ---------- */
for (const r of REF.days) {
  const pl = { lat: r.lat, lon: r.lon, tz: TZ[r.place], en: NAME[r.place], hi: "" }, [y, m, d] = r.date.split("-").map(Number);
  const D = P.day(pl, y, m, d), label = `${r.place} ${r.date}`;
  diff(r.place, "sunrise", pl, r.sunrise, D.sunrise, label); diff(r.place, "sunset", pl, r.sunset, D.sunset, label);
  diff(r.place, "moonrise", pl, r.moonrise, D.moonrise, label); diff(r.place, "moonset", pl, r.moonset, D.moonset, label);
  for (const [q, list] of [["tithi", D.tithi], ["nakshatra", D.nakshatra], ["yoga", D.yoga], ["karana", D.karana]])
    r[q].forEach((x, i) => { if (x.end) diff(r.place, q + " end", pl, x.end, list[i] && list[i].end, label + " " + x.name); });
  for (const q of ["brahma", "abhijit", "vijaya", "nishita", "rahu", "yamaganda", "gulika"]) {
    const ours = D.muhurta[q], dr = Array.isArray(r[q]) ? r[q] : null;
    if (!dr || !ours) { same(r.place, q + " (present)", dr ? "yes" : "no", ours ? "yes" : "no", label); continue; }
    diff(r.place, q, pl, dr[0], ours[0], label + " start"); diff(r.place, q, pl, dr[1], ours[1], label + " end");
  }
  // dur muhurta (Muhurta Chintamani 6.54)
  same(r.place, "dur muhurta (count)", String((r.dur || []).length), String(D.muhurta.dur.length), label);
  (r.dur || []).forEach((x, i) => { if (D.muhurta.dur[i]) { diff(r.place, "dur muhurta", pl, x[0], D.muhurta.dur[i][0], label); diff(r.place, "dur muhurta", pl, x[1], D.muhurta.dur[i][1], label); } });
  const adh = (s) => (/Adhik/.test(s) ? "adhika " : "") + norm(s.replace(/\(Adhik\)/, ""));
  same(r.place, "month (purnimanta)", adh(r.purnimanta), (D.purnimanta.adhika ? "adhika " : "") + norm(D.purnimanta.en), label);
  same(r.place, "month (amanta)", adh(r.amanta), (D.amanta.adhika ? "adhika " : "") + norm(D.amanta.en), label);
  same(r.place, "paksha", r.paksha.startsWith("Shukla") ? "S" : "K", D.paksha, label);
  same(r.place, "samvat", `${r.vikram}/${r.shaka}`, `${D.samvat.vikram}/${D.samvat.shaka}`, label);
  same(r.place, "ritu (Drik: Vedic Ritu)", norm(r.vedicRitu).slice(0, 5), norm(D.ritu.en).slice(0, 5), label);
  same(r.place, "ayana (Drik: Vedic Ayana)", norm(r.vedicAyana), norm(D.ayana.en), label);
  same(r.place, "sun sign", norm(r.sunsign), norm(D.sunSign.en), label);
  same(r.place, "moon sign at sunrise", norm(r.moonsign[0].replace(/ upto.*/, "")).slice(0, 5), norm(D.moonSign[0].en).slice(0, 5), label);
}

/* ---------- vrat dates for New Delhi ---------- */
const DEL = { lat: 28 + 38 / 60 + 8 / 3600, lon: 77 + 13 / 60 + 28 / 3600, tz: "Asia/Kolkata", en: "New Delhi", hi: "" };
const ymd = (x) => `${x.y}-${String(x.m).padStart(2, "0")}-${String(x.d).padStart(2, "0")}`;
const EV = P.events(DEL, toMs(DEL, "2026-01-01 00:00"), toMs(DEL, "2028-01-01 00:00") - 1);
const drikDates = (list, re) => { const s = new Set(); for (const y of Object.keys(REF.lists[list])) for (const e of REF.lists[list][y]) if (e.names.some((n) => re.test(n))) s.add(e.date); return s; };
const vrat = {};
function cmp(label, drik, ours) {
  const miss = [...drik].filter((x) => !ours.has(x)), extra = [...ours].filter((x) => !drik.has(x));
  vrat[label] = { n: drik.size, miss, extra };
}
const oursOf = (id, f = () => true) => new Set(EV.filter((e) => e.id === id && f(e)).map(ymd));
const fastDay = (id, flag) => { const by = {}; for (const e of EV.filter((x) => x.id === id)) if (!by[e.start] || e[flag]) by[e.start] = e; return new Set(Object.values(by).map(ymd)); };
// Drik lists the Smarta day by name, and adds "Gauna ..." and "Vaishnava ..." rows (or an Unmilini Mahadwadashi, the Dvadashi fast
// that replaces Ekadashi for Vaishnavas) on the next day only when the traditions differ
const smarta = new Set(), vais = new Set();
for (const y of Object.keys(REF.lists.ekadashi)) for (const e of REF.lists.ekadashi[y]) {
  if (e.names.some((n) => /Ekadashi$/.test(n) && !/^(Gauna|Vaishnava) |^Guruvayur/.test(n))) smarta.add(e.date);   // Guruvayur: a Kerala temple observance
  if (e.names.some((n) => /^Vaishnava |Unmilini/.test(n))) vais.add(e.date);
}
for (const d of smarta) vais.delete(d);
cmp("Ekadashi (Smarta)", smarta, oursOf("ekadashi", (e) => !e.vaishnava));
cmp("Ekadashi (Vaishnava, where it differs)", vais, oursOf("ekadashi", (e) => e.vaishnava));
cmp("Pradosh", drikDates("pradosh", /Pradosh/), oursOf("pradosh"));
cmp("Sankashti Chaturthi", drikDates("sankashti", /./), oursOf("sankashti"));
cmp("Vinayaka Chaturthi", drikDates("vinayaka", /./), oursOf("vinayaka-chaturthi"));
cmp("Masik Shivratri", drikDates("shivaratri", /Masik Shivaratri/), oursOf("masik-shivratri"));
cmp("Purnima (sunrise day)", drikDates("purnima", /^(\w+ )?(Adhika )?Purnima$|Jyeshtha Adhika Purnima/), oursOf("purnima", (e) => !e.fast));
cmp("Purnima vrat (fast day)", drikDates("purnima", /Purnima Vrat/), fastDay("purnima", "fast"));
cmp("Amavasya (sunrise day)", drikDates("amavasya", /^(?!Darsha|Adhika Darsha)\w+ (Adhika )?Amavasya$/), oursOf("amavasya", (e) => !e.darsha));
cmp("Darsha Amavasya", drikDates("amavasya", /Darsha/), fastDay("amavasya", "darsha"));
// parana windows (Drik's Ekadashi pages)
for (const r of REF.parana || []) {
  const e = EV.find((x) => x.id === "ekadashi" && ymd(x) === r.fast && !!x.vaishnava === r.gauna);
  if (!e || !e.parana) { problems.push(`parana for the fast of ${r.fast}: none found`); continue; }
  diff("delhi", "Ekadashi parana window", DEL, r.parana[0], e.parana.start, "parana " + r.fast); diff("delhi", "Ekadashi parana window", DEL, r.parana[1], e.parana.end, "parana " + r.fast);
}
{ // sankrantis: date and moment
  const ours = new Map(EV.filter((e) => e.id === "sankranti" || e.id === "makar-sankranti").map((e) => [ymd(e), e]));
  const dr = new Set(REF.sankranti.map((s) => s.date)); cmp("Sankranti (12 a year)", dr, new Set(ours.keys()));
  for (const s of REF.sankranti) { const e = ours.get(s.date); if (!e || !e.ms) continue; const [y, mo, d] = s.date.split("-").map(Number); const day = s.nextDay ? (() => { const x = new Date(Date.UTC(y, mo - 1, d) - 864e5); return x.toISOString().slice(0, 10); })() : s.date; diff("delhi", "sankranti moment", DEL, day + " " + s.time, e.ms, "sankranti " + s.rashi + " " + s.date); }
}

// names: Drik's Ekadashi and Pradosh names against ours (for information; the two differ on purpose where noted in assets/panchang.js)
const nameDiff = new Set();
for (const y of Object.keys(REF.lists.ekadashi)) for (const e of REF.lists.ekadashi[y]) {
  const main = e.names.find((n) => /Ekadashi$/.test(n) && !/^(Gauna|Vaishnava) |^Guruvayur/.test(n)); if (!main) continue;
  const o = EV.find((x) => x.id === "ekadashi" && !x.vaishnava && ymd(x) === e.date); if (!o) continue;
  const a = norm(main.replace(/ Ekadashi$/, "")), b = norm(o.en.replace(/ Ekadashi$/, ""));
  if (!b.includes(a) && !a.includes(b)) nameDiff.add(`${main} = ours ${o.en}`);
}
for (const y of Object.keys(REF.lists.pradosh)) for (const e of REF.lists.pradosh[y]) {
  const o = EV.find((x) => x.id === "pradosh" && ymd(x) === e.date); if (o && norm(e.names[0]).slice(0, 4) !== norm(o.en).slice(0, 4)) nameDiff.add(`${e.names[0]} = ours ${o.en}`);
}

/* ---------- report ---------- */
const rows = [["place", "quantity", "n", "max diff vs Drik"]];
for (const [k, v] of Object.entries(stats)) { const [place, q] = k.split("|"); rows.push([place, q, String(v.n), v.text ? (v.bad ? `${v.bad} differ` : "all agree") : `${v.max >= 0 ? "+" : ""}${v.max.toFixed(1)} min${v.bad ? `, ${v.bad} missing` : ""}`]); }
const w = [0, 1, 2, 3].map((i) => Math.max(...rows.map((r) => r[i].length)));
for (const r of rows) console.log(r.map((c, i) => c.padEnd(w[i])).join("  "));
console.log("\nVrat dates, New Delhi, 2026 and 2027:");
let bad = 0;
for (const [k, v] of Object.entries(vrat)) { const ok = !v.miss.length && !v.extra.length; if (!ok) bad++; console.log(`  ${k.padEnd(40)} ${String(v.n).padStart(3)} dates  ${ok ? "all agree" : `Drik only: ${v.miss.join(" ")}  ours only: ${v.extra.join(" ")}`}`); }
if (nameDiff.size) console.log("\nNames that differ from Drik's (by design):\n  " + [...nameDiff].join("\n  "));
if (problems.length) { console.log("\nDifferences:"); for (const p of problems) console.log("  " + p); }
// the sankranti moment is left out of the pass mark: Drik's Lahiri ayanamsa is about 15″ larger than ours (see the README note)
const worst = Math.max(...Object.entries(stats).filter(([k, v]) => !v.text && !/sankranti/.test(k)).map(([, v]) => Math.abs(v.max)));
console.log(`\nLargest time difference (sankranti moments aside): ${worst.toFixed(1)} min. Date or name differences: ${bad + problems.length}.`);
process.exit(bad || problems.length || worst > 2 ? 1 : 0);
