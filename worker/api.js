// Accounts and saved data for Mantra Sangraha.
// Email + password (PBKDF2-SHA256), a one-time recovery code instead of reset emails, HttpOnly session cookie.
// Stores: saved kundli birth details, and the reading progress that otherwise lives in localStorage (saved items, paath counts, japa log).

const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const rand = (n) => crypto.getRandomValues(new Uint8Array(n));
const sha = async (s) => b64u(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const ITER = 100000; // the Workers maximum for PBKDF2
const DAY = 864e5, SESSION_DAYS = 30;
const COOKIE = "__Host-ms";
const NOSTORE = { "cache-control": "no-store", "x-robots-tag": "noindex" };

function same(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function pbkdf2(secret, salt, iter) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), "PBKDF2", false, ["deriveBits"]);
  return b64u(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, key, 256));
}
async function hashSecret(secret) { const salt = rand(16); return `pbkdf2$${ITER}$${b64u(salt)}$${await pbkdf2(secret, salt, ITER)}`; }
async function checkSecret(secret, stored) {
  const [kind, it, salt, h] = String(stored).split("$");
  if (kind !== "pbkdf2") return false;
  return same(await pbkdf2(secret, unb64u(salt), +it), h);
}
// recovery code: 16 characters, no look-alikes (0/O, 1/I/L), shown as XXXX-XXXX-XXXX-XXXX
const RC_ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newRecovery = () => [...rand(16)].map((b) => RC_ALPHA[b % RC_ALPHA.length]).join("").replace(/(.{4})(?=.)/g, "$1-");
const cleanRecovery = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { ...NOSTORE, "content-type": "application/json; charset=utf-8", ...headers } });
const err = (code, status = 400) => json({ error: code }, status);
const cookieSet = (token) => `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`;
const cookieClear = `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
const getCookie = (req) => { const m = (req.headers.get("cookie") || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([A-Za-z0-9_-]{20,})`)); return m ? m[1] : null; };

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const cleanEmail = (e) => String(e || "").trim().toLowerCase();
const okPassword = (p) => typeof p === "string" && p.length >= 8 && p.length <= 200;
const cleanName = (n) => String(n || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 60);

async function newSession(env, userId) {
  const token = b64u(rand(32));
  await env.DB.prepare("INSERT INTO sessions(th, user_id, expires) VALUES (?1, ?2, ?3)").bind(await sha(token), userId, Date.now() + SESSION_DAYS * DAY).run();
  return token;
}
async function currentUser(req, env) {
  const token = getCookie(req); if (!token) return null;
  const th = await sha(token);
  const u = await env.DB.prepare("SELECT u.id, u.email, u.name, s.expires FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.th = ?1 AND s.expires > ?2").bind(th, Date.now()).first();
  if (u) { u.th = th; u.token = token; }
  return u;
}

// brute-force protection: failed attempts per email and per (hashed) IP in the last 15 minutes
async function blocked(env, keys, max) {
  const since = Date.now() - 15 * 60e3;
  for (const [k, m] of keys) {
    const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM auth_fail WHERE k = ?1 AND t > ?2").bind(k, since).first();
    if (r && r.n >= (m || max)) return true;
  }
  return false;
}
const fail = (env, keys) => env.DB.batch(keys.map(([k]) => env.DB.prepare("INSERT INTO auth_fail(k, t) VALUES (?1, ?2)").bind(k, Date.now())));

async function body(req, limit = 120000) {
  const t = await req.text();
  if (t.length > limit) throw new Error("too large");
  return t ? JSON.parse(t) : {};
}

async function geo(url, ctx) {
  const q = (url.searchParams.get("q") || "").trim().slice(0, 80);
  if (q.length < 2) return json({ results: [] });
  const lang = url.searchParams.get("lang") === "hi" ? "hi" : "en";
  const api = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=${lang}&format=json`;
  const cache = caches.default, key = new Request(api);
  let res = await cache.match(key);
  if (!res) {
    const up = await fetch(api, { headers: { "user-agent": "Mozilla/5.0 (compatible; geocoder)" } });
    if (!up.ok) return err("geo", 502);
    const j = await up.json();
    const results = (j.results || []).map((x) => ({ name: x.name, admin: x.admin1 || "", country: x.country || "", lat: x.latitude, lon: x.longitude, tz: x.timezone || "" }));
    res = new Response(JSON.stringify({ results }), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=604800" } });
    ctx.waitUntil(cache.put(key, res.clone()));
  }
  return new Response(res.body, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "private, max-age=3600" } });
}

export async function api(req, env, ctx, url) {
  const path = url.pathname.replace(/\/+$/, "");
  const method = req.method;
  try {
    if (path === "/api/geo" && method === "GET") return geo(url, ctx);

    if (method !== "GET") {
      // CSRF: state-changing requests must come from our own pages, as JSON
      if (req.headers.get("origin") !== url.origin) return err("origin", 403);
      if (!(req.headers.get("content-type") || "").includes("application/json")) return err("type", 415);
    }
    const db = env.DB;
    const ipKey = "ip:" + (await sha((env.SALT || "") + (req.headers.get("cf-connecting-ip") || ""))).slice(0, 22);

    if (path === "/api/me" && method === "GET") {
      const u = await currentUser(req, env);
      if (!u) return json({ user: null });
      const headers = {};
      if (u.expires - Date.now() < 15 * DAY) { // sliding renewal
        await db.prepare("UPDATE sessions SET expires = ?1 WHERE th = ?2").bind(Date.now() + SESSION_DAYS * DAY, u.th).run();
        headers["set-cookie"] = cookieSet(u.token);
      }
      return json({ user: { email: u.email, name: u.name || "" } }, 200, headers);
    }

    if (path === "/api/signup" && method === "POST") {
      const b = await body(req, 4000), email = cleanEmail(b.email), name = cleanName(b.name);
      if (!EMAIL.test(email) || email.length > 254) return err("email");
      if (!okPassword(b.password)) return err("password");
      const suKey = "su:" + ipKey;
      if (await blocked(env, [[suKey, 5]])) return err("slow", 429);
      await fail(env, [[suKey]]); // counts sign-ups per IP, not failures
      if (await db.prepare("SELECT 1 FROM users WHERE email = ?1").bind(email).first()) return err("exists", 409);
      const recovery = newRecovery();
      const r = await db.prepare("INSERT INTO users(email, name, pw, rc, created) VALUES (?1, ?2, ?3, ?4, ?5)")
        .bind(email, name, await hashSecret(b.password), await hashSecret(cleanRecovery(recovery)), Date.now()).run();
      const token = await newSession(env, r.meta.last_row_id);
      return json({ user: { email, name }, recovery }, 200, { "set-cookie": cookieSet(token) });
    }

    if (path === "/api/login" && method === "POST") {
      const b = await body(req, 4000), email = cleanEmail(b.email);
      const keys = [["em:" + email, 10], [ipKey, 30]];
      if (await blocked(env, keys)) return err("slow", 429);
      const u = await db.prepare("SELECT id, email, name, pw FROM users WHERE email = ?1").bind(email).first();
      if (!u || !(await checkSecret(String(b.password || ""), u.pw))) { await fail(env, keys); return err("bad", 401); }
      const token = await newSession(env, u.id);
      return json({ user: { email: u.email, name: u.name || "" } }, 200, { "set-cookie": cookieSet(token) });
    }

    if (path === "/api/reset" && method === "POST") {
      const b = await body(req, 4000), email = cleanEmail(b.email);
      const keys = [["rc:" + email, 5], [ipKey, 30]];
      if (await blocked(env, keys)) return err("slow", 429);
      if (!okPassword(b.password)) return err("password");
      const u = await db.prepare("SELECT id, email, name, rc FROM users WHERE email = ?1").bind(email).first();
      if (!u || !(await checkSecret(cleanRecovery(b.recovery), u.rc))) { await fail(env, keys); return err("bad", 401); }
      const recovery = newRecovery();
      await db.batch([
        db.prepare("UPDATE users SET pw = ?1, rc = ?2 WHERE id = ?3").bind(await hashSecret(b.password), await hashSecret(cleanRecovery(recovery)), u.id),
        db.prepare("DELETE FROM sessions WHERE user_id = ?1").bind(u.id)
      ]);
      const token = await newSession(env, u.id);
      return json({ user: { email: u.email, name: u.name || "" }, recovery }, 200, { "set-cookie": cookieSet(token) });
    }

    // everything below needs a signed-in user
    const u = await currentUser(req, env);
    if (path === "/api/logout" && method === "POST") {
      if (u) await db.prepare("DELETE FROM sessions WHERE th = ?1").bind(u.th).run();
      return json({ ok: true }, 200, { "set-cookie": cookieClear });
    }
    if (!u) return err("auth", 401);

    if (path === "/api/password" && method === "POST") {
      const b = await body(req, 4000);
      const row = await db.prepare("SELECT pw FROM users WHERE id = ?1").bind(u.id).first();
      if (!(await checkSecret(String(b.old || ""), row.pw))) { await fail(env, [["em:" + u.email]]); return err("bad", 401); }
      if (!okPassword(b.password)) return err("password");
      await db.batch([
        db.prepare("UPDATE users SET pw = ?1 WHERE id = ?2").bind(await hashSecret(b.password), u.id),
        db.prepare("DELETE FROM sessions WHERE user_id = ?1 AND th != ?2").bind(u.id, u.th)
      ]);
      return json({ ok: true });
    }
    if (path === "/api/recovery" && method === "POST") { // issue a new recovery code (needs the password)
      const b = await body(req, 4000);
      const row = await db.prepare("SELECT pw FROM users WHERE id = ?1").bind(u.id).first();
      if (!(await checkSecret(String(b.password || ""), row.pw))) { await fail(env, [["em:" + u.email]]); return err("bad", 401); }
      const recovery = newRecovery();
      await db.prepare("UPDATE users SET rc = ?1 WHERE id = ?2").bind(await hashSecret(cleanRecovery(recovery)), u.id).run();
      return json({ recovery });
    }
    if (path === "/api/name" && method === "POST") {
      const b = await body(req, 4000), name = cleanName(b.name);
      await db.prepare("UPDATE users SET name = ?1 WHERE id = ?2").bind(name, u.id).run();
      return json({ user: { email: u.email, name } });
    }
    if (path === "/api/delete-account" && method === "POST") {
      const b = await body(req, 4000);
      const row = await db.prepare("SELECT pw FROM users WHERE id = ?1").bind(u.id).first();
      if (!(await checkSecret(String(b.password || ""), row.pw))) { await fail(env, [["em:" + u.email]]); return err("bad", 401); }
      await db.batch(["kundlis", "user_state", "sessions"].map((t) => db.prepare(`DELETE FROM ${t} WHERE user_id = ?1`).bind(u.id)).concat(db.prepare("DELETE FROM users WHERE id = ?1").bind(u.id)));
      return json({ ok: true }, 200, { "set-cookie": cookieClear });
    }

    if (path === "/api/kundli" && method === "GET") {
      const r = await db.prepare("SELECT id, data, updated FROM kundlis WHERE user_id = ?1 ORDER BY updated DESC").bind(u.id).all();
      return json({ items: (r.results || []).map((x) => ({ id: x.id, updated: x.updated, data: JSON.parse(x.data) })) });
    }
    const km = path.match(/^\/api\/kundli\/([a-z0-9-]{6,40})$/);
    if (km && method === "PUT") {
      const b = await body(req, 6000);
      if (!b.data || typeof b.data !== "object") return err("data");
      const data = JSON.stringify(b.data);
      if (data.length > 4000) return err("size");
      const n = await db.prepare("SELECT COUNT(*) AS n FROM kundlis WHERE user_id = ?1 AND id != ?2").bind(u.id, km[1]).first();
      if (n.n >= 200) return err("limit", 409);
      const now = Date.now();
      await db.prepare("INSERT INTO kundlis(id, user_id, data, updated) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(user_id, id) DO UPDATE SET data = ?3, updated = ?4").bind(km[1], u.id, data, now).run();
      return json({ ok: true, updated: now });
    }
    if (km && method === "DELETE") {
      await db.prepare("DELETE FROM kundlis WHERE user_id = ?1 AND id = ?2").bind(u.id, km[1]).run();
      return json({ ok: true });
    }

    if (path === "/api/state" && method === "GET") {
      const r = await db.prepare("SELECT data, updated FROM user_state WHERE user_id = ?1").bind(u.id).first();
      return json(r ? { data: JSON.parse(r.data), updated: r.updated } : { data: null, updated: 0 });
    }
    // the synced localStorage keys (SYNC_KEYS in app.js): favs, paath, goals, japalog, bookmarks, and from Dec 2026 sadhana
    // (practice tracker), japadays (japa count per date and mantra, up to about 20 kB) and reminders (notification choices).
    // Any key name is accepted, so new keys need no Worker change; the blob as a whole is capped (200 000 characters,
    // raised from 100 000 for the sadhana log and japadays).
    if (path === "/api/state" && method === "PUT") {
      const b = await body(req, 210000);
      if (!b.data || typeof b.data !== "object" || Array.isArray(b.data)) return err("data");
      const keys = Object.keys(b.data);
      if (keys.length > 32 || keys.some((k) => !/^[A-Za-z][A-Za-z0-9:_-]{0,31}$/.test(k))) return err("data");
      const data = JSON.stringify(b.data), now = Date.now();
      if (data.length > 200000) return err("size");
      // `base` is the copy the browser last saw: a newer one (from another device) is not overwritten, the browser merges first
      const base = Number.isFinite(b.base) ? b.base : Number.MAX_SAFE_INTEGER;
      const w = await db.prepare("INSERT INTO user_state(user_id, data, updated) VALUES (?1, ?2, ?3) ON CONFLICT(user_id) DO UPDATE SET data = ?2, updated = ?3 WHERE user_state.updated <= ?4").bind(u.id, data, now, base).run();
      if (!w.meta.changes) return err("stale", 409);
      return json({ ok: true, updated: now });
    }
    return err("not found", 404);
  } catch (e) {
    if (e instanceof SyntaxError || /too large/.test(e.message)) return err("bad request");
    console.error("api error", path, e);
    return err("server", 500);
  }
}

export async function apiCleanup(env) {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM sessions WHERE expires < ?1").bind(Date.now()),
    env.DB.prepare("DELETE FROM auth_fail WHERE t < ?1").bind(Date.now() - DAY)
  ]);
}
