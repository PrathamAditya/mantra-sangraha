// The site's own calendar engine, run inside the Worker for the calendar feed (/cal/) and push reminders.
// assets/vendor/astronomy.min.js, assets/kundli.js and assets/panchang.js are browser scripts that also run without a
// window: they put Astronomy, Kundli and Panchang on globalThis. Wrangler (esbuild) bundles them into the Worker.
// src/library.js gives the festival names (it writes to `window`, so ./global-window.js must be imported first).
import "./global-window.js";
import * as AstronomyLib from "../assets/vendor/astronomy.min.js";   // compiled TypeScript (__esModule), so no default export
import "../assets/kundli.js";
import "../assets/panchang.js";
import "../src/library.js";

if (!globalThis.Astronomy) globalThis.Astronomy = AstronomyLib.MoonPhase ? AstronomyLib : AstronomyLib.default;
export const P = globalThis.Panchang;
const K = globalThis.Kundli, A = globalThis.Astronomy;
const DAY = 864e5;

/* ---------- event groups (the ?ev= values and the push choices) ---------- */
// id: the anchor on /vrat/ (contract in the redesign brief); ts: tithi numbers 1..30
export const GROUPS = {
  festivals: { en: "Festivals", hi: "पर्व-त्योहार" },
  ekadashi: { id: "ekadashi", ts: [11, 26], en: "Ekadashi", hi: "एकादशी" },
  purnima: { id: "purnima", ts: [15], en: "Purnima", hi: "पूर्णिमा" },
  amavasya: { id: "amavasya", ts: [30], en: "Amavasya", hi: "अमावस्या" },
  pradosh: { id: "pradosh", ts: [13, 28], en: "Pradosh", hi: "प्रदोष" },
  sankashti: { id: "sankashti", ts: [19], en: "Sankashti Chaturthi", hi: "संकष्टी चतुर्थी" },
  chaturthi: { id: "vinayaka-chaturthi", ts: [4], en: "Vinayaka Chaturthi", hi: "विनायक चतुर्थी" },
  shivratri: { id: "masik-shivratri", ts: [29], en: "Masik Shivratri", hi: "मासिक शिवरात्रि" },
  sankranti: { en: "Sankranti", hi: "संक्रान्ति" }
};
export const DEFAULT_GROUPS = ["festivals", "ekadashi", "purnima", "amavasya"];
const GROUP_OF_ID = Object.fromEntries(Object.entries(GROUPS).filter(([, g]) => g.id).map(([k, g]) => [g.id, k]));

const FEST_NAME = Object.fromEntries((globalThis.FESTIVALS || []).map((f) => [f.id, f.t]));
const titleCase = (id) => id.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/* ---------- places ---------- */
// A place is a key of Panchang.PLACES or { lat, lon, tz, en, hi }.
export function placeOf(key) { return typeof key === "string" ? P.PLACES[key] : key; }

/* ======================================================================================================
   Events between two instants: [{ group, id, kind, y, m, d, en, hi, href, start, end, masa, p, parana, ms, until }]
   - With Panchang.events (being added by the panchang agent) the engine's own list is used, and its Ekadashi names.
   - Until then, `fallback` below builds the same list from festivals() and the monthly vrata rules of panchang.js.
   Switching is automatic; to force one source, change the next line.
   ====================================================================================================== */
const SOURCE = () => (typeof P.events === "function" ? "engine" : "fallback");

export function events(place, fromMs, toMs, groups = Object.keys(GROUPS)) {
  const pl = placeOf(place), want = new Set(groups);
  let out = [];
  if (SOURCE() === "engine") {
    out = P.events(pl, fromMs, toMs).map((e) => normalize(pl, e)).filter(Boolean);
    // groups the engine does not cover yet are filled in from the fallback
    const have = new Set(out.map((e) => e.group)), missing = [...want].filter((g) => !have.has(g));
    if (missing.length) out = out.concat(fallback(pl, fromMs, toMs, missing));
  } else out = fallback(pl, fromMs, toMs, [...want]);
  out = out.filter((e) => want.has(e.group));
  // Makar Sankranti is both a festival and a sankranti: keep the festival
  const fest = new Set(out.filter((e) => e.id === "makar-sankranti").map((e) => key(e)));
  out = out.filter((e) => !(e.group === "sankranti" && e.sign === 9 && fest.has(key(e))));
  return out.sort((a, b) => key(a) - key(b) || order(a) - order(b));
}
const key = (e) => Date.UTC(e.y, e.m - 1, e.d);
const order = (e) => Object.keys(GROUPS).indexOf(e.group);

// one event from Panchang.events -> the shape used here (adds the tithi window when the engine does not give it)
function normalize(pl, e) {
  const group = e.kind === "festival" ? "festivals" : e.kind === "sankranti" ? "sankranti" : GROUP_OF_ID[e.id];
  if (!group) return null;
  const x = { ...e, group, href: e.href || hrefOf(group, e.id) };
  // sankrantis (and Makar Sankranti among the festivals): the moment the Sun enters the sign, and which sign
  const fr = P.FEST[e.id];
  if ((group === "sankranti" && (x.sign == null || x.ms == null)) || (fr && fr.sankranti !== undefined && x.ms == null)) {
    const t = Date.UTC(e.y, e.m - 1, e.d), s = sankrantis(pl, t - 2 * DAY, t + DAY).find((z) => Math.abs(Date.UTC(z.y, z.m - 1, z.d) - t) < DAY);
    if (s) { x.ms = s.ms; x.sign = s.sign; } else if (group === "sankranti") return null;
    return x;
  }
  if (group !== "sankranti" && (x.start == null || x.end == null)) {
    const n = group === "festivals" ? festTithi(e.id) : null, ts = n ? [n] : GROUPS[group].ts || [];
    const w = ts.length ? windowFor(pl, x, ts) : null;
    if (w) { x.start = w.start; x.end = w.end; }
  }
  return x;
}
const hrefOf = (group, id) => group === "festivals" ? `/festivals/#${id}` : group === "sankranti" ? "/panchang/" : `/vrat/#${id}`;
function festTithi(id) { const r = P.FEST[id]; return r && r.t ? (r.p === "S" ? r.t : 15 + r.t) : null; }
// the span of one of the tithis `ts` that touches the civil day of event e
function windowFor(pl, e, ts) {
  const s = P.sun(pl, e.y, e.m, e.d), base = s.sr || localMidnight(pl, e.y, e.m, e.d) + DAY / 4;
  for (const off of [0, 0.25, 0.5, 0.75, -0.25, 1]) {
    const t = base + off * DAY;
    if (ts.includes(P.tithiAt(t))) { const sp = P.tithiSpan(t); return { start: sp.start, end: sp.end }; }
  }
  return null;
}

/* ---------- fallback: festivals() + the vrata rules of assets/panchang.js ---------- */
// The monthly vratas use panchang.js VRATA (tithi + the moment it must hold). Vinayaka Chaturthi and Masik Shivratri are
// not in VRATA yet; they use the moments panchang.js uses for Ganesh Chaturthi (madhyahna) and Maha Shivratri (nishita).
const RULE = { chaturthi: "madhyahna", shivratri: "nishita" };
function fallback(pl, fromMs, toMs, groups) {
  const out = [], want = new Set(groups);
  if (want.has("festivals")) {
    for (const f of P.festivals(pl, fromMs, toMs)) {
      const nm = FEST_NAME[f.id] || { en: titleCase(f.id), hi: titleCase(f.id) };
      const e = { group: "festivals", kind: "festival", id: f.id, y: f.y, m: f.m, d: f.d, en: nm.en, hi: nm.hi, href: hrefOf("festivals", f.id) };
      if (f.start) { e.start = f.start; e.end = f.endMs; e.masa = f.masa; e.p = f.p; }
      if (f.sankranti) e.ms = f.ms;
      if (f.monthSpan) e.until = f.end;
      if (f.dahan) e.dahan = f.dahan;
      if (f.alt) e.alt = f.alt;
      out.push(e);
    }
  }
  const vr = groups.filter((g) => GROUPS[g].ts);
  if (vr.length) out.push(...vrata(pl, fromMs, toMs, vr));
  if (want.has("sankranti")) out.push(...sankrantis(pl, fromMs, toMs));
  const f = P.local(pl, fromMs), fromKey = Date.UTC(f.y, f.m - 1, f.d);
  return out.filter((e) => key(e) >= fromKey && key(e) <= toMs);
}

// Walk the tithis once, jumping straight to the next tithi any wanted vrata needs.
function vrata(pl, fromMs, toMs, groups) {
  const need = new Map();                                  // tithi number -> [group]
  for (const g of groups) for (const n of GROUPS[g].ts) need.set(n, (need.get(n) || []).concat(g));
  const nums = [...need.keys()].sort((a, b) => a - b), out = [];
  const mos = P.months(fromMs - 40 * DAY, toMs + 40 * DAY);
  let t = fromMs - 2 * DAY, guard = 0;
  while (t < toMs + DAY && guard++ < 2000) {
    const cur = P.tithiAt(t);
    let n = nums.find((x) => x > cur) || nums[0];           // the next wanted tithi (wraps after Amavasya)
    if (need.has(cur)) n = cur;
    const start = n === cur ? P.tithiSpan(t).start : phase((n - 1) * 12, t, 31);
    if (!start) break;
    const end = phase(n * 12, start + 60000, 3);
    if (!end) break;
    const sp = { n, start, end };
    for (const g of need.get(n)) {
      const rule = P.VRATA[GROUPS[g].id] ? P.VRATA[GROUPS[g].id].rule : RULE[g];
      const day = dayFor(rule, pl, sp), mo = masaOf(mos, sp);
      out.push({ group: g, kind: "vrat", id: GROUPS[g].id, y: day.y, m: day.m, d: day.d, en: GROUPS[g].en, hi: GROUPS[g].hi,
        href: hrefOf(g, GROUPS[g].id), start, end, masa: mo.masa, adhika: mo.adhika, p: n <= 15 ? "S" : "K" });
    }
    t = end + 60000;
  }
  return out;
}
const phase = (deg, fromMs, days) => { const r = A.SearchMoonPhase(deg % 360, new Date(fromMs), days); return r ? r.date.getTime() : null; };
// lunar month of a tithi span: amanta month for Shukla, the next (purnimanta) month for Krishna, as panchang.js now()
function masaOf(mos, sp) {
  const mid = (sp.start + sp.end) / 2, i = mos.findIndex((M) => mid >= M.s && mid < M.e);
  if (i < 0) return { masa: null, adhika: false };
  const M = sp.n > 15 && mos[i + 1] ? mos[i + 1] : mos[i];
  return { masa: M.idx, adhika: M.adhika };
}

// The twelve sankrantis (Sun entering a sidereal sign, Lahiri), dated like Makar Sankranti in panchang.js:
// the civil day of the moment, or the next day when it comes after sunset.
function sankrantis(pl, fromMs, toMs) {
  const sid = (ms) => K.sidereal("Su", A.MakeTime(new Date(ms))), out = [];
  let t = fromMs - 2 * DAY, a = Math.floor(sid(t) / 30);
  for (; t < toMs + DAY; t += 4 * DAY) {
    const b = Math.floor(sid(t + 4 * DAY) / 30);
    if (b !== a) {
      let lo = t, hi = t + 4 * DAY;
      for (let k = 0; k < 32; k++) { const mid = (lo + hi) / 2; if (Math.floor(sid(mid) / 30) === a) lo = mid; else hi = mid; }
      const ms = (lo + hi) / 2, l = P.local(pl, ms), s = P.sun(pl, l.y, l.m, l.d);
      let day = { y: l.y, m: l.m, d: l.d };
      if (s.ss && ms > s.ss) { const n = new Date(Date.UTC(l.y, l.m - 1, l.d) + DAY); day = { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate() }; }
      const sg = K.SIGNS[b];
      out.push({ group: "sankranti", kind: "sankranti", id: "sankranti-" + sg[1].toLowerCase(), sign: b, ...day, ms,
        en: `${sg[1]} Sankranti`, hi: `${sg[2]} संक्रान्ति`, href: hrefOf("sankranti") });
    }
    a = b;
  }
  return out;
}

/* ---------- copies of two private helpers of assets/panchang.js (refMoment, dayFor), for the fallback only ---------- */
function localMidnight(pl, y, m, d) { const g = Date.UTC(y, m - 1, d); let o = P.offsetMin(pl.tz, g); o = P.offsetMin(pl.tz, g - o * 60000); return g - o * 60000; }
function refMoment(rule, pl, y, m, d) {
  const a = P.sun(pl, y, m, d); if (!a.sr || !a.ss) return null;
  const L = a.ss - a.sr;
  switch (rule) {
    case "sunrise": return a.sr;
    case "purvahna": return a.sr + 0.2 * L;
    case "madhyahna": return a.sr + 0.5 * L;
    case "aparahna": return a.sr + 0.7 * L;
    case "sunset": return a.ss;
    case "pradosh": return a.ss + 36 * 60000;
    case "moonrise": { const r = A.SearchRiseSet(A.Body.Moon, new A.Observer(pl.lat, pl.lon, 0), +1, A.MakeTime(new Date(localMidnight(pl, y, m, d))), 1); return r ? r.date.getTime() : null; }
    case "nishita": { const n = new Date(Date.UTC(y, m - 1, d) + DAY), b = P.sun(pl, n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate()); return b.sr ? (a.ss + b.sr) / 2 : null; }
  }
  return a.sr;
}
function dayFor(rule, pl, span) {
  const s = P.local(pl, span.start);
  let probe = new Date(Date.UTC(s.y, s.m - 1, s.d) - DAY);
  for (let k = 0; k < 4; k++) {
    const y = probe.getUTCFullYear(), m = probe.getUTCMonth() + 1, d = probe.getUTCDate(), r = refMoment(rule, pl, y, m, d);
    const w = rule === "nishita" ? 24 * 60000 : 0;
    if (r && r + w >= span.start && r - w < span.end) return { y, m, d, ref: r, exact: true };
    probe = new Date(probe.getTime() + DAY);
  }
  return { y: s.y, m: s.m, d: s.d, ref: span.start, exact: false };
}

export { localMidnight };
