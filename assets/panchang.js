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

  /* ======================================================================================================================
     The full panchang of a day, a month grid and the list of observances (added Dec 2026: day, month, events, EKADASHI).
     Everything above is unchanged; the functions below only add to it.
     ====================================================================================================================== */
  const plOf = (place) => (typeof place === "string" ? PLACES[place] : place);
  const addDays = (y, m, d, k) => { const n = new Date(Date.UTC(y, m - 1, d) + k * MS); return { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate() }; };
  const dkey = (x) => Date.UTC(x.y, x.m - 1, x.d);
  const wdOf = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const NAKW = 360 / 27;
  const sdiff = (a, b) => { const x = norm(a - b); return x >= 180 ? x - 360 : x; };
  const yogaLon = (ms) => norm(sunSid(ms) + moonSid(ms));
  // Elongation from apparent longitudes (the Sun corrected for aberration). MoonPhase(), used by the festival code above, takes
  // geometric longitudes, so its tithis end about 40 seconds later; Drik Panchang's times agree better with the apparent ones.
  const elongApp = (ms) => norm(moonSid(ms) - sunSid(ms));
  const tithiAtApp = (ms) => Math.floor(elongApp(ms) / 12) + 1;

  // The moment an increasing angle (degrees, mod 360) reaches `target`, from a first guess (secant steps; converges to < 0.2 s).
  function reach(fn, target, guess, rate) {
    let t0 = guess, f0 = sdiff(fn(t0), target);
    if (Math.abs(f0) < 1e-7) return t0;
    let t1 = t0 - (f0 / rate) * MS;
    for (let i = 0; i < 30; i++) {
      const f1 = sdiff(fn(t1), target);
      if (Math.abs(f1) < 1e-6 || Math.abs(t1 - t0) < 150) return t1;
      const slope = (f1 - f0) / (t1 - t0), tn = slope > 0 ? t1 - f1 / slope : t1 - (f1 / rate) * MS;
      t0 = t1; f0 = f1; t1 = tn;
    }
    return t1;
  }
  // The divisions (w degrees each, `count` of them) of an increasing angle that run during [a, b): [{ i, start, end }].
  function parts(fn, w, count, a, b, rate) {
    const x = fn(a), out = [];
    let i = Math.floor(x / w) % count;
    let start = reach(fn, i * w, a - ((x - i * w) / rate) * MS, rate);
    let end = reach(fn, ((i + 1) % count) * w, a + (((i + 1) * w - x) / rate) * MS, rate);
    for (let g = 0; g < 12; g++) {
      out.push({ i, start, end });
      if (end >= b) break;
      i = (i + 1) % count; start = end;
      end = reach(fn, ((i + 1) % count) * w, start + (w / rate) * MS, rate);
    }
    return out;
  }
  // Mean daily motions (degrees per day), used only as first guesses.
  const RATE = { tithi: 12.19, moon: 13.18, yoga: 14.17 };

  // Moonrise and moonset: the Moon's centre on the true horizon, topocentric, without refraction. This is what Drik Panchang
  // publishes (checked: Delhi 5 Dec 2026 moonrise 04:32:46, Drik 04:33). Sunrise and sunset (sun() above) are the upper limb
  // with standard refraction, which also matches Drik.
  function moonEvent(pl, dir, from, to) {
    if (!from || !to || to <= from) return null;
    try { const r = A().SearchAltitude(A().Body.Moon, new (A().Observer)(pl.lat, pl.lon, 0), dir, T(from), (to - from) / MS, 0); const t = r ? r.date.getTime() : null; return t && t < to ? t : null; }
    catch (e) { return null; }
  }
  // The civil day's own moonrise (local midnight to midnight), used by the moonrise rule for Sankashti Chaturthi.
  const moonriseOf = (pl, y, m, d) => { const n = addDays(y, m, d, 1); return moonEvent(pl, +1, localMidnight(pl, y, m, d), localMidnight(pl, n.y, n.m, n.d)); };

  /* ---------- names used by day() ---------- */
  const RITU = [["Vasanta", "वसन्त"], ["Grishma", "ग्रीष्म"], ["Varsha", "वर्षा"], ["Sharad", "शरद्"], ["Hemanta", "हेमन्त"], ["Shishira", "शिशिर"]];
  const AYANA = [["Uttarayana", "उत्तरायण"], ["Dakshinayana", "दक्षिणायन"]];
  const VARA = [["Ravivara", "रविवार"], ["Somavara", "सोमवार"], ["Mangalavara", "मंगलवार"], ["Budhavara", "बुधवार"], ["Guruvara", "गुरुवार"], ["Shukravara", "शुक्रवार"], ["Shanivara", "शनिवार"]];
  const YOGA = [["Vishkambha", "विष्कम्भ"], ["Priti", "प्रीति"], ["Ayushman", "आयुष्मान्"], ["Saubhagya", "सौभाग्य"], ["Shobhana", "शोभन"], ["Atiganda", "अतिगण्ड"], ["Sukarma", "सुकर्मा"],
    ["Dhriti", "धृति"], ["Shula", "शूल"], ["Ganda", "गण्ड"], ["Vriddhi", "वृद्धि"], ["Dhruva", "ध्रुव"], ["Vyaghata", "व्याघात"], ["Harshana", "हर्षण"], ["Vajra", "वज्र"], ["Siddhi", "सिद्धि"],
    ["Vyatipata", "व्यतीपात"], ["Variyan", "वरीयान्"], ["Parigha", "परिघ"], ["Shiva", "शिव"], ["Siddha", "सिद्ध"], ["Sadhya", "साध्य"], ["Shubha", "शुभ"], ["Shukla", "शुक्ल"],
    ["Brahma", "ब्रह्म"], ["Indra", "ऐन्द्र"], ["Vaidhriti", "वैधृति"]];
  const KARANA = [["Bava", "बव"], ["Balava", "बालव"], ["Kaulava", "कौलव"], ["Taitila", "तैतिल"], ["Gara", "गर"], ["Vanija", "वणिज"], ["Vishti", "विष्टि"],
    ["Shakuni", "शकुनि"], ["Chatushpada", "चतुष्पद"], ["Naga", "नाग"], ["Kimstughna", "किंस्तुघ्न"]];
  // half-tithi 0..59 of the month -> karana: the first half of Shukla Pratipada is Kimstughna, the last three halves (second half of
  // Krishna Chaturdashi and both halves of Amavasya) are Shakuni, Chatushpada, Naga; the 56 between cycle through the seven moving ones.
  const karanaOf = (k) => (k === 0 ? 10 : k >= 57 ? k - 50 : (k - 1) % 7);
  const RASHI = [["Mesha", "मेष"], ["Vrishabha", "वृषभ"], ["Mithuna", "मिथुन"], ["Karka", "कर्क"], ["Simha", "सिंह"], ["Kanya", "कन्या"],
    ["Tula", "तुला"], ["Vrishchika", "वृश्चिक"], ["Dhanu", "धनु"], ["Makara", "मकर"], ["Kumbha", "कुम्भ"], ["Meena", "मीन"]];
  const nm = (a) => ({ en: a[0], hi: a[1] });

  /* ---------- the lunar month at an instant, both reckonings ---------- */
  // amanta: new moon to new moon, named as in months() above. purnimanta (north India, the site's convention for naming): the Krishna
  // paksha takes the name of the following month. An adhika month keeps its own two pakshas in both reckonings, so in purnimanta it
  // sits between the Krishna and Shukla pakshas of the regular month of the same name.
  function lunarMonth(ms) {
    const list = months(ms - 35 * MS, ms + 35 * MS), i = list.findIndex((M) => ms >= M.s && ms < M.e);
    if (i < 0) return null;
    const M = list[i], N = list[i + 1], krishna = tithiAtApp(ms) > 15;
    const amanta = { i: M.idx, adhika: M.adhika };
    const purnimanta = krishna && N ? { i: N.idx, adhika: M.adhika } : amanta;
    return { amanta, purnimanta, s: M.s, e: M.e };
  }
  const masaObj = (x) => (x ? { i: x.i, en: MASA[x.i][0], hi: MASA[x.i][1], adhika: x.adhika } : null);

  /* ---------- years ---------- */
  // Vikram Samvat (north Indian, chaitradi): the year number changes at Chaitra Shukla Pratipada, i.e. at the new moon that begins
  // the amanta month Chaitra (the first one when Chaitra is adhika). Before it in a Gregorian year: year + 56, from it: year + 57.
  // Shaka Samvat as printed in panchangs uses the same lunar new year: Vikram - 135.
  const yearStart = {};
  function chaitraStart(Y) {
    if (yearStart[Y] !== undefined) return yearStart[Y];
    const lo = Date.UTC(Y, 1, 10), hi = Date.UTC(Y, 4, 10), M = months(lo, hi).find((x) => x.idx === 0 && x.s >= lo && x.s < hi);
    return (yearStart[Y] = M ? M.s : Date.UTC(Y, 2, 25));
  }
  function samvat(ms) {
    const Y = new Date(ms).getUTCFullYear(), v = ms >= chaitraStart(Y) ? Y + 57 : Y + 56;
    return { vikram: v, shaka: v - 135 };
  }

  /* ---------- muhurtas ---------- */
  // Rahu kaal: the day (sunrise to sunset) in eight equal parts; Rahu takes part 8, 2, 7, 5, 6, 4, 3 on Sunday..Saturday. Popular
  // practice from south Indian almanacs; no classical text gives this order.
  const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];
  // Gulika and Yamaghantaka (Yamaganda): BPHS ch. 3 (upagrahas): the day in eight parts, ruled in turn by the seven planets in weekday
  // order starting with the lord of the weekday, the eighth part without a lord. Saturn's part is Gulika, Jupiter's is Yamaghantaka.
  const lordPart = (planetWd, wd) => ((planetWd - wd + 7) % 7) + 1;
  const eighth = (sr, ss, k) => [sr + ((k - 1) * (ss - sr)) / 8, sr + (k * (ss - sr)) / 8];
  // the k-th of the 15 muhurtas from `s` over a span of `len`
  const muh15 = (s, len, k) => [s + ((k - 1) * len) / 15, s + (k * len) / 15];
  function muhurtas(wd, sr, ss, prevSs, nextSr) {
    if (!sr || !ss) return { brahma: null, abhijit: null, vijaya: null, nishita: null, rahu: null, yamaganda: null, gulika: null, pradosh: null };
    const day = ss - sr, nightBefore = prevSs ? sr - prevSs : null, night = nextSr ? nextSr - ss : null;
    return {
      // Brahma muhurta: the 14th of the 15 muhurtas of the night, i.e. the two night-muhurtas before sunrise counted back
      brahma: nightBefore ? muh15(prevSs, nightBefore, 14) : null,
      // Abhijit: the 8th of the 15 muhurtas of the day (the one around local noon)
      abhijit: muh15(sr, day, 8),
      // Vijaya: the 11th muhurta of the day
      vijaya: muh15(sr, day, 11),
      // Nishita: the 8th muhurta of the night (around midnight)
      nishita: night ? muh15(ss, night, 8) : null,
      rahu: eighth(sr, ss, RAHU_PART[wd]),
      yamaganda: eighth(sr, ss, lordPart(4, wd)),
      gulika: eighth(sr, ss, lordPart(6, wd)),
      // Pradosh kaal: three muhurtas of the night after sunset
      pradosh: night ? [ss, ss + night / 5] : null
    };
  }

  /* ---------- the panchang of a civil day ---------- */
  const dayCache = {};
  function day(place, y, m, d) {
    const pl = plOf(place), key = pl.lat + "," + pl.lon + "," + pl.tz + "," + y + "-" + m + "-" + d;
    if (dayCache[key]) return dayCache[key];
    const n1 = addDays(y, m, d, 1), p1 = addDays(y, m, d, -1);
    const a = sun(pl, y, m, d), b = sun(pl, n1.y, n1.m, n1.d), z = sun(pl, p1.y, p1.m, p1.d);
    const wd = wdOf(y, m, d);
    // the Hindu day runs from sunrise to the next sunrise; where the Sun does not rise (polar day or night) the civil day is used
    const s0 = a.sr || localMidnight(pl, y, m, d), s1 = b.sr || localMidnight(pl, n1.y, n1.m, n1.d);
    const tithi = parts(elongApp, 12, 30, s0, s1, RATE.tithi).map((x) => ({ n: x.i + 1, ...tithiName(x.i + 1), start: x.start, end: x.end }));
    const nakshatra = parts(moonSid, NAKW, 27, s0, s1, RATE.moon).map((x) => {
      const padas = [1, 2, 3].map((j) => reach(moonSid, x.i * NAKW + (j * NAKW) / 4, x.start + (j / 4) * (x.end - x.start), RATE.moon)).concat(x.end);
      return { i: x.i, en: NAKSHATRA[x.i][0], hi: NAKSHATRA[x.i][1], start: x.start, end: x.end, padas };
    });
    const yoga = parts(yogaLon, NAKW, 27, s0, s1, RATE.yoga).map((x) => ({ i: x.i, ...nm(YOGA[x.i]), start: x.start, end: x.end }));
    const karana = parts(elongApp, 6, 60, s0, s1, RATE.tithi).map((x) => ({ i: karanaOf(x.i), ...nm(KARANA[karanaOf(x.i)]), start: x.start, end: x.end }));
    const moonSign = parts(moonSid, 30, 12, s0, s1, RATE.moon).map((x) => ({ i: x.i, ...nm(RASHI[x.i]), start: x.start, end: x.end }));
    const lm = lunarMonth(s0), sl = sunSid(s0), sunSign = Math.floor(sl / 30);
    const ev = events(pl, localMidnight(pl, y, m, d), localMidnight(pl, n1.y, n1.m, n1.d) - 1).filter((e) => e.y === y && e.m === m && e.d === d);
    return (dayCache[key] = {
      y, m, d, wd, place: { en: pl.en || "", hi: pl.hi || "", lat: pl.lat, lon: pl.lon, tz: pl.tz },
      sunrise: a.sr, sunset: a.ss, nextSunrise: b.sr,
      moonrise: moonEvent(pl, +1, s0, s1), moonset: moonEvent(pl, -1, s0, s1),
      tithi, nakshatra, yoga, karana,
      vara: nm(VARA[wd]),
      paksha: tithi[0].p,
      masa: masaObj(lm && lm.purnimanta), amanta: masaObj(lm && lm.amanta), purnimanta: masaObj(lm && lm.purnimanta),
      samvat: samvat(s0),
      // ritu by the amanta lunar month, two months each from Chaitra (Vasanta) (Amarakosha 1.4.13 counts them from Magha: Shishira)
      ritu: lm ? nm(RITU[Math.floor(lm.amanta.i / 2)]) : null,
      // ayana by the sidereal Sun: Uttarayana from Makara sankranti to Karka sankranti (Surya Siddhanta 14.9)
      ayana: nm(AYANA[sl >= 90 && sl < 270 ? 1 : 0]),
      sunSign: { i: sunSign, ...nm(RASHI[sunSign]) }, moonSign,
      dinamana: a.sr && a.ss ? a.ss - a.sr : null, ratrimana: a.ss && b.sr ? b.sr - a.ss : null,
      muhurta: muhurtas(wd, a.sr, a.ss, z.ss, b.sr),
      events: ev
    });
  }

  /* ---------- one civil month for a calendar grid ---------- */
  function month(place, y, m) {
    const pl = plOf(place), nd = new Date(Date.UTC(y, m, 0)).getUTCDate(), last = addDays(y, m, nd, 1);
    const ev = events(pl, localMidnight(pl, y, m, 1), localMidnight(pl, last.y, last.m, last.d) - 1);
    const out = [];
    let srNext = null;
    for (let d = nd; d >= 1; d--) {
      const a = sun(pl, y, m, d), sr = a.sr || localMidnight(pl, y, m, d) + 6 * 3600000;
      const n = addDays(y, m, d, 1), b = srNext || sun(pl, n.y, n.m, n.d).sr || localMidnight(pl, n.y, n.m, n.d) + 6 * 3600000;
      const t = tithiAtApp(sr), t2 = tithiAtApp(b), nk = Math.floor(moonSid(sr) / NAKW), lm = lunarMonth(sr);
      // a tithi that begins after this sunrise and ends before the next one never touches a sunrise (kshaya)
      const skip = (t2 - t + 30) % 30 === 2 ? (t % 30) + 1 : null;
      out.unshift({ d, wd: wdOf(y, m, d), sunrise: a.sr, sunset: a.ss, tithi: { n: t, ...tithiName(t) }, skip: skip ? { n: skip, ...tithiName(skip) } : null,
        nak: { i: nk, en: NAKSHATRA[nk][0], hi: NAKSHATRA[nk][1] }, masa: masaObj(lm && lm.purnimanta), amanta: masaObj(lm && lm.amanta),
        events: ev.filter((e) => e.d === d && e.m === m && e.y === y) });
      srNext = sr;
    }
    return out;
  }

  /* ---------- Ekadashi names ---------- */
  // Indexed by the purnimanta month (0 = Chaitra) and paksha. See the sources in EKADASHI_SRC.
  const EKADASHI = [
    { masa: 0, p: "K", en: "Papamochani", hi: "पापमोचनी" }, { masa: 0, p: "S", en: "Kamada", hi: "कामदा" },
    { masa: 1, p: "K", en: "Varuthini", hi: "वरूथिनी" }, { masa: 1, p: "S", en: "Mohini", hi: "मोहिनी" },
    { masa: 2, p: "K", en: "Apara", hi: "अपरा" }, { masa: 2, p: "S", en: "Nirjala", hi: "निर्जला" },
    { masa: 3, p: "K", en: "Yogini", hi: "योगिनी" }, { masa: 3, p: "S", en: "Devshayani", hi: "देवशयनी" },
    { masa: 4, p: "K", en: "Kamika", hi: "कामिका" }, { masa: 4, p: "S", en: "Shravana Putrada", hi: "श्रावण पुत्रदा" },
    { masa: 5, p: "K", en: "Aja", hi: "अजा" }, { masa: 5, p: "S", en: "Parivartini", hi: "परिवर्तिनी" },
    { masa: 6, p: "K", en: "Indira", hi: "इन्दिरा" }, { masa: 6, p: "S", en: "Papankusha", hi: "पापांकुशा" },
    { masa: 7, p: "K", en: "Rama", hi: "रमा" }, { masa: 7, p: "S", en: "Devuthani", hi: "देवउठनी" },
    { masa: 8, p: "K", en: "Utpanna", hi: "उत्पन्ना" }, { masa: 8, p: "S", en: "Mokshada", hi: "मोक्षदा" },
    { masa: 9, p: "K", en: "Saphala", hi: "सफला" }, { masa: 9, p: "S", en: "Pausha Putrada", hi: "पौष पुत्रदा" },
    { masa: 10, p: "K", en: "Shattila", hi: "षट्तिला" }, { masa: 10, p: "S", en: "Jaya", hi: "जया" },
    { masa: 11, p: "K", en: "Vijaya", hi: "विजया" }, { masa: 11, p: "S", en: "Amalaki", hi: "आमलकी" },
    { masa: null, adhika: true, p: "S", en: "Padmini", hi: "पद्मिनी" }, { masa: null, adhika: true, p: "K", en: "Parama", hi: "परमा" }
  ];
  const ekadashiName = (masa, p, adhika) => EKADASHI.find((x) => (adhika ? x.adhika && x.p === p : x.masa === masa && x.p === p));

  /* ---------- observances between two instants ---------- */
  const FEST_NAME = {
    "makar-sankranti": ["Makar Sankranti", "मकर संक्रान्ति"], "vasant-panchami": ["Vasant Panchami", "वसन्त पंचमी"], "maha-shivratri": ["Maha Shivratri", "महाशिवरात्रि"],
    holi: ["Holi", "होली"], "chaitra-navratri": ["Chaitra Navratri begins", "चैत्र नवरात्रि आरम्भ"], "ram-navami": ["Ram Navami", "रामनवमी"],
    "hanuman-jayanti": ["Hanuman Jayanti", "हनुमान जयन्ती"], "akshaya-tritiya": ["Akshaya Tritiya", "अक्षय तृतीया"], "narasimha-jayanti": ["Narasimha Jayanti", "नृसिंह जयन्ती"],
    "ganga-dussehra": ["Ganga Dussehra", "गंगा दशहरा"], "guru-purnima": ["Guru Purnima", "गुरु पूर्णिमा"], shravan: ["Shravan Somvar", "श्रावण सोमवार"],
    janmashtami: ["Krishna Janmashtami", "कृष्ण जन्माष्टमी"], "ganesh-chaturthi": ["Ganesh Chaturthi", "गणेश चतुर्थी"], "sharad-navratri": ["Sharad Navratri begins", "शारदीय नवरात्रि आरम्भ"],
    dussehra: ["Vijayadashami", "विजयादशमी"], "sharad-purnima": ["Sharad Purnima", "शरद पूर्णिमा"], diwali: ["Diwali", "दीपावली"], govardhan: ["Govardhan Puja", "गोवर्धन पूजा"],
    chhath: ["Chhath Puja", "छठ पूजा"], "dev-uthani": ["Dev Uthani Ekadashi", "देवउठनी एकादशी"], "kalabhairav-jayanti": ["Kalabhairav Jayanti", "कालभैरव जयन्ती"],
    "gita-jayanti": ["Gita Jayanti", "गीता जयन्ती"], "vaikuntha-ekadashi": ["Vaikuntha Ekadashi", "वैकुण्ठ एकादशी"]
  };
  // festival ids that have no article of their own on /festivals/
  const FEST_ANCHOR = { "ram-navami": "chaitra-navratri" };
  const festHref = (id) => "/festivals/#" + (FEST_ANCHOR[id] || id);
  const vratHref = (id) => "/vrat/#" + id;

  // the first civil day (from the one the span starts on) whose `rule` moment falls inside the span, or null
  function firstDay(pl, sp, rule, k0 = 0, k1 = 2) {
    const s = local(pl, sp.start);
    for (let k = k0; k <= k1; k++) {
      const x = addDays(s.y, s.m, s.d, k), r = rule === "moonrise" ? moonriseOf(pl, x.y, x.m, x.d) : refMoment(rule, pl, x.y, x.m, x.d);
      if (r && r >= sp.start && r < sp.end) return x;
    }
    return null;
  }
  const startDay = (pl, sp) => { const s = local(pl, sp.start); return { y: s.y, m: s.m, d: s.d }; };
  // the day on which the tithi holds at sunrise, else the day it begins
  const sunriseDay = (pl, sp) => firstDay(pl, sp, "sunrise") || startDay(pl, sp);
  // the day whose window (from win(day) -> [start, end]) overlaps the tithi most, or null if none does
  function mostDay(pl, sp, win) {
    const s = startDay(pl, sp); let best = null, most = 0;
    for (let k = 0; k <= 2; k++) {
      const x = addDays(s.y, s.m, s.d, k), w = win(x); if (!w) continue;
      const ov = Math.min(w[1], sp.end) - Math.max(w[0], sp.start);
      if (ov > most + 1000) { most = ov; best = x; }
    }
    return best;
  }
  // madhyahna kaal: the middle fifth of daylight
  const madhyahnaDay = (pl, sp) => mostDay(pl, sp, (x) => { const a = sun(pl, x.y, x.m, x.d); return a.sr && a.ss ? [a.sr + 0.4 * (a.ss - a.sr), a.sr + 0.6 * (a.ss - a.sr)] : null; });
  // pradosh kaal: three muhurtas of the night after sunset (a fifth of the night), as in pradoshKaal()
  const pradoshDay = (pl, sp) => mostDay(pl, sp, (x) => pradoshKaal(pl, x.y, x.m, x.d));
  function pradoshKaal(pl, y, m, d) {
    const a = sun(pl, y, m, d), n = addDays(y, m, d, 1), b = sun(pl, n.y, n.m, n.d);
    return a.ss && b.sr ? [a.ss, a.ss + (b.sr - a.ss) / 5] : null;
  }

  const evCache = {};
  function events(place, fromMs, toMs) {
    const pl = plOf(place), ck = pl.lat + "," + pl.lon + "," + pl.tz + "," + fromMs + "," + toMs;
    if (evCache[ck]) return evCache[ck];
    const f = local(pl, fromMs), t = local(pl, toMs), fk = dkey(f), tk = dkey(t), out = [];
    const add = (x, e) => { if (x && dkey(x) >= fk && dkey(x) <= tk) out.push({ y: x.y, m: x.m, d: x.d, ...e }); };

    // festivals (FEST rules above)
    for (const x of festivals(pl, fromMs - 3 * MS, toMs + 3 * MS)) {
      const nmF = FEST_NAME[x.id] || [x.id, x.id];
      if (x.monthSpan) {
        // Shravan: every Monday of the purnimanta month
        for (let k = 0; k < 32; k++) {
          const dd = addDays(x.y, x.m, x.d, k);
          if (dkey(dd) > dkey(x.end)) break;
          if (wdOf(dd.y, dd.m, dd.d) === 1) add(dd, { id: x.id, kind: "festival", en: nmF[0], hi: nmF[1], href: festHref(x.id) });
        }
        continue;
      }
      if (x.dahan) add(x.dahan, { id: x.id, kind: "festival", en: "Holika Dahan", hi: "होलिका दहन", href: festHref(x.id) });
      add(x, { id: x.id, kind: "festival", en: nmF[0], hi: nmF[1], href: festHref(x.id), ms: x.ms });
    }

    // monthly observances, from each amanta month that overlaps the range
    const list = months(fromMs - 40 * MS, toMs + 40 * MS);
    for (let i = 0; i + 1 < list.length; i++) {
      const M = list[i], N = list[i + 1];
      if (M.e < fromMs - 3 * MS || M.s > toMs + 3 * MS) continue;
      // tithi n of this month: found with MoonPhase(), then refined to the apparent elongation
      const span = (n) => ({ n, start: reach(elongApp, (n - 1) * 12, phaseAfter((n - 1) * 12, M.s, 31), RATE.tithi), end: reach(elongApp, (n * 12) % 360, n === 30 ? M.e : phaseAfter(n * 12, M.s, 31), RATE.tithi) });
      const pm = (n) => (n <= 15 ? { i: M.idx, adhika: M.adhika } : { i: N.idx, adhika: M.adhika });   // purnimanta month of tithi n
      const base = (sp) => ({ tithi: sp.n, start: sp.start, end: sp.end, masa: masaObj(pm(sp.n)) });
      for (const n of [11, 26]) {
        const sp = span(n), mo = pm(n), p = n <= 15 ? "S" : "K", nameE = ekadashiName(mo.i, p, mo.adhika), r = ekadashiDays(pl, sp);
        const en = nameE.en + " Ekadashi", hi = nameE.hi + " एकादशी";
        add(r.smarta, { id: "ekadashi", kind: "vrat", en, hi, href: vratHref("ekadashi"), name: nameE, ...base(sp) });
        if (r.vaishnava && dkey(r.vaishnava) !== dkey(r.smarta))
          add(r.vaishnava, { id: "ekadashi", kind: "vrat", en: en + " (Vaishnava)", hi: hi + " (वैष्णव)", href: vratHref("ekadashi"), name: nameE, vaishnava: true, ...base(sp) });
      }
      // Pradosh: the day whose pradosh kaal has the larger share of Trayodashi
      for (const n of [13, 28]) {
        const sp = span(n), x = pradoshDay(pl, sp) || sunriseDay(pl, sp), w = wdOf(x.y, x.m, x.d);
        const special = { 1: ["Soma Pradosh", "सोम प्रदोष"], 2: ["Bhauma Pradosh", "भौम प्रदोष"], 6: ["Shani Pradosh", "शनि प्रदोष"] }[w] || ["Pradosh Vrat", "प्रदोष व्रत"];
        add(x, { id: "pradosh", kind: "vrat", en: special[0], hi: special[1], href: vratHref("pradosh"), ...base(sp) });
      }
      {
        // Vinayaka Chaturthi: Shukla Chaturthi in the madhyahna kaal (the day with the larger share of it)
        const sp = span(4), x = madhyahnaDay(pl, sp) || sunriseDay(pl, sp);
        add(x, { id: "vinayaka-chaturthi", kind: "vrat", en: "Vinayaka Chaturthi", hi: "विनायक चतुर्थी", href: vratHref("vinayaka-chaturthi"), ...base(sp) });
      }
      {
        // Sankashti Chaturthi: Krishna Chaturthi at moonrise (the fast ends at moonrise); if neither day has it, the sunrise day
        const sp = span(19), x = firstDay(pl, sp, "moonrise") || sunriseDay(pl, sp), tue = wdOf(x.y, x.m, x.d) === 2;
        add(x, { id: "sankashti", kind: "vrat", en: tue ? "Angaraki Sankashti Chaturthi" : "Sankashti Chaturthi", hi: tue ? "अंगारकी संकष्टी चतुर्थी" : "संकष्टी चतुर्थी", href: vratHref("sankashti"), ...base(sp) });
      }
      {
        // Masik Shivratri: Krishna Chaturdashi at nishita (midnight)
        const sp = span(29), x = firstDay(pl, sp, "nishita") || sunriseDay(pl, sp);
        add(x, { id: "masik-shivratri", kind: "vrat", en: "Masik Shivratri", hi: "मासिक शिवरात्रि", href: vratHref("masik-shivratri"), ...base(sp) });
      }
      {
        const sp = span(15), mo = pm(15), adh = mo.adhika ? ["Adhika ", "अधिक "] : ["", ""];
        // Purnima: the day it holds at sunrise (for bathing and charity); the fast (Purnima vrat) on the day it holds at midday
        const x = sunriseDay(pl, sp), v = firstDay(pl, sp, "madhyahna") || x;
        add(x, { id: "purnima", kind: "vrat", en: adh[0] + MASA[mo.i][0] + " Purnima", hi: adh[1] + MASA[mo.i][1] + " पूर्णिमा", href: vratHref("purnima"), ...base(sp) });
        if (dkey(v) !== dkey(x)) add(v, { id: "purnima", kind: "vrat", en: "Purnima vrat", hi: "पूर्णिमा व्रत", href: vratHref("purnima"), fast: true, ...base(sp) });
      }
      {
        const sp = span(30), mo = pm(30), adh = mo.adhika ? ["Adhika ", "अधिक "] : ["", ""];
        // Amavasya: the day it holds at sunrise; Darsha Amavasya (for offerings to ancestors) on the day it holds in the afternoon
        const x = sunriseDay(pl, sp), v = firstDay(pl, sp, "aparahna") || x;
        add(x, { id: "amavasya", kind: "vrat", en: adh[0] + MASA[mo.i][0] + " Amavasya", hi: adh[1] + MASA[mo.i][1] + " अमावस्या", href: vratHref("amavasya"), ...base(sp) });
        if (dkey(v) !== dkey(x)) add(v, { id: "amavasya", kind: "vrat", en: "Darsha Amavasya", hi: "दर्श अमावस्या", href: vratHref("amavasya"), darsha: true, ...base(sp) });
      }
    }

    // the twelve sankrantis (Makar Sankranti is listed with the festivals)
    for (const s of sankrantis(fromMs - 2 * MS, toMs + 2 * MS)) {
      if (s.rashi === 9) continue;
      const l = local(pl, s.ms);
      add(l, { id: "sankranti", kind: "sankranti", en: RASHI[s.rashi][0] + " Sankranti", hi: RASHI[s.rashi][1] + " संक्रान्ति", href: vratHref("sankranti"), rashi: s.rashi, ms: s.ms });
    }
    const rank = { festival: 0, vrat: 1, sankranti: 2 };
    out.sort((a, b) => dkey(a) - dkey(b) || rank[a.kind] - rank[b.kind]);
    return (evCache[ck] = out);
  }

  // Ekadashi: the day of the fast for Smartas (householders) and for Vaishnavas. The rules below reproduce every Ekadashi date
  // Drik Panchang published for New Delhi in 2026 and 2027 (tools/panchang_drik_check.cjs). In words:
  // Smarta: fast on a day when Ekadashi holds at sunrise (the later one when it holds at two sunrises), provided the next sunrise is
  //   still in Dvadashi so the fast can be broken in Dvadashi. Otherwise (Ekadashi touches no sunrise, or Dvadashi touches none) fast
  //   on the day before, the day on which Ekadashi begins; the later day is then the alternative (gauna) day.
  // Vaishnava: Ekadashi must hold at arunodaya, four ghatikas (96 minutes) before sunrise; a day with Dashami at arunodaya is
  //   rejected. When Ekadashi holds at two arunodayas the second day is kept, and when it also holds at both sunrises the fast moves
  //   to the Dvadashi day (unmilini). When it holds at no arunodaya, the day after it begins.
  function ekadashiDays(pl, sp) {
    const s = startDay(pl, sp), days = [0, 1, 2, 3].map((k) => addDays(s.y, s.m, s.d, k));
    const srs = days.map((x) => sun(pl, x.y, x.m, x.d).sr);
    const dvEnd = reach(elongApp, ((sp.n + 1) * 12) % 360, sp.end + MS, RATE.tithi);
    const atSr = [0, 1, 2].filter((k) => srs[k] && srs[k] >= sp.start && srs[k] < sp.end);
    const dvAt = (k) => !!(srs[k] && srs[k] >= sp.end && srs[k] < dvEnd);
    let smarta, gauna = null;
    if (atSr.length) {
      const last = atSr[atSr.length - 1];
      if (dvAt(last + 1)) smarta = days[last];
      else { smarta = atSr.length > 1 ? days[atSr[0]] : days[Math.max(0, last - 1)]; gauna = days[last]; }
    } else { smarta = days[0]; gauna = days[1]; }
    const aru = [0, 1, 2].filter((k) => srs[k] && srs[k] - 96 * 60000 >= sp.start && srs[k] - 96 * 60000 < sp.end);
    let vaishnava;
    if (!aru.length) vaishnava = days[1];
    else if (aru.length === 1) vaishnava = days[aru[0]];
    else vaishnava = atSr.includes(aru[0]) && atSr.includes(aru[1]) ? days[aru[1] + 1] : days[aru[1]];
    return { smarta, vaishnava, gauna };
  }

  // the moments the sidereal Sun enters each sign, between two instants: [{ rashi, ms }]
  function sankrantis(fromMs, toMs) {
    const out = [];
    let t = fromMs, s = Math.floor(sunSid(t) / 30);
    while (t < toMs) {
      const t2 = Math.min(t + 2 * MS, toMs), s2 = Math.floor(sunSid(t2) / 30);
      if (s2 !== s) { out.push({ rashi: s2, ms: reach(sunSid, s2 * 30, t, 0.9856) }); s = s2; }
      t = t2;
    }
    return out;
  }

  G.Panchang = { PLACES, MASA, TITHI, NAKSHATRA, FEST, VRATA, tithiName, tithiAt, tithiSpan, months, festivals, now, nextVrata, local, offsetMin, sun, sankranti,
    day, month, events, EKADASHI, RITU, AYANA, YOGA, KARANA, RASHI, VARA, RAHU_PART, lunarMonth, samvat, sankrantis,
    _: { refMoment, firstDay, ekadashiDays, madhyahnaDay, sunriseDay, moonriseOf, moonEvent, reach, parts, elong, elongApp, moonSid, sunSid, yogaLon, localMidnight, phaseAfter, dayFor } };
})(typeof window !== "undefined" ? window : globalThis);
