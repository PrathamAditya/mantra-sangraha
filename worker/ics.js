// Calendar files (RFC 5545) made from the compact event data the build writes to public/cal/data/ (pages/reminders.mjs).
// No astronomy here: the build has already worked out every date and time, and stored the times as minutes after local
// midnight at the city, so this file only looks up names and joins strings.
//
// public/cal/data/names.json: { v, masa:[[en,hi]], tithi:[[en,hi]] (1..30), rashi:[[roman,hi]], names:[[en,hi]], ids:[id] }
// public/cal/data/<city>.json: { v, k, en, hi, tz, z:[zone labels], stamp:"YYYYMMDD", base:"YYYY-MM-DD", ev:[event] }
// event = [day, g, name, id, n, mc, s, e, ps, pe]
//   day  days after base (the civil date at the city)        g    kind index (GROUP_KEYS) + 10 x zone-label index
//   name index into names.names                              id   index into names.ids, or -1 for the kind's own id
//   n    tithi 1..30, or 0 for a moment (sankranti)          mc   lunar month index + 12 if adhika, or -1
//   s, e tithi start and end, or the sankranti moment and sign, in minutes after local midnight of the event's date
//   ps, pe  parana (breaking an Ekadashi fast), in minutes after the same midnight (present only for Ekadashi)
export const GROUP_KEYS = ["festivals", "ekadashi", "purnima", "amavasya", "pradosh", "sankashti", "chaturthi", "shivratri", "sankranti"];
export const GROUPS = {
  festivals: { en: "Festivals", hi: "पर्व-त्योहार" },
  ekadashi: { id: "ekadashi", en: "Ekadashi", hi: "एकादशी" },
  purnima: { id: "purnima", en: "Purnima", hi: "पूर्णिमा" },
  amavasya: { id: "amavasya", en: "Amavasya", hi: "अमावस्या" },
  pradosh: { id: "pradosh", en: "Pradosh", hi: "प्रदोष" },
  sankashti: { id: "sankashti", en: "Sankashti Chaturthi", hi: "संकष्टी चतुर्थी" },
  chaturthi: { id: "vinayaka-chaturthi", en: "Vinayaka Chaturthi", hi: "विनायक चतुर्थी" },
  shivratri: { id: "masik-shivratri", en: "Masik Shivratri", hi: "मासिक शिवरात्रि" },
  sankranti: { id: "sankranti", en: "Sankranti", hi: "संक्रान्ति" }
};
export const VARIANTS = { main: ["festivals", "ekadashi", "purnima", "amavasya"], all: GROUP_KEYS.slice() };
for (const g of GROUP_KEYS) VARIANTS[g] = [g];
const SITE = "https://mantra.amoebax.in";
const DAY = 864e5;
const WD = [["Sun", "रवि"], ["Mon", "सोम"], ["Tue", "मंगल"], ["Wed", "बुध"], ["Thu", "गुरु"], ["Fri", "शुक्र"], ["Sat", "शनि"]];
const MON = [["Jan", "जनवरी"], ["Feb", "फ़रवरी"], ["Mar", "मार्च"], ["Apr", "अप्रैल"], ["May", "मई"], ["Jun", "जून"], ["Jul", "जुलाई"], ["Aug", "अगस्त"], ["Sep", "सितम्बर"], ["Oct", "अक्टूबर"], ["Nov", "नवम्बर"], ["Dec", "दिसम्बर"]];
const DIG = "०१२३४५६७८९";
const devNum = (s) => { s = String(s); let o = ""; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i) - 48; o += c >= 0 && c <= 9 ? DIG[c] : s[i]; } return o; };
const pad = (n) => (n < 10 ? "0" + n : String(n));

/* ---------- dates: a civil date is a day number (days since 1970-01-01), times are minutes after its midnight ----------
   The strings are kept in the isolate (a few thousand at most), which keeps a large Hindi calendar to a few milliseconds. */
const memo = new Map();
const civil = (dn) => { const t = new Date(dn * DAY); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), wd: t.getUTCDay() }; };
function fmtDay(dn, hi) {
  const k = hi ? -1 - dn * 2 : -2 - dn * 2;
  let v = memo.get(k);
  if (v === undefined) { const c = civil(dn); v = hi ? `${WD[c.wd][1]} ${devNum(c.d)} ${MON[c.m - 1][1]}` : `${WD[c.wd][0]} ${c.d} ${MON[c.m - 1][0]}`; memo.set(k, v); }
  return v;
}
function fmtTime(min, hi) {
  const k = 1e7 + min * 2 + (hi ? 1 : 0);
  let v = memo.get(k);
  if (v === undefined) { const h = Math.floor(min / 60), mi = min % 60; v = hi ? devNum(`${pad(h)}:${pad(mi)}`) : `${h % 12 || 12}:${pad(mi)} ${h < 12 ? "am" : "pm"}`; memo.set(k, v); }
  return v;
}
// a moment given as minutes after the midnight of day dn (may be negative or past 1440)
const fmtDT = (dn, min, hi) => { const dd = Math.floor(min / 1440); return `${fmtDay(dn + dd, hi)}, ${fmtTime(min - dd * 1440, hi)}`; };
function dateVal(dn) {
  const k = 2e7 + dn;
  let v = memo.get(k);
  if (v === undefined) { const c = civil(dn); v = `${c.y}${pad(c.m)}${pad(c.d)}`; memo.set(k, v); }
  return v;
}

/* ---------- one event, from the compact form ---------- */
export function decode(city, N) {
  const base = Math.round(Date.UTC(+city.base.slice(0, 4), +city.base.slice(5, 7) - 1, +city.base.slice(8, 10)) / DAY);
  return city.ev.map((a) => {
    const g = GROUP_KEYS[a[1] % 10], z = Math.floor(a[1] / 10), nm = N.names[a[2]] || ["", ""];
    const id = a[3] >= 0 ? N.ids[a[3]] : GROUPS[g].id;
    const e = { dn: base + a[0], group: g, id, en: nm[0], hi: nm[1], n: a[4], z };
    if (a[5] >= 0) { e.masa = a[5] % 12; e.adhika = a[5] >= 12; }
    if (a[4] > 0) { e.s = a[6]; e.e = a[7]; } else if (a[6] != null) { e.ms = a[6]; e.sign = a[7]; }
    if (a[8] != null) { e.ps = a[8]; e.pe = a[9]; }
    e.href = g === "festivals" ? `/festivals/#${id}` : g === "sankranti" ? "/panchang/" : `/vrat/#${id}`;
    return e;
  });
}

/* ---------- the words ---------- */
function details(e, city, N, hi) {
  const L = [], tz = city.tz === "Asia/Kolkata" ? (hi ? "भारतीय समय" : "IST") : hi ? "स्थानीय समय" : city.z[e.z] || city.tz;
  const masa = e.masa == null ? "" : (e.adhika ? (hi ? "अधिक " : "Adhika ") : "") + N.masa[e.masa][hi ? 1 : 0];
  if (e.ms != null) {
    const r = N.rashi[e.sign] || ["", ""];
    if (e.group === "festivals" && ["makar-sankranti", "pongal", "puthandu", "baisakhi"].includes(e.id))   // these move to the next day when the Sun enters after sunset (panchang.js)
      L.push(hi ? `सूर्य का ${r[1]} राशि (निरयण) में प्रवेश: ${fmtDT(e.dn, e.ms, true)} (${tz})। सूर्यास्त के बाद हो तो पर्व अगले दिन होता है।`
        : `The Sun enters sidereal ${r[0]} on ${fmtDT(e.dn, e.ms, false)} (${tz}). If that is after sunset, the festival is kept the next day.`);
    else L.push(hi ? `सूर्य का ${r[1]} राशि (निरयण) में प्रवेश: ${fmtDT(e.dn, e.ms, true)} (${tz})।` : `The Sun enters sidereal ${r[0]} on ${fmtDT(e.dn, e.ms, false)} (${tz}).`);
  } else if (e.n > 0) {
    const t = N.tithi[e.n] || ["", ""], tn = t[hi ? 1 : 0], paksha = e.n <= 15 ? (hi ? "शुक्ल" : "Shukla") : hi ? "कृष्ण" : "Krishna";
    // festivals: "Margashirsha Shukla Ekadashi tithi"; full and new moon: "Margashirsha Purnima tithi"; other vratas: "Ekadashi tithi"
    const tname = e.group === "festivals" ? [masa, paksha, tn].filter(Boolean).join(" ")
      : e.group === "purnima" || e.group === "amavasya" ? [masa, tn].filter(Boolean).join(" ") : tn;
    L.push(hi ? `${tname} तिथि: ${fmtDT(e.dn, e.s, true)} से ${fmtDT(e.dn, e.e, true)} तक (${tz})।` : `${tname} tithi: ${fmtDT(e.dn, e.s, false)} to ${fmtDT(e.dn, e.e, false)} (${tz}).`);
    if (e.group !== "festivals" && e.group !== "purnima" && e.group !== "amavasya" && masa)
      L.push(hi ? `${masa} मास, ${paksha} पक्ष।` : `${masa} month, ${paksha} paksha.`);
  }
  if (e.ps != null) {
    const dd = Math.floor(e.ps / 1440);
    L.push(hi ? `पारण: ${fmtDay(e.dn + dd, true)}, ${fmtTime(e.ps - dd * 1440, true)} से ${fmtTime(e.pe - dd * 1440, true)} तक (${tz})।`
      : `Parana (breaking the fast): ${fmtDay(e.dn + dd, false)}, ${fmtTime(e.ps - dd * 1440, false)} to ${fmtTime(e.pe - dd * 1440, false)} (${tz}).`);
  }
  return L;
}

/* ---------- RFC 5545 ---------- */
const icsText = (s) => String(s).replaceAll("\\", "\\\\").replaceAll(";", "\\;").replaceAll(",", "\\,").replaceAll("\n", "\\n");
// fold at 75 octets, never inside a UTF-8 sequence; continuation lines start with one space
const NON_ASCII = /[^\x00-\x7f]/;
function fold(line) {
  if (line.length <= 25) return line;                                   // 25 characters are at most 75 octets
  if (!NON_ASCII.test(line)) {                                          // one octet per character: cut every 75, then 74
    if (line.length <= 75) return line;
    const parts = [line.slice(0, 75)];
    for (let i = 75; i < line.length; i += 74) parts.push(line.slice(i, i + 74));
    return parts.join("\r\n ");
  }
  const parts = []; let start = 0, cur = 0;
  for (let i = 0; i < line.length; i++) {
    const c = line.charCodeAt(i), b = c < 0x80 ? 1 : c < 0x800 ? 2 : 3;   // the text here has no characters outside the BMP
    if (cur + b > 75) { parts.push(line.slice(start, i)); start = i; cur = 1; }
    cur += b;
  }
  if (!parts.length) return line;
  parts.push(line.slice(start));
  return parts.join("\r\n ");
}
// UIDs depend only on the kind of day, its date, the city and the language, so a rebuilt calendar updates events in place;
// DTSTAMP is the build month, so the output for a URL does not change from day to day.
export function buildICS({ city, N, lang, groups, url }) {
  const hi = lang === "hi", placeName = hi ? city.hi : city.en;
  const calName = hi ? `मन्त्र संग्रह · ${placeName}` : `Mantra Sangraha · ${placeName}`;
  const kinds = groups.map((g) => GROUPS[g][hi ? "hi" : "en"]).join(", ");
  const desc = hi ? `${kinds}: ${placeName} के लिए मन्त्र संग्रह की गणना। स्थानीय पंचांगों में एक दिन का अन्तर हो सकता है। ${SITE}/reminders/`
    : `${kinds}, calculated for ${placeName} by Mantra Sangraha. Local almanacs can differ by a day. ${SITE}/reminders/`;
  const stamp = `DTSTAMP:${city.stamp}T000000Z`, want = new Set(groups);
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AmoebaX//Mantra Sangraha//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    `NAME:${icsText(calName)}`, `X-WR-CALNAME:${icsText(calName)}`, `DESCRIPTION:${icsText(desc)}`, `X-WR-CALDESC:${icsText(desc)}`,
    "REFRESH-INTERVAL;VALUE=DURATION:P1D", "X-PUBLISHED-TTL:P1D", `SOURCE;VALUE=URI:${url}`, `URL;VALUE=URI:${SITE}/reminders/`];
  const seen = new Set();
  for (const e of decode(city, N)) {
    if (!want.has(e.group) && !(e.id === "makar-sankranti" && want.has("sankranti"))) continue;   // Makar Sankranti is a sankranti too
    const day = dateVal(e.dn), uid = `${e.id}-${day}-${city.k}-${lang}@mantra.amoebax.in`;
    if (seen.has(uid)) continue; seen.add(uid);
    const text = details(e, city, N, hi).concat(SITE + e.href).join("\n");
    L.push("BEGIN:VEVENT", `UID:${uid}`, stamp, `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${dateVal(e.dn + 1)}`,
      `SUMMARY:${icsText(hi ? e.hi : e.en)}`, `DESCRIPTION:${icsText(text)}`, "TRANSP:TRANSPARENT", "END:VEVENT");
  }
  L.push("END:VCALENDAR");
  return L.map(fold).join("\r\n") + "\r\n";
}

/* ---------- the route: /cal/<city>-<lang>-<variant>.ics and /cal/<city>.ics?lang=en|hi&ev=kind,kind ---------- */
let names = null;                                  // names.json of the current build, kept in the isolate
async function loadJSON(env, url, path) {
  const r = await env.ASSETS.fetch(new Request(new URL(path, url), { method: "GET" }));
  return r.ok ? r.json() : null;
}
export function parseCal(url) {
  const m = /^\/cal\/([a-z0-9]+)(?:-(en|hi)-([a-z]+))?\.ics$/.exec(url.pathname);
  if (!m) return null;
  let lang = m[2], groups;
  if (m[3]) { groups = VARIANTS[m[3]]; if (!groups) return null; }
  else {
    lang = url.searchParams.get("lang") === "hi" ? "hi" : "en";
    const ev = (url.searchParams.get("ev") || "").toLowerCase().split(",");
    groups = GROUP_KEYS.filter((g) => ev.includes(g));
    if (!groups.length) groups = VARIANTS.main;
  }
  return { city: m[1], lang, groups };
}
export async function cal(req, env, ctx, url) {
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
  const q = parseCal(url);
  const notFound = () => new Response("No such calendar. See https://mantra.amoebax.in/reminders/\n", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
  if (!q) return notFound();
  // one cache entry per city, language and set of kinds, whichever URL form asked for it
  const origin = /^(localhost|127\.0\.0\.1)$/.test(url.hostname) ? url.origin : `https://${url.host}`;
  const canon = `${origin}/cal/${q.city}.ics?lang=${q.lang}&ev=${q.groups.join(",")}`;
  const cache = typeof caches !== "undefined" ? caches.default : null, ck = new Request(canon);
  let res = cache && (await cache.match(ck));
  if (!res) {
    const city = await loadJSON(env, url, `/cal/data/${q.city}.json`);
    if (!city) return notFound();
    if (!names || names.v !== city.v) names = await loadJSON(env, url, `/cal/data/names.json?v=${city.v}`);
    if (!names || names.v !== city.v) return new Response("Calendar data is being updated. Please try again shortly.\n", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "retry-after": "60" } });
    const body = buildICS({ city, N: names, lang: q.lang, groups: q.groups, url: canon });
    res = new Response(body, { headers: { "content-type": "text/calendar; charset=utf-8", "cache-control": "public, max-age=43200", "x-robots-tag": "noindex",
      etag: `"${city.v}-${q.lang}-${q.groups.map((g) => GROUP_KEYS.indexOf(g)).join("")}"`, "content-disposition": `inline; filename="mantra-sangraha-${q.city}-${q.lang}.ics"` } });
    if (cache) ctx.waitUntil(cache.put(ck, res.clone()));
  }
  const etag = res.headers.get("etag"), headers = new Headers(res.headers);
  headers.set("cache-control", "public, max-age=21600");              // calendar apps may ask again after 6 hours
  if (etag && req.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
  return new Response(req.method === "HEAD" ? null : res.body, { status: 200, headers });
}
