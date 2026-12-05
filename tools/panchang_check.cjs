// Checks assets/panchang.js against the dates Drik Panchang publishes for New Delhi (fetched 2 Dec 2026).
//   node tools/panchang_check.cjs
// Holi: the main reading may be one day before Drik's (Bhadra past midnight); the alternative must then match.
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..", "assets") + path.sep;
globalThis.window = globalThis;
vm.runInThisContext(fs.readFileSync(root + "vendor/astronomy.min.js", "utf8"));
vm.runInThisContext(fs.readFileSync(root + "kundli.js", "utf8"));
vm.runInThisContext(fs.readFileSync(root + "panchang.js", "utf8"));
const P = globalThis.Panchang;
const DRIK = {
  2026: { "makar-sankranti": "01-14", "vasant-panchami": "01-23", "maha-shivratri": "02-15", holi: "03-04", "chaitra-navratri": "03-19", "ram-navami": "03-26", "hanuman-jayanti": "04-02", "akshaya-tritiya": "04-19", "narasimha-jayanti": "04-30", "ganga-dussehra": "05-25", "guru-purnima": "07-29", janmashtami: "09-04", "ganesh-chaturthi": "09-14", "sharad-navratri": "10-11", dussehra: "10-20", "sharad-purnima": "10-25", diwali: "11-08", govardhan: "11-10", chhath: "11-15", "dev-uthani": "11-20", "kalabhairav-jayanti": "12-01", "gita-jayanti": "12-20", "vaikuntha-ekadashi": "12-20" },
  2027: { "makar-sankranti": "01-15", "vasant-panchami": "02-11", "maha-shivratri": "03-06", holi: "03-22", "chaitra-navratri": "04-07", "ram-navami": "04-15", "hanuman-jayanti": "04-20", "akshaya-tritiya": "05-09", "narasimha-jayanti": "05-18", "ganga-dussehra": "06-13", "guru-purnima": "07-18", janmashtami: "08-25", "ganesh-chaturthi": "09-04", "sharad-navratri": "09-30", dussehra: "10-09", "sharad-purnima": "10-14", diwali: "10-29", govardhan: "10-30", chhath: "11-04", "dev-uthani": "11-10", "kalabhairav-jayanti": "11-20", "gita-jayanti": "12-09" }
};
// festivals added in round 2 (Dec 2026) are checked, at their own cities, by tools/panchang_fest_check.cjs against tools/panchang_fest_ref.json
const ROUND2 = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, "panchang_fest_ref.json"), "utf8")).festivals));
const unchecked = new Set();
// round-2 ids whose Drik page could not be fetched (Drik answered with a challenge page from 5 Dec 2026, 23:54 IST): listed, not failed.
// Fetch the page, add the dates to tools/panchang_fest_ref.json and remove the id from here.
const AWAITING = new Set(["bohag-bihu"]);
let bad = 0, n = 0;
const md = (x) => String(x.m).padStart(2, "0") + "-" + String(x.d).padStart(2, "0");
for (const y of [2026, 2027]) {
  const got = {}; for (const x of P.festivals("delhi", Date.UTC(y, 0, 1), Date.UTC(y + 1, 0, 1))) if (x.y === y) got[x.id] = x;
  for (const [id, want] of Object.entries(DRIK[y])) {
    n++; const x = got[id], have = x ? md(x) : "none", alt = x && x.alt ? md(x.alt.holi) : "";
    if (have !== want && alt !== want) { bad++; console.log("MISMATCH", y, id, "got", have, "drik", want); }
  }
  for (const id of Object.keys(got)) if (id !== "shravan" && !DRIK[y][id]) { if (ROUND2.has(id)) continue; if (P.FEST[id] && !(id in DRIK[2026])) { unchecked.add(id); continue; } bad++; console.log("EXTRA", y, id, md(got[id])); }
}
console.log(n + " festival dates checked, " + bad + " differences" + (ROUND2.size ? `; ${[...ROUND2].filter((id) => P.FEST[id]).length} round-2 festivals are checked by tools/panchang_fest_check.cjs` : ""));
const awaiting = [...unchecked].filter((id) => AWAITING.has(id)), missing = [...unchecked].filter((id) => !AWAITING.has(id));
if (awaiting.length) console.log("Awaiting a Drik reference (not counted): " + awaiting.join(", "));
if (missing.length) { console.log("NOT CHECKED against any reference: " + missing.join(", ")); bad += missing.length; }
process.exit(bad ? 1 : 0);
