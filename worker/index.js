// Mantra Sangraha — static site + privacy-friendly visit counter.
// Counts page views and daily unique visitors WITHOUT cookies or client-side scripts:
// a visitor is a SHA-256 hash of (secret salt + date + IP + user-agent). The salt changes the hash every day,
// so nobody can be followed across days, and the hashes are deleted after two days. IPs are never stored.
// Private dashboard: /stats?key=STATS_KEY   (JSON: /stats.json?key=STATS_KEY)
// Accounts, saved kundlis and the place search live under /api/ (worker/api.js).
// Opt-in push reminders live under /api/push/ (worker/push.js); calendar files /cal/*.ics are formatted by worker/ics.js
// from event data the build writes to /cal/data/. The Worker runs no astronomy; each browser works out its own notices.
import { api, apiCleanup } from "./api.js";
import { pushApi, pushCron, pushCleanup } from "./push.js";
import { cal } from "./ics.js";

const CLEANUP_CRON = "30 0 * * *";   // daily, 06:00 IST; the other cron (every 15 minutes) sends push reminders

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|preview|headless|lighthouse|pagespeed|monitor|uptime|pingdom|curl|wget|python|httpclient|go-http|java\/|okhttp|axios|node-fetch|scrapy/i;
const TZ = "Asia/Kolkata";
const dayOf = (t = Date.now()) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(t));

async function hash(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 16).map((x) => x.toString(16).padStart(2, "0")).join("");
}

function shouldCount(req) {
  const ua = req.headers.get("user-agent") || "";
  if (!ua || BOT.test(ua)) return false;
  const purpose = (req.headers.get("sec-purpose") || req.headers.get("purpose") || "").toLowerCase();
  if (purpose.includes("prefetch") || purpose.includes("prerender")) return false;
  const mode = req.headers.get("sec-fetch-mode");
  if (mode && mode !== "navigate") return false; // service-worker precache & other background fetches
  return true;
}

async function record(req, env, url) {
  const day = dayOf();
  const ip = req.headers.get("cf-connecting-ip") || "";
  const ua = req.headers.get("user-agent") || "";
  const h = await hash(`${env.SALT}|${day}|${ip}|${ua}`);
  const path = decodeURIComponent(url.pathname).slice(0, 200);
  const cc = (req.cf && req.cf.country) || "XX";
  const db = env.DB;
  const r = await db.prepare("INSERT OR IGNORE INTO seen(day, h) VALUES (?1, ?2)").bind(day, h).run();
  const isNew = r.meta && r.meta.changes > 0 ? 1 : 0;
  await db.batch([
    db.prepare("INSERT INTO daily(day, views, uniques) VALUES (?1, 1, ?2) ON CONFLICT(day) DO UPDATE SET views = views + 1, uniques = uniques + ?2").bind(day, isNew),
    db.prepare("INSERT INTO pages(day, path, views) VALUES (?1, ?2, 1) ON CONFLICT(day, path) DO UPDATE SET views = views + 1").bind(day, path),
    db.prepare("INSERT INTO countries(day, cc, visitors) VALUES (?1, ?2, ?3) ON CONFLICT(day, cc) DO UPDATE SET visitors = visitors + ?3").bind(day, cc, isNew)
  ]);
}

// A link the browser fetched ahead of time (speculation rules) is opened without a second request, and the fetch ahead is
// not counted above. assets/pwa.js reports such an opening here with the page's path, the same thing the server would have seen.
async function hit(req, env, ctx, url) {
  const ua = req.headers.get("user-agent") || "";
  if (req.method !== "POST") return new Response("Not found", { status: 404 });
  const same = req.headers.get("sec-fetch-site") === "same-origin" || req.headers.get("origin") === url.origin;
  if (!same) return new Response(null, { status: 403 });
  const path = +(req.headers.get("content-length") || 0) <= 300 ? (await req.text()).slice(0, 200) : "";
  if (ua && !BOT.test(ua) && /^\/(?![\/\\])[^\s?#\\]*\/$/.test(path)) {
    // only a page the site really has, so the list of top pages cannot be filled with made-up addresses
    const page = new URL(path, url.origin);
    ctx.waitUntil(env.ASSETS.fetch(new Request(page, { method: "HEAD" })).then((a) => a.status === 200 && record(req, env, page)).catch((e) => console.error("count failed", e)));
  }
  return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
}

function safeEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const PRIVATE = { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "referrer-policy": "no-referrer" };

async function stats(env, url) {
  if (!safeEqual(url.searchParams.get("key") || "", env.STATS_KEY || "")) return new Response("Not found", { status: 404, headers: PRIVATE });
  const db = env.DB, today = dayOf(), d7 = dayOf(Date.now() - 6 * 864e5), d30 = dayOf(Date.now() - 29 * 864e5);
  const [daily, pages, countries] = await Promise.all([
    db.prepare("SELECT day, views, uniques FROM daily WHERE day >= ?1 ORDER BY day DESC").bind(d30).all(),
    db.prepare("SELECT path, SUM(views) AS views FROM pages WHERE day >= ?1 GROUP BY path ORDER BY views DESC LIMIT 25").bind(d7).all(),
    db.prepare("SELECT cc, SUM(visitors) AS visitors FROM countries WHERE day >= ?1 GROUP BY cc HAVING visitors > 0 ORDER BY visitors DESC LIMIT 15").bind(d7).all()
  ]);
  const rows = daily.results || [];
  const sum = (from, k) => rows.filter((r) => r.day >= from).reduce((a, r) => a + r[k], 0);
  const t = rows.find((r) => r.day === today) || { views: 0, uniques: 0 };
  const y = rows.find((r) => r.day === dayOf(Date.now() - 864e5)) || { views: 0, uniques: 0 };
  const data = { timezone: TZ, today: { day: today, ...t }, yesterday: y, last7: { views: sum(d7, "views"), uniqueVisitorDays: sum(d7, "uniques") },
    last30: { views: sum(d30, "views"), uniqueVisitorDays: sum(d30, "uniques") }, daily: rows, topPages7d: pages.results, countries7d: countries.results };
  if (url.pathname.endsWith(".json")) return new Response(JSON.stringify(data, null, 2), { headers: { ...PRIVATE, "content-type": "application/json; charset=utf-8" } });

  // 30-day chart, oldest → newest
  const days = []; for (let i = 29; i >= 0; i--) { const d = dayOf(Date.now() - i * 864e5); days.push(rows.find((r) => r.day === d) || { day: d, views: 0, uniques: 0 }); }
  const max = Math.max(1, ...days.map((d) => d.views)), W = 720, H = 180, bw = W / days.length;
  const bars = days.map((d, i) => {
    const hv = (d.views / max) * (H - 20), hu = (d.uniques / max) * (H - 20), x = i * bw;
    return `<g><title>${d.day}: ${d.views} views, ${d.uniques} unique</title><rect x="${x + 2}" y="${H - hv}" width="${bw - 4}" height="${hv}" rx="3" fill="#fdba74"/><rect x="${x + bw * 0.25}" y="${H - hu}" width="${bw * 0.5}" height="${hu}" rx="2" fill="#c2410c"/></g>`;
  }).join("");
  const card = (label, v, sub) => `<div class="c"><span>${label}</span><b>${v.toLocaleString("en-IN")}</b><small>${sub}</small></div>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Visitors · Mantra Sangraha</title><style>
:root{--bg:#fffaf3;--card:#fff;--ink:#2a1d14;--muted:#7a6656;--line:#ecdcc8}
@media (prefers-color-scheme:dark){:root{--bg:#16100b;--card:#211811;--ink:#f4e9dc;--muted:#b39c87;--line:#3a2b1f}}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,sans-serif}main{max-width:820px;margin:0 auto;padding:20px 16px 50px}
h1{margin:0 0 4px}.m{color:var(--muted);font-size:.85rem}.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin:18px 0}
.c{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px}.c span{display:block;color:var(--muted);font-size:.78rem;text-transform:uppercase;letter-spacing:.05em}.c b{font-size:1.7rem}.c small{display:block;color:var(--muted)}
.box{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin:14px 0;overflow-x:auto}svg{width:100%;height:auto}
table{width:100%;border-collapse:collapse;font-size:.9rem}td,th{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left}td.n,th.n{text-align:right;font-variant-numeric:tabular-nums}
.k{display:inline-block;width:10px;height:10px;border-radius:2px;margin:0 4px 0 12px}</style></head><body><main>
<h1>ॐ Visitors</h1><p class="m">Mantra Sangraha · days in India time (IST) · counted on the server, no cookies · <a href="?key=${esc(url.searchParams.get("key"))}">refresh</a> · <a href="/stats.json?key=${esc(url.searchParams.get("key"))}">JSON</a></p>
<div class="cards">${card("Today · unique", t.uniques, `${t.views} page views`)}${card("Yesterday · unique", y.uniques, `${y.views} page views`)}${card("7 days · views", data.last7.views, `${data.last7.uniqueVisitorDays} unique visitor-days`)}${card("30 days · views", data.last30.views, `${data.last30.uniqueVisitorDays} unique visitor-days`)}</div>
<div class="box"><b>Last 30 days</b><span class="k" style="background:#fdba74"></span>page views<span class="k" style="background:#c2410c"></span>unique visitors
<svg viewBox="0 0 ${W} ${H + 18}" role="img" aria-label="Daily views and unique visitors">${bars}<text x="0" y="${H + 14}" font-size="11" fill="currentColor" opacity=".6">${days[0].day}</text><text x="${W}" y="${H + 14}" font-size="11" fill="currentColor" opacity=".6" text-anchor="end">${today}</text></svg></div>
<div class="box"><b>Daily log</b><table><tr><th>Day</th><th class="n">Unique visitors</th><th class="n">Page views</th></tr>${rows.map((r) => `<tr><td>${r.day}</td><td class="n">${r.uniques}</td><td class="n">${r.views}</td></tr>`).join("") || `<tr><td colspan="3" class="m">No visits yet.</td></tr>`}</table></div>
<div class="box"><b>Top pages · last 7 days</b><table>${(pages.results || []).map((p) => `<tr><td><a href="${esc(p.path)}">${esc(p.path)}</a></td><td class="n">${p.views}</td></tr>`).join("") || `<tr><td class="m">—</td></tr>`}</table></div>
<div class="box"><b>Countries · unique visitors, last 7 days</b><table>${(countries.results || []).map((c) => `<tr><td>${esc(c.cc)}</td><td class="n">${c.visitors}</td></tr>`).join("") || `<tr><td class="m">—</td></tr>`}</table></div>
<p class="m">“Unique visitors” counts each device/browser once per day. Weekly and monthly figures add up daily uniques (visitor-days), because visitors are deliberately not tracked across days.</p>
</main></body></html>`;
  return new Response(html, { headers: { ...PRIVATE, "content-type": "text/html; charset=utf-8" } });
}

// Audio with byte ranges: static assets always answer 200 with the whole file, but browsers need 206 partial
// responses to seek in a track, and Safari will not play media without them.
async function audio(req, env) {
  const res = await env.ASSETS.fetch(new Request(req.url, { method: "GET" }));
  if (res.status !== 200) return res;
  const type = url => (url.endsWith(".json") ? "application/json" : "audio/mpeg");
  const headers = { "content-type": type(new URL(req.url).pathname), "accept-ranges": "bytes", "cache-control": "public, max-age=604800" };
  const range = req.headers.get("range");
  if (!range || headers["content-type"] !== "audio/mpeg") {
    return new Response(req.method === "HEAD" ? null : res.body, { headers: { ...headers, "content-length": res.headers.get("content-length") || "" } });
  }
  const buf = await res.arrayBuffer(), size = buf.byteLength;
  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!m) return new Response(req.method === "HEAD" ? null : buf, { headers: { ...headers, "content-length": String(size) } });
  let start = m[1] !== "" ? +m[1] : NaN, end = m[2] !== "" ? +m[2] : size - 1;
  if (m && m[1] === "" && m[2] !== "") { start = Math.max(0, size - +m[2]); end = size - 1; }   // "bytes=-500": the last 500
  if (!(start >= 0) || start >= size || end < start) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
  end = Math.min(end, size - 1);
  return new Response(req.method === "HEAD" ? null : buf.slice(start, end + 1), { status: 206,
    headers: { ...headers, "content-range": `bytes ${start}-${end}/${size}`, "content-length": String(end - start + 1) } });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname === "/api/hit") return hit(req, env, ctx, url);
    if (url.pathname.startsWith("/api/push/")) return pushApi(req, env, ctx, url);
    if (url.pathname.startsWith("/api/")) return api(req, env, ctx, url);
    if (url.pathname.startsWith("/cal/") && url.pathname.endsWith(".ics")) return cal(req, env, ctx, url);
    if (url.pathname === "/stats" || url.pathname === "/stats/" || url.pathname === "/stats.json") return stats(env, url);
    if (url.pathname.startsWith("/audio/")) return audio(req, env);
    const res = await env.ASSETS.fetch(req);
    // a repeat view is answered "304 Not Modified" when the browser already holds the page: it is a view all the same
    const isPage = (res.headers.get("content-type") || "").includes("text/html") || (res.status === 304 && url.pathname.endsWith("/"));
    if (req.method === "GET" && (res.status === 200 || res.status === 304) && isPage && shouldCount(req))
      ctx.waitUntil(record(req, env, url).catch((e) => console.error("count failed", e)));
    return res;
  },
  async scheduled(event, env, ctx) {
    if (event.cron === CLEANUP_CRON) {
      // daily clean-up: forget visitor hashes older than two days (aggregates are kept)
      ctx.waitUntil(env.DB.prepare("DELETE FROM seen WHERE day < ?1").bind(dayOf(Date.now() - 2 * 864e5)).run());
      ctx.waitUntil(apiCleanup(env));
      ctx.waitUntil(pushCleanup(env).catch((e) => console.error("push clean-up failed", e && e.message)));
    } else {
      ctx.waitUntil(pushCron(env, event.scheduledTime || Date.now()).catch((e) => console.error("push cron failed", e && e.message)));
    }
  }
};
