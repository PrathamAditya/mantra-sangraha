/* Panchang: tithi times, lunar months and festival dates for a place.
   Astronomy: Astronomy Engine (Sun and Moon longitudes) and the Lahiri ayanamsa from kundli.js.
   Method (the usual Drik / Dharmasindhu practice, simplified):
   - A tithi is each 12 degrees of the Moon's elongation from the Sun (Surya Siddhanta 2.64; BPHS 3.x uses the same tithi).
   - Lunar months run new moon to new moon (amanta). A month takes its name from the sign (rashi) the Sun is in at its new moon:
     Meena is Chaitra, Mesha is Vaishakha, and so on. A month in which the Sun enters no new sign is the adhika (leap) month.
   - Krishna paksha tithis are named by the purnimanta month (north India), as on the festivals page.
   - A festival falls on the first civil day (sunrise to sunrise, at the chosen place) on which its tithi holds at the moment the
     rule asks for: sunrise, forenoon, midday, afternoon, evening twilight (pradosh) or midnight (nishita).
   Works in the browser (window.Panchang) and in Node (globalThis.Panchang; needs globalThis.Astronomy and globalThis.Kundli). */
(function (G) {
  "use strict";
  const MS = 86400000;
  const A = () => G.Astronomy;
  const norm = (x) => ((x % 360) + 360) % 360;
  const T = (ms) => A().MakeTime(new Date(ms));

  /* ---------- names (index 0 = Chaitra) ---------- */
  const MASA = [["Chaitra", "चैत्र"], ["Vaishakha", "वैशाख"], ["Jyeshtha", "ज्येष्ठ"], ["Ashadha", "आषाढ़"], ["Shravana", "श्रावण"], ["Bhadrapada", "भाद्रपद"],
    ["Ashvina", "आश्विन"], ["Kartika", "कार्तिक"], ["Margashirsha", "मार्गशीर्ष"], ["Pausha", "पौष"], ["Magha", "माघ"], ["Phalguna", "फाल्गुन"]];
  const TITHI = [["Pratipada", "प्रतिपदा"], ["Dvitiya", "द्वितीया"], ["Tritiya", "तृतीया"], ["Chaturthi", "चतुर्थी"], ["Panchami", "पंचमी"], ["Shashthi", "षष्ठी"], ["Saptami", "सप्तमी"],
    ["Ashtami", "अष्टमी"], ["Navami", "नवमी"], ["Dashami", "दशमी"], ["Ekadashi", "एकादशी"], ["Dvadashi", "द्वादशी"], ["Trayodashi", "त्रयोदशी"], ["Chaturdashi", "चतुर्दशी"]];
  const NAKSHATRA = [["Ashvini", "अश्विनी"], ["Bharani", "भरणी"], ["Krittika", "कृत्तिका"], ["Rohini", "रोहिणी"], ["Mrigashira", "मृगशिरा"], ["Ardra", "आर्द्रा"], ["Punarvasu", "पुनर्वसु"],
    ["Pushya", "पुष्य"], ["Ashlesha", "आश्लेषा"], ["Magha", "मघा"], ["Purva Phalguni", "पूर्वाफाल्गुनी"], ["Uttara Phalguni", "उत्तराफाल्गुनी"], ["Hasta", "हस्त"], ["Chitra", "चित्रा"],
    ["Swati", "स्वाति"], ["Vishakha", "विशाखा"], ["Anuradha", "अनुराधा"], ["Jyeshtha", "ज्येष्ठा"], ["Mula", "मूल"], ["Purva Ashadha", "पूर्वाषाढ़ा"], ["Uttara Ashadha", "उत्तराषाढ़ा"],
    ["Shravana", "श्रवण"], ["Dhanishta", "धनिष्ठा"], ["Shatabhisha", "शतभिषा"], ["Purva Bhadrapada", "पूर्वभाद्रपद"], ["Uttara Bhadrapada", "उत्तरभाद्रपद"], ["Revati", "रेवती"]];
  // tithi number 1..30 -> [paksha "S"|"K", number within the paksha 1..15]
  const tithiName = (n) => {
    const p = n <= 15 ? "S" : "K", k = n <= 15 ? n : n - 15;
    if (k === 15) return { p, k, en: p === "S" ? "Purnima" : "Amavasya", hi: p === "S" ? "पूर्णिमा" : "अमावस्या" };
    return { p, k, en: TITHI[k - 1][0], hi: TITHI[k - 1][1] };
  };

  /* ---------- places (lat, lon east, IANA zone) ---------- */
  const PLACES = {
    delhi: { en: "New Delhi", hi: "नई दिल्ली", lat: 28.6139, lon: 77.209, tz: "Asia/Kolkata" },
    mumbai: { en: "Mumbai", hi: "मुम्बई", lat: 19.076, lon: 72.8777, tz: "Asia/Kolkata" },
    kolkata: { en: "Kolkata", hi: "कोलकाता", lat: 22.5726, lon: 88.3639, tz: "Asia/Kolkata" },
    chennai: { en: "Chennai", hi: "चेन्नई", lat: 13.0827, lon: 80.2707, tz: "Asia/Kolkata" },
    bengaluru: { en: "Bengaluru", hi: "बेंगलूरु", lat: 12.9716, lon: 77.5946, tz: "Asia/Kolkata" },
    hyderabad: { en: "Hyderabad", hi: "हैदराबाद", lat: 17.385, lon: 78.4867, tz: "Asia/Kolkata" },
    ahmedabad: { en: "Ahmedabad", hi: "अहमदाबाद", lat: 23.0225, lon: 72.5714, tz: "Asia/Kolkata" },
    lucknow: { en: "Lucknow", hi: "लखनऊ", lat: 26.8467, lon: 80.9462, tz: "Asia/Kolkata" },
    patna: { en: "Patna", hi: "पटना", lat: 25.5941, lon: 85.1376, tz: "Asia/Kolkata" },
    jaipur: { en: "Jaipur", hi: "जयपुर", lat: 26.9124, lon: 75.7873, tz: "Asia/Kolkata" },
    amritsar: { en: "Amritsar", hi: "अमृतसर", lat: 31.634, lon: 74.8723, tz: "Asia/Kolkata" },
    varanasi: { en: "Varanasi", hi: "वाराणसी", lat: 25.3176, lon: 82.9739, tz: "Asia/Kolkata" },
    london: { en: "London", hi: "लन्दन", lat: 51.5074, lon: -0.1278, tz: "Europe/London" },
    newyork: { en: "New York", hi: "न्यूयॉर्क", lat: 40.7128, lon: -74.006, tz: "America/New_York" },
    toronto: { en: "Toronto", hi: "टोरण्टो", lat: 43.6532, lon: -79.3832, tz: "America/Toronto" },
    dubai: { en: "Dubai", hi: "दुबई", lat: 25.2048, lon: 55.2708, tz: "Asia/Dubai" },
    singapore: { en: "Singapore", hi: "सिंगापुर", lat: 1.3521, lon: 103.8198, tz: "Asia/Singapore" },
    sydney: { en: "Sydney", hi: "सिडनी", lat: -33.8688, lon: 151.2093, tz: "Australia/Sydney" }
  };

  /* ---------- time zone helpers ---------- */
  const fmtCache = {};
  function offsetMin(tz, ms) {
    const f = fmtCache[tz] || (fmtCache[tz] = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }));
    const p = {}; for (const x of f.formatToParts(new Date(ms))) p[x.type] = x.value;
    const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    return (asUtc - Math.floor(ms / 1000) * 1000) / 60000;
  }
  const localMidnight = (pl, y, m, d) => { const g = Date.UTC(y, m - 1, d); let o = offsetMin(pl.tz, g); o = offsetMin(pl.tz, g - o * 60000); return g - o * 60000; };
  // civil y/m/d, weekday, h, mi of a UTC instant at the place
  function local(pl, ms) {
    const o = offsetMin(pl.tz, ms), d = new Date(ms + o * 60000);
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), wd: d.getUTCDay(), h: d.getUTCHours(), mi: d.getUTCMinutes(), off: o };
  }

  /* ---------- sunrise and sunset of a civil day (cached) ---------- */
  const sunCache = {};
  function sun(pl, y, m, d) {
    const key = pl.lat + "," + pl.lon + "," + y + "-" + m + "-" + d;
    if (sunCache[key]) return sunCache[key];
    const obs = new (A().Observer)(pl.lat, pl.lon, 0), t0 = T(localMidnight(pl, y, m, d));
    let rise = null, set = null;
    try { rise = A().SearchRiseSet(A().Body.Sun, obs, +1, t0, 1); set = A().SearchRiseSet(A().Body.Sun, obs, -1, t0, 1); } catch (e) { /* polar */ }
    return (sunCache[key] = { sr: rise ? rise.date.getTime() : null, ss: set ? set.date.getTime() : null });
  }

  /* ---------- Moon and Sun ---------- */
  const elong = (ms) => A().MoonPhase(new Date(ms));                       // Moon minus Sun, 0..360
  const tithiAt = (ms) => Math.floor(elong(ms) / 12) + 1;                   // 1..30
  const phaseAfter = (deg, fromMs, days) => { const r = A().SearchMoonPhase(deg % 360, new Date(fromMs), days); return r ? r.date.getTime() : null; };
  const sunSid = (ms) => G.Kundli.sidereal("Su", T(ms));
  const moonSid = (ms) => G.Kundli.sidereal("Mo", T(ms));
  // start and end of the tithi that holds at an instant
  function tithiSpan(ms) {
    const n = tithiAt(ms);
    return { n, start: phaseAfter((n - 1) * 12, ms - 2 * MS, 2.3), end: phaseAfter(n * 12, ms, 2) };
  }

  /* ---------- lunar months ---------- */
  const monthCache = {};
  // amanta months overlapping [from, to]: { s, e (new moons), idx (0 = Chaitra), adhika }
  function months(fromMs, toMs) {
    const key = Math.floor(fromMs / MS / 30) + "-" + Math.floor(toMs / MS / 30);
    if (monthCache[key]) return monthCache[key];
    const nms = []; let t = phaseAfter(0, fromMs - 40 * MS, 40);
    while (t && t < toMs + 40 * MS) { nms.push(t); t = phaseAfter(0, t + 20 * MS, 20); }
    const out = [];
    for (let i = 0; i + 1 < nms.length; i++) {
      const s0 = Math.floor(sunSid(nms[i]) / 30), s1 = Math.floor(sunSid(nms[i + 1]) / 30);
      out.push({ s: nms[i], e: nms[i + 1], idx: (s0 + 1) % 12, adhika: s0 === s1 });
    }
    return (monthCache[key] = out);
  }

  /* ---------- reference moments of a civil day ---------- */
  function refMoment(rule, pl, y, m, d) {
    const a = sun(pl, y, m, d); if (!a.sr || !a.ss) return null;
    const L = a.ss - a.sr;
    switch (rule) {
      case "sunrise": return a.sr;
      case "purvahna": return a.sr + 0.2 * L;
      case "madhyahna": return a.sr + 0.5 * L;
      case "aparahna": return a.sr + 0.7 * L;
      case "sunset": return a.ss;
      case "pradosh": return a.ss + 36 * 60000;
      case "moonrise": { const r = A().SearchRiseSet(A().Body.Moon, new (A().Observer)(pl.lat, pl.lon, 0), +1, T(localMidnight(pl, y, m, d)), 1); return r ? r.date.getTime() : null; }
      case "nishita": { const n = new Date(Date.UTC(y, m - 1, d) + MS), b = sun(pl, n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate()); return b.sr ? (a.ss + b.sr) / 2 : null; }
    }
    return a.sr;
  }
  // the civil day on which a tithi span holds at the reference moment; falls back to the day it starts
  function dayFor(rule, pl, span) {
    const s = local(pl, span.start);
    let probe = new Date(Date.UTC(s.y, s.m - 1, s.d) - MS);
    for (let k = 0; k < 4; k++) {
      const y = probe.getUTCFullYear(), m = probe.getUTCMonth() + 1, d = probe.getUTCDate(), r = refMoment(rule, pl, y, m, d);
      const w = rule === "nishita" ? 24 * 60000 : 0;   // nishita kaal: 48 minutes around the middle of the night
      if (r && r + w >= span.start && r - w < span.end) return { y, m, d, ref: r, exact: true };
      probe = new Date(probe.getTime() + MS);
    }
    return { y: s.y, m: s.m, d: s.d, ref: span.start, exact: false };
  }

  /* ---------- festivals ----------
     mas: purnimanta month index (0 = Chaitra); p: "S" or "K"; t: tithi within the paksha (1..15); rule: reference moment */
  const FEST = {
    "makar-sankranti": { sankranti: 270 },
    "vasant-panchami": { mas: 10, p: "S", t: 5, rule: "purvahna" },
    "maha-shivratri": { mas: 11, p: "K", t: 14, rule: "nishita" },
    "holi": { mas: 11, p: "S", t: 15, rule: "pradosh", holi: true },
    "chaitra-navratri": { mas: 0, p: "S", t: 1, rule: "sunrise" },
    "ram-navami": { mas: 0, p: "S", t: 9, rule: "madhyahna" },
    "hanuman-jayanti": { mas: 0, p: "S", t: 15, rule: "sunrise" },
    "akshaya-tritiya": { mas: 1, p: "S", t: 3, rule: "purvahna" },
    "narasimha-jayanti": { mas: 1, p: "S", t: 14, rule: "pradosh" },
    "ganga-dussehra": { mas: 2, p: "S", t: 10, rule: "sunrise", adhika: true },
    "guru-purnima": { mas: 3, p: "S", t: 15, rule: "sunrise" },
    "shravan": { month: 4 },
    "janmashtami": { mas: 5, p: "K", t: 8, rule: "nishita", nextIfSunrise: true },
    "ganesh-chaturthi": { mas: 5, p: "S", t: 4, rule: "madhyahna" },
    "sharad-navratri": { mas: 6, p: "S", t: 1, rule: "sunrise" },
    "dussehra": { mas: 6, p: "S", t: 10, rule: "aparahna" },
    "sharad-purnima": { mas: 6, p: "S", t: 15, rule: "nishita" },
    "diwali": { mas: 7, p: "K", t: 15, rule: "pradosh" },
    "govardhan": { mas: 7, p: "S", t: 1, rule: "sunrise" },
    "chhath": { mas: 7, p: "S", t: 6, rule: "sunset" },
    "dev-uthani": { mas: 7, p: "S", t: 11, rule: "sunrise" },
    "kalabhairav-jayanti": { mas: 8, p: "K", t: 8, rule: "pradosh" },
    "gita-jayanti": { mas: 8, p: "S", t: 11, rule: "sunrise" },
    "vaikuntha-ekadashi": { p: "S", t: 11, rule: "sunrise", dhanu: true }
  };

  // lunar months matching (mas, p) in nija months; returns the tithi span for tithi t
  function spansFor(mas, p, t, fromMs, toMs, adhika) {
    const ms = months(fromMs, toMs), out = [];
    for (let i = 0; i + 1 < ms.length; i++) {
      const M = ms[i];
      if (M.adhika && !adhika) continue;
      let ok;
      if (mas === undefined) ok = !M.adhika;
      else if (p === "S") ok = M.idx === mas;
      else { const N = ms[i + 1]; ok = !N.adhika && N.idx === mas; }
      if (!ok) continue;
      const n = p === "S" ? t : 15 + t;
      const start = phaseAfter((n - 1) * 12, M.s, 31), end = n === 30 ? M.e : phaseAfter(n * 12, M.s, 31);
      if (start && end) out.push({ n, start, end, masa: p === "S" ? M.idx : ms[i + 1].idx, p, month: M });
    }
    return out;
  }

  function sankranti(deg, fromMs, toMs) {
    const out = [];
    for (let t = fromMs - 40 * MS; t < toMs + 40 * MS; t += 5 * MS) {
      const a = sunSid(t), b = sunSid(t + 5 * MS);
      if (((a < deg && b >= deg) || (deg === 0 && a > 350 && b < 10 && b < a))) {
        let lo = t, hi = t + 5 * MS;
        for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2, x = sunSid(mid); if (deg === 0 ? x > 350 : x < deg) lo = mid; else hi = mid; }
        out.push((lo + hi) / 2);
      }
    }
    return out;
  }

  const nextDay = (d) => { const n = new Date(Date.UTC(d.y, d.m - 1, d.d) + MS); return { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate(), ref: d.ref, exact: d.exact }; };

  /* All festival dates (and the tithi window) between two instants, sorted. placeKey is a key of PLACES or a place object. */
  function festivals(place, fromMs, toMs) {
    const pl = typeof place === "string" ? PLACES[place] : place, out = [];
    for (const id of Object.keys(FEST)) {
      const r = FEST[id];
      if (r.sankranti !== undefined) {
        for (const ms of sankranti(r.sankranti, fromMs, toMs)) {
          const l = local(pl, ms), a = sun(pl, l.y, l.m, l.d);
          let day = { y: l.y, m: l.m, d: l.d };
          if (a.ss && ms > a.ss) { const n = new Date(Date.UTC(l.y, l.m - 1, l.d) + MS); day = { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate() }; }
          out.push({ id, ...day, ms, sankranti: true });
        }
      } else if (r.month !== undefined) {
        // the purnimanta month: from the day after the previous Purnima to Purnima
        for (const sp of spansFor(r.month - 1 < 0 ? 11 : r.month - 1, "S", 15, fromMs - 40 * MS, toMs + 40 * MS)) {
          const nxt = spansFor(r.month, "S", 15, sp.end, sp.end + 40 * MS)[0];
          if (!nxt) continue;
          const a = dayFor("sunrise", pl, { start: sp.end, end: sp.end + 3 * MS }), b = dayFor("sunrise", pl, nxt);
          out.push({ id, y: a.y, m: a.m, d: a.d, end: { y: b.y, m: b.m, d: b.d }, monthSpan: true });
        }
      } else {
        let got = [];
        for (const sp of spansFor(r.mas, r.p, r.t, fromMs - 5 * MS, toMs + 5 * MS, r.adhika)) {
          let day = dayFor(r.rule, pl, sp);
          if (r.dhanu) { const sl = sunSid(day.ref); if (!(sl >= 240 && sl < 270)) continue; }
          let dahan = null, alt = null;
          if (r.nextIfSunrise) {
            // when the tithi still holds at the next sunrise, the Smarta fast is kept on that day
            const n = nextDay(day), sr = sun(pl, n.y, n.m, n.d).sr;
            if (sr && sr >= sp.start && sr < sp.end) day = n;
          }
          if (r.holi) {
            // Holika Dahan is done in Purnima after Bhadra (the first half of Purnima is Vishti karana). When Bhadra lasts past midnight,
            // panchangs differ (some light the fire the next evening), so the later reading is kept as an alternative.
            const bhadraEnd = sp.start + (sp.end - sp.start) / 2, mid = refMoment("nishita", pl, day.y, day.m, day.d);
            dahan = day; day = nextDay(day);
            if (mid && bhadraEnd > mid) alt = { dahan: nextDay(dahan), holi: nextDay(day) };
          }
          got.push({ id, y: day.y, m: day.m, d: day.d, ref: day.ref, tithi: sp.n, start: sp.start, endMs: sp.end, masa: sp.masa, p: r.p, t: r.t, exact: day.exact, dahan, alt });
        }
        if (r.adhika) got = got.filter((x, i) => !got.slice(0, i).some((y) => Math.abs(Date.UTC(x.y, x.m - 1, x.d) - Date.UTC(y.y, y.m - 1, y.d)) < 200 * MS));
        out.push(...got);
      }
    }
    const key = (x) => Date.UTC(x.y, x.m - 1, x.d), f = local(pl, fromMs), fromKey = Date.UTC(f.y, f.m - 1, f.d);
    return out.filter((x) => key(x) >= fromKey && key(x) <= toMs + MS).sort((a, b) => key(a) - key(b));
  }

  /* The panchang of the moment: tithi, paksha, nakshatra and the lunar month. */
  function now(place, ms) {
    const pl = typeof place === "string" ? PLACES[place] : place;
    const sp = tithiSpan(ms), td = tithiName(sp.n), nk = Math.floor(moonSid(ms) / (360 / 27));
    const mo = months(ms, ms).find((M) => ms >= M.s && ms < M.e);
    let masa = mo ? mo.idx : null, adhika = mo ? mo.adhika : false;
    if (mo && td.p === "K") { const nx = months(ms, ms + 40 * MS).find((M) => M.s === mo.e); if (nx) { masa = nx.idx; adhika = nx.adhika; } }
    return { tithi: sp.n, p: td.p, k: td.k, tithiEn: td.en, tithiHi: td.hi, start: sp.start, end: sp.end, nak: nk, nakEn: NAKSHATRA[nk][0], nakHi: NAKSHATRA[nk][1], masa, adhika };
  }

  /* The next occurrences of the monthly vratas after a moment. */
  const VRATA = {
    ekadashi: { ts: [11, 26], rule: "sunrise" }, pradosh: { ts: [13, 28], rule: "pradosh" }, purnima: { ts: [15], rule: "sunset" },
    amavasya: { ts: [30], rule: "aparahna" }, sankashti: { ts: [19], rule: "moonrise" }
  };
  function nextVrata(place, id, ms) {
    const pl = typeof place === "string" ? PLACES[place] : place, v = VRATA[id], out = [], l0 = local(pl, ms), todayKey = Date.UTC(l0.y, l0.m - 1, l0.d);
    let t = ms - MS;                                  // start a day back so a tithi already running is not missed
    for (let guard = 0; guard < 90 && out.length < 3; guard++) {
      const sp = tithiSpan(t); t = sp.end + 60000;
      if (!v.ts.includes(sp.n)) continue;
      const day = dayFor(v.rule, pl, sp);
      if (Date.UTC(day.y, day.m - 1, day.d) < todayKey) continue;
      out.push({ y: day.y, m: day.m, d: day.d, start: sp.start, end: sp.end });
    }
    return out;
  }

  G.Panchang = { PLACES, MASA, TITHI, NAKSHATRA, FEST, VRATA, tithiName, tithiAt, tithiSpan, months, festivals, now, nextVrata, local, offsetMin, sun, sankranti };
})(typeof window !== "undefined" ? window : globalThis);
