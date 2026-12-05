/* Calendar logic for reminders, shared by three callers:
   - pages/reminders.mjs at build time (through vm): writes the calendar files public/cal/<place>-<lang>-<variant>.ics
   - assets/reminders.js on /reminders/: the preview, and the notification schedule of a browser that subscribes
   - assets/reminders-sync.js on other pages: renews that schedule once a month
   Needs window.Astronomy, window.Kundli and window.Panchang (assets/vendor/astronomy.min.js, kundli.js, panchang.js), and
   festival names in window.RM_FEST (assets/reminders-names.js, written by the build). The Worker runs none of this. */
(function (G) {
  "use strict";
  const DAY = 864e5, HOUR = 36e5;
  const P = () => G.Panchang, K = () => G.Kundli, A = () => G.Astronomy;
  const SITE = "https://mantra.amoebax.in";

  /* ---------- kinds of day ---------- */
  // id: the anchor on /vrat/ (contract in the redesign brief); ts: tithi numbers 1..30
  const GROUPS = {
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
  const ORDER = Object.keys(GROUPS);
  // the calendar files published for every city: the main days, everything, and single kinds of day
  const VARIANTS = { main: ["festivals", "ekadashi", "purnima", "amavasya"], all: ORDER.slice(),
    festivals: ["festivals"], ekadashi: ["ekadashi"], purnima: ["purnima"], amavasya: ["amavasya"], pradosh: ["pradosh"],
    sankashti: ["sankashti"], chaturthi: ["chaturthi"], shivratri: ["shivratri"], sankranti: ["sankranti"] };
  const GROUP_OF_ID = {}; for (const k of ORDER) if (GROUPS[k].id) GROUP_OF_ID[GROUPS[k].id] = k;
  const titleCase = (id) => id.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const placeOf = (p) => (typeof p === "string" ? P().PLACES[p] : p);
  const key = (e) => Date.UTC(e.y, e.m - 1, e.d);

  /* ======================================================================================================
     Events between two instants: [{ group, id, kind, y, m, d, en, hi, href, start, end, masa, adhika, p, ms, sign, until, ... }]
     With Panchang.events (being added by the panchang agent) the engine's list and its Ekadashi names are used; until then
     `fallback` builds the same list from festivals() and the monthly vrata rules of panchang.js. To force one source,
     change the next line.
     ====================================================================================================== */
  const SOURCE = () => (typeof P().events === "function" ? "engine" : "fallback");

  // every wanted kind of day, not yet de-duplicated (pick() does that per calendar)
  function eventsRaw(place, fromMs, toMs, groups) {
    const pl = placeOf(place), want = groups || ORDER;
    let out;
    if (SOURCE() === "engine") {
      out = P().events(pl, fromMs, toMs).map((e) => normalize(pl, e)).filter(Boolean);
      const have = new Set(out.map((e) => e.group)), missing = want.filter((g) => !have.has(g));   // kinds the engine lacks
      if (missing.length) out = out.concat(fallback(pl, fromMs, toMs, missing));
    } else out = fallback(pl, fromMs, toMs, want);
    return out.filter((e) => want.includes(e.group));
  }
  // one calendar's events: the chosen kinds, sorted; Makar Sankranti counts once (as the festival) when both are chosen
  function pick(list, groups) {
    let out = list.filter((e) => groups.includes(e.group));
    const fest = new Set(out.filter((e) => e.id === "makar-sankranti").map(key));
    out = out.filter((e) => !(e.group === "sankranti" && e.sign === 9 && fest.has(key(e))));
    return out.sort((a, b) => key(a) - key(b) || ORDER.indexOf(a.group) - ORDER.indexOf(b.group));
  }
  const events = (place, fromMs, toMs, groups) => pick(eventsRaw(place, fromMs, toMs, groups || ORDER), groups || ORDER);

  // one event of Panchang.events -> the shape used here (adds the tithi window and sankranti moment when not given)
  function normalize(pl, e) {
    const group = e.kind === "festival" ? "festivals" : e.kind === "sankranti" ? "sankranti" : GROUP_OF_ID[e.id];
    if (!group) return null;
    const x = Object.assign({}, e, { group, href: e.href || hrefOf(group, e.id) });
    // the engine gives masa as {i, en, hi, adhika} and the sankranti sign as rashi; this file works with indexes
    if (e.masa != null && typeof e.masa === "object") { x.masa = e.masa.i; x.adhika = !!e.masa.adhika; }
    if (x.sign == null && e.rashi != null) x.sign = typeof e.rashi === "object" ? e.rashi.i : e.rashi;
    const fr = P().FEST[e.id];
    if ((group === "sankranti" && (x.sign == null || x.ms == null)) || (fr && fr.sankranti !== undefined && x.ms == null)) {
      const t = key(e), s = sankrantis(pl, t - 2 * DAY, t + DAY).find((z) => Math.abs(key(z) - t) < DAY);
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
  const hrefOf = (group, id) => (group === "festivals" ? `/festivals/#${id}` : group === "sankranti" ? "/panchang/" : `/vrat/#${id}`);
  function festTithi(id) { const r = P().FEST[id]; return r && r.t ? (r.p === "S" ? r.t : 15 + r.t) : null; }
  function windowFor(pl, e, ts) {
    const s = P().sun(pl, e.y, e.m, e.d), base = s.sr || localMidnight(pl, e.y, e.m, e.d) + DAY / 4;
    for (const off of [0, 0.25, 0.5, 0.75, -0.25, 1]) {
      const t = base + off * DAY;
      if (ts.includes(P().tithiAt(t))) { const sp = P().tithiSpan(t); return { start: sp.start, end: sp.end }; }
    }
    return null;
  }

  /* ---------- fallback: festivals() + the vrata rules of assets/panchang.js ---------- */
  // The monthly vratas use panchang.js VRATA (tithi + the moment it must hold). Vinayaka Chaturthi and Masik Shivratri are not
  // in VRATA yet; they use the moments panchang.js uses for Ganesh Chaturthi (madhyahna) and Maha Shivratri (nishita).
  const RULE = { chaturthi: "madhyahna", shivratri: "nishita" };
  function fallback(pl, fromMs, toMs, groups) {
    const out = [], names = G.RM_FEST || {};
    if (groups.includes("festivals")) {
      for (const f of P().festivals(pl, fromMs, toMs)) {
        const nm = names[f.id] || { en: titleCase(f.id), hi: titleCase(f.id) };
        const e = { group: "festivals", kind: "festival", id: f.id, y: f.y, m: f.m, d: f.d, en: nm.en, hi: nm.hi, href: hrefOf("festivals", f.id) };
        if (f.start) { e.start = f.start; e.end = f.endMs; e.masa = f.masa; e.p = f.p; }
        if (f.sankranti) { e.ms = f.ms; e.sign = 9; }
        if (f.monthSpan) e.until = f.end;
        if (f.dahan) e.dahan = f.dahan;
        if (f.alt) e.alt = f.alt;
        out.push(e);
      }
    }
    const vr = groups.filter((g) => GROUPS[g].ts);
    if (vr.length) out.push(...vrata(pl, fromMs, toMs, vr));
    if (groups.includes("sankranti")) out.push(...sankrantis(pl, fromMs, toMs));
    const f = P().local(pl, fromMs), fromKey = Date.UTC(f.y, f.m - 1, f.d);
    return out.filter((e) => key(e) >= fromKey && key(e) <= toMs);
  }
  // walk the tithis once, jumping straight to the next tithi a wanted vrata needs (same days as Panchang.nextVrata)
  function vrata(pl, fromMs, toMs, groups) {
    const need = new Map();
    for (const g of groups) for (const n of GROUPS[g].ts) need.set(n, (need.get(n) || []).concat(g));
    const nums = [...need.keys()].sort((a, b) => a - b), out = [];
    const mos = P().months(fromMs - 40 * DAY, toMs + 40 * DAY);
    let t = fromMs - 2 * DAY, guard = 0;
    while (t < toMs + DAY && guard++ < 3000) {
      const cur = P().tithiAt(t);
      let n = nums.find((x) => x > cur) || nums[0];
      if (need.has(cur)) n = cur;
      const start = n === cur ? P().tithiSpan(t).start : phase((n - 1) * 12, t, 31);
      if (!start) break;
      const end = phase(n * 12, start + 60000, 3);
      if (!end) break;
      const sp = { n, start, end }, mo = masaOf(mos, sp);
      for (const g of need.get(n)) {
        const V = P().VRATA[GROUPS[g].id], day = dayFor(V ? V.rule : RULE[g], pl, sp);
        out.push({ group: g, kind: "vrat", id: GROUPS[g].id, y: day.y, m: day.m, d: day.d, en: GROUPS[g].en, hi: GROUPS[g].hi,
          href: hrefOf(g, GROUPS[g].id), start, end, masa: mo.masa, adhika: mo.adhika, p: n <= 15 ? "S" : "K" });
      }
      t = end + 60000;
    }
    return out;
  }
  const phase = (deg, fromMs, days) => { const r = A().SearchMoonPhase(deg % 360, new Date(fromMs), days); return r ? r.date.getTime() : null; };
  function masaOf(mos, sp) {
    const mid = (sp.start + sp.end) / 2, i = mos.findIndex((M) => mid >= M.s && mid < M.e);
    if (i < 0) return { masa: null, adhika: false };
    const M = sp.n > 15 && mos[i + 1] ? mos[i + 1] : mos[i];      // Krishna paksha takes the purnimanta month, as panchang.js now()
    return { masa: M.idx, adhika: M.adhika };
  }
  // the twelve sankrantis (Sun entering a sidereal sign, Lahiri), dated like Makar Sankranti in panchang.js:
  // the civil day of the moment, or the next day when it comes after sunset
  function sankrantis(pl, fromMs, toMs) {
    const sid = (ms) => K().sidereal("Su", A().MakeTime(new Date(ms))), out = [];
    let t = fromMs - 2 * DAY, a = Math.floor(sid(t) / 30);
    for (; t < toMs + DAY; t += 4 * DAY) {
      const b = Math.floor(sid(t + 4 * DAY) / 30);
      if (b !== a) {
        let lo = t, hi = t + 4 * DAY;
        for (let k = 0; k < 32; k++) { const mid = (lo + hi) / 2; if (Math.floor(sid(mid) / 30) === a) lo = mid; else hi = mid; }
        const ms = (lo + hi) / 2, l = P().local(pl, ms), s = P().sun(pl, l.y, l.m, l.d);
        let day = { y: l.y, m: l.m, d: l.d };
        if (s.ss && ms > s.ss) { const n = new Date(Date.UTC(l.y, l.m - 1, l.d) + DAY); day = { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate() }; }
        const sg = K().SIGNS[b];
        out.push(Object.assign({ group: "sankranti", kind: "sankranti", id: "sankranti-" + sg[1].toLowerCase(), sign: b, ms,
          en: `${sg[1]} Sankranti`, hi: `${sg[2]} संक्रान्ति`, href: hrefOf("sankranti") }, day));
      }
      a = b;
    }
    return out;
  }
  // copies of two private helpers of assets/panchang.js (refMoment, dayFor), for the fallback only
  function localMidnight(pl, y, m, d) { const g = Date.UTC(y, m - 1, d); let o = P().offsetMin(pl.tz, g); o = P().offsetMin(pl.tz, g - o * 60000); return g - o * 60000; }
  function refMoment(rule, pl, y, m, d) {
    const a = P().sun(pl, y, m, d); if (!a.sr || !a.ss) return null;
    const L = a.ss - a.sr;
    switch (rule) {
      case "sunrise": return a.sr;
      case "purvahna": return a.sr + 0.2 * L;
      case "madhyahna": return a.sr + 0.5 * L;
      case "aparahna": return a.sr + 0.7 * L;
      case "sunset": return a.ss;
      case "pradosh": return a.ss + 36 * 60000;
      case "moonrise": { const r = A().SearchRiseSet(A().Body.Moon, new (A().Observer)(pl.lat, pl.lon, 0), +1, A().MakeTime(new Date(localMidnight(pl, y, m, d))), 1); return r ? r.date.getTime() : null; }
      case "nishita": { const n = new Date(Date.UTC(y, m - 1, d) + DAY), b = P().sun(pl, n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate()); return b.sr ? (a.ss + b.sr) / 2 : null; }
    }
    return a.sr;
  }
  function dayFor(rule, pl, span) {
    const s = P().local(pl, span.start);
    let probe = new Date(Date.UTC(s.y, s.m - 1, s.d) - DAY);
    for (let k = 0; k < 4; k++) {
      const y = probe.getUTCFullYear(), m = probe.getUTCMonth() + 1, d = probe.getUTCDate(), r = refMoment(rule, pl, y, m, d);
      const w = rule === "nishita" ? 24 * 60000 : 0;
      if (r && r + w >= span.start && r - w < span.end) return { y, m, d, ref: r, exact: true };
      probe = new Date(probe.getTime() + DAY);
    }
    return { y: s.y, m: s.m, d: s.d, ref: span.start, exact: false };
  }

  /* ---------- words ---------- */
  const WD = [["Sun", "रवि"], ["Mon", "सोम"], ["Tue", "मंगल"], ["Wed", "बुध"], ["Thu", "गुरु"], ["Fri", "शुक्र"], ["Sat", "शनि"]];
  const MON = [["Jan", "जनवरी"], ["Feb", "फ़रवरी"], ["Mar", "मार्च"], ["Apr", "अप्रैल"], ["May", "मई"], ["Jun", "जून"], ["Jul", "जुलाई"], ["Aug", "अगस्त"], ["Sep", "सितम्बर"], ["Oct", "अक्टूबर"], ["Nov", "नवम्बर"], ["Dec", "दिसम्बर"]];
  const devNum = (s) => String(s).replace(/\d/g, (d) => "०१२३४५६७८९"[d]);
  const pad = (n) => String(n).padStart(2, "0");
  function fmtDay(y, m, d, hi) { const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); return hi ? `${WD[wd][1]} ${devNum(d)} ${MON[m - 1][1]}` : `${WD[wd][0]} ${d} ${MON[m - 1][0]}`; }
  function fmtTime(pl, ms, hi) { const l = P().local(pl, ms); return hi ? devNum(`${pad(l.h)}:${pad(l.mi)}`) : `${l.h % 12 || 12}:${pad(l.mi)} ${l.h < 12 ? "am" : "pm"}`; }
  const fmtDT = (pl, ms, hi) => { const l = P().local(pl, ms); return `${fmtDay(l.y, l.m, l.d, hi)}, ${fmtTime(pl, ms, hi)}`; };
  // the zone's short name at that moment (so summer time is right): IST, EST, GMT+1 ...
  function tzLabel(pl, hi, ms) {
    if (pl.tz === "Asia/Kolkata") return hi ? "भारतीय समय" : "IST";
    if (hi) return "स्थानीय समय";
    try { return new Intl.DateTimeFormat("en-US", { timeZone: pl.tz, timeZoneName: "short" }).formatToParts(new Date(ms)).find((x) => x.type === "timeZoneName").value.replace(/^GMT\+0$/, "GMT"); }
    catch (e) { return pl.tz; }
  }
  const masaName = (e, hi) => (e.masa == null ? "" : (e.adhika ? (hi ? "अधिक " : "Adhika ") : "") + P().MASA[e.masa][hi ? 1 : 0]);
  // the name: the engine's; full and new moons get their month, as almanacs print them (e.g. Margashirsha Purnima)
  function summary(e, hi) {
    const name = hi ? e.hi : e.en;
    if ((e.group === "purnima" || e.group === "amavasya") && e.masa != null && name === GROUPS[e.group][hi ? "hi" : "en"]) return `${masaName(e, hi)} ${name}`;
    return name;
  }
  function tithiOf(e, hi) {
    const ts = e.group === "festivals" ? null : GROUPS[e.group] && GROUPS[e.group].ts;
    let n = null;
    if (ts) n = ts.length === 1 ? ts[0] : ts[e.p === "K" ? 1 : 0];
    else if (e.start) n = P().tithiAt((e.start + e.end) / 2);
    if (!n) return "";
    const t = P().tithiName(n);
    return hi ? t.hi : t.en;
  }
  // the description of a calendar event (without the link)
  function details(e, pl, hi) {
    const L = [], tz = tzLabel(pl, hi, e.start || e.ms || key(e));
    if (e.group === "sankranti" || (e.ms && !e.start)) {
      const sign = K().SIGNS[e.sign != null ? e.sign : 9];
      L.push(hi ? `सूर्य का ${sign[2]} राशि (निरयण) में प्रवेश: ${fmtDT(pl, e.ms, true)} (${tz})। सूर्यास्त के बाद हो तो अगला दिन दिया गया है।`
        : `The Sun enters sidereal ${sign[1]} on ${fmtDT(pl, e.ms, false)} (${tz}). If that is after sunset, the next day is given.`);
    } else if (e.start && e.end) {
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
    return L;
  }

  /* ---------- calendar files (RFC 5545) ---------- */
  const icsText = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  const utf8len = (ch) => { const c = ch.codePointAt(0); return c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4; };
  // fold a content line at 75 octets, never inside a UTF-8 sequence; continuation lines start with one space
  function fold(line) {
    let n = 0; for (const ch of line) n += utf8len(ch);
    if (n <= 75) return line;
    const out = []; let cur = ""; n = 0;
    for (const ch of line) {
      const b = utf8len(ch);
      if (n + b > 75) { out.push(cur); cur = " "; n = 1; }
      cur += ch; n += b;
    }
    out.push(cur);
    return out.join("\r\n");
  }
  const stamp = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const dateVal = (y, m, d) => `${y}${pad(m)}${pad(d)}`;
  const nextDate = (y, m, d) => { const n = new Date(Date.UTC(y, m - 1, d) + DAY); return dateVal(n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate()); };
  // UIDs depend only on the kind of day, its date, the city and the language, so a rebuilt file updates events in place
  function buildICS({ list, pl, placeKey, placeName, lang, variant, groups, now, url }) {
    const hi = lang === "hi";
    const calName = hi ? `मन्त्र संग्रह · ${placeName}` : `Mantra Sangraha · ${placeName}`;
    const desc = hi ? `${groups.map((g) => GROUPS[g].hi).join(", ")}: ${placeName} के लिए मन्त्र संग्रह की गणना। स्थानीय पंचांगों में एक दिन का अन्तर हो सकता है। ${SITE}/reminders/`
      : `${groups.map((g) => GROUPS[g].en).join(", ")}, calculated for ${placeName} by Mantra Sangraha. Local almanacs can differ by a day. ${SITE}/reminders/`;
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AmoebaX//Mantra Sangraha//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      `NAME:${icsText(calName)}`, `X-WR-CALNAME:${icsText(calName)}`, `DESCRIPTION:${icsText(desc)}`, `X-WR-CALDESC:${icsText(desc)}`,
      "REFRESH-INTERVAL;VALUE=DURATION:P1D", "X-PUBLISHED-TTL:P1D", `SOURCE;VALUE=URI:${url}`, `URL;VALUE=URI:${SITE}/reminders/`];
    const seen = new Set();
    for (const e of list) {
      const day = dateVal(e.y, e.m, e.d), uid = `${e.id}-${day}-${placeKey}-${lang}@mantra.amoebax.in`;
      if (seen.has(uid)) continue; seen.add(uid);
      const text = details(e, pl, hi).concat(SITE + e.href).join("\n");
      L.push("BEGIN:VEVENT", `UID:${uid}`, `DTSTAMP:${stamp(now)}`, `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${nextDate(e.y, e.m, e.d)}`,
        `SUMMARY:${icsText(summary(e, hi))}`, `DESCRIPTION:${icsText(text)}`, "TRANSP:TRANSPARENT", "END:VEVENT");
    }
    L.push("END:VCALENDAR");
    return L.map(fold).join("\r\n") + "\r\n";
  }
  const feedPath = (placeKey, lang, variant) => `/cal/${placeKey}-${lang}-${variant}.ics`;
  // the published city nearest to a point (great-circle distance), for the calendar files
  function nearest(lat, lon) {
    const R = Math.PI / 180;
    let best = null, dist = Infinity;
    for (const [k, p] of Object.entries(P().PLACES)) {
      const a = Math.sin((p.lat - lat) * R / 2) ** 2 + Math.cos(lat * R) * Math.cos(p.lat * R) * Math.sin((p.lon - lon) * R / 2) ** 2;
      const km = 12742 * Math.asin(Math.min(1, Math.sqrt(a)));
      if (km < dist) { dist = km; best = k; }
    }
    return { key: best, km: Math.round(dist) };
  }

  /* ---------- notification schedule (worked out in the browser; the Worker only stores and sends it) ---------- */
  const at = (tz, y, m, d, hm) => {
    const [h, mi] = hm.split(":").map(Number), g = Date.UTC(y, m - 1, d, h, mi);
    let o = P().offsetMin(tz, g); o = P().offsetMin(tz, g - o * 60000); return g - o * 60000;
  };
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
      const sign = K().SIGNS[s.sign != null ? s.sign : 9];
      body = hi ? `सूर्य का ${sign[2]} राशि में प्रवेश: ${fmtDT(pl, s.ms, true)}।` : `The Sun enters ${sign[1]}: ${fmtDT(pl, s.ms, false)}.`;
    }
    return { title, body, url: list[0].href, tag: `rm-${ymd}-${today ? "d" : "e"}` };
  }
  const RENEW = (hi) => hi
    ? { title: "सूचनाएँ जारी रखें", body: "मन्त्र संग्रह की सूचनाएँ दो सप्ताह में रुक जाएँगी। इन्हें जारी रखने के लिए साइट एक बार खोलें।", url: "/reminders/", tag: "rm-renew" }
    : { title: "Keep your reminders going", body: "Reminders from Mantra Sangraha stop in two weeks. Open the site once to keep them going.", url: "/reminders/", tag: "rm-renew" };
  const DAYS = 365;
  // -> { due: [[sendAtUtcMs, {title, body, url, tag}], ...], until } for the next year, in the chosen language
  function schedule(place, prefs, now) {
    const pl = placeOf(place), hi = prefs.lang === "hi", ev = prefs.ev || {}, groups = ORDER.filter((g) => ev[g]);
    const until = now + DAYS * DAY, slots = new Map();
    const add = (t, today, ymd, e) => { const s = slots.get(t) || { today, ymd, list: [] }; s.list.push(e); slots.set(t, s); };
    if (groups.length) for (const e of events(pl, now - DAY, until + 2 * DAY, groups)) {
      const w = ev[e.group], ymd = dateVal(e.y, e.m, e.d);
      if (w.includes("d")) add(at(pl.tz, e.y, e.m, e.d, prefs.am), true, ymd, e);
      if (w.includes("e")) { const p = new Date(key(e) - DAY); add(at(pl.tz, p.getUTCFullYear(), p.getUTCMonth() + 1, p.getUTCDate(), prefs.pm), false, ymd, e); }
    }
    const due = [...slots.entries()].filter(([t]) => t > now + 60000 && t <= until).sort((a, b) => a[0] - b[0])
      .map(([t, s]) => [t, eventMsg(s.list, pl, hi, s.today, s.ymd)]);
    // two weeks before the year runs out: ask the visitor to open the site (which renews the schedule)
    const l = P().local(pl, now + (DAYS - 14) * DAY);
    due.push([at(pl.tz, l.y, l.m, l.d, prefs.am || "09:00") + 1, RENEW(hi)]);
    return { due: due.sort((a, b) => a[0] - b[0]), until };
  }

  /* ---------- browser: send the schedule of this browser's subscription to the Worker ---------- */
  // localStorage: "reminders" = the visitor's choices (assets/reminders.js); "rm:refresh" = when to renew the schedule
  const REFRESH = 30 * DAY;
  async function sync(opts) {
    const MS = G.MS, store = MS.store, S = store.json("reminders", null);
    const reg = await navigator.serviceWorker.getRegistration("/"), sub = reg && (await reg.pushManager.getSubscription());
    if (!sub || !S || !S.push) { try { localStorage.removeItem("rm:refresh"); } catch (e) { /* ignore */ } return { off: true }; }
    const lang = (opts && opts.lang) || S.push.lang || MS.lang();
    const place = S.place && S.place.lat != null ? { lat: S.place.lat, lon: S.place.lon, tz: S.place.tz } : S.place.k;
    const pl = placeOf(place), now = Date.now(), sch = schedule(pl, Object.assign({}, S.push, { lang }), now);
    const r = await MS.api("/api/push/sub", { method: "POST", body: { endpoint: sub.endpoint, tz: pl.tz, lang, daily: S.push.daily || "", due: sch.due, until: sch.until } });
    store.set("rm:refresh", String(now + REFRESH));
    return r;
  }

  G.RemCal = { GROUPS, ORDER, VARIANTS, SITE, events, eventsRaw, pick, summary, details, tithiOf, buildICS, feedPath, nearest, schedule, sync,
    fmtDay, fmtDT, devNum, localMidnight, REFRESH };
})(typeof window !== "undefined" ? window : globalThis);
