// Checks the day tools (assets/panchang-day.js) offline against numbers read from drikpanchang.com on 23 Dec 2026 (New Delhi and
// London), and against the rules of the texts where no published time exists.
//   node tools/panchang_day_check.cjs
// Drik prints to the minute; a difference of up to 1.5 minutes passes.
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..", "assets") + path.sep;
globalThis.window = globalThis;
for (const f of ["vendor/astronomy.min.js", "kundli.js", "panchang.js", "panchang-day.js"]) vm.runInThisContext(fs.readFileSync(root + f, "utf8"), { filename: f });
const P = globalThis.Panchang;
const delhi = P.PLACES.delhi, london = P.PLACES.london;

let n = 0, bad = 0;
const fail = (what, exp, got) => { bad++; console.log(`FAIL ${what}: expected ${exp}, got ${got}`); };
const eq = (what, got, exp) => { n++; if (JSON.stringify(got) !== JSON.stringify(exp)) fail(what, JSON.stringify(exp), JSON.stringify(got)); };
// "YYYY-MM-DD HH:MM" at the place -> UTC ms
const at = (pl, s) => { const [d, t] = s.split(" "), [y, m, dd] = d.split("-").map(Number), [h, mi] = t.split(":").map(Number); const g = Date.UTC(y, m - 1, dd, h, mi); let o = P.offsetMin(pl.tz, g); o = P.offsetMin(pl.tz, g - o * 60000); return g - o * 60000; };
const hm = (pl, ms) => { const l = P.local(pl, ms); return `${l.y}-${String(l.m).padStart(2, "0")}-${String(l.d).padStart(2, "0")} ${String(l.h).padStart(2, "0")}:${String(l.mi).padStart(2, "0")}`; };
const near = (what, pl, got, exp) => { n++; if (got == null || Math.abs(got - at(pl, exp)) > 90000) fail(what, exp, got == null ? "none" : hm(pl, got)); };
const span = (what, pl, got, a, b) => { if (!got) { n++; fail(what, `${a} to ${b}`, "none"); return; } near(what + " start", pl, got[0], a); near(what + " end", pl, got[1], b); };

/* ---------- choghadiya: order for all sixteen parts, and the first boundaries ---------- */
const names = (list) => list.map((x) => x.en).join(" ");
let D = P.day(delhi, 2026, 12, 23), C = P.choghadiya(D);                                  // Wednesday
eq("Delhi 23 Dec day choghadiya", names(C.day), "Labh Amrit Kaal Shubh Rog Udveg Char Labh");
eq("Delhi 23 Dec night choghadiya", names(C.night), "Udveg Shubh Amrit Char Rog Kaal Labh Udveg");
near("Delhi Amrit", delhi, C.day[1].start, "2026-12-23 08:28");
near("Delhi night Shubh", delhi, C.night[1].start, "2026-12-23 19:12");
let L = P.day(london, 2027, 1, 3), LC = P.choghadiya(L);                                  // Sunday
eq("London 3 Jan day choghadiya", names(LC.day), "Udveg Char Labh Amrit Kaal Shubh Rog Udveg");
eq("London 3 Jan night choghadiya", names(LC.night), "Shubh Amrit Char Rog Kaal Labh Udveg Shubh");
near("London Char", london, LC.day[1].start, "2027-01-03 09:06");
near("London night Char", london, LC.night[2].start, "2027-01-03 20:04");
// every weekday: the night begins with the fifth weekday's lord, and each half has eight parts that join
for (let d = 20; d <= 26; d++) {
  const X = P.day(delhi, 2026, 12, d), c = P.choghadiya(X);
  eq(`${d} Dec night starts 5th from day`, c.night[0].lord, ["Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa"][(X.wd + 4) % 7]);
  eq(`${d} Dec parts join`, [c.day[7].end, c.night[0].start, c.night[7].end], [X.sunset, X.sunset, X.nextSunrise]);
}

/* ---------- hora: the lords (Drik's list for Wednesday), one hour each from sunrise ---------- */
const H = P.horas(D);
eq("Delhi 23 Dec hora lords", H.map((x) => x.en).join(" "), "Mercury Moon Saturn Jupiter Mars Sun Venus Mercury Moon Saturn Jupiter Mars Sun Venus Mercury Moon Saturn Jupiter Mars Sun Venus Mercury Moon Saturn");
eq("hora length", H[1].end - H[1].start, 3600000);
eq("next day begins with Jupiter", P.horas(P.day(delhi, 2026, 12, 24))[0].en, "Jupiter");

/* ---------- Bhadra ---------- */
const B = P.bhadra(D)[0];
span("Delhi 23 Dec Bhadra", delhi, [B.start, B.end], "2026-12-23 10:47", "2026-12-23 20:53");
eq("23 Dec Bhadra dwells in heaven (Moon in Vrishabha, Mithuna)", B.dwell.map((x) => x.loka), [1]);
// Raksha Bandhan 2023, Drik (New Delhi): Purnima 10:58 to 07:05, punchha 17:30-18:31, mukha 18:31-20:11, Bhadra ends 21:01
const R = P.bhadra(P.day(delhi, 2023, 8, 30))[0];
span("Rakhi 2023 Bhadra", delhi, [R.start, R.end], "2023-08-30 10:58", "2023-08-30 21:01");
span("Rakhi 2023 mukha", delhi, R.mukha, "2023-08-30 18:31", "2023-08-30 20:11");
span("Rakhi 2023 puchha", delhi, R.puchha, "2023-08-30 17:30", "2023-08-30 18:31");
// every Vishti of 2027 sits in the half of the tithi that MC 1.43 names, and has mukha and puchha inside that tithi
const HALF = { 4: true, 8: false, 11: true, 15: false, 18: true, 22: false, 25: true, 29: false };
const seenB = new Set(); let wrong = 0;
for (let k = 0; k < 365; k += 1) {
  const t = new Date(Date.UTC(2027, 0, 1 + k)), X = P.day(delhi, t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
  for (const b of P.bhadra(X)) {
    if (seenB.has(Math.round(b.start / 3600000))) continue;
    seenB.add(Math.round(b.start / 3600000));
    if (HALF[b.tithi] !== b.second || !b.mukha || !b.puchha) wrong++;
  }
}
eq("2027 Vishti halves as MC 1.43", wrong, 0);
eq("2027 Vishti count is about eight a month", seenB.size >= 98 && seenB.size <= 100, true);

/* ---------- Panchak (Drik: Moon in Makara till 04:34 on 11 Jan 2027, in Meena till 23:51 on 15 Jan) ---------- */
const pk = P.panchak(at(delhi, "2026-12-23 12:00"));
span("Panchak Jan 2027", delhi, [pk.start, pk.end], "2027-01-11 04:34", "2027-01-15 23:51");
const pk2 = P.panchak(at(delhi, "2027-01-13 12:00"));
eq("Panchak that holds is returned while it holds", Math.abs(pk2.start - pk.start) < 60000, true);

/* ---------- Varjyam ---------- */
const vj = (pl, y, m, d) => P.varjyam(P.day(pl, y, m, d)).map((v) => [v.start, v.end]);
span("Delhi 23 Dec Varjyam", delhi, vj(delhi, 2026, 12, 23)[0], "2026-12-23 12:49", "2026-12-23 14:13");
span("London 3 Jan Varjyam", london, vj(london, 2027, 1, 3)[0], "2027-01-03 20:33", "2027-01-03 22:19");
span("Delhi 10 Jan Varjyam", delhi, vj(delhi, 2027, 1, 10)[0], "2027-01-10 19:38", "2027-01-10 21:25");
span("Delhi 15 Jan Varjyam", delhi, vj(delhi, 2027, 1, 15)[0], "2027-01-15 11:34", "2027-01-15 13:13");

/* ---------- yogas ---------- */
const yo = (X, id) => { const y = P.yogas(X).find((z) => z.id === id); return y ? [y.start, y.end] : null; };
span("Delhi 23 Dec Sarvartha Siddhi", delhi, yo(D, "sarvartha"), "2026-12-23 07:11", "2026-12-24 04:53");
span("Delhi 23 Dec Ravi yoga", delhi, yo(D, "ravi"), "2026-12-23 07:11", "2026-12-23 07:56");
span("Delhi 10 Jan Ravi yoga", delhi, yo(P.day(delhi, 2027, 1, 10), "ravi"), "2027-01-10 15:11", "2027-01-11 07:15");
span("London 3 Jan Tripushkar", london, yo(L, "tripushkar"), "2027-01-03 10:38", "2027-01-03 16:07");
eq("no Dvipushkar that day", yo(L, "dvipushkar"), null);
const an = P.anandadi(D);
eq("23 Dec Anandadi", an.slice(0, 2).map((x) => x.en), ["Shubha", "Amrita"]);
near("23 Dec Anandadi change", delhi, an[0].end, "2026-12-23 07:56");
const an2 = P.anandadi(L);
eq("3 Jan London Anandadi", an2[0].en, "Utpata");
near("3 Jan London Anandadi end", london, an2[0].end, "2027-01-03 16:07");
// MC 1.30: from Vishakha, Purva Ashadha, Dhanishta, Revati, Rohini, Pushya, Uttara Phalguni the four nakshatras of Sunday..Saturday
// are Utpata, Mrityu, Kana, Siddhi; the 28-fold count of MC 1.25 must agree
const START = [0, 4, 8, 12, 16, 20, 24], N28 = [15, 19, 23, 27, 3, 7, 11], n27to28 = (i) => i;
eq("MC 1.30 agrees with MC 1.25", START.map((s, wd) => [0, 1, 2, 3].map((k) => (n27to28(N28[wd]) + k - s + 28) % 28)), START.map(() => [15, 16, 17, 18]));

/* ---------- tara and chandra bala ---------- */
eq("tara: same nakshatra is Janma", P.taraOf(3, 3).en, "Janma");
eq("tara: third from birth, first round, is Vipat and bad", [P.taraOf(0, 2).en, P.taraOf(0, 2).state], ["Vipat", "bad"]);
eq("tara: twelfth is Vipat, second round, in part", P.taraOf(0, 11).state, "part");
eq("tara: 21st is Vipat, third round, good", P.taraOf(0, 20).state, "good");
eq("tara wraps round", P.taraOf(26, 0).en, "Sampat");
eq("Moon 8th from birth sign", P.moonFrom(0, 7, "S"), { house: 8, good: false });
eq("Moon 2nd is good only in Shukla", [P.moonFrom(0, 1, "S").good, P.moonFrom(0, 1, "K").good], [true, false]);

/* ---------- eclipses and sutak ---------- */
const E = P.eclipses(delhi, at(delhi, "2026-01-01 00:00"), 4);
const m26 = E[0], s27 = E[1], l28 = E[2];
eq("first Delhi eclipse of 2026 is the Moon on 3 March", [m26.body, m26.rose, m26.partialOnly], ["moon", true, true]);
// eclipse contacts differ by a minute or so between shadow models (ours ends 18:47:35, Drik 18:46)
near("3 Mar 2026 seen from moonrise (Drik 18:26)", delhi, m26.from, "2026-03-03 18:26");
eq("3 Mar 2026 ends within two minutes of Drik's 18:46", Math.abs(m26.to - at(delhi, "2026-03-03 18:46")) <= 120000, true);
near("3 Mar 2026 sutak: the whole day for a Moon that rises eclipsed (DS)", delhi, m26.sutak.from, "2026-03-03 06:44");
eq("then the Sun on 2 Aug 2027", [s27.body, s27.kind], ["sun", "partial"]);
span("2 Aug 2027 Delhi", delhi, [s27.from, s27.to], "2027-08-02 15:54", "2027-08-02 17:03");
// four prahars before the fourth day prahar: the last prahar of the night before
eq("2 Aug 2027 sutak before sunrise", s27.sutak.from < P.day(delhi, 2027, 8, 2).sunrise, true);
eq("then the Moon on 6 July 2028", [l28.body, l28.kind], ["moon", "partial"]);
// three prahars before the second night prahar: the third day prahar
near("6 Jul 2028 sutak", delhi, l28.sutak.from, "2028-07-06 12:26");
const LE = P.eclipses(london, at(london, "2027-06-01 00:00"), 1)[0];
span("2 Aug 2027 London", london, [LE.from, LE.to], "2027-08-02 09:03", "2027-08-02 10:59");
const U = P.unseen(delhi, at(delhi, "2026-12-23 00:00"), at(delhi, "2027-12-31 00:00"));
eq("2027: only the 6 February solar eclipse is not seen from Delhi (penumbral left out)", U.map((u) => u.body + " " + new Date(u.peak).toISOString().slice(0, 10)), ["sun 2027-02-06"]);

/* ---------- the notes of a day ---------- */
eq("23 Dec notes", P.dayNotes(delhi, D).map((x) => x.id), ["bhadra"]);
eq("2 Aug 2027 notes start with the eclipse", P.dayNotes(delhi, P.day(delhi, 2027, 8, 2))[0].id, "eclipse");
// 12 January 2027: Bhadra runs on till 11:29 and Panchak holds, no eclipse
eq("12 Jan 2027 notes", P.dayNotes(delhi, P.day(delhi, 2027, 1, 12)).map((x) => x.id), ["bhadra", "panchak"]);

console.log(`${n - bad} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
