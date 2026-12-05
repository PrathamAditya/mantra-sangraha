// Tests for the My Sadhana store logic (assets/sadhana.js), without a browser.  Usage: node tools/sadhana-test.mjs
// Runs the script in a vm context with a fake localStorage and a clock we can move, in the Asia/Kolkata time zone.
process.env.TZ = "Asia/Kolkata";
import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const SRC = fs.readFileSync(new URL("../assets/sadhana.js", import.meta.url), "utf8");
let NOW = Date.parse("2026-12-05T04:00:00Z");   // 09:30 IST
const RealDate = Date;
class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(NOW); } static now() { return NOW; } }
const ENGINE = ["vendor/astronomy.min.js", "kundli.js", "panchang.js"].map((f) => fs.readFileSync(new URL("../assets/" + f, import.meta.url), "utf8"));
function fresh(withEngine) {
  const mem = {};
  const localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
  const W = { localStorage, Date: FakeDate, console, Intl, Math, JSON, setTimeout, clearTimeout };
  W.window = W; W.globalThis = W;
  const C = vm.createContext(W);
  if (withEngine) for (const src of ENGINE) vm.runInContext(src, C);
  vm.runInContext(SRC, C, { filename: "sadhana.js" });
  return { S: W.Sadhana, _: W.Sadhana._, mem, W };
}
const at = (iso) => { NOW = Date.parse(iso); };
let passed = 0;
const test = (name, f) => { try { f(); passed++; console.log("ok  ", name); } catch (e) { console.error("FAIL", name); throw e; } };
// objects from the vm context have their own prototypes: compare plain JSON copies
const plain = (x) => JSON.parse(JSON.stringify(x));
const same = (a, b, msg) => assert.deepEqual(plain(a), plain(b), msg);
const cx = (_, extra = {}) => ({ td: _.today(), japalog: JSON.parse(_.ls.get("japalog") || "{}"), japadays: JSON.parse(_.ls.get("japadays") || "{}"), ...extra });

test("dates: local day keys, adding days, weekdays", () => {
  const { _ } = fresh();
  at("2026-12-05T04:00:00Z");
  assert.equal(_.today(), "2026-12-05");
  assert.equal(_.addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(_.addDays("2028-03-01", -1), "2028-02-29");
  assert.equal(_.diff("2026-12-05", "2027-01-13"), 39);
  assert.equal(_.wdOf("2026-12-05"), 6);                      // a Saturday
  assert.equal(_.group(125000), "1,25,000");
  assert.equal(_.group(38400), "38,400");
  assert.equal(_.group(999), "999");
  assert.equal(_.group(12345678), "1,23,45,678");
});

test("reading plans: 18 chapters, 30 days without crossing a chapter, 700 verses", () => {
  const { _ } = fresh();
  const verses = (ref) => _.portions(ref).reduce((n, [, a, b]) => n + b - a + 1, 0);
  assert.equal(_.portions("plan-18").length, 18);
  assert.equal(_.portions("plan-30").length, 30);
  assert.equal(_.portions("plan-700").length, 700);
  for (const ref of ["plan-18", "plan-30", "plan-700"]) assert.equal(verses(ref), 700, ref);
  // contiguous, and each portion inside one chapter
  let prev = [1, 0];
  for (const [c, a, b] of _.portions("plan-30")) {
    assert.ok(a <= b && b <= _.GITA[c - 1]);
    assert.ok((c === prev[0] && a === prev[1] + 1) || (c === prev[0] + 1 && a === 1 && prev[1] === _.GITA[prev[0] - 1]));
    prev = [c, b];
  }
  const sizes = _.portions("plan-30").map(([, a, b]) => b - a + 1);
  assert.ok(Math.max(...sizes) <= 30 && Math.min(...sizes) >= 17, "balanced days: " + sizes);
});

test("add an item, tick it, untick it; ids are stable", () => {
  const { _ } = fresh();
  at("2026-12-05T04:00:00Z");
  const s = _.norm(null);
  const it = _.addItem(s, { kind: "text", ref: "hanuman-chalisa", en: "Hanuman Chalisa", hi: "हनुमान चालीसा", sk: "chalisa", u: "/read/hanuman-chalisa/" });
  assert.match(it.id, /^[0-9a-z]{4}$/);
  assert.equal(_.addItem(s, { kind: "text", ref: "hanuman-chalisa" }).id, it.id, "adding again gives the same item");
  assert.equal(_.live(s).length, 1);
  const c = cx(_);
  assert.equal(_.due(s, it, "2026-12-05", c), true);
  assert.equal(_.done(s, it, "2026-12-05", c), false);
  _.tick(s, it.id, "2026-12-05", true);
  assert.equal(_.done(s, it, "2026-12-05", c), true);
  _.tick(s, it.id, "2026-12-05", false);
  assert.equal(_.done(s, it, "2026-12-05", c), false);
  assert.equal(_.dayInfo(s, "2026-12-05", c).level, "0");
  // not due before it was added
  assert.equal(_.due(s, it, "2026-12-04", c), false);
  assert.equal(_.dayInfo(s, "2026-12-04", c).level, ".");
});

test("weekdays and removal keep history", () => {
  const { _ } = fresh();
  at("2026-12-01T04:00:00Z");                                  // Tuesday
  const s = _.norm(null);
  const it = _.addItem(s, { kind: "text", ref: "sundarkand", en: "Sundarkand", wd: [2, 6] });
  const c = () => cx(_);
  assert.equal(_.due(s, it, "2026-12-01", c()), true);
  assert.equal(_.due(s, it, "2026-12-02", c()), false);
  _.tick(s, it.id, "2026-12-01", true);
  at("2026-12-05T04:00:00Z");
  _.removeItem(s, it.id);
  assert.equal(_.current(s.items[it.id]), false);
  assert.equal(_.due(s, s.items[it.id], "2026-12-05", c()), false, "removed today: not due today");
  assert.equal(_.dayInfo(s, "2026-12-01", c()).level, "3", "the Tuesday it was kept stays kept");
  _.addItem(s, { kind: "text", ref: "sundarkand" });
  assert.equal(s.items[it.id].on.length, 2, "re-adding opens a new span");
  assert.equal(_.due(s, s.items[it.id], "2026-12-05", c()), true);
});

test("text counts: times a day, counts by hand and paath from the reader", () => {
  const { _, mem } = fresh();
  at("2026-12-05T03:00:00Z");
  const s = _.norm(null);
  const it = _.addItem(s, { kind: "text", ref: "hanuman-chalisa", en: "Hanuman Chalisa", n: 11 });
  _.write(s);
  mem.paath = JSON.stringify({ "hanuman-chalisa": 40 });
  _.reconcile();                                               // first snapshot of the day: nothing counted
  let st = JSON.parse(mem.sadhana);
  assert.equal(_.count(_.norm(st), it, "2026-12-05", cx(_)), 0);
  mem.paath = JSON.stringify({ "hanuman-chalisa": 43 });       // three readings marked on the reader
  _.reconcile();
  st = _.norm(JSON.parse(mem.sadhana));
  assert.equal(_.count(st, it, "2026-12-05", cx(_)), 3);
  _.reconcile();                                               // no double counting
  st = _.norm(JSON.parse(mem.sadhana));
  assert.equal(_.count(st, it, "2026-12-05", cx(_)), 3);
  // the reader listener logged one more directly (and paath went up with it): still counted once
  _.setEnt(st, "2026-12-05", "p" + _.h4("hanuman-chalisa"), 4); _.write(st);
  mem.paath = JSON.stringify({ "hanuman-chalisa": 44 });
  _.reconcile();
  st = _.norm(JSON.parse(mem.sadhana));
  assert.equal(_.count(st, it, "2026-12-05", cx(_)), 4);
  // an account sync that brings in old totals is not today's reading
  mem.paath = JSON.stringify({ "hanuman-chalisa": 144 });
  _.reconcile();
  st = _.norm(JSON.parse(mem.sadhana));
  assert.equal(_.count(st, it, "2026-12-05", cx(_)), 4);
  _.addCount(st, it.id, "2026-12-05", 7);
  assert.equal(_.count(st, it, "2026-12-05", cx(_)), 11);
  assert.equal(_.done(st, it, "2026-12-05", cx(_)), true);
  _.tick(st, it.id, "2026-12-05", false);                      // the practitioner says no
  assert.equal(_.done(st, it, "2026-12-05", cx(_)), false);
  _.addCount(st, it.id, "2026-12-05", -1); _.addCount(st, it.id, "2026-12-05", 1);
  assert.equal(_.done(st, it, "2026-12-05", cx(_)), true, "changing the count hands the tick back to the count");
  _.addCount(st, it.id, "2026-12-05", -100);
  assert.equal(_.ent(st, "2026-12-05", "c" + it.id), 0, "a hand count never goes below zero");
});

test("japa: per-mantra log, unknown japa shared in order, malas by hand", () => {
  const { _, mem } = fresh();
  at("2026-12-05T03:00:00Z");
  const s = _.norm(null);
  const g = _.addItem(s, { kind: "japa", ref: "gayatri-mantra", en: "Gayatri Mantra", n: 3 });
  const o = _.addItem(s, { kind: "japa", ref: "shiva-om-namah-shivaya", en: "Om Namah Shivaya", n: 1 });
  mem.japalog = JSON.stringify({ "2026-12-05": 400 });
  _.setEnt(s, "2026-12-05", "j" + _.h4("shiva-om-namah-shivaya"), 50);   // 50 of the 400 were known to be Om Namah Shivaya
  const c = cx(_);
  // 350 unknown: Gayatri needs 324 first, the remaining 26 go to Om Namah Shivaya (50 + 26 = 76)
  assert.equal(_.count(s, g, "2026-12-05", c), 324);
  assert.equal(_.count(s, o, "2026-12-05", c), 76);
  assert.equal(_.done(s, g, "2026-12-05", c), true);
  assert.equal(_.done(s, o, "2026-12-05", c), false);
  _.addCount(s, o.id, "2026-12-05", 108);                      // one mala on a real mala
  const c2 = cx(_);
  assert.equal(_.count(s, o, "2026-12-05", c2), 50 + 108 + 26);
  assert.equal(_.done(s, o, "2026-12-05", c2), true);
});

test("japa: japadays (per mantra, written by the mala) wins over our own log; japalog fills the rest", () => {
  const { _, mem } = fresh();
  at("2026-12-05T03:00:00Z");
  const s = _.norm(null);
  const g = _.addItem(s, { kind: "japa", ref: "gayatri-mantra", en: "Gayatri Mantra", n: 1 });
  const o = _.addItem(s, { kind: "japa", ref: "shiva-om-namah-shivaya", en: "Om Namah Shivaya", n: 1 });
  _.setEnt(s, "2026-12-05", "j" + _.h4("gayatri-mantra"), 999);           // an old-style log, ignored on a day japadays has
  _.setEnt(s, "2026-12-04", "j" + _.h4("gayatri-mantra"), 54);            // used on a day japadays does not have
  mem.japadays = JSON.stringify({ "2026-12-05": { "gayatri-mantra": 216, "vishnu-gayatri": 10 } });
  mem.japalog = JSON.stringify({ "2026-12-05": 226 + 30, "2026-12-04": 54 });   // 30 beads from before the mala kept japadays
  const c = cx(_, { japadays: JSON.parse(mem.japadays) });
  assert.equal(_.count(s, g, "2026-12-05", c), 216);
  assert.equal(_.count(s, o, "2026-12-05", c), 30, "the 30 unattributed beads go to the item still short of its target");
  assert.equal(_.count(s, g, "2026-12-04", c), 54);
  // an anushthan sums the mantra's own days
  const v = _.addVow(s, { item: g.id, kind: "count", target: 125000, start: "2026-12-04" });
  assert.equal(_.vowInfo(s, v, c).n, 216 + 54);
});

test("sankalp, days: day 12 of 40, kept days, pause, expected end", () => {
  const { _ } = fresh();
  at("2026-11-24T04:00:00Z");
  const s = _.norm(null);
  const it = _.addItem(s, { kind: "text", ref: "hanuman-chalisa", en: "Hanuman Chalisa", n: 11 });
  const v = _.addVow(s, { item: it.id, kind: "days", target: 40, start: "2026-11-24" });
  for (let i = 0; i < 12; i++) if (i !== 3) _.addCount(s, it.id, _.addDays("2026-11-24", i), 11);
  at("2026-12-05T04:00:00Z");
  let x = _.vowInfo(s, v, cx(_));
  assert.equal(x.dayNo, 12);
  assert.equal(x.kept, 11);
  assert.equal(x.end, "2027-01-02");                           // 24 Nov + 39 days
  _.vowAct(s, v.id, "pause");
  at("2026-12-08T04:00:00Z");                                  // three days paused (5, 6, 7 Dec)
  _.vowAct(s, v.id, "resume");
  x = _.vowInfo(s, v, cx(_));
  assert.equal(x.pausedDays, 3);
  assert.equal(x.dayNo, 12, "paused days are not counted: 24 Nov to 4 Dec is 11 days, plus 8 Dec");
  assert.equal(x.end, "2027-01-05", "the end moves by the paused days");
  _.vowAct(s, v.id, "done");
  assert.equal(s.vows[v.id].st, "d");
  assert.equal(s.vows[v.id].end, "2026-12-08");
});

test("sankalp, count: 38,400 of 1,25,000 and the expected end at the daily target", () => {
  const { _, mem } = fresh();
  at("2026-11-01T04:00:00Z");
  const s = _.norm(null);
  const it = _.addItem(s, { kind: "japa", ref: "gayatri-mantra", en: "Gayatri Mantra", n: 10 });   // 1,080 a day
  const v = _.addVow(s, { item: it.id, kind: "count", target: 125000, start: "2026-11-01" });
  const log = {};
  for (let i = 0; i < 34; i++) log[_.addDays("2026-11-01", i)] = 1080;    // 1 Nov to 4 Dec
  log["2026-12-05"] = 1680;                                               // today, more than the target
  mem.japalog = JSON.stringify(log);
  at("2026-12-05T04:00:00Z");
  const x = _.vowInfo(s, v, cx(_));
  assert.equal(x.n, 34 * 1080 + 1680);                                    // 38,400
  assert.equal(_.group(x.n), "38,400");
  // 86,600 left at 1,080 a day = 81 more days after today (today's target is met)
  assert.equal(x.end, _.addDays("2026-12-05", 81));
  const v2 = _.addVow(s, { item: it.id, kind: "count", target: 125000, start: "2026-11-01", dur: 120 });
  assert.equal(_.vowInfo(s, v2, cx(_)).end, "2027-02-28");
});

test("record: runs of kept days ignore days with nothing due and an unfinished today", () => {
  const { _ } = fresh();
  at("2026-11-20T04:00:00Z");
  const s = _.norm(null);
  const a = _.addItem(s, { kind: "free", en: "Sandhya vandana" });
  const b = _.addItem(s, { kind: "text", ref: "shiv-chalisa", en: "Shiv Chalisa", wd: [1] });   // Mondays only
  assert.notEqual(a.id, b.id);
  for (let d = "2026-11-20"; d <= "2026-12-04"; d = _.addDays(d, 1)) { if (d !== "2026-11-25") _.tick(s, a.id, d, true); if (_.wdOf(d) === 1) _.tick(s, b.id, d, true); }
  at("2026-12-05T04:00:00Z");
  let r = _.runs(s, cx(_));
  assert.equal(r.current, 9, "26 Nov to 4 Dec; today is not finished yet");
  assert.equal(r.longest, 9);
  assert.equal(r.kept, 14);
  _.tick(s, a.id, "2026-12-05", true);
  r = _.runs(s, cx(_));
  assert.equal(r.current, 10);
});

test("day rollover at local midnight", () => {
  const { _ } = fresh();
  at("2026-12-05T18:29:00Z");                                  // 23:59 IST
  assert.equal(_.today(), "2026-12-05");
  const s = _.norm(null);
  const it = _.addItem(s, { kind: "free", en: "Tulsi ko jal" });
  const v = _.addVow(s, { item: it.id, kind: "days", target: 40 });
  _.tick(s, it.id, _.today(), true);
  assert.equal(_.done(s, it, _.today(), cx(_)), true);
  assert.equal(_.vowInfo(s, v, cx(_)).dayNo, 1);
  at("2026-12-05T18:31:00Z");                                  // 00:01 IST, 6 Dec
  assert.equal(_.today(), "2026-12-06");
  assert.equal(_.done(s, it, _.today(), cx(_)), false, "a new day starts unticked");
  assert.equal(_.done(s, it, "2026-12-05", cx(_)), true, "yesterday stays done");
  assert.equal(_.vowInfo(s, v, cx(_)).dayNo, 2);
  assert.equal(_.vowInfo(s, v, cx(_)).kept, 1);
});

test("export and import: JSON round trip, and merge by id and newest time", () => {
  const { _ } = fresh();
  at("2026-12-01T04:00:00Z");
  const a = _.norm(null);
  const it = _.addItem(a, { kind: "text", ref: "hanuman-chalisa", en: "Hanuman Chalisa", n: 11 });
  const v = _.addVow(a, { item: it.id, kind: "days", target: 40, note: "for the family" });
  _.tick(a, it.id, "2026-12-01", true);
  const file = JSON.stringify(a);
  same(_.norm(JSON.parse(file)), a, "a file restores exactly");
  same(_.merge(a, JSON.parse(file)), _.norm(a), "merging a copy changes nothing");
  // device B, later: edits the item, unticks the day, adds a japa item
  at("2026-12-02T04:00:00Z");
  const b = _.norm(JSON.parse(file));
  _.updateItem(b, it.id, { n: 21 });
  _.tick(b, it.id, "2026-12-01", false);
  const j = _.addItem(b, { kind: "japa", ref: "gayatri-mantra", en: "Gayatri Mantra" });
  // device A, later still: ticks 2 Dec and changes the note
  at("2026-12-03T04:00:00Z");
  _.tick(a, it.id, "2026-12-02", true);
  _.vowAct(a, v.id, "note", "for my mother");
  const m1 = _.merge(a, b), m2 = _.merge(b, a);
  same(m1, m2, "the merge does not depend on the order");
  assert.equal(m1.items[it.id].n, 21);
  assert.ok(m1.items[j.id]);
  assert.equal(m1.vows[v.id].note, "for my mother");
  assert.equal(_.ent(m1, "2026-12-01", "d" + it.id), 0);
  assert.equal(_.ent(m1, "2026-12-02", "d" + it.id), 1);
  // erasing wins over everything older
  at("2026-12-04T04:00:00Z");
  const w = _.norm(null); w.wiped = _.nowT();
  const m3 = _.merge(m1, w);
  same(Object.keys(m3.items), []);
  same(m3.days, {});
  at("2026-12-05T04:00:00Z");
  _.addItem(w, { kind: "free", en: "Japa" });
  assert.equal(Object.keys(_.merge(m1, w).items).length, 1, "items added after the erase survive");
  // restoring a downloaded copy after an erase brings it back, and later edits still win
  at("2026-12-06T04:00:00Z");
  const erased = _.norm(null); erased.wiped = _.nowT();
  at("2026-12-06T05:00:00Z");
  const back = _.restore(erased, JSON.parse(JSON.stringify(m1)));
  assert.equal(Object.keys(back.items).length, 2);
  assert.equal(_.ent(back, "2026-12-02", "d" + it.id), 1);
  assert.ok(Object.values(back.items).every((x) => x.t > erased.wiped), "restored entries are newer than the erase");
  same(_.merge(back, erased), back, "and survive a sync with the erased copy");
  // junk is dropped on import
  const junk = _.norm({ v: 1, items: { "../x": { kind: "text" }, abcd: { kind: "evil" } }, days: { "not-a-date": {}, "2026-12-01": { "dzzzz": "x" } } });
  same(junk.items, {}); same(junk.days, {});
});

test("sealing days older than the detail window keeps totals, runs and plan position", () => {
  const { _ } = fresh();
  at("2026-04-01T04:00:00Z");
  const s = _.norm(null);
  const it = _.addItem(s, { kind: "japa", ref: "gayatri-mantra", en: "Gayatri Mantra", n: 1 });
  const fr = _.addItem(s, { kind: "free", en: "Sandhya" });
  const plan = _.addItem(s, { kind: "gita", ref: "plan-700", en: "A verse a day" });
  const v1 = _.addVow(s, { item: it.id, kind: "count", target: 125000, start: "2026-04-01" });
  const v2 = _.addVow(s, { item: fr.id, kind: "days", target: 400, start: "2026-04-01" });
  for (let d = "2026-04-01"; d < "2026-12-05"; d = _.addDays(d, 1)) {
    _.addCount(s, it.id, d, 108);
    if (_.wdOf(d) !== 0) _.tick(s, fr.id, d, true);                 // Sundays missed
    _.tick(s, plan.id, d, true);
  }
  at("2026-12-05T04:00:00Z");
  const c = cx(_);
  const before = { v1: _.vowInfo(s, v1, c), v2: _.vowInfo(s, v2, c), pos: _.planPos(s, plan, "2026-12-05", c), runs: _.runs(s, c) };
  const sealed = _.norm(JSON.parse(JSON.stringify(s)));
  assert.equal(_.seal(sealed, c), true);
  assert.equal(sealed.sealed, _.addDays("2026-12-05", -_.DETAIL));
  assert.ok(Object.keys(sealed.days).every((d) => d > sealed.sealed));
  assert.equal(Object.keys(sealed.days).length, _.DETAIL - 1);   // 120 days back to yesterday; nothing logged today yet
  const after = { v1: _.vowInfo(sealed, v1, c), v2: _.vowInfo(sealed, v2, c), pos: _.planPos(sealed, plan, "2026-12-05", c), runs: _.runs(sealed, c) };
  assert.equal(after.v1.n, before.v1.n);
  assert.equal(after.v2.kept, before.v2.kept);
  assert.equal(after.v2.dayNo, before.v2.dayNo);
  assert.equal(after.pos, before.pos);
  assert.equal(after.runs.longest, before.runs.longest);
  assert.equal(after.runs.kept, before.runs.kept);
  assert.equal(after.runs.current, before.runs.current);
  // a second seal on the same day does nothing; a copy that was not sealed merges cleanly
  assert.equal(_.seal(sealed, c), false);
  const m = _.merge(s, sealed);
  assert.equal(m.sealed, sealed.sealed);
  assert.equal(Object.keys(m.days).length, _.DETAIL - 1);
  assert.equal(_.vowInfo(m, v1, c).n, before.v1.n);
  assert.ok(JSON.stringify(sealed).length < JSON.stringify(s).length / 1.8, "the stored copy shrinks");
  assert.ok(JSON.stringify(sealed).length < 20000, "fits easily in the account's 100 kB: " + JSON.stringify(sealed).length);
});

test("vrat items are due only on their day", () => {
  const { _ } = fresh();
  at("2026-12-05T04:00:00Z");
  const s = _.norm(null);
  const it = _.addItem(s, { kind: "vrat", ref: "ekadashi", en: "Ekadashi vrat" });
  assert.equal(_.due(s, it, "2026-12-05", cx(_)), false);
  const set = new Set(["ekadashi"]);
  assert.equal(_.due(s, it, "2026-12-05", cx(_, { vrat: set })), true);
  assert.equal(_.markVrat(s, set), true);
  assert.equal(_.markVrat(s, set), false, "marked once");
  assert.equal(_.due(s, it, "2026-12-05", cx(_)), true, "the record remembers the vrat fell today");
});

test("add-to-practice specs", () => {
  const { _ } = fresh();
  assert.equal(_.specOf('{"kind":"mantra","id":"gayatri-mantra"}').kind, "japa");
  assert.equal(_.specOf('{"kind":"gita","id":"plan-18"}').kind, "gita");
  assert.equal(_.specOf('{"kind":"gita","id":"2"}').ref, "gita-2");
  assert.equal(_.specOf('{"kind":"text","id":"gita-2"}').u, "/gita/2/", "the reader's own id on a Gita chapter page");
  assert.equal(_.specOf('{"kind":"text","id":"hanuman-chalisa"}').u, "/read/hanuman-chalisa/");
  assert.equal(_.specOf('{"kind":"vrat","id":"pradosh"}').u, "/vrat/#pradosh");
  assert.equal(_.specOf('{"kind":"vrat","id":"nonsense"}'), null);
  assert.equal(_.specOf("not json"), null);
});

test("vrat days: the engine's nextVrata now, Panchang.events() when the panchang agent adds it", () => {
  at("2026-12-05T04:00:00Z");
  const { S, _, W } = fresh(true);
  const list = S.upcoming(40);
  assert.ok(list.length >= 4, JSON.stringify(list));
  assert.ok(list.every((e, i) => e.date >= "2026-12-05" && e.date <= _.addDays("2026-12-05", 39) && (!i || list[i - 1].date <= e.date)), "inside the range, in order");
  assert.ok(list.some((e) => e.id === "ekadashi" && e.kind === "vrat" && e.href === "/vrat/#ekadashi"));
  W.Panchang.nextVrata = () => { throw new Error("should come from the cache"); };
  same(S.upcoming(40), list, "worked out once a day, then cached");
  // with events(): festivals come along, other kinds and past days are left out
  W.Panchang.events = () => [
    { id: "pradosh", kind: "vrat", y: 2026, m: 12, d: 6, en: "Pradosh", hi: "प्रदोष", href: "/vrat/#pradosh" },
    { id: "gita-jayanti", kind: "festival", y: 2026, m: 12, d: 20, en: "Gita Jayanti", hi: "गीता जयन्ती", href: "/festivals/#gita-jayanti" },
    { id: "makar-sankranti", kind: "sankranti", y: 2026, m: 12, d: 7, en: "x", hi: "x", href: "" },
    { id: "ekadashi", kind: "vrat", y: 2026, m: 12, d: 4, en: "Ekadashi", hi: "एकादशी", href: "/vrat/#ekadashi" }];
  const l2 = S.upcoming(20);
  same(l2.map((e) => [e.id, e.date]), [["pradosh", "2026-12-06"], ["gita-jayanti", "2026-12-20"]]);
});

console.log(`\n${passed} tests passed`);
