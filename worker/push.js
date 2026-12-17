// Opt-in browser notifications (Web Push with VAPID, RFC 8030 / 8292). The Worker runs no astronomy: each browser works
// out its own notices for the next twelve months (assets/reminders-cal.js) and posts them; the Worker stores them and sends
// what is due. Pushes carry no payload, so the browser's encryption keys are not stored: on a push the service worker
// (assets/sw.js) asks /api/push/msg for the words.
// Stored per browser: push_subs (push address, time zone, language, daily reminder time) and push_due (when each notice is
// due and its words). No place, email, IP address or user agent. Everything for a browser is deleted when it turns
// notifications off, when the push service answers 404/410, or after ten failed sends in a row.
// Routes: GET /api/push/key, GET /api/push/msg?id=, POST /api/push/sub, /unsub, /test, /move. Cron: pushCron(), every 15 minutes.

const DAY = 864e5, HOUR = 36e5;
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const sha = async (s) => b64u(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const NOSTORE = { "cache-control": "no-store", "x-robots-tag": "noindex" };
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { ...NOSTORE, "content-type": "application/json; charset=utf-8", ...headers } });
const err = (code, status = 400) => json({ error: code }, status);
const pad = (n) => String(n).padStart(2, "0");

export const LIMITS = { newPerIpDay: 10, changesPerIpDay: 60, testsPerSubDay: 5, maxSubs: 50000, maxDue: 600, body: 200000 };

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
export function validTz(tz) {
  if (typeof tz !== "string" || tz.length > 40 || !/^[A-Za-z]+(?:\/[A-Za-z0-9_+-]+){0,2}$/.test(tz)) return false;
  try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); return true; } catch (e) { return false; }
}
const TIME = /^([01]\d|2[0-3]):(00|15|30|45)$/;
const str = (x, n) => (typeof x === "string" ? x.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, n) : "");
// one notice: { title, body, url (a path on this site), tag }
function cleanText(t) {
  if (!t || typeof t !== "object") return null;
  const title = str(t.title, 140), body = str(t.body, 300), url = typeof t.url === "string" && /^\/(?!\/)[A-Za-z0-9/#._~-]{0,120}$/.test(t.url) ? t.url : "/";
  const tag = typeof t.tag === "string" && /^[\w-]{1,40}$/.test(t.tag) ? t.tag : "rm";
  return title ? { title, body, url, tag } : null;
}
// the browser's list: [[sendAtUtcMs, notice], ...] within the next 400 days, at most LIMITS.maxDue, one per moment
export function cleanDue(list, now) {
  if (!Array.isArray(list) || list.length > LIMITS.maxDue) return null;
  const out = new Map();
  for (const row of list) {
    if (!Array.isArray(row) || row.length !== 2) return null;
    const at = Math.round(+row[0]), t = cleanText(row[1]);
    if (!Number.isFinite(at) || at < now - HOUR || at > now + 400 * DAY || !t) return null;
    out.set(at, JSON.stringify(t));
  }
  return [...out.entries()];
}

/* ---------- the daily practice reminder: a repeating time in the visitor's zone (no engine) ---------- */
const fmts = {};
function offsetMin(tz, ms) {
  const f = fmts[tz] || (fmts[tz] = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }));
  const p = {}; for (const x of f.formatToParts(new Date(ms))) p[x.type] = x.value;
  return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000) / 60000;
}
export function nextDaily(after, hm, tz) {
  const o0 = offsetMin(tz, after), l = new Date(after + o0 * 60000), [h, mi] = hm.split(":").map(Number);
  for (let k = 0; k < 3; k++) {
    const g = Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate() + k, h, mi);
    let o = offsetMin(tz, g); o = offsetMin(tz, g - o * 60000);
    const cand = g - o * 60000;
    if (cand > after) { const lc = new Date(cand + offsetMin(tz, cand) * 60000); if (lc.getUTCHours() === h && lc.getUTCMinutes() === mi) return cand; }
  }
  return after + DAY;
}
const dailyMsg = (hi) => ({ title: hi ? "दैनिक साधना" : "Daily practice", body: hi ? "आपकी दैनिक साधना का समय।" : "Time for your daily practice.", url: "/sadhana/", tag: "rm-daily" });
const testMsg = (hi) => ({ title: hi ? "सूचनाएँ चालू हैं" : "Notifications are on", body: hi ? "मन्त्र संग्रह की सूचनाएँ ऐसी दिखेंगी।" : "Reminders from Mantra Sangraha will look like this.", url: "/reminders/", tag: "rm-test" });
const genericMsg = (hi) => ({ title: hi ? "मन्त्र संग्रह" : "Mantra Sangraha", body: hi ? "आज की सूचना देखने के लिए खोलें।" : "Open to see today's reminder.", url: "/reminders/", tag: "rm-generic" });

/* ---------- VAPID (RFC 8292): an ES256 JWT signed with WebCrypto, kept per push service for about 12 hours ---------- */
// in the isolate (jwts) and in D1 (push_jwt), so a cron run signs at most one JWT per push service it has not seen lately
let signer = null;
const jwts = new Map();
const keyTag = (env) => String(env.VAPID_PUBLIC || "").slice(0, 16);
async function signingKey(env) {
  if (signer && signer.pub === env.VAPID_PUBLIC) return signer.key;
  const pub = unb64u(env.VAPID_PUBLIC);
  if (pub.length !== 65 || pub[0] !== 4) throw new Error("VAPID_PUBLIC must be an uncompressed P-256 point");
  const jwk = { kty: "EC", crv: "P-256", d: env.VAPID_PRIVATE, x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)), ext: true };
  signer = { pub: env.VAPID_PUBLIC, key: await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]) };
  return signer.key;
}
const signing = new Map();                                                // aud -> promise, so parallel sends sign once
export async function vapidJWT(env, aud, now = Date.now(), fresh) {
  const c = jwts.get(aud);
  if (c && c.k === keyTag(env) && c.exp - now > HOUR) return c.jwt;
  if (!signing.has(aud)) signing.set(aud, signJWT(env, aud, now, fresh).finally(() => signing.delete(aud)));
  return signing.get(aud);
}
async function signJWT(env, aud, now, fresh) {
  const exp = Math.floor(now / 1000) + 12 * 3600;                         // RFC 8292: at most 24 hours ahead
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(enc.encode(JSON.stringify({ aud, exp, sub: env.VAPID_SUBJECT || "https://mantra.amoebax.in/" })));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, await signingKey(env), enc.encode(`${head}.${body}`));  // raw r||s, as JWS wants
  const jwt = `${head}.${body}.${b64u(sig)}`;
  jwts.set(aud, { jwt, exp: exp * 1000, k: keyTag(env) });
  if (fresh) fresh.push([aud, jwt, exp * 1000]);
  return jwt;
}
async function loadJWTs(env, now) {
  try {
    const r = await env.DB.prepare("SELECT aud, jwt, exp FROM push_jwt WHERE k = ?1 AND exp > ?2").bind(keyTag(env), now + HOUR).all();
    for (const x of r.results || []) if (!jwts.has(x.aud) || jwts.get(x.aud).exp < x.exp) jwts.set(x.aud, { jwt: x.jwt, exp: x.exp, k: keyTag(env) });
  } catch (e) { /* the table is only a cache */ }
}
// one push without a payload; returns the push service's HTTP status (0 if it could not be reached)
export async function sendPush(env, endpoint, ttl = 6 * 3600, fresh) {
  const jwt = await vapidJWT(env, new URL(endpoint).origin, Date.now(), fresh);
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
const note = (env, k) => env.DB.prepare("INSERT INTO auth_fail(k, t) VALUES (?1, ?2)").bind(k, Date.now());
async function readBody(req, limit) {
  const t = await req.text();
  if (t.length > limit) throw new Error("too large");
  return t ? JSON.parse(t) : {};
}
// D1 allows 100 bound values per statement: long lists go in chunks
const chunks = (a, n) => { const out = []; for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n)); return out; };
const qs = (n, from = 1) => Array.from({ length: n }, (_, i) => `?${i + from}`).join(", ");
const dropSubs = (db, ids) => chunks(ids, 90).flatMap((c) => [db.prepare(`DELETE FROM push_due WHERE sub IN (${qs(c.length)})`).bind(...c), db.prepare(`DELETE FROM push_subs WHERE id IN (${qs(c.length)})`).bind(...c)]);

/* ---------- routes ---------- */
export async function pushApi(req, env, ctx, url) {
  const path = url.pathname.replace(/\/+$/, ""), method = req.method;
  try {
    if (path === "/api/push/key" && method === "GET") return json({ key: env.VAPID_PUBLIC && env.VAPID_PRIVATE ? env.VAPID_PUBLIC : null }, 200, { "cache-control": "public, max-age=3600" });
    if (path === "/api/push/msg" && method === "GET") return msg(env, url);
    // local testing only: PUSH_DEV=1 lives in .dev.vars, which wrangler never uploads (never set it in production).
    if (path === "/api/push/cron" && env.PUSH_DEV === "1" && method === "GET") return json(await pushCron(env, +url.searchParams.get("now") || Date.now()));
    if (method !== "POST") return err("not found", 404);
    // same rules as /api/: state-changing requests come from our own pages, as JSON
    if (req.headers.get("origin") !== url.origin) return err("origin", 403);
    if (!(req.headers.get("content-type") || "").includes("application/json")) return err("type", 415);
    if (!env.VAPID_PUBLIC || !env.VAPID_PRIVATE) return err("off", 503);
    const b = await readBody(req, path === "/api/push/sub" ? LIMITS.body : 4096);
    const ep = cleanEndpoint(b.endpoint || (b.sub && b.sub.endpoint), env);
    if (!ep) return err("endpoint");
    const id = await sha(ep), db = env.DB, now = Date.now();
    const ipKey = (await sha((env.SALT || "") + (req.headers.get("cf-connecting-ip") || ""))).slice(0, 22);

    if (path === "/api/push/sub") {                      // subscribe, change choices, or renew the year of notices
      if (!validTz(b.tz)) return err("tz");
      const daily = TIME.test(b.daily) ? b.daily : "", lang = b.lang === "hi" ? "hi" : "en", due = cleanDue(b.due || [], now);
      if (!due) return err("due");
      if (!due.length && !daily) return err("prefs");
      const [exists, changes] = await Promise.all([db.prepare("SELECT 1 FROM push_subs WHERE id = ?1").bind(id).first(), count(env, "pc:" + ipKey, now - DAY)]);
      if (changes >= LIMITS.changesPerIpDay) return err("slow", 429);
      const st = [];
      if (!exists) {
        const [news, all] = await Promise.all([count(env, "pn:" + ipKey, now - DAY), db.prepare("SELECT COUNT(*) AS n FROM push_subs").first()]);
        if (news >= LIMITS.newPerIpDay) return err("slow", 429);
        if (all && all.n >= LIMITS.maxSubs) return err("full", 503);
        st.push(note(env, "pn:" + ipKey));
      }
      st.push(note(env, "pc:" + ipKey));
      const until = Math.min(+b.until || now + 366 * DAY, now + 400 * DAY), nd = daily ? nextDaily(now, daily, b.tz) : null;
      st.push(db.prepare(`INSERT INTO push_subs(id, endpoint, tz, lang, daily, next_daily, until, created) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
        ON CONFLICT(id) DO UPDATE SET tz = ?3, lang = ?4, daily = ?5, next_daily = ?6, until = ?7, fails = 0`).bind(id, ep, b.tz, lang, daily || null, nd, until, now));
      st.push(db.prepare("DELETE FROM push_due WHERE sub = ?1").bind(id));
      for (const c of chunks(due, 33)) st.push(db.prepare(`INSERT INTO push_due(sub, at, text) VALUES ${c.map((_, i) => `(?1, ?${2 * i + 2}, ?${2 * i + 3})`).join(", ")}`).bind(id, ...c.flat()));
      await db.batch(st);
      return json({ ok: true, notices: due.length, nextDaily: nd });
    }
    if (path === "/api/push/unsub") {
      await db.batch(dropSubs(db, [id]));
      return json({ ok: true });
    }
    if (path === "/api/push/test") {
      const r = await db.prepare("SELECT lang FROM push_subs WHERE id = ?1").bind(id).first();
      if (!r) return err("none", 404);
      const tk = "pt:" + id.slice(0, 22);
      if (await count(env, tk, now - DAY) >= LIMITS.testsPerSubDay) return err("slow", 429);
      await db.batch([note(env, tk), db.prepare("UPDATE push_subs SET msg = ?1, msg_t = ?2 WHERE id = ?3").bind(JSON.stringify(testMsg(r.lang === "hi")), now, id)]);
      const status = await sendPush(env, ep, 600);
      if (status === 404 || status === 410) { await db.batch(dropSubs(db, [id])); return err("gone", 410); }
      return json({ ok: status >= 200 && status < 300, status });
    }
    if (path === "/api/push/move") {                    // pushsubscriptionchange in the service worker: same notices, new address
      const nep = cleanEndpoint(b.next, env);
      if (!nep) return err("endpoint");
      if (await count(env, "pc:" + ipKey, now - DAY) >= LIMITS.changesPerIpDay) return err("slow", 429);
      const nid = await sha(nep);
      await db.batch([note(env, "pc:" + ipKey), db.prepare("UPDATE OR IGNORE push_subs SET id = ?1, endpoint = ?2, fails = 0 WHERE id = ?3").bind(nid, nep, id),
        db.prepare("UPDATE OR IGNORE push_due SET sub = ?1 WHERE sub = ?2").bind(nid, id)]);
      return json({ ok: true });
    }
    return err("not found", 404);
  } catch (e) {
    if (e instanceof SyntaxError || /too large/.test(e.message)) return err("bad request");
    console.error("push api error", path, e && e.message);
    return err("server", 500);
  }
}

// the words of the latest push to this browser: everything sent in that same run (event notices, daily, test)
async function msg(env, url) {
  const id = url.searchParams.get("id") || "";
  if (!/^[A-Za-z0-9_-]{43}$/.test(id)) return err("id");
  const now = Date.now(), since = now - 2 * DAY;
  const [s, rows] = await env.DB.batch([
    env.DB.prepare("SELECT lang, last_daily, msg, msg_t FROM push_subs WHERE id = ?1").bind(id),
    env.DB.prepare("SELECT text, sent FROM push_due WHERE sub = ?1 AND sent > ?2 ORDER BY sent DESC, at DESC LIMIT 5").bind(id, since)
  ]);
  const sub = (s.results || [])[0];
  if (!sub) return json({ n: [genericMsg(false)] }, 404);
  const hi = sub.lang === "hi", items = [];
  for (const r of rows.results || []) { try { items.push({ t: r.sent, ...JSON.parse(r.text) }); } catch (e) { /* skip */ } }
  if (sub.last_daily > since) items.push({ t: sub.last_daily, ...dailyMsg(hi) });
  if (sub.msg_t > since) { try { items.push({ t: sub.msg_t, ...JSON.parse(sub.msg) }); } catch (e) { /* skip */ } }
  if (!items.length) return json({ n: [genericMsg(hi)] });
  const latest = Math.max(...items.map((x) => x.t));
  return json({ n: items.filter((x) => x.t >= latest - 60000).slice(0, 3).map(({ t, ...m }) => m) });
}

/* ---------- cron: send what is due ---------- */
// PUSH_BATCH (default 40) notices and daily reminders per run keeps one run under the Free plan's 50 subrequests.
export async function pushCron(env, now = Date.now()) {
  if (!env.VAPID_PUBLIC || !env.VAPID_PRIVATE) return { skipped: "no VAPID keys" };
  const db = env.DB, limit = Math.min(Math.max(parseInt(env.PUSH_BATCH, 10) || 40, 1), 1000);
  const [ev, dl] = await db.batch([
    db.prepare("SELECT d.rowid AS r, d.sub, d.at, s.endpoint, s.fails FROM push_due d JOIN push_subs s ON s.id = d.sub WHERE d.at <= ?1 AND d.sent = 0 ORDER BY d.at LIMIT ?2").bind(now, limit),
    db.prepare("SELECT id, endpoint, tz, daily, next_daily, fails FROM push_subs WHERE next_daily <= ?1 ORDER BY next_daily LIMIT ?2").bind(now, limit)
  ]);
  const evRows = ev.results || [], dlRows = dl.results || [];
  if (!evRows.length && !dlRows.length) return { due: 0 };
  // one push per browser, whatever is due for it in this run; notices more than 3 hours late (an outage) are not sent
  const subs = new Map(), sub = (id, endpoint, fails) => subs.get(id) || subs.set(id, { id, endpoint, fails, rows: [], daily: null, send: false }).get(id);
  for (const r of evRows) { const s = sub(r.sub, r.endpoint, r.fails), late = now - r.at >= 3 * HOUR; s.rows.push({ r: r.r, late }); if (!late) s.send = true; }
  for (const r of dlRows) {
    const s = sub(r.id, r.endpoint, r.fails);
    s.daily = { next: r.daily ? nextDaily(Math.max(now, r.next_daily), r.daily, r.tz) : null, sent: now - r.next_daily < 3 * HOUR };
    if (s.daily.sent) s.send = true;
  }
  const list = [...subs.values()].slice(0, limit), fresh = [];
  if (list.some((s) => s.send)) await loadJWTs(env, now);
  let sent = 0, gone = 0, failed = 0;
  for (let i = 0; i < list.length; i += 6) {                      // at most six connections at a time
    await Promise.all(list.slice(i, i + 6).map(async (s) => {
      if (!s.send) { s.status = 204; return; }
      s.status = await sendPush(env, s.endpoint, 6 * 3600, fresh);
      if (s.status === 404 || s.status === 410) gone++; else if (s.status >= 200 && s.status < 300) sent++; else failed++;
    }));
  }
  const ok = (s) => s.status >= 200 && s.status < 300;
  const drop = list.filter((s) => s.status === 404 || s.status === 410 || (!ok(s) && (s.fails || 0) >= 9)).map((s) => s.id);
  const keep = list.filter((s) => !drop.includes(s.id));
  const st = [...dropSubs(db, drop)];
  // event rows: marked with the time they were sent (the service worker reads them) or 1 when too late to send;
  // the daily clean-up deletes them two days after they were due
  const rows = keep.flatMap((s) => s.rows.map((x) => [x.r, x.late ? 1 : ok(s) ? now : 0]));
  for (const v of [now, 1]) for (const c of chunks(rows.filter((x) => x[1] === v).map((x) => x[0]), 90)) st.push(db.prepare(`UPDATE push_due SET sent = ?1 WHERE rowid IN (${qs(c.length, 2)})`).bind(v, ...c));
  for (const c of chunks(keep.filter((s) => s.daily), 30)) {
    // next_daily moves on when the reminder was sent, was too late, or was not due; a failed send keeps it, so the next
    // run retries it (until it is three hours late, when it is skipped)
    st.push(db.prepare(`UPDATE push_subs SET next_daily = CASE id ${c.map((_, i) => `WHEN ?${3 * i + 1} THEN COALESCE(?${3 * i + 2}, next_daily)`).join(" ")} END,
      last_daily = CASE id ${c.map((_, i) => `WHEN ?${3 * i + 1} THEN COALESCE(?${3 * i + 3}, last_daily)`).join(" ")} ELSE last_daily END WHERE id IN (${c.map((_, i) => `?${3 * i + 1}`).join(", ")})`)
      .bind(...c.flatMap((s) => [s.id, !s.send || ok(s) ? s.daily.next : null, s.daily.sent && ok(s) ? now : null])));
  }
  const failedIds = keep.filter((s) => s.send && !ok(s)).map((s) => s.id), okIds = keep.filter((s) => s.send && ok(s) && s.fails).map((s) => s.id);
  for (const c of chunks(failedIds, 90)) st.push(db.prepare(`UPDATE push_subs SET fails = fails + 1 WHERE id IN (${qs(c.length)})`).bind(...c));
  for (const c of chunks(okIds, 90)) st.push(db.prepare(`UPDATE push_subs SET fails = 0 WHERE id IN (${qs(c.length)})`).bind(...c));
  if (fresh.length) for (const c of chunks(fresh, 25)) st.push(db.prepare(`INSERT OR REPLACE INTO push_jwt(aud, k, jwt, exp) VALUES ${c.map((_, i) => `(?${4 * i + 1}, ?${4 * i + 2}, ?${4 * i + 3}, ?${4 * i + 4})`).join(", ")}`).bind(...c.flatMap(([aud, jwt, exp]) => [aud, keyTag(env), jwt, exp])));
  if (st.length) await db.batch(st);
  const out = { due: evRows.length + dlRows.length, browsers: list.length, sent, gone, failed, signed: fresh.length };
  console.log("push cron", JSON.stringify(out));                // counts only, nothing about the subscribers
  return out;
}

// daily clean-up (with the visitor-hash clean-up): notices handled more than two days ago, expired JWTs
export async function pushCleanup(env, now = Date.now()) {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM push_due WHERE at < ?1").bind(now - 2 * DAY),
    env.DB.prepare("DELETE FROM push_jwt WHERE exp < ?1").bind(now)
  ]);
}
