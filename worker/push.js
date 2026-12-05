// Opt-in browser notifications (Web Push with VAPID, RFC 8030 / 8292).
// Pushes carry no payload, so nothing needs encrypting and the browser's encryption keys are not stored: on a push the
// service worker (assets/sw.js) asks /api/push/msg for the text and shows it.
// Stored per browser (table push_subs): the push address the browser gave us, the place rounded to 0.1 degree (about 11 km),
// the choices, the next time to look, the last message. No email, no IP address, no user agent. A row is deleted when the
// visitor turns notifications off, or when the push service says the address is gone (404/410).
// Routes: GET /api/push/key, GET /api/push/msg?id=, POST /api/push/sub, /unsub, /test, /move. Cron: pushCron() every 15 minutes.
import { P, GROUPS, events, localMidnight } from "./engine.js";
import { fmtDT, summary, tithiOf, validTz } from "./cal.js";

const DAY = 864e5, HOUR = 36e5;
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const sha = async (s) => b64u(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const NOSTORE = { "cache-control": "no-store", "x-robots-tag": "noindex" };
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { ...NOSTORE, "content-type": "application/json; charset=utf-8", ...headers } });
const err = (code, status = 400) => json({ error: code }, status);
const pad = (n) => String(n).padStart(2, "0");

const LIMITS = { newPerIpDay: 10, changesPerIpDay: 60, testsPerSubDay: 5, maxSubs: 50000 };

/* ---------- validation ---------- */
// Only the push services browsers use: the Worker must not become a way to POST to arbitrary URLs.
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^android\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/, /(^|\.)push\.apple\.com$/];
export function cleanEndpoint(ep, env) {
  if (typeof ep !== "string" || ep.length > 1024) return null;
  let u; try { u = new URL(ep); } catch (e) { return null; }
  if (env.PUSH_DEV === "1" && u.protocol === "http:" && (u.hostname === "127.0.0.1" || u.hostname === "localhost")) return u.href;  // local mock only
  if (u.protocol !== "https:" || u.username || u.password || !PUSH_HOSTS.some((r) => r.test(u.hostname))) return null;
  return u.href;
}
const TIME = /^([01]\d|2[0-3]):(00|15|30|45)$/;
export function cleanPrefs(p) {
  if (!p || typeof p !== "object") return null;
  const ev = {};
  for (const g of Object.keys(GROUPS)) {
    const v = p.ev && p.ev[g];
    if (typeof v === "string" && /^[ed]{1,2}$/.test(v)) ev[g] = (v.includes("e") ? "e" : "") + (v.includes("d") ? "d" : "");
  }
  const out = { lang: p.lang === "hi" ? "hi" : "en", ev, am: TIME.test(p.am) ? p.am : "06:00", pm: TIME.test(p.pm) ? p.pm : "19:00", daily: TIME.test(p.daily) ? p.daily : "" };
  return Object.keys(ev).length || out.daily ? out : null;
}
// a key of Panchang.PLACES, or coordinates rounded to 0.1 degree with a valid IANA zone
export function cleanPlace(x) {
  if (!x || typeof x !== "object") return null;
  if (typeof x.k === "string" && Object.prototype.hasOwnProperty.call(P.PLACES, x.k)) { const p = P.PLACES[x.k]; return { pk: x.k, lat: p.lat, lon: p.lon, tz: p.tz }; }
  const lat = Math.round(+x.lat * 10) / 10, lon = Math.round(+x.lon * 10) / 10;
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 65 || Math.abs(lon) > 180 || !validTz(x.tz)) return null;
  return { pk: `${lat},${lon},${x.tz}`, lat, lon, tz: x.tz };
}

/* ---------- times ---------- */
const at = (tz, y, m, d, hm) => {
  const [h, mi] = hm.split(":").map(Number), g = Date.UTC(y, m - 1, d, h, mi);
  let o = P.offsetMin(tz, g); o = P.offsetMin(tz, g - o * 60000); return g - o * 60000;
};
export function slotTimes(prefs) {
  const s = new Set(), v = Object.values(prefs.ev);
  if (v.some((x) => x.includes("d"))) s.add(prefs.am);
  if (v.some((x) => x.includes("e"))) s.add(prefs.pm);
  if (prefs.daily) s.add(prefs.daily);
  return [...s];
}
// the first slot (morning, evening or daily time, at the place) strictly after `after`
export function nextSlot(after, prefs, tz) {
  const l = P.local({ tz }, after); let best = Infinity;
  for (const hm of slotTimes(prefs)) for (let k = 0; k < 3; k++) {
    const dd = new Date(Date.UTC(l.y, l.m - 1, l.d) + k * DAY), t = at(tz, dd.getUTCFullYear(), dd.getUTCMonth() + 1, dd.getUTCDate(), hm);
    if (t > after) { best = Math.min(best, t); break; }
  }
  return best;
}

/* ---------- messages ---------- */
function eventMsg(list, pl, hi, today, ymd) {
  const names = list.map((e) => summary(e, hi)).join(", ");
  const title = hi ? `${today ? "आज" : "कल"}: ${names}` : `${today ? "Today" : "Tomorrow"}: ${names}`;
  const e = list.find((x) => x.start && x.end), s = list.find((x) => x.group === "sankranti" || (x.ms && !x.start));
  let body = hi ? "विवरण के लिए खोलें।" : "Open for details.";
  if (e) {
    const t = tithiOf(e, hi);
    body = today ? (hi ? `${t} तिथि ${fmtDT(pl, e.end, true)} तक।` : `${t} tithi until ${fmtDT(pl, e.end, false)}.`)
      : (hi ? `${t} तिथि ${fmtDT(pl, e.start, true)} से।` : `${t} tithi from ${fmtDT(pl, e.start, false)}.`);
  } else if (s) {
    const sign = globalThis.Kundli.SIGNS[s.group === "sankranti" ? s.sign : 9];
    body = hi ? `सूर्य का ${sign[2]} राशि में प्रवेश: ${fmtDT(pl, s.ms, true)}।` : `The Sun enters ${sign[1]}: ${fmtDT(pl, s.ms, false)}.`;
  }
  return { title, body, url: list[0].href, tag: `rm-${ymd}-${today ? "d" : "e"}` };
}
const dailyMsg = (hi) => ({ title: hi ? "दैनिक साधना" : "Daily practice", body: hi ? "आपकी दैनिक साधना का समय।" : "Time for your daily practice.", url: "/sadhana/", tag: "rm-daily" });
const testMsg = (hi) => ({ title: hi ? "सूचनाएँ चालू हैं" : "Notifications are on", body: hi ? "मन्त्र संग्रह की सूचनाएँ ऐसी दिखेंगी।" : "Reminders from Mantra Sangraha will look like this.", url: "/reminders/", tag: "rm-test" });
const genericMsg = (hi) => ({ title: hi ? "मन्त्र संग्रह" : "Mantra Sangraha", body: hi ? "आज की सूचना देखने के लिए खोलें।" : "Open to see today's reminder.", url: "/reminders/", tag: "rm-generic" });

// what to say at a slot: events today (morning time), events tomorrow (evening time), the daily practice time
export function buildMsgs(row, prefs, slotMs, dayEvents) {
  const pl = { lat: row.lat, lon: row.lon, tz: row.tz }, l = P.local(pl, slotMs), hm = `${pad(l.h)}:${pad(l.mi)}`, hi = prefs.lang === "hi", out = [];
  const want = (w) => Object.keys(prefs.ev).filter((g) => prefs.ev[g].includes(w));
  if (hm === prefs.am) {
    const list = dayEvents(l.y, l.m, l.d, want("d"));
    if (list.length) out.push(eventMsg(list, pl, hi, true, `${l.y}${pad(l.m)}${pad(l.d)}`));
  }
  if (hm === prefs.pm) {
    const n = new Date(Date.UTC(l.y, l.m - 1, l.d) + DAY), y = n.getUTCFullYear(), m = n.getUTCMonth() + 1, d = n.getUTCDate();
    const list = dayEvents(y, m, d, want("e"));
    if (list.length) out.push(eventMsg(list, pl, hi, false, `${y}${pad(m)}${pad(d)}`));
  }
  if (hm === prefs.daily) out.push(dailyMsg(hi));
  return out;
}

/* ---------- VAPID (RFC 8292): an ES256 JWT signed with WebCrypto ---------- */
let signer = null;
const jwts = new Map();
async function signingKey(env) {
  if (signer && signer.pub === env.VAPID_PUBLIC) return signer.key;
  const pub = unb64u(env.VAPID_PUBLIC);
  if (pub.length !== 65 || pub[0] !== 4) throw new Error("VAPID_PUBLIC must be an uncompressed P-256 point");
  const jwk = { kty: "EC", crv: "P-256", d: env.VAPID_PRIVATE, x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)), ext: true };
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  signer = { pub: env.VAPID_PUBLIC, key };
  return key;
}
export async function vapidJWT(env, aud, now = Date.now()) {
  const c = jwts.get(aud);
  if (c && c.pub === env.VAPID_PUBLIC && c.exp - now > HOUR) return c.jwt;
  const exp = Math.floor(now / 1000) + 12 * 3600;                         // RFC 8292: at most 24 hours ahead
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(enc.encode(JSON.stringify({ aud, exp, sub: env.VAPID_SUBJECT || "https://mantra.amoebax.in/" })));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, await signingKey(env), enc.encode(`${head}.${body}`));  // raw r||s, as JWS wants
  const jwt = `${head}.${body}.${b64u(sig)}`;
  jwts.set(aud, { jwt, exp: exp * 1000, pub: env.VAPID_PUBLIC });
  return jwt;
}
// one push without a payload; returns the push service's HTTP status (0 if it could not be reached)
export async function sendPush(env, endpoint, ttl = 6 * 3600) {
  const jwt = await vapidJWT(env, new URL(endpoint).origin);
  try {
    const r = await fetch(endpoint, { method: "POST", body: "",
      headers: { authorization: `vapid t=${jwt}, k=${env.VAPID_PUBLIC}`, ttl: String(ttl), urgency: "normal", topic: "reminder" } });
    return r.status;
  } catch (e) { return 0; }
}

/* ---------- rate limits: salted hashes of the IP in auth_fail, deleted after a day by apiCleanup ---------- */
async function count(env, k, since) {
  const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM auth_fail WHERE k = ?1 AND t > ?2").bind(k, since).first();
  return r ? r.n : 0;
}
const note = (env, k) => env.DB.prepare("INSERT INTO auth_fail(k, t) VALUES (?1, ?2)").bind(k, Date.now()).run();
async function readBody(req, limit) {
  const t = await req.text();
  if (t.length > limit) throw new Error("too large");
  return t ? JSON.parse(t) : {};
}

/* ---------- routes ---------- */
export async function pushApi(req, env, ctx, url) {
  const path = url.pathname.replace(/\/+$/, ""), method = req.method;
  try {
    if (path === "/api/push/key" && method === "GET") return json({ key: env.VAPID_PUBLIC && env.VAPID_PRIVATE ? env.VAPID_PUBLIC : null }, 200, { "cache-control": "public, max-age=3600" });
    if (path === "/api/push/msg" && method === "GET") {
      const id = url.searchParams.get("id") || "";
      if (!/^[A-Za-z0-9_-]{43}$/.test(id)) return err("id");
      const r = await env.DB.prepare("SELECT prefs, msg FROM push_subs WHERE id = ?1").bind(id).first();
      if (!r) return json({ n: [genericMsg(false)] }, 404);
      let hi = false, m = null; try { hi = JSON.parse(r.prefs).lang === "hi"; m = JSON.parse(r.msg || "null"); } catch (e) { /* keep defaults */ }
      return json({ n: m && m.n && m.n.length && Date.now() - m.t < 2 * DAY ? m.n : [genericMsg(hi)] });
    }
    // local testing only: PUSH_DEV=1 lives in .dev.vars, which wrangler never uploads (never set it in production).
    // Runs the cron as if it were `now`.
    if (path === "/api/push/cron" && env.PUSH_DEV === "1" && method === "GET")
      return json(await pushCron(env, +url.searchParams.get("now") || Date.now()));
    if (method !== "POST") return err("not found", 404);
    // same rules as /api/: state-changing requests come from our own pages, as JSON
    if (req.headers.get("origin") !== url.origin) return err("origin", 403);
    if (!(req.headers.get("content-type") || "").includes("application/json")) return err("type", 415);
    if (!env.VAPID_PUBLIC || !env.VAPID_PRIVATE) return err("off", 503);
    const b = await readBody(req, 4096);
    const ep = cleanEndpoint(b.endpoint || (b.sub && b.sub.endpoint), env);
    if (!ep) return err("endpoint");
    const id = await sha(ep), db = env.DB;
    const ipKey = (await sha((env.SALT || "") + (req.headers.get("cf-connecting-ip") || ""))).slice(0, 22);

    if (path === "/api/push/sub") {
      const place = cleanPlace(b.place), prefs = cleanPrefs(b.prefs);
      if (!place) return err("place");
      if (!prefs) return err("prefs");
      const since = Date.now() - DAY;
      const exists = await db.prepare("SELECT 1 FROM push_subs WHERE id = ?1").bind(id).first();
      if (await count(env, "pc:" + ipKey, since) >= LIMITS.changesPerIpDay) return err("slow", 429);
      if (!exists) {
        if (await count(env, "pn:" + ipKey, since) >= LIMITS.newPerIpDay) return err("slow", 429);
        const n = await db.prepare("SELECT COUNT(*) AS n FROM push_subs").first();
        if (n && n.n >= LIMITS.maxSubs) return err("full", 503);
        await note(env, "pn:" + ipKey);
      }
      await note(env, "pc:" + ipKey);
      const now = Date.now(), next = nextSlot(now, prefs, place.tz);
      await db.prepare(`INSERT INTO push_subs(id, endpoint, pk, lat, lon, tz, prefs, next_at, created) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
        ON CONFLICT(id) DO UPDATE SET pk = ?3, lat = ?4, lon = ?5, tz = ?6, prefs = ?7, next_at = ?8, fails = 0`)
        .bind(id, ep, place.pk, place.lat, place.lon, place.tz, JSON.stringify(prefs), next, now).run();
      return json({ ok: true, next });
    }
    if (path === "/api/push/unsub") {
      await db.prepare("DELETE FROM push_subs WHERE id = ?1").bind(id).run();
      return json({ ok: true });
    }
    if (path === "/api/push/test") {
      const r = await db.prepare("SELECT prefs FROM push_subs WHERE id = ?1").bind(id).first();
      if (!r) return err("none", 404);
      const tk = "pt:" + id.slice(0, 22);
      if (await count(env, tk, Date.now() - DAY) >= LIMITS.testsPerSubDay) return err("slow", 429);
      await note(env, tk);
      const hi = JSON.parse(r.prefs).lang === "hi";
      await db.prepare("UPDATE push_subs SET msg = ?1 WHERE id = ?2").bind(JSON.stringify({ t: Date.now(), n: [testMsg(hi)] }), id).run();
      const status = await sendPush(env, ep, 600);
      if (status === 404 || status === 410) { await db.prepare("DELETE FROM push_subs WHERE id = ?1").bind(id).run(); return err("gone", 410); }
      return json({ ok: status >= 200 && status < 300, status });
    }
    if (path === "/api/push/move") {                    // pushsubscriptionchange in the service worker: same choices, new address
      const nep = cleanEndpoint(b.next, env);
      if (!nep) return err("endpoint");
      if (await count(env, "pc:" + ipKey, Date.now() - DAY) >= LIMITS.changesPerIpDay) return err("slow", 429);
      await note(env, "pc:" + ipKey);
      await db.prepare("UPDATE OR IGNORE push_subs SET id = ?1, endpoint = ?2, fails = 0 WHERE id = ?3").bind(await sha(nep), nep, id).run();
      return json({ ok: true });
    }
    return err("not found", 404);
  } catch (e) {
    if (e instanceof SyntaxError || /too large/.test(e.message)) return err("bad request");
    console.error("push api error", path, e && e.message);
    return err("server", 500);
  }
}

/* ---------- events near a slot, per place ---------- */
// Only the kinds of day a subscriber chose are calculated, each once per place and day, kept in the isolate for six hours.
// festivals() must see the whole lunar month it is in: with a window of a day or two it misses festivals in the last month
// it looks at, so the window runs from the day before the slot to 20 days after (checked against the full-year feed).
const near = new Map();
export function dayEvents(row, slotMs) {
  const pl = { lat: row.lat, lon: row.lon, tz: row.tz }, l = P.local(pl, slotMs), k = `${row.pk}|${l.y}-${l.m}-${l.d}`;
  return (y, m, d, groups) => {
    let hit = near.get(k);
    if (!hit || Date.now() - hit.t > 6 * HOUR) {
      if (near.size > 300) near.clear();
      near.set(k, (hit = { t: Date.now(), by: {} }));
    }
    const t0 = localMidnight(pl, l.y, l.m, l.d), out = [];
    for (const g of Object.keys(GROUPS)) {
      if (!groups.includes(g)) continue;
      if (!hit.by[g]) hit.by[g] = events(pl, t0 - DAY, t0 + 20 * DAY, [g]);
      out.push(...hit.by[g].filter((e) => e.y === y && e.m === m && e.d === d));
    }
    // Makar Sankranti is both a festival and a sankranti: keep the festival (as engine.js events() does)
    return out.some((e) => e.id === "makar-sankranti") ? out.filter((e) => !(e.group === "sankranti" && e.sign === 9)) : out;
  };
}

/* ---------- cron: send what is due ---------- */
// PUSH_BATCH (default 40) rows per run keeps one run under the Free plan's 50 subrequests; raise it on the Paid plan.
export async function pushCron(env, now = Date.now()) {
  if (!env.VAPID_PUBLIC || !env.VAPID_PRIVATE) return { skipped: "no VAPID keys" };
  const db = env.DB, limit = Math.min(Math.max(parseInt(env.PUSH_BATCH, 10) || 40, 1), 1000);
  const rows = (await db.prepare("SELECT id, endpoint, pk, lat, lon, tz, prefs, next_at, fails FROM push_subs WHERE next_at <= ?1 ORDER BY next_at LIMIT ?2").bind(now, limit).all()).results || [];
  if (!rows.length) return { due: 0 };
  const jobs = [];
  for (const row of rows) {
    let prefs = null; try { prefs = JSON.parse(row.prefs); } catch (e) { /* bad row */ }
    if (!prefs || !slotTimes(prefs).length) { jobs.push({ row, drop: true }); continue; }
    let msgs = [];
    try { if (now - row.next_at < 3 * HOUR) msgs = buildMsgs(row, prefs, row.next_at, dayEvents(row, row.next_at)); }   // older slots (an outage) are skipped
    catch (e) { console.error("push message failed", e && e.message); }
    let next = nextSlot(row.next_at, prefs, row.tz);
    if (next <= now) next = nextSlot(now, prefs, row.tz);
    jobs.push({ row, msgs, next });
  }
  // the message must be in place before the push arrives (the service worker fetches it at once)
  const pre = jobs.filter((j) => j.msgs && j.msgs.length).map((j) => db.prepare("UPDATE push_subs SET msg = ?1 WHERE id = ?2").bind(JSON.stringify({ t: now, n: j.msgs }), j.row.id));
  if (pre.length) await db.batch(pre);
  let sent = 0, gone = 0, failed = 0;
  const post = [];
  for (let i = 0; i < jobs.length; i += 6) {                      // at most six connections at a time
    await Promise.all(jobs.slice(i, i + 6).map(async (j) => {
      if (j.drop) { post.push(db.prepare("DELETE FROM push_subs WHERE id = ?1").bind(j.row.id)); return; }
      if (!j.msgs.length) { post.push(db.prepare("UPDATE push_subs SET next_at = ?1 WHERE id = ?2").bind(j.next, j.row.id)); return; }
      const status = await sendPush(env, j.row.endpoint);
      if (status === 404 || status === 410) { gone++; post.push(db.prepare("DELETE FROM push_subs WHERE id = ?1").bind(j.row.id)); }
      else if (status >= 200 && status < 300) { sent++; post.push(db.prepare("UPDATE push_subs SET next_at = ?1, fails = 0 WHERE id = ?2").bind(j.next, j.row.id)); }
      else if ((j.row.fails || 0) >= 9) { failed++; post.push(db.prepare("DELETE FROM push_subs WHERE id = ?1").bind(j.row.id)); }
      else { failed++; post.push(db.prepare("UPDATE push_subs SET next_at = ?1, fails = fails + 1 WHERE id = ?2").bind(j.next, j.row.id)); }
    }));
  }
  if (post.length) await db.batch(post);
  const out = { due: rows.length, sent, gone, failed };
  console.log("push cron", JSON.stringify(out));                // counts only, nothing about the subscribers
  return out;
}
