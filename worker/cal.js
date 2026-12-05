// Calendar subscription feed: GET /cal/<place>.ics?lang=en|hi&ev=festivals,ekadashi,...  (also .json for the reminders page)
// <place> is a key of Panchang.PLACES (e.g. delhi) or "lat,lon,Area~City" (e.g. 28.6,77.2,Asia~Kolkata; "~" stands for "/").
// Nothing personal is involved: the URL holds everything, nothing is stored, the response is cached by URL for 12 hours.
// Events are all-day VEVENTs (RFC 5545): stable UIDs, a DESCRIPTION with the tithi window and a link to the site.
import { P, GROUPS, DEFAULT_GROUPS, events, placeOf } from "./engine.js";

const DAY = 864e5, CACHE_S = 43200;
const SITE = "https://mantra.amoebax.in";
const WD = [["Sun", "रवि"], ["Mon", "सोम"], ["Tue", "मंगल"], ["Wed", "बुध"], ["Thu", "गुरु"], ["Fri", "शुक्र"], ["Sat", "शनि"]];
const MON = [["Jan", "जनवरी"], ["Feb", "फ़रवरी"], ["Mar", "मार्च"], ["Apr", "अप्रैल"], ["May", "मई"], ["Jun", "जून"], ["Jul", "जुलाई"], ["Aug", "अगस्त"], ["Sep", "सितम्बर"], ["Oct", "अक्टूबर"], ["Nov", "नवम्बर"], ["Dec", "दिसम्बर"]];
export const devNum = (s) => String(s).replace(/\d/g, (d) => "०१२३४५६७८९"[d]);
const pad = (n) => String(n).padStart(2, "0");

/* ---------- places in URLs ---------- */
const COORD = /^(-?\d{1,2}(?:\.\d{1,4})?),(-?\d{1,3}(?:\.\d{1,4})?),([A-Za-z]+(?:[~/][A-Za-z0-9_+-]+){0,2})$/;
export function validTz(tz) {
  if (typeof tz !== "string" || tz.length > 40 || !/^[A-Za-z]+(?:\/[A-Za-z0-9_+-]+){0,2}$/.test(tz)) return false;
  try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); return true; } catch (e) { return false; }
}
// -> { key, place, slug } or null. Coordinates are rounded to 2 decimals (about 1 km) for the cache key.
export function parsePlace(s) {
  s = decodeURIComponent(String(s || ""));
  if (Object.prototype.hasOwnProperty.call(P.PLACES, s)) return { key: s, slug: s, place: P.PLACES[s] };
  const m = COORD.exec(s); if (!m) return null;
  const lat = Math.round(+m[1] * 100) / 100, lon = Math.round(+m[2] * 100) / 100, tz = m[3].replace(/~/g, "/");
  if (!(Math.abs(lat) <= 65 && Math.abs(lon) <= 180) || !validTz(tz)) return null;
  return { key: `${lat},${lon},${tz.replace(/\//g, "~")}`, slug: `${lat}_${lon}`.replace(/-/g, "m"), place: { lat, lon, tz, en: "", hi: "" } };
}
const coordName = (pl, hi) => {
  const la = `${Math.abs(pl.lat)}° ${pl.lat >= 0 ? (hi ? "उ" : "N") : (hi ? "द" : "S")}`, lo = `${Math.abs(pl.lon)}° ${pl.lon >= 0 ? (hi ? "पू" : "E") : (hi ? "प" : "W")}`;
  return hi ? devNum(`${la}, ${lo}`) : `${la}, ${lo}`;
};
export const cleanName = (n) => String(n || "").replace(/[\u0000-\u001f\u007f<>\\;]/g, "").replace(/\s+/g, " ").trim().slice(0, 40);

/* ---------- dates and times at the place ---------- */
export function fmtDay(y, m, d, hi) {
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return hi ? `${WD[wd][1]} ${devNum(d)} ${MON[m - 1][1]}` : `${WD[wd][0]} ${d} ${MON[m - 1][0]}`;
}
export function fmtTime(pl, ms, hi) {
  const l = P.local(pl, ms);
  return hi ? devNum(`${pad(l.h)}:${pad(l.mi)}`) : `${l.h % 12 || 12}:${pad(l.mi)} ${l.h < 12 ? "am" : "pm"}`;
}
export const fmtDT = (pl, ms, hi) => { const l = P.local(pl, ms); return `${fmtDay(l.y, l.m, l.d, hi)}, ${fmtTime(pl, ms, hi)}`; };
// the zone's short name at the given moment (so summer time is right): IST, EST, GMT+1 ...
export function tzLabel(pl, hi, ms = Date.now()) {
  if (pl.tz === "Asia/Kolkata") return hi ? "भारतीय समय" : "IST";
  if (hi) return "स्थानीय समय";
  try { return new Intl.DateTimeFormat("en-US", { timeZone: pl.tz, timeZoneName: "short" }).formatToParts(new Date(ms)).find((x) => x.type === "timeZoneName").value.replace(/^GMT\+0$/, "GMT"); }
  catch (e) { return pl.tz; }
}

/* ---------- the words of one event ---------- */
const masaName = (e, hi) => (e.masa == null ? "" : (e.adhika ? (hi ? "अधिक " : "Adhika ") : "") + P.MASA[e.masa][hi ? 1 : 0]);
// SUMMARY: the engine's name; full and new moons get their month, as almanacs print them (e.g. Margashirsha Purnima)
export function summary(e, hi) {
  const name = hi ? e.hi : e.en;
  if ((e.group === "purnima" || e.group === "amavasya") && e.masa != null && name === GROUPS[e.group][hi ? "hi" : "en"]) return `${masaName(e, hi)} ${name}`;
  return name;
}
// DESCRIPTION lines (without the link)
export function details(e, pl, placeName, hi) {
  const L = [], tz = tzLabel(pl, hi, e.start || e.ms || Date.UTC(e.y, e.m - 1, e.d)), stop = hi ? "।" : ".";
  if (e.group === "sankranti" || (e.ms && !e.start)) {
    const sign = e.group === "sankranti" ? globalThis.Kundli.SIGNS[e.sign] : globalThis.Kundli.SIGNS[9];
    L.push(hi ? `सूर्य का ${sign[2]} राशि (निरयण) में प्रवेश: ${fmtDT(pl, e.ms, true)} (${tz})। सूर्यास्त के बाद हो तो तिथि अगले दिन की दी गई है।`
      : `The Sun enters sidereal ${sign[1]} on ${fmtDT(pl, e.ms, false)} (${tz}). If that is after sunset, the next day is given.`);
  } else if (e.start && e.end) {
    // festivals: "Margashirsha Shukla Ekadashi tithi"; full and new moon: "Margashirsha Purnima tithi"; other vratas: "Ekadashi tithi"
    const paksha = e.p === "S" ? (hi ? "शुक्ल" : "Shukla") : e.p === "K" ? (hi ? "कृष्ण" : "Krishna") : "";
    const tname = e.group === "festivals" ? [masaName(e, hi), paksha, tithiOf(e, hi)].filter(Boolean).join(" ")
      : e.group === "purnima" || e.group === "amavasya" ? [masaName(e, hi), tithiOf(e, hi)].filter(Boolean).join(" ") : tithiOf(e, hi);
    L.push(hi ? `${tname} तिथि: ${fmtDT(pl, e.start, true)} से ${fmtDT(pl, e.end, true)} तक (${tz})।`
      : `${tname} tithi: ${fmtDT(pl, e.start, false)} to ${fmtDT(pl, e.end, false)} (${tz}).`);
    if (e.group !== "festivals" && e.group !== "purnima" && e.group !== "amavasya" && e.masa != null)
      L.push(hi ? `${masaName(e, true)} मास, ${e.p === "S" ? "शुक्ल" : "कृष्ण"} पक्ष।` : `${masaName(e, false)} month, ${e.p === "S" ? "Shukla" : "Krishna"} paksha.`);
  }
  if (e.until) L.push(hi ? `यह मास ${fmtDay(e.until.y, e.until.m, e.until.d, true)} तक चलता है।` : `The month runs to ${fmtDay(e.until.y, e.until.m, e.until.d, false)}.`);
  if (e.dahan) L.push(hi ? `होलिका दहन एक दिन पहले, ${fmtDay(e.dahan.y, e.dahan.m, e.dahan.d, true)} को।` : `Holika Dahan is the evening before, ${fmtDay(e.dahan.y, e.dahan.m, e.dahan.d, false)}.`);
  if (e.alt) L.push(hi ? `भद्रा मध्यरात्रि के बाद तक रहती है, इसलिए कुछ पंचांगों में होलिका दहन ${fmtDay(e.alt.dahan.y, e.alt.dahan.m, e.alt.dahan.d, true)} को और होली ${fmtDay(e.alt.holi.y, e.alt.holi.m, e.alt.holi.d, true)} को है।`
    : `Bhadra lasts past midnight, so some almanacs give Holika Dahan on ${fmtDay(e.alt.dahan.y, e.alt.dahan.m, e.alt.dahan.d, false)} and Holi on ${fmtDay(e.alt.holi.y, e.alt.holi.m, e.alt.holi.d, false)}.`);
  if (e.parana && e.parana.y) {
    const pd = fmtDay(e.parana.y, e.parana.m, e.parana.d, hi);
    const pt = e.parana.start && e.parana.end ? (hi ? `, ${fmtTime(pl, e.parana.start, true)} से ${fmtTime(pl, e.parana.end, true)} तक` : `, ${fmtTime(pl, e.parana.start, false)} to ${fmtTime(pl, e.parana.end, false)}`) : "";
    L.push(hi ? `पारण: ${pd}${pt} (${tz})।` : `Parana (breaking the fast): ${pd}${pt} (${tz}).`);
  }
  L.push(hi ? `${placeName} के लिए मन्त्र संग्रह की गणना। स्थानीय पंचांगों में एक दिन का अन्तर हो सकता है${stop}`
    : `Calculated for ${placeName} by Mantra Sangraha. Local almanacs can differ by a day${stop}`);
  return L;
}
export function tithiOf(e, hi) {
  const ts = e.group === "festivals" ? null : GROUPS[e.group] && GROUPS[e.group].ts;
  let n = null;
  if (ts) n = ts.length === 1 ? ts[0] : ts[e.p === "K" ? 1 : 0];
  else if (e.start) n = P.tithiAt((e.start + e.end) / 2);
  if (!n) return "";
  const t = P.tithiName(n);
  return hi ? t.hi : t.en;
}

/* ---------- RFC 5545 ---------- */
export const icsText = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const enc = new TextEncoder();
// fold a content line at 75 octets, never inside a UTF-8 sequence; continuation lines start with one space
export function fold(line) {
  if (enc.encode(line).length <= 75) return line;
  const out = []; let cur = "", n = 0, max = 75;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (n + b > max) { out.push(cur); cur = " "; n = 1; max = 75; }
    cur += ch; n += b;
  }
  out.push(cur);
  return out.join("\r\n");
}
const stamp = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const dateVal = (y, m, d) => `${y}${pad(m)}${pad(d)}`;
const nextDate = (y, m, d) => { const n = new Date(Date.UTC(y, m - 1, d) + DAY); return dateVal(n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate()); };

export function buildICS({ list, pl, placeName, hi, slug, lang, now, feedUrl, groups }) {
  const calName = hi ? `मन्त्र संग्रह · ${placeName}` : `Mantra Sangraha · ${placeName}`;
  const desc = hi ? `${groups.map((g) => GROUPS[g].hi).join(", ")}: ${placeName} के लिए तिथियाँ। ${SITE}/reminders/`
    : `${groups.map((g) => GROUPS[g].en).join(", ")}: dates for ${placeName}. ${SITE}/reminders/`;
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AmoebaX//Mantra Sangraha//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    `NAME:${icsText(calName)}`, `X-WR-CALNAME:${icsText(calName)}`, `DESCRIPTION:${icsText(desc)}`, `X-WR-CALDESC:${icsText(desc)}`,
    "REFRESH-INTERVAL;VALUE=DURATION:PT12H", "X-PUBLISHED-TTL:PT12H", `SOURCE;VALUE=URI:${feedUrl}`, `URL;VALUE=URI:${SITE}/reminders/`];
  const seen = new Set();
  for (const e of list) {
    const day = dateVal(e.y, e.m, e.d);
    let uid = `${e.id}-${day}-${slug}-${lang}@mantra.amoebax.in`;
    if (seen.has(uid)) continue; seen.add(uid);
    const link = SITE + e.href;
    const text = details(e, pl, placeName, hi).concat(link).join("\n");
    L.push("BEGIN:VEVENT", `UID:${uid}`, `DTSTAMP:${stamp(now)}`, `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${nextDate(e.y, e.m, e.d)}`,
      `SUMMARY:${icsText(summary(e, hi))}`, `DESCRIPTION:${icsText(text)}`, `URL;VALUE=URI:${link}`,
      `CATEGORIES:${icsText(GROUPS[e.group][hi ? "hi" : "en"])}`, "TRANSP:TRANSPARENT", "CLASS:PUBLIC", "END:VEVENT");
  }
  L.push("END:VCALENDAR");
  return L.map(fold).join("\r\n") + "\r\n";
}

/* ---------- the route ---------- */
export function parseQuery(url) {
  const lang = url.searchParams.get("lang") === "hi" ? "hi" : "en";
  const raw = (url.searchParams.get("ev") || "").toLowerCase().split(",").map((s) => s.trim()).filter((g) => Object.prototype.hasOwnProperty.call(GROUPS, g));
  const groups = raw.length ? Object.keys(GROUPS).filter((g) => raw.includes(g)) : DEFAULT_GROUPS.slice();
  return { lang, groups, name: cleanName(url.searchParams.get("name")) };
}
export function feedWindow(pl, now) {
  const l = P.local(pl, now), today = Date.UTC(l.y, l.m - 1, l.d);
  return { from: today - 31 * DAY, to: today + 396 * DAY };       // about 14 months: one back, thirteen ahead
}

export async function cal(req, env, ctx, url) {
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
  const m = /^\/cal\/([^/]+)\.(ics|json)$/.exec(url.pathname);
  const pp = m && parsePlace(m[1]);
  if (!pp) return new Response("Unknown place. Use /cal/delhi.ics or /cal/28.6,77.2,Asia~Kolkata.ics\n", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
  const fmt = m[2], q = parseQuery(url);
  const qs = `lang=${q.lang}&ev=${q.groups.join(",")}${q.name ? "&name=" + encodeURIComponent(q.name) : ""}`;
  const origin = /^(localhost|127\.0\.0\.1)$/.test(url.hostname) ? url.origin : `https://${url.host}`;
  const canon = `${origin}/cal/${pp.key}.${fmt}?${fmt === "json" ? qs.replace(/^lang=\w+&/, "") : qs}`;
  const cache = caches.default, ck = new Request(canon);
  let res = await cache.match(ck);
  if (!res) {
    const now = Date.now(), pl = pp.place, w = feedWindow(pl, now);
    if (fmt === "json") { w.from += 30 * DAY; w.to = w.from + 120 * DAY; }   // the reminders page shows only what comes next
    const list = events(pl, w.from, w.to, q.groups);
    let body, type;
    if (fmt === "json") {
      // for the reminders page: both languages, the next events first
      const en = q.name || pl.en || coordName(pl, false), hi = q.name || pl.hi || coordName(pl, true);
      body = JSON.stringify({ place: { en, hi, tz: pl.tz }, events: list.map((e) => ({ g: e.group, id: e.id, y: e.y, m: e.m, d: e.d, en: summary(e, false), hi: summary(e, true), href: e.href, start: e.start || null, end: e.end || null })) });
      type = "application/json; charset=utf-8";
    } else {
      const hi = q.lang === "hi", placeName = q.name || (hi ? pl.hi : pl.en) || coordName(pl, hi);
      body = buildICS({ list, pl, placeName, hi, slug: pp.slug, lang: q.lang, now, feedUrl: canon, groups: q.groups });
      type = "text/calendar; charset=utf-8";
    }
    res = new Response(body, { headers: { "content-type": type, "cache-control": `public, max-age=${CACHE_S}`, "x-robots-tag": "noindex",
      ...(fmt === "ics" ? { "content-disposition": `inline; filename="mantra-sangraha-${pp.slug}.ics"` } : {}) } });
    ctx.waitUntil(cache.put(ck, res.clone()));
  }
  const headers = new Headers(res.headers);
  headers.set("cache-control", "public, max-age=21600");              // calendar apps may ask again after 6 hours
  return new Response(req.method === "HEAD" ? null : res.body, { status: 200, headers });
}
