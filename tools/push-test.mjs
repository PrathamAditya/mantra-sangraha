// Dependency-free tests for the pure helpers in worker/push.js (run: node tools/push-test.mjs).
// worker/push.js imports in Node (TextEncoder, btoa, atob and crypto.subtle are globals from Node 20; tested on Node 22);
// no Cloudflare bindings are touched by the functions tested here.
// Not exported by the module, so tested indirectly:
//   cleanText  -> through cleanDue() (it sanitises each notice's title/body/url/tag)
//   offsetMin  -> through nextDaily() (a wrong offset would show up as a wrong local time, esp. at a DST change)
import assert from "node:assert/strict";
import { nextDaily, cleanDue, validTz, cleanEndpoint, LIMITS } from "../worker/push.js";

let pass = 0, fail = 0;
function test(name, fn) {
  try { fn(); pass++; console.log(`ok   ${name}`); }
  catch (e) { fail++; console.log(`FAIL ${name}\n     ${e.message.split("\n")[0]}`); }
}

const iso = (ms) => new Date(ms).toISOString();
// local wall time of a UTC instant, as [YYYY-MM-DD, HH:MM]
function local(ms, tz) {
  const p = {};
  for (const x of new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(ms))) p[x.type] = x.value;
  return [`${p.year}-${p.month}-${p.day}`, `${p.hour === "24" ? "00" : p.hour}:${p.minute}`];
}

/* ---------- nextDaily: across a DST change and a normal day ---------- */
test("nextDaily: New York, the morning clocks spring forward (8 Mar 2026)", () => {
  const after = Date.UTC(2026, 2, 8, 5, 30);                // 00:30 EST, still UTC-5
  const got = nextDaily(after, "09:00", "America/New_York");
  assert.equal(iso(got), "2026-03-08T13:00:00.000Z");       // 09:00 EDT, now UTC-4
  assert.deepEqual(local(got, "America/New_York"), ["2026-03-08", "09:00"]);
  assert.ok(got > after);
});
test("nextDaily: New York, the morning clocks fall back (1 Nov 2026)", () => {
  const after = Date.UTC(2026, 10, 1, 3, 0);                // 23:00 EDT on 31 Oct
  const got = nextDaily(after, "09:00", "America/New_York");
  assert.equal(iso(got), "2026-11-01T14:00:00.000Z");       // 09:00 EST, UTC-5
  assert.deepEqual(local(got, "America/New_York"), ["2026-11-01", "09:00"]);
});
test("nextDaily: New York, a time that does not exist that day (02:30) moves to the next day", () => {
  const after = Date.UTC(2026, 2, 8, 5, 0);                 // 00:00 EST
  const got = nextDaily(after, "02:30", "America/New_York");
  assert.deepEqual(local(got, "America/New_York"), ["2026-03-09", "02:30"]);
  assert.ok(got > after);
});
test("nextDaily: Kolkata, a normal day (UTC+5:30, no DST)", () => {
  const after = Date.UTC(2026, 5, 10, 12, 0);               // 17:30 IST
  const got = nextDaily(after, "06:30", "Asia/Kolkata");
  assert.equal(iso(got), "2026-06-11T01:00:00.000Z");       // 06:30 IST next morning
  assert.deepEqual(local(got, "Asia/Kolkata"), ["2026-06-11", "06:30"]);
});
test("nextDaily: Kolkata, today's time already passed -> tomorrow", () => {
  const after = Date.UTC(2026, 5, 10, 5, 0);                // 10:30 IST
  const got = nextDaily(after, "06:30", "Asia/Kolkata");
  assert.deepEqual(local(got, "Asia/Kolkata"), ["2026-06-11", "06:30"]);
  assert.ok(got > after);
});
test("nextDaily: the result is always in the future", () => {
  for (const tz of ["America/New_York", "Asia/Kolkata", "Europe/London", "Pacific/Auckland"]) {
    for (const after of [Date.UTC(2026, 0, 1), Date.UTC(2026, 2, 29, 1, 15), Date.UTC(2026, 9, 25, 1, 15)]) {
      for (const hm of ["00:00", "12:45", "23:59"]) assert.ok(nextDaily(after, hm, tz) > after, `${tz} ${hm}`);
    }
  }
});

/* ---------- cleanText, through cleanDue (cleanText is not exported) ---------- */
const NOW = Date.UTC(2026, 5, 10, 12, 0);
const HOUR = 36e5, DAY = 864e5;
const one = (notice, at = NOW + HOUR) => cleanDue([[at, notice]], NOW);
const textOf = (res) => JSON.parse(res[0][1]);

test("cleanDue: accepts a site path with a fragment (url /a/b#c)", () => {
  const t = textOf(one({ title: "T", body: "B", url: "/a/b#c", tag: "rm-daily" }));
  assert.deepEqual(t, { title: "T", body: "B", url: "/a/b#c", tag: "rm-daily" });
});
test("cleanDue: rejects a protocol-relative url (//evil.com) -> /", () => {
  assert.equal(textOf(one({ title: "T", url: "//evil.com/x" })).url, "/");
});
test("cleanDue: rejects a javascript: url -> /", () => {
  assert.equal(textOf(one({ title: "T", url: "javascript:alert(1)" })).url, "/");
});
test("cleanDue: rejects an absolute http url and a too-long url -> /", () => {
  assert.equal(textOf(one({ title: "T", url: "https://evil.com/" })).url, "/");
  assert.equal(textOf(one({ title: "T", url: "/" + "a".repeat(130) })).url, "/");
});
test("cleanDue: trims long strings (title 140, body 300)", () => {
  const t = textOf(one({ title: "t".repeat(200), body: "b".repeat(500) }));
  assert.equal(t.title.length, 140);
  assert.equal(t.body.length, 300);
});
test("cleanDue: strips control characters and trims", () => {
  assert.equal(textOf(one({ title: "  a\u0000b\u001fc  " })).title, "a b c");
});
test("cleanDue: a notice with no title is rejected", () => {
  assert.equal(one({ title: "", url: "/x/" }), null);
  assert.equal(one({ body: "no title" }), null);
  assert.equal(one("not an object"), null);
});
test("cleanDue: rejects moments outside now-1h .. now+400d", () => {
  assert.equal(cleanDue([[NOW - 2 * HOUR, { title: "T" }]], NOW), null);
  assert.equal(cleanDue([[NOW + 401 * DAY, { title: "T" }]], NOW), null);
  assert.ok(cleanDue([[NOW - 30 * 60000, { title: "T" }]], NOW));   // 30 min late is still accepted
});
test("cleanDue: de-duplicates the same moment and rejects a list over the limit", () => {
  const dup = cleanDue([[NOW + HOUR, { title: "A" }], [NOW + HOUR, { title: "B" }]], NOW);
  assert.equal(dup.length, 1);
  assert.equal(JSON.parse(dup[0][1]).title, "B");
  const many = Array.from({ length: LIMITS.maxDue + 1 }, (_, i) => [NOW + HOUR + i * 1000, { title: "T" }]);
  assert.equal(cleanDue(many, NOW), null);
});
test("cleanDue: rejects malformed rows", () => {
  assert.equal(cleanDue([[]], NOW), null);
  assert.equal(cleanDue([[NOW, { title: "T" }, "extra"]], NOW), null);
  assert.equal(cleanDue([["nope", { title: "T" }]], NOW), null);
  assert.equal(cleanDue("not a list", NOW), null);
});

/* ---------- other exported helpers that run in Node ---------- */
test("validTz: accepts real zones, rejects junk and over-long strings", () => {
  for (const tz of ["America/New_York", "Asia/Kolkata", "UTC", "Pacific/Auckland"]) assert.equal(validTz(tz), true, tz);
  for (const tz of ["//evil.com", "Not/AZone", "x".repeat(41), "", 42, null]) assert.equal(validTz(tz), false, String(tz));
});
test("cleanEndpoint: only https push services, http only in PUSH_DEV", () => {
  assert.ok(cleanEndpoint("https://fcm.googleapis.com/fcm/send/abc", {}));
  assert.ok(cleanEndpoint("https://updates.push.services.mozilla.com/wpush/v2/xyz", {}));
  assert.equal(cleanEndpoint("http://fcm.googleapis.com/fcm/send/abc", {}), null);
  assert.equal(cleanEndpoint("https://evil.com/push", {}), null);
  assert.equal(cleanEndpoint("javascript:alert(1)", {}), null);
  assert.equal(cleanEndpoint("https://user:pass@fcm.googleapis.com/x", {}), null);
  assert.equal(cleanEndpoint("https://fcm.googleapis.com/" + "a".repeat(1100), {}), null);
  assert.equal(cleanEndpoint("http://127.0.0.1:9999/push", { PUSH_DEV: "1" }), "http://127.0.0.1:9999/push");
  assert.equal(cleanEndpoint("http://127.0.0.1:9999/push", {}), null);
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
