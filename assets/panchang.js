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
    // added Dec 2026: the other large Indian cities, a few tirthas, and the main cities of the diaspora. Coordinates and time zones
    // from GeoNames (through Open-Meteo's geocoder, the one /api/geo uses), city centres, checked by name, state and country.
    pune: { en: "Pune", hi: "पुणे", lat: 18.5196, lon: 73.8554, tz: "Asia/Kolkata" },
    surat: { en: "Surat", hi: "सूरत", lat: 21.1959, lon: 72.8302, tz: "Asia/Kolkata" },
    kanpur: { en: "Kanpur", hi: "कानपुर", lat: 26.4652, lon: 80.3498, tz: "Asia/Kolkata" },
    nagpur: { en: "Nagpur", hi: "नागपुर", lat: 21.1463, lon: 79.0849, tz: "Asia/Kolkata" },
    indore: { en: "Indore", hi: "इन्दौर", lat: 22.7179, lon: 75.8333, tz: "Asia/Kolkata" },
    bhopal: { en: "Bhopal", hi: "भोपाल", lat: 23.2547, lon: 77.4029, tz: "Asia/Kolkata" },
    visakhapatnam: { en: "Visakhapatnam", hi: "विशाखापट्टनम", lat: 17.6801, lon: 83.2016, tz: "Asia/Kolkata" },
    vadodara: { en: "Vadodara", hi: "वडोदरा", lat: 22.2994, lon: 73.2081, tz: "Asia/Kolkata" },
    coimbatore: { en: "Coimbatore", hi: "कोयम्बटूर", lat: 11.0055, lon: 76.9661, tz: "Asia/Kolkata" },
    kochi: { en: "Kochi", hi: "कोच्चि", lat: 9.9399, lon: 76.2602, tz: "Asia/Kolkata" },
    thiruvananthapuram: { en: "Thiruvananthapuram", hi: "तिरुवनन्तपुरम", lat: 8.4855, lon: 76.9492, tz: "Asia/Kolkata" },
    ludhiana: { en: "Ludhiana", hi: "लुधियाना", lat: 30.912, lon: 75.8538, tz: "Asia/Kolkata" },
    agra: { en: "Agra", hi: "आगरा", lat: 27.1833, lon: 78.0167, tz: "Asia/Kolkata" },
    nashik: { en: "Nashik", hi: "नासिक", lat: 19.9973, lon: 73.791, tz: "Asia/Kolkata" },
    vijayawada: { en: "Vijayawada", hi: "विजयवाड़ा", lat: 16.5074, lon: 80.6466, tz: "Asia/Kolkata" },
    madurai: { en: "Madurai", hi: "मदुरै", lat: 9.919, lon: 78.1195, tz: "Asia/Kolkata" },
    meerut: { en: "Meerut", hi: "मेरठ", lat: 28.98, lon: 77.7064, tz: "Asia/Kolkata" },
    rajkot: { en: "Rajkot", hi: "राजकोट", lat: 22.2916, lon: 70.7932, tz: "Asia/Kolkata" },
    jamshedpur: { en: "Jamshedpur", hi: "जमशेदपुर", lat: 22.8028, lon: 86.1855, tz: "Asia/Kolkata" },
    srinagar: { en: "Srinagar", hi: "श्रीनगर", lat: 34.0857, lon: 74.8055, tz: "Asia/Kolkata" },
    jabalpur: { en: "Jabalpur", hi: "जबलपुर", lat: 23.167, lon: 79.9501, tz: "Asia/Kolkata" },
    prayagraj: { en: "Prayagraj", hi: "प्रयागराज", lat: 25.4448, lon: 81.8432, tz: "Asia/Kolkata" },
    dhanbad: { en: "Dhanbad", hi: "धनबाद", lat: 23.7976, lon: 86.4299, tz: "Asia/Kolkata" },
    aurangabad: { en: "Chhatrapati Sambhajinagar", hi: "छत्रपति सम्भाजीनगर", lat: 19.8776, lon: 75.3423, tz: "Asia/Kolkata" },
    jodhpur: { en: "Jodhpur", hi: "जोधपुर", lat: 26.2684, lon: 73.0059, tz: "Asia/Kolkata" },
    ranchi: { en: "Ranchi", hi: "राँची", lat: 23.3432, lon: 85.3094, tz: "Asia/Kolkata" },
    raipur: { en: "Raipur", hi: "रायपुर", lat: 21.2333, lon: 81.6333, tz: "Asia/Kolkata" },
    gwalior: { en: "Gwalior", hi: "ग्वालियर", lat: 26.2298, lon: 78.1734, tz: "Asia/Kolkata" },
    chandigarh: { en: "Chandigarh", hi: "चण्डीगढ़", lat: 30.7363, lon: 76.7884, tz: "Asia/Kolkata" },
    kota: { en: "Kota", hi: "कोटा", lat: 25.1825, lon: 75.8391, tz: "Asia/Kolkata" },
    guwahati: { en: "Guwahati", hi: "गुवाहाटी", lat: 26.1844, lon: 91.7458, tz: "Asia/Kolkata" },
    bhubaneswar: { en: "Bhubaneswar", hi: "भुवनेश्वर", lat: 20.2724, lon: 85.8338, tz: "Asia/Kolkata" },
    dehradun: { en: "Dehradun", hi: "देहरादून", lat: 30.3244, lon: 78.0339, tz: "Asia/Kolkata" },
    mysuru: { en: "Mysuru", hi: "मैसूरु", lat: 12.2979, lon: 76.6393, tz: "Asia/Kolkata" },
    ujjain: { en: "Ujjain", hi: "उज्जैन", lat: 23.1824, lon: 75.7764, tz: "Asia/Kolkata" },
    haridwar: { en: "Haridwar", hi: "हरिद्वार", lat: 29.9479, lon: 78.1603, tz: "Asia/Kolkata" },
    mathura: { en: "Mathura", hi: "मथुरा", lat: 27.5035, lon: 77.6722, tz: "Asia/Kolkata" },
    ayodhya: { en: "Ayodhya", hi: "अयोध्या", lat: 26.7991, lon: 82.2047, tz: "Asia/Kolkata" },
    puri: { en: "Puri", hi: "पुरी", lat: 19.7982, lon: 85.8249, tz: "Asia/Kolkata" },
    tirupati: { en: "Tirupati", hi: "तिरुपति", lat: 13.6355, lon: 79.4199, tz: "Asia/Kolkata" },
    london: { en: "London", hi: "लन्दन", lat: 51.5074, lon: -0.1278, tz: "Europe/London" },
    newyork: { en: "New York", hi: "न्यूयॉर्क", lat: 40.7128, lon: -74.006, tz: "America/New_York" },
    toronto: { en: "Toronto", hi: "टोरण्टो", lat: 43.6532, lon: -79.3832, tz: "America/Toronto" },
    dubai: { en: "Dubai", hi: "दुबई", lat: 25.2048, lon: 55.2708, tz: "Asia/Dubai" },
    singapore: { en: "Singapore", hi: "सिंगापुर", lat: 1.3521, lon: 103.8198, tz: "Asia/Singapore" },
    sydney: { en: "Sydney", hi: "सिडनी", lat: -33.8688, lon: 151.2093, tz: "Australia/Sydney" },
    leicester: { en: "Leicester", hi: "लेस्टर", lat: 52.6386, lon: -1.1317, tz: "Europe/London" },
    birmingham: { en: "Birmingham", hi: "बर्मिंघम", lat: 52.4814, lon: -1.8998, tz: "Europe/London" },
    sanjose: { en: "San Jose", hi: "सैन होज़े", lat: 37.3394, lon: -121.895, tz: "America/Los_Angeles" },
    losangeles: { en: "Los Angeles", hi: "लॉस एंजेलिस", lat: 34.0522, lon: -118.2437, tz: "America/Los_Angeles" },
    chicago: { en: "Chicago", hi: "शिकागो", lat: 41.85, lon: -87.65, tz: "America/Chicago" },
    houston: { en: "Houston", hi: "ह्यूस्टन", lat: 29.7633, lon: -95.3633, tz: "America/Chicago" },
    dallas: { en: "Dallas", hi: "डैलस", lat: 32.7831, lon: -96.8067, tz: "America/Chicago" },
    washington: { en: "Washington", hi: "वॉशिंगटन", lat: 38.8951, lon: -77.0364, tz: "America/New_York" },
    edison: { en: "Edison, New Jersey", hi: "एडिसन, न्यू जर्सी", lat: 40.5187, lon: -74.4121, tz: "America/New_York" },
    atlanta: { en: "Atlanta", hi: "अटलांटा", lat: 33.749, lon: -84.388, tz: "America/New_York" },
    vancouver: { en: "Vancouver", hi: "वैंकूवर", lat: 49.2497, lon: -123.1193, tz: "America/Vancouver" },
    melbourne: { en: "Melbourne", hi: "मेलबर्न", lat: -37.814, lon: 144.9633, tz: "Australia/Melbourne" },
    perth: { en: "Perth", hi: "पर्थ", lat: -31.9522, lon: 115.8614, tz: "Australia/Perth" },
    auckland: { en: "Auckland", hi: "ऑकलैंड", lat: -36.8485, lon: 174.7635, tz: "Pacific/Auckland" },
    kualalumpur: { en: "Kuala Lumpur", hi: "क्वालालम्पुर", lat: 3.1412, lon: 101.6865, tz: "Asia/Kuala_Lumpur" },
    abudhabi: { en: "Abu Dhabi", hi: "अबू धाबी", lat: 24.4512, lon: 54.397, tz: "Asia/Dubai" },
    doha: { en: "Doha", hi: "दोहा", lat: 25.2855, lon: 51.531, tz: "Asia/Qatar" },
    muscat: { en: "Muscat", hi: "मस्कट", lat: 23.5841, lon: 58.4078, tz: "Asia/Muscat" },
    nairobi: { en: "Nairobi", hi: "नैरोबी", lat: -1.2833, lon: 36.8167, tz: "Africa/Nairobi" },
    durban: { en: "Durban", hi: "डरबन", lat: -29.8579, lon: 31.0292, tz: "Africa/Johannesburg" },
    portlouis: { en: "Port Louis", hi: "पोर्ट लुई", lat: -20.1619, lon: 57.4989, tz: "Indian/Mauritius" },
    suva: { en: "Suva", hi: "सुवा", lat: -18.1368, lon: 178.4253, tz: "Pacific/Fiji" },
    portofspain: { en: "Port of Spain", hi: "पोर्ट ऑफ़ स्पेन", lat: 10.6667, lon: -61.5189, tz: "America/Port_of_Spain" },
    kathmandu: { en: "Kathmandu", hi: "काठमाण्डू", lat: 27.7017, lon: 85.3206, tz: "Asia/Kathmandu" }
  };

  /* ---------- time zone helpers ---------- */
  const fmtCache = {}, offCache = {};
  // (cached per UTC day when the offset is the same at both ends of that day, i.e. on every day without a clock change)
  function offsetMin(tz, ms) {
    const q = Math.floor(ms / MS), k = tz + "|" + q;
    let v = offCache[k];
    if (v === undefined) { const a = offsetRaw(tz, q * MS), b = offsetRaw(tz, q * MS + MS - 1000); v = offCache[k] = a === b ? a : null; }
    return v === null ? offsetRaw(tz, ms) : v;
  }
  function offsetRaw(tz, ms) {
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
  // (results are kept, since the same searches repeat for every place; the store is emptied if it grows large)
  let phaseMemo = {}, phaseN = 0;
  const phaseAfter = (deg, fromMs, days) => {
    const k = deg + "|" + fromMs + "|" + days;
    if (k in phaseMemo) return phaseMemo[k];
    if (++phaseN > 50000) { phaseMemo = {}; phaseN = 0; }
    const r = A().SearchMoonPhase(deg % 360, new Date(fromMs), days);
    return (phaseMemo[k] = r ? r.date.getTime() : null);
  };
  const sunSid = (ms) => G.Kundli.sidereal("Su", T(ms));
  const moonSid = (ms) => G.Kundli.sidereal("Mo", T(ms));
  // start and end of the tithi that holds at an instant
  function tithiSpan(ms) {
    const n = tithiAt(ms);
    return { n, start: phaseAfter((n - 1) * 12, ms - 2 * MS, 2.3), end: phaseAfter(n * 12, ms, 2) };
  }

  /* ---------- lunar months ---------- */
  // New moons are kept in one sorted list that grows as needed, so every call gets exactly the months its own range asks for.
  // (Before Dec 2026 results were cached per 30-day bucket of the range, so a call could be answered with a list computed for another
  // range in the same bucket, which could stop up to about 20 days short of the new range's end.)
  const NM = [];   // [{ t: new moon (ms), sign: sidereal sign of the Sun then }]
  const nmAt = (t) => ({ t, sign: Math.floor(sunSid(t) / 30) });
  function nmCover(a, b) {
    if (!NM.length) { const t = phaseAfter(0, a - 31 * MS, 31); if (!t) return; NM.push(nmAt(t)); }
    for (let g = 0; g < 2000 && NM[0].t > a; g++) { const t = phaseAfter(0, NM[0].t - 31 * MS, 3); if (!t || t >= NM[0].t - 20 * MS) break; NM.unshift(nmAt(t)); }
    for (let g = 0; g < 2000 && NM[NM.length - 1].t < b; g++) { const t = phaseAfter(0, NM[NM.length - 1].t + 26 * MS, 6); if (!t) break; NM.push(nmAt(t)); }
  }
  const monthMemo = {};
  // amanta months from the first new moon after (from - 40 days) to the last one before (to + 40 days):
  // { s, e (new moons), idx (0 = Chaitra), adhika }
  function months(fromMs, toMs) {
    const a = fromMs - 40 * MS, b = toMs + 40 * MS, key = a + "," + b;
    if (monthMemo[key]) return monthMemo[key];
    nmCover(a, b);
    const sel = NM.filter((x) => x.t >= a && x.t < b), out = [];
    for (let i = 0; i + 1 < sel.length; i++) out.push({ s: sel[i].t, e: sel[i + 1].t, idx: (sel[i].sign + 1) % 12, adhika: sel[i].sign === sel[i + 1].sign });
    return (monthMemo[key] = out);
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
    "vaikuntha-ekadashi": { p: "S", t: 11, rule: "sunrise", dhanu: true },
    // added Dec 2026 (round 2). Each rule was checked against Drik Panchang for 2026 and 2027 (tools/panchang_fest_ref.json,
    // tools/panchang_fest_check.cjs); the sources are given where the rule is applied, in festivals() and in festRules() below.
    "ugadi": { mas: 0, p: "S", t: 1, rule: "sunrise" },
    "gudi-padwa": { mas: 0, p: "S", t: 1, rule: "sunrise" },
    "buddha-purnima": { mas: 1, p: "S", t: 15, rule: "sunrise" },
    "vat-savitri": { mas: 2, p: "K", t: 15, rule: "aparahna", vrat: true },
    "vat-purnima": { mas: 2, p: "S", t: 15, rule: "madhyahna", vrat: true },
    "rath-yatra": { mas: 3, p: "S", t: 2, rule: "sunrise" },
    "nag-panchami": { mas: 4, p: "S", t: 5, rule: "nagPanchami" },
    "raksha-bandhan": { mas: 4, p: "S", t: 15, rule: "sunrise", rakhi: true },
    "hartalika-teej": { mas: 5, p: "S", t: 3, rule: "sunrise", vrat: true },
    "rishi-panchami": { mas: 5, p: "S", t: 5, rule: "madhyahna", vrat: true },
    "anant-chaturdashi": { mas: 5, p: "S", t: 14, rule: "anant" },
    "pitru-paksha": { span: [{ mas: 5, p: "S", t: 15, rule: "aparahna" }, { mas: 6, p: "K", t: 15, rule: "aparahna" }] },
    "durga-puja": { span: [{ mas: 6, p: "S", t: 6, rule: "lastSunrise" }, { mas: 6, p: "S", t: 10, rule: "sunrise" }] },
    "karva-chauth": { mas: 7, p: "K", t: 4, rule: "moonrise", vrat: true },
    "ahoi-ashtami": { mas: 7, p: "K", t: 8, rule: "pradosh", vrat: true },
    "dhanteras": { mas: 7, p: "K", t: 13, rule: "pradosh" },
    "naraka-chaturdashi": { mas: 7, p: "K", t: 14, rule: "dawnMoonrise" },
    "bhai-dooj": { mas: 7, p: "S", t: 2, rule: "yamaDvitiya" },
    "tulsi-vivah": { mas: 7, p: "S", t: 12, rule: "sunrise" },
    "kartik-purnima": { mas: 7, p: "S", t: 15, rule: "sunrise" },
    "shani-jayanti": { mas: 2, p: "K", t: 15, rule: "sunrise" },
    "gayatri-jayanti": { mas: 2, p: "S", t: 11, rule: "sunrise" },
    "skanda-shashti": { mas: 7, p: "S", t: 6, rule: "sunset" },      // Soorasamharam
    "kali-puja": { mas: 7, p: "K", t: 15, rule: "nishita" },         // Bengal: Shyama puja at midnight
    // solar and nakshatra festivals (regional solar calendars, solarMonths() below)
    "lohri": { eve: "makar-sankranti" },
    "pongal": { solar: "tamil", month: 9 },
    "puthandu": { solar: "tamil", month: 0 },
    "vishu": { solar: "malayalam", month: 8, dawn: true },
    "baisakhi": { solarDay: 0 },
    "bohag-bihu": { solar: "assamese", month: 0 },
    "pohela-boishakh": { solar: "bengali", month: 0 },
    "onam": { nak: 21, solar: "malayalam", month: 0, at: "sunrise" },
    "thaipusam": { nak: 7, solar: "tamil", month: 9, at: "night" },
    "karthigai-deepam": { nak: 2, solar: "tamil", month: 7, at: "night" }
  };

  // lunar months matching (mas, p) in nija months; returns the tithi span for tithi t
  // (the month list runs 35 days past `to`, and the last month is no longer skipped, so a Shukla tithi in the last month of a short
  // range is not lost; a Krishna tithi needs the next month for its name and always has it)
  function spansFor(mas, p, t, fromMs, toMs, adhika) {
    const ms = months(fromMs, toMs + 35 * MS), out = [];
    for (let i = 0; i < ms.length; i++) {
      const M = ms[i];
      if (M.adhika && !adhika) continue;
      let ok;
      if (mas === undefined) ok = !M.adhika;
      else if (p === "S") ok = M.idx === mas;
      // Krishna paksha: named by the next month, also when that one is the adhika month (it has the name of the nija month after it). Drik
      // Panchang: Jyeshtha Krishna Amavasya (Vat Savitri) on 16 May 2026, before Adhika Jyeshtha. Until Dec 2026 such a paksha was skipped.
      else { const N = ms[i + 1]; ok = !!N && N.idx === mas; }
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
  function festivals(place, fromMs, toMs, opt) {
    const pl = typeof place === "string" ? PLACES[place] : place, out = [], lean = !!(opt && opt.lean);
    for (const id of Object.keys(FEST)) {
      const r = FEST[id];
      if (opt && opt.only && !opt.only.includes(id)) continue;   // a caller that wants a few ids only (pages/yearly.mjs)
      if (r.solar || r.solarDay !== undefined || r.eve || r.span || r.rakhi || NEW_RULE[r.rule]) { out.push(...festRules(id, r, pl, fromMs, toMs, lean)); continue; }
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
    // Krishna paksha: named by the next month (purnimanta), but adhika only if this amanta month is the adhika one (Drik Panchang,
    // 10 May 2026: "Jyeshtha" for the Krishna paksha before Adhika Jyeshtha; this used to say Adhika Jyeshtha)
    if (mo && td.p === "K") { const nx = months(ms, ms + 40 * MS).find((M) => M.s === mo.e); if (nx) { masa = nx.idx; adhika = mo.adhika; } }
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
  const mrCache = {};
  const moonriseOf = (pl, y, m, d) => {
    const k = pl.lat + "," + pl.lon + "," + pl.tz + "," + y + "-" + m + "-" + d;
    if (k in mrCache) return mrCache[k];
    const n = addDays(y, m, d, 1); return (mrCache[k] = moonEvent(pl, +1, localMidnight(pl, y, m, d), localMidnight(pl, n.y, n.m, n.d)));
  };
  // the 30 tithi boundaries of an amanta month (apparent elongation), shared by every place: [M.s ~ start of 1, end of 1, ..., end of 30]
  const boundMemo = {};
  function tithiBounds(M) {
    if (boundMemo[M.s]) return boundMemo[M.s];
    const b = [reach(elongApp, 0, M.s, RATE.tithi)];
    for (let n = 1; n <= 30; n++) b.push(reach(elongApp, (n * 12) % 360, n === 30 ? M.e : b[n - 1] + (12 / RATE.tithi) * MS, RATE.tithi));
    return (boundMemo[M.s] = b);
  }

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
  // Krishna Chaturdashi and both halves of Amavasya) are Shakuni, Chatushpada, Naga; the 56 between cycle through the seven moving ones
  // (Surya Siddhanta 2.67-68; SS lists the fixed ones as Shakuni, Naga, Chatushpada, Kimstughna, but almanacs today, Drik Panchang and
  // the kundli engine put Chatushpada before Naga, and so does this).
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
  // Vikram Samvat (north Indian, chaitradi): the year begins at Chaitra Shukla Pratipada (Nirnaya Sindhu 2: "चैत्रशुक्लप्रतिपदि
  // वत्सरारम्भः"), i.e. at the new moon that begins the amanta month Chaitra; when Chaitra is adhika the year begins with the adhika
  // month (Nirnaya Sindhu 2, Kamalakara's own view; Dharmasindhu 2 for the year's name). Before it in a Gregorian year: year + 56,
  // from it: year + 57. Shaka Samvat as printed in panchangs: Vikram - 135 (Sewell and Dikshit, The Indian Calendar, 1896, art. 71).
  const yearStart = {};
  function chaitraStart(Y) {
    if (yearStart[Y] !== undefined) return yearStart[Y];
    const lo = Date.UTC(Y, 1, 10), hi = Date.UTC(Y, 4, 10), M = months(lo, hi).find((x) => x.idx === 0 && x.s >= lo && x.s < hi);   // first Chaitra, adhika or not
    return (yearStart[Y] = M ? M.s : Date.UTC(Y, 2, 25));
  }
  function samvat(ms) {
    const Y = new Date(ms).getUTCFullYear(), v = ms >= chaitraStart(Y) ? Y + 57 : Y + 56;
    return { vikram: v, shaka: v - 135 };
  }

  /* ---------- muhurtas ---------- */
  // Day and night are each fifteen muhurtas of equal length (Muhurta Chintamani 6.52-53, Wikisource numbering; 6.50-51 in the
  // Nirnaya Sagar edition with the Piyushadhara, which quotes Kashyapa: "अह्नः पञ्चदशो भागो मुहूर्तोऽथ तथा निशि").
  // Rahu kaal: the day (sunrise to sunset) in eight equal parts; Rahu takes part 8, 2, 7, 5, 6, 4, 3 on Sunday..Saturday. Popular
  // practice from south Indian almanacs; no classical text for this order was found (not in Muhurta Chintamani or BPHS).
  const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];
  // Gulika and Yamaghantaka (Yamaganda): BPHS 3.66-69: the day in eight parts, counted from the lord of the weekday in weekday order,
  // the eighth part without a lord; Saturn's part is Gulika, Jupiter's is Yamaghantaka.
  const lordPart = (planetWd, wd) => ((planetWd - wd + 7) % 7) + 1;
  const eighth = (sr, ss, k) => [sr + ((k - 1) * (ss - sr)) / 8, sr + (k * (ss - sr)) / 8];
  // the k-th of the 15 muhurtas from `s` over a span of `len`
  const muh15 = (s, len, k) => [s + ((k - 1) * len) / 15, s + (k * len) / 15];
  // Muhurtas barred on each weekday (dur muhurta), Muhurta Chintamani 6.54 (6.52 Nirnaya Sagar): "रवावर्यमा ब्रह्मरक्षश्च सोमे कुजे
  // वह्निपित्र्ये बुधे चाभिजित्स्यात्। गुरौ तोयरक्षो भृगौ ब्रह्मपित्र्ये शनावीशसार्पौ". With the day list of 6.52 (Girisha, Bhujaga, Mitra,
  // Pitri, Vasu, Ambu, Vishve, Abhijit, Vidhata, Indra, Indranala, Nirriti, Udakanatha, Aryaman, Bhaga) and the night list of 6.53
  // (Vahni is the 7th of the night): Sunday day 14; Monday day 9, 12; Tuesday day 4 and night 7; Wednesday day 8; Thursday day 6, 12;
  // Friday day 4, 9; Saturday day 1, 2. These reproduce Drik Panchang's dur muhurtam on all seven weekdays.
  const DUR = [[["d", 14]], [["d", 9], ["d", 12]], [["d", 4], ["n", 7]], [["d", 8]], [["d", 6], ["d", 12]], [["d", 4], ["d", 9]], [["d", 1], ["d", 2]]];
  function muhurtas(wd, sr, ss, prevSs, nextSr) {
    if (!sr || !ss) return { brahma: null, abhijit: null, vijaya: null, nishita: null, pradosh: null, rahu: null, yamaganda: null, gulika: null, dur: [] };
    const day = ss - sr, nightBefore = prevSs ? sr - prevSs : null, night = nextSr ? nextSr - ss : null;
    return {
      // Brahma muhurta: the 14th muhurta of the night (Arunadatta on Ashtanga Hridaya, Sutrasthana 2.1: "रात्रेश्चतुर्दशो मुहूर्तो
      // ब्राह्मो मुहूर्तः"), i.e. it ends one night-muhurta before sunrise
      brahma: nightBefore ? muh15(prevSs, nightBefore, 14) : null,
      // Abhijit: the 8th muhurta of the day (MC 6.52; the Piyushadhara: "अष्टमोऽभिजित्"); barred on Wednesday (MC 6.54)
      abhijit: wd === 3 ? null : muh15(sr, day, 8),
      // Vijaya: the 11th muhurta of the day (Dharmasindhu 2, Vijayadashami: "एकादशो मुहूर्तोऽपि विजयः परिकीर्तितः")
      vijaya: muh15(sr, day, 11),
      // Nishita: the 8th muhurta of the night (Dharmasindhu 2, Janmashtami: "स्थूलदृष्ट्याऽष्टमो मुहूर्तो निशीथः")
      nishita: night ? muh15(ss, night, 8) : null,
      // Pradosh kaal: the three muhurtas after sunset (Dharmasindhu 1, Trayodashi: "सूर्यास्तमयोत्तरत्रिमुहूर्तात्मकप्रदोष"; Nirnaya Sindhu 2)
      pradosh: night ? [ss, ss + (3 * night) / 15] : null,
      rahu: eighth(sr, ss, RAHU_PART[wd]),
      yamaganda: eighth(sr, ss, lordPart(4, wd)),
      gulika: eighth(sr, ss, lordPart(6, wd)),
      dur: DUR[wd].filter(([k]) => k === "d" || night).map(([k, n]) => (k === "d" ? muh15(sr, day, n) : muh15(ss, night, n)))
    };
  }

  /* ---------- the panchang of a civil day ----------
     The five limbs (Surya Siddhanta 2.64-68): a nakshatra is 800 minutes of arc of the Moon's sidereal longitude (2.64), a yoga the same
     span of the sum of the Sun's and Moon's longitudes (2.65), a tithi 720 minutes of the Moon's distance from the Sun (2.64, 2.66), a
     karana half a tithi (2.67-68). Every one that runs between this sunrise and the next is listed, with its start and end. */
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
      sunrise: a.sr, sunset: a.ss, nextSunrise: b.sr, from: s0, to: s1,
      moonrise: moonEvent(pl, +1, s0, s1), moonset: moonEvent(pl, -1, s0, s1),
      tithi, nakshatra, yoga, karana,
      vara: nm(VARA[wd]),
      paksha: tithi[0].p,
      masa: masaObj(lm && lm.purnimanta), amanta: masaObj(lm && lm.amanta), purnimanta: masaObj(lm && lm.purnimanta),
      samvat: samvat(s0),
      // ritu by the amanta lunar month, two months to a season (Amarakosha 1.4.13: "द्वौ द्वौ मार्गादि मासौ स्यादृतुः", from Margashirsha:
      // Hemanta, Shishira, Vasanta, Grishma, Varsha, Sharad); this is Drik Panchang's "Vedic ritu"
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
  // By the purnimanta month (0 = Chaitra) and paksha, as in the Ekadashi mahatmyas of the Padma Purana, Uttara Khanda (Krishna to
  // Yudhishthira; chapter numbers as on Sanskrit Wikisource, पद्मपुराणम्/खण्डः ६ (उत्तरखण्डः)), which count each month from its Krishna
  // paksha (ch. 39: "उत्पन्ना चासिते पक्षे ... मार्गशीर्ष"; ch. 46: "चैत्रमास्यसिते पक्षे नाम्ना वै पापमोचनी"). The same names are listed
  // in the Shabdakalpadruma (एकादशी) and Garga Samhita 4.8.11-17. `ref` is the Padma Purana chapter; `alt` other names; `popular` marks
  // a name that is common usage but was not found in those texts (the textual name is then in `text`).
  const EK = (masa, p, en, hi, ref, extra) => ({ masa, p, adhika: false, en, hi, ref: "Padma Purana, Uttara Khanda " + ref, alt: [], popular: false, ...extra });
  const EKADASHI = [
    EK(0, "K", "Papamochani", "पापमोचनी", 46), EK(0, "S", "Kamada", "कामदा", 47),
    EK(1, "K", "Varuthini", "वरूथिनी", 48), EK(1, "S", "Mohini", "मोहिनी", 49),
    EK(2, "K", "Apara", "अपरा", 50), EK(2, "S", "Nirjala", "निर्जला", 51),
    EK(3, "K", "Yogini", "योगिनी", 52), EK(3, "S", "Devshayani", "देवशयनी", 53, { alt: [{ en: "Padma", hi: "पद्मा" }] }),
    EK(4, "K", "Kamika", "कामिका", 54), EK(4, "S", "Shravana Putrada", "श्रावण पुत्रदा", 55, { alt: [{ en: "Pavitra", hi: "पवित्रा" }] }),
    EK(5, "K", "Aja", "अजा", 56), EK(5, "S", "Padma (Parivartini)", "पद्मा (परिवर्तिनी)", 57, { alt: [{ en: "Parivartini", hi: "परिवर्तिनी" }, { en: "Vamana", hi: "वामना" }], text: { en: "Padma", hi: "पद्मा" } }),
    EK(6, "K", "Indira", "इन्दिरा", 58), EK(6, "S", "Papankusha", "पापांकुशा", 59),
    EK(7, "K", "Rama", "रमा", 60), EK(7, "S", "Prabodhini (Devuthani)", "प्रबोधिनी (देवउठनी)", 61, { alt: [{ en: "Devuthani", hi: "देवउठनी" }, { en: "Haribodhini", hi: "हरिबोधिनी" }], text: { en: "Prabodhini", hi: "प्रबोधिनी" } }),
    EK(8, "K", "Utpanna", "उत्पन्ना", 39), EK(8, "S", "Mokshada", "मोक्षदा", 39),
    EK(9, "K", "Saphala", "सफला", 40), EK(9, "S", "Pausha Putrada", "पौष पुत्रदा", 41),
    EK(10, "K", "Shattila", "षट्तिला", 42), EK(10, "S", "Jaya", "जया", 43),
    EK(11, "K", "Vijaya", "विजया", 44), EK(11, "S", "Amalaki", "आमलकी", 45),
    // the adhika (Purushottama) month: the Padma Purana names its Krishna paksha Ekadashi Kamala (ch. 62) and its Shukla paksha one
    // Kamada (ch. 63); north Indian calendars, Drik Panchang among them, call them Parama and Padmini (popular names, not found in a text)
    { masa: null, p: "S", adhika: true, en: "Padmini", hi: "पद्मिनी", ref: "Padma Purana, Uttara Khanda 63", alt: [{ en: "Kamada", hi: "कामदा" }], popular: true, text: { en: "Kamada", hi: "कामदा" } },
    { masa: null, p: "K", adhika: true, en: "Parama", hi: "परमा", ref: "Padma Purana, Uttara Khanda 62", alt: [{ en: "Kamala", hi: "कमला" }], popular: true, text: { en: "Kamala", hi: "कमला" } }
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
    "gita-jayanti": ["Gita Jayanti", "गीता जयन्ती"], "vaikuntha-ekadashi": ["Vaikuntha Ekadashi", "वैकुण्ठ एकादशी"],
    // round 2 (names as in the brief for the festival guide; the vrats as on /vrat/)
    ugadi: ["Ugadi", "उगादि"], "gudi-padwa": ["Gudi Padwa", "गुड़ी पड़वा"], "buddha-purnima": ["Buddha Purnima", "बुद्ध पूर्णिमा"],
    "vat-savitri": ["Vat Savitri", "वट सावित्री"], "vat-purnima": ["Vat Purnima", "वट पूर्णिमा"], "rath-yatra": ["Rath Yatra", "रथ यात्रा"],
    "nag-panchami": ["Nag Panchami", "नाग पंचमी"], "raksha-bandhan": ["Raksha Bandhan", "रक्षा बन्धन"], "hartalika-teej": ["Hartalika Teej", "हरतालिका तीज"],
    "rishi-panchami": ["Rishi Panchami", "ऋषि पंचमी"], "anant-chaturdashi": ["Anant Chaturdashi", "अनन्त चतुर्दशी"], "pitru-paksha": ["Pitru Paksha", "पितृ पक्ष"],
    "durga-puja": ["Durga Puja", "दुर्गा पूजा"], "karva-chauth": ["Karva Chauth", "करवा चौथ"], "ahoi-ashtami": ["Ahoi Ashtami", "अहोई अष्टमी"],
    dhanteras: ["Dhanteras", "धनतेरस"], "naraka-chaturdashi": ["Naraka Chaturdashi", "नरक चतुर्दशी"], "bhai-dooj": ["Bhai Dooj", "भाई दूज"],
    "tulsi-vivah": ["Tulsi Vivah", "तुलसी विवाह"], "kartik-purnima": ["Kartik Purnima", "कार्तिक पूर्णिमा"], lohri: ["Lohri", "लोहड़ी"],
    pongal: ["Pongal", "पोंगल"], puthandu: ["Puthandu", "पुथण्डु"], vishu: ["Vishu", "विषु"], baisakhi: ["Baisakhi", "बैसाखी"],
    "bohag-bihu": ["Bohag Bihu", "बोहाग बिहू"], "pohela-boishakh": ["Pohela Boishakh", "पोइला बैशाख"], onam: ["Onam", "ओणम"],
    thaipusam: ["Thaipusam", "थैपूसम"], "karthigai-deepam": ["Karthigai Deepam", "कार्तिगै दीपम्"],
    "shani-jayanti": ["Shani Jayanti", "शनि जयन्ती"], "gayatri-jayanti": ["Gayatri Jayanti", "गायत्री जयन्ती"],
    "skanda-shashti": ["Skanda Shashthi (Soorasamharam)", "स्कन्द षष्ठी (सूरसंहारम्)"], "kali-puja": ["Kali Puja", "काली पूजा"]
  };
  // the first and last day of a span festival, as listed in events()
  const SPAN_NAME = {
    "pitru-paksha": [["Pitru Paksha begins", "पितृ पक्ष आरम्भ"], ["Sarva Pitru Amavasya, Pitru Paksha ends", "सर्वपितृ अमावस्या, पितृ पक्ष समाप्त"]],
    "durga-puja": [["Durga Puja begins (Shashthi)", "दुर्गा पूजा आरम्भ (षष्ठी)"], ["Durga Puja ends (Dashami)", "दुर्गा पूजा समाप्त (दशमी)"]]
  };
  // festival ids that have no article of their own on /festivals/; the annual vrats link to /vrat/
  const FEST_ANCHOR = { "ram-navami": "chaitra-navratri" };
  const VRAT_ANCHOR = { "vat-purnima": "vat-savitri" };
  const guide = (h) => (G.guideHref ? G.guideHref(h) : h);   // the guide page where there is one (app.js, in the browser)
  const festHref = (id) => guide(FEST[id] && FEST[id].vrat ? "/vrat/#" + (VRAT_ANCHOR[id] || id) : "/festivals/#" + (FEST_ANCHOR[id] || id));
  const vratHref = (id) => guide("/vrat/#" + id);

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

    // festivals (FEST rules above); asked from a month earlier so that a Shravan that began before the range still gives its Mondays
    for (const x of festivals(pl, fromMs - 32 * MS, toMs + 3 * MS, { lean: true })) {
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
      // (solar and nakshatra festivals carry the tithi of their day only for older callers; it is not their rule, so it is left out here)
      const tw = x.start && !x.tithiOfDay ? { tithi: x.tithi, p: x.p, start: x.start, end: x.endMs, masa: masaObj({ i: x.masa, adhika: false }) } : {};
      const more = {};
      for (const k of ["rakhi", "solar", "nak", "span"]) if (x[k]) more[k] = x[k];
      if (FEST[x.id] && FEST[x.id].vrat) more.vrat = true;
      if (x.span) {
        // a span festival (Pitru Paksha, Durga Puja): its first and its last day
        const sn = SPAN_NAME[x.id];
        add(x, { id: x.id, kind: "festival", en: sn[0][0], hi: sn[0][1], href: festHref(x.id), spanPart: "start", ...more, ...tw });
        add(x.end, { id: x.id, kind: "festival", en: sn[1][0], hi: sn[1][1], href: festHref(x.id), spanPart: "end", ...more });
        continue;
      }
      if (x.dahan) add(x.dahan, { id: x.id, kind: "festival", en: "Holika Dahan", hi: "होलिका दहन", href: festHref(x.id), ...tw });
      // a solar festival carries its sankranti (ms, sign), a nakshatra festival the nakshatra's span (start, end), as the tithi festivals
      // carry their tithi; there is no tithi window on either
      const own = x.nak ? { start: x.nak.start, end: x.nak.end } : x.solar ? { ms: x.solar.ms, sign: x.solar.rashi } : { ms: x.ms };
      add(x, { id: x.id, kind: "festival", en: nmF[0], hi: nmF[1], href: festHref(x.id), ...own, ...more, ...tw });
    }

    // monthly observances, from each amanta month that overlaps the range
    const list = months(fromMs - 40 * MS, toMs + 40 * MS);
    for (let i = 0; i + 1 < list.length; i++) {
      const M = list[i], N = list[i + 1];
      if (M.e < fromMs - 3 * MS || M.s > toMs + 3 * MS) continue;
      // tithi n of this month (apparent elongation)
      const TB = tithiBounds(M), span = (n) => ({ n, start: TB[n - 1], end: TB[n] });
      const pm = (n) => (n <= 15 ? { i: M.idx, adhika: M.adhika } : { i: N.idx, adhika: M.adhika });   // purnimanta month of tithi n
      const base = (sp) => ({ tithi: sp.n, p: sp.n <= 15 ? "S" : "K", start: sp.start, end: sp.end, masa: masaObj(pm(sp.n)) });
      for (const n of [11, 26]) {
        const sp = span(n), mo = pm(n), p = n <= 15 ? "S" : "K", nameE = ekadashiName(mo.i, p, mo.adhika), r = ekadashiDays(pl, sp);
        const en = nameE.en + " Ekadashi", hi = nameE.hi + " एकादशी";
        // a Mahadvadashi moves the Vaishnava fast to Dvadashi (Vanjuli) or names it (Unmilini, Trisprisha); see mahadvadashi() below
        const md = mahadvadashi(pl, sp, r);
        if (md && md.type === "vanjuli") r.vaishnava = md.day;
        const mdOn = (x) => (md && x && dkey(md.day) === dkey(x) ? { mahadvadashi: { type: md.type, en: md.en, hi: md.hi, ref: md.ref } } : {});
        add(r.smarta, { id: "ekadashi", kind: "vrat", en, hi, href: vratHref("ekadashi"), name: nameE, ...base(sp), parana: parana(pl, r.smarta, sp), ...mdOn(r.smarta) });
        if (r.vaishnava && dkey(r.vaishnava) !== dkey(r.smarta)) {
          // Unmilini: the fast is on Dvadashi and almanacs (Drik Panchang among them) list the day by that name
          const um = md && md.type === "unmilini" && dkey(md.day) === dkey(r.vaishnava);
          add(r.vaishnava, { id: "ekadashi", kind: "vrat", en: um ? md.en + " (Vaishnava)" : en + " (Vaishnava)", hi: um ? md.hi + " (वैष्णव)" : hi + " (वैष्णव)", href: vratHref("ekadashi"), name: nameE, vaishnava: true, ...base(sp), parana: parana(pl, r.vaishnava, sp), ...mdOn(r.vaishnava) });
        }
      }
      // Pradosh: the day whose pradosh kaal has the larger share of Trayodashi
      for (const n of [13, 28]) {
        const sp = span(n), x = pradoshDay(pl, sp) || sunriseDay(pl, sp), w = wdOf(x.y, x.m, x.d);
        // named by the weekday, as almanacs do (Soma, Bhauma and Shani pradosh are the ones most kept)
        const special = [["Ravi Pradosh", "रवि प्रदोष"], ["Soma Pradosh", "सोम प्रदोष"], ["Bhauma Pradosh", "भौम प्रदोष"], ["Budha Pradosh", "बुध प्रदोष"], ["Guru Pradosh", "गुरु प्रदोष"], ["Shukra Pradosh", "शुक्र प्रदोष"], ["Shani Pradosh", "शनि प्रदोष"]][w];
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
      add(l, { id: "sankranti", kind: "sankranti", en: RASHI[s.rashi][0] + " Sankranti", hi: RASHI[s.rashi][1] + " संक्रान्ति", href: "/panchang/", rashi: s.rashi, ms: s.ms });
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

  // Parana, breaking the Ekadashi fast, on the day after the fast:
  // - not during Hari Vasara, the first quarter of Dvadashi (Nirnaya Sindhu 1, Ekadashi, quoting the Vishnudharma: "द्वादश्याः प्रथमः
  //   पादो हरिवासरसंज्ञितः। तमतिक्रम्य कुर्वीत पारणं विष्णुतत्परः॥");
  // - within the first three muhurtas of the morning (Dharmasindhu 1: "प्रातर्मुहूर्तत्रयमध्ये एव पारणम्", for a Dvadashi lasting past
  //   midday), and before Dvadashi ends;
  // - if Hari Vasara is still running when those three muhurtas end, not at midday but in the afternoon (Dharmasindhu reports this view:
  //   "अपराह्ण एवेति केचित्"), taken as the fourth fifth of daylight;
  // - if no Dvadashi is left at sunrise, in Trayodashi, in the morning (Dharmasindhu 1: "कलामात्राया अपि द्वादश्या अभावे त्रयोदश्यां पारणम्").
  // These windows reproduce the parana times Drik Panchang gives (checked on five fasts in 2026-27).
  function parana(pl, fast, sp) {
    const x = addDays(fast.y, fast.m, fast.d, 1), a = sun(pl, x.y, x.m, x.d);
    if (!a.sr || !a.ss) return null;
    const L = a.ss - a.sr, dvEnd = reach(elongApp, ((sp.n + 1) * 12) % 360, sp.end + MS, RATE.tithi), dvStart = sp.end;
    const hv = dvStart + (dvEnd - dvStart) / 4, pratah = [a.sr, a.sr + L / 5], apar = [a.sr + 0.6 * L, a.sr + 0.8 * L];
    const base = { y: x.y, m: x.m, d: x.d, hariVasaraEnd: hv, dvadashiEnd: dvEnd };
    if (dvEnd <= a.sr) return { ...base, start: pratah[0], end: pratah[1], rule: "trayodashi" };
    const st = Math.max(a.sr, hv);
    if (st < pratah[1]) return { ...base, start: st, end: Math.min(pratah[1], dvEnd), rule: "pratah" };
    if (dvEnd > apar[0]) return { ...base, start: Math.max(st, apar[0]), end: Math.min(apar[1], dvEnd), rule: "aparahna" };
    return { ...base, start: st, end: dvEnd, rule: "dvadashi" };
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

  /* ======================================================================================================================
     Round 2 (Dec 2026): regional solar calendars, the Mahadvadashis, and the rules of the festivals added to FEST.
     ====================================================================================================================== */

  /* ---------- Mahadvadashi ----------
     Nirnaya Sindhu, pariccheda 1 (Ekadashi; Nirnaya Sagar ed. 1949, archive.org nirnayasindhukamalakarabhattanarayanramacharya
     nirnayasagarpress_202003_423_C): "अथाष्टौ महाद्वादश्यः। तत्र शुद्धाधिकैकादशीयुता द्वादशी उन्मीलिनीसंज्ञा। द्वादश्येव शुद्धाधिका वर्धते चेत्सा
     वञ्जुली। वासरत्रयस्पर्शिनी त्रिस्पृशा। परे पर्वणः संपूर्णाधिकत्वे पक्षवर्धिनी।" (and four more by nakshatra). Hari Bhakti Vilasa 12 (vol. 2 of
     the Hindi edition, archive.org hbv_vol2) quotes the Puranas: Vanjuli, Skanda: "एकादशी भवेत्पूर्णा परतो द्वादशी यदा। तदा ह्येकादशीं त्यक्त्वा
     द्वादश्यां समुपोषयेत्" (12.372); Trisprisha, Narada: "एकादशी द्वादशी च रात्रिशेषे त्रयोदशी। त्रिस्पृशा नाम सा" (12.377); and gives the
     Vaishnava fast on the Mahadvadashi. Read with sunrises at the place:
       Unmilini   Ekadashi at two sunrises, Dvadashi at no more than one;
       Vanjuli    Dvadashi at two sunrises, Ekadashi at no more than one: the Vaishnava fast is on the first of them;
       Trisprisha Dvadashi at no sunrise, so one day runs from Ekadashi at its sunrise to Trayodashi at the next.
     These give the Mahadvadashis Drik Panchang lists for New Delhi in 2026 and 2027 (Unmilini 27 May 2026 and 5 Mar 2027, Vanjuli 24 Aug
     2026, Trisparsha 19 Jan 2027). Pakshavardhini and the four nakshatra Mahadvadashis do not move the fast in Drik's lists and are not
     computed here. */
  const MAHA = { unmilini: ["Unmilini Mahadvadashi", "उन्मीलिनी महाद्वादशी", "12.358-371"], vanjuli: ["Vanjuli Mahadvadashi", "वञ्जुली महाद्वादशी", "12.372-376"],
    trisprisha: ["Trisprisha Mahadvadashi", "त्रिस्पृशा महाद्वादशी", "12.377-388"] };
  const mdMemo = {};
  function mahadvadashi(pl, sp, r) {
    const ends = mdMemo[sp.end] || (mdMemo[sp.end] = (() => { const d = reach(elongApp, ((sp.n + 1) * 12) % 360, sp.end + MS, RATE.tithi); return [d, reach(elongApp, ((sp.n + 2) * 12) % 360, d + MS, RATE.tithi)]; })());
    const [dvEnd, trEnd] = ends;
    const s = startDay(pl, sp), days = [0, 1, 2, 3, 4].map((k) => addDays(s.y, s.m, s.d, k)), srs = days.map((x) => sun(pl, x.y, x.m, x.d).sr);
    const inE = srs.map((t) => !!t && t >= sp.start && t < sp.end), inD = srs.map((t) => !!t && t >= sp.end && t < dvEnd), inT = srs.map((t) => !!t && t >= dvEnd && t < trEnd);
    const nE = inE.filter(Boolean).length, nD = inD.filter(Boolean).length, mk = (type, day) => ({ type, day, en: MAHA[type][0], hi: MAHA[type][1], ref: "Hari Bhakti Vilasa " + MAHA[type][2] });
    if (nE >= 2 && nD <= 1) return mk("unmilini", r.vaishnava);
    if (nD >= 2 && nE <= 1) return mk("vanjuli", days[inD.indexOf(true)]);
    if (nD === 0) { const k = inE.findIndex((v, i) => v && inT[i + 1]); if (k >= 0) return mk("trisprisha", days[k]); }
    return null;
  }

  /* ---------- regional solar calendars ----------
     A solar month begins at a sankranti (the sidereal Sun entering a sign). Which civil day is its first day depends on the region.
     Sewell and Dikshit, The Indian Calendar (1896), art. 28 (archive.org indiancalendarwi00sewerich), with the Hindu day running from
     sunrise to sunrise ("the week-day is counted from sunrise to sunrise", note to art. 28):
       sunset    Tamil country: a sankranti after sunrise and before sunset starts the month that day, after sunset the next day (rule 2a);
       afternoon Malabar (Kerala): the daytime in five parts; within the first three that day, else the next day (rule 2b);
       midnight  Bengal: between sunrise and midnight the next day, after midnight the day after that (rule 1a);
       anytime   Orissa: the day of the sankranti (rule 1b).
     The rule each calendar uses here is the one that reproduces Drik Panchang's month dates for 2026 and 2027 (tools/panchang_solar_ref.json);
     where that differs from Sewell and Dikshit it is said at the calendar.
     Month names: Sewell and Dikshit art. 23 (Tamil, Malayalam and Bengali names), the names Drik Panchang prints for Odia and Assamese.
     Years: Bengali San = Saka + 516 current, begins at the Mesha sankranti; Kollam andu = A.D. - 824 from Chingam (South Malabar; North
     Malabar begins with Kanni); Vilayati (Orissa) begins with the Kanya sankranti, epoch A.D. 592-93 (Sewell and Dikshit art. 71); Tamil
     months carry the solar Saka year, as Tamil panchangs and Drik Panchang print it; Bhaskarabda (Assam) has the number of the Bengali San. */
  const SOLAR = {
    tamil: { first: 0, rule: "sunset", era: ["Shaka", "शक"], names: [["Chithirai", "चित्तिरै"], ["Vaikasi", "वैकासि"], ["Aani", "आनि"], ["Aadi", "आडि"], ["Avani", "आवणि"],
      ["Purattasi", "पुरट्टासि"], ["Aippasi", "ऐप्पसि"], ["Karthigai", "कार्तिगै"], ["Margazhi", "मार्गऴि"], ["Thai", "तै"], ["Maasi", "मासि"], ["Panguni", "पङ्गुनि"]],
      year: (i, st) => (i >= 9 ? st.y - 1 : st.y) - 78 },
    malayalam: { first: 4, rule: "afternoon", era: ["Kollam", "कोल्लम"], names: [["Chingam", "चिङ्ङम्"], ["Kanni", "कन्नि"], ["Thulam", "तुलाम्"], ["Vrischikam", "वृश्चिकम्"],
      ["Dhanu", "धनु"], ["Makaram", "मकरम्"], ["Kumbham", "कुम्भम्"], ["Meenam", "मीनम्"], ["Medam", "मेटम्"], ["Edavam", "इटवम्"], ["Mithunam", "मिथुनम्"], ["Karkidakam", "कर्क्कटकम्"]],
      year: (i, st) => (i >= 5 ? st.y - 1 : st.y) - 824 },
    bengali: { first: 0, rule: "midnight", era: ["Bangabda", "बंगाब्द"], names: [["Boishakh", "बैशाख"], ["Joishtho", "ज्यैष्ठ"], ["Asharh", "आषाढ़"], ["Shrabon", "श्रावण"],
      ["Bhadro", "भाद्र"], ["Ashwin", "आश्विन"], ["Kartik", "कार्तिक"], ["Ogrohayon", "अग्रहायण"], ["Poush", "पौष"], ["Magh", "माघ"], ["Falgun", "फाल्गुन"], ["Choitro", "चैत्र"]],
      year: (i, st) => (i >= 9 ? st.y - 1 : st.y) - 593 },
    odia: { first: 0, rule: "anytime", era: ["Vilayati", "विलायती"], names: [["Baisakha", "बैशाख"], ["Jyeshtha", "ज्येष्ठ"], ["Asadha", "आषाढ़"], ["Shrabana", "श्रावण"],
      ["Bhadraba", "भाद्रव"], ["Aswina", "आश्विन"], ["Kartika", "कार्तिक"], ["Margasira", "मार्गशिर"], ["Pausa", "पौष"], ["Magha", "माघ"], ["Phalguna", "फाल्गुन"], ["Chaitra", "चैत्र"]],
      year: (i, st) => (i >= 5 ? (i >= 9 ? st.y - 1 : st.y) : st.y - 1) - 592 },
    assamese: { first: 0, rule: "midnight", era: ["Bhaskarabda", "भास्कराब्द"], names: [["Bohag", "बोहाग"], ["Jeth", "जेठ"], ["Aahar", "आहार"], ["Xaon", "शाओन"],
      ["Bhado", "भादो"], ["Aahin", "आहिन"], ["Kati", "काति"], ["Aghon", "आघोन"], ["Puh", "पुह"], ["Magh", "माघ"], ["Phagun", "फागुन"], ["Sot", "चोत"]],
      year: (i, st) => (i >= 9 ? st.y - 1 : st.y) - 593 }
  };
  // sankranti moments, kept in one sorted list that grows as needed (shared by every place)
  let SKS = [], skA = null, skB = null;
  function skCover(a, b) {
    if (skA === null) { SKS = sankrantis(a, b); skA = a; skB = b; return; }
    if (a < skA) { SKS = sankrantis(a, skA).filter((x) => x.ms < SKS[0].ms - 20 * MS).concat(SKS); skA = a; }
    if (b > skB) { const more = sankrantis(skB, b), last = SKS.length ? SKS[SKS.length - 1].ms : -Infinity; SKS = SKS.concat(more.filter((x) => x.ms > last + 20 * MS)); skB = b; }
  }
  // the civil day that is day 1 of the solar month beginning at the sankranti `ms`, by the region's rule (above)
  const ssMemo = {};
  function solarStart(pl, ms, rule) {
    const k = rule + "|" + pl.lat + "," + pl.lon + "," + pl.tz + "|" + ms;
    if (ssMemo[k]) return ssMemo[k];
    const c = local(pl, ms), a = sun(pl, c.y, c.m, c.d), C = { y: c.y, m: c.m, d: c.d };
    let r;
    if (!a.sr || !a.ss) r = rule === "midnight" ? addDays(C.y, C.m, C.d, 1) : C;   // no sunrise or sunset at the place: civil days
    else {
      const night = ms < a.sr;                    // before sunrise: the night that belongs to the previous Hindu day
      const hd = night ? addDays(C.y, C.m, C.d, -1) : C;
      if (rule === "sunset") r = night || ms <= a.ss ? C : addDays(C.y, C.m, C.d, 1);
      else if (rule === "afternoon") r = !night && ms <= a.sr + 0.6 * (a.ss - a.sr) ? C : night ? C : addDays(C.y, C.m, C.d, 1);
      else if (rule === "midnight") r = addDays(C.y, C.m, C.d, 1);   // before civil midnight: the next day; after it (before sunrise): hd + 2, the same
      else r = hd;                                                    // anytime: the Hindu day of the sankranti
    }
    return (ssMemo[k] = r);
  }
  /* Solar months of a regional calendar that overlap [fromMs, toMs] at a place:
     [{ system, i (0 = the first month of that calendar's year), en, hi, start: {y, m, d}, ms: the sankranti, rashi, year, era }] */
  function solarMonths(place, fromMs, toMs, system) {
    const pl = plOf(place), S = SOLAR[system]; if (!S) return [];
    skCover(fromMs - 40 * MS, toMs + 40 * MS);
    const out = [];
    for (const s of SKS) {
      if (s.ms < fromMs - 35 * MS || s.ms >= toMs + 35 * MS) continue;
      const i = (s.rashi - S.first + 12) % 12, st = solarStart(pl, s.ms, S.rule);
      out.push({ system, i, en: S.names[i][0], hi: S.names[i][1], start: st, ms: s.ms, rashi: s.rashi, year: S.year(i, st), era: { en: S.era[0], hi: S.era[1] } });
    }
    const f = local(pl, fromMs), t = local(pl, toMs), fk = dkey(f), tk = dkey(t);
    return out.filter((x, k) => { const nx = out[k + 1]; return dkey(x.start) <= tk && (!nx || dkey(nx.start) > fk); });
  }
  // the regional solar date of a civil day: { system, i, day, year, era, en, hi, start, rashi }
  function solarDate(place, y, m, d, system) {
    const pl = plOf(place), t = localMidnight(pl, y, m, d) + 12 * 3600000, k = dkey({ y, m, d });
    let cur = null;
    for (const x of solarMonths(pl, t - 33 * MS, t + MS, system)) if (dkey(x.start) <= k) cur = x;
    return cur ? { system, i: cur.i, day: Math.round((k - dkey(cur.start)) / MS) + 1, year: cur.year, era: cur.era, en: cur.en, hi: cur.hi, start: cur.start, rashi: cur.rashi } : null;
  }

  /* ---------- nakshatra spans ---------- */
  // every span of nakshatra k (0 = Ashvini) that overlaps [a, b): [{ i, start, end }]
  const nkMemo = {};
  function nakSpans(k, a0, b0) {
    const a = Math.floor(a0 / MS - 1) * MS, b = Math.ceil(b0 / MS + 1) * MS, key = k + "|" + a + "|" + b;
    if (nkMemo[key]) return nkMemo[key].filter((x) => x.end > a0 && x.start < b0);
    const out = [], into = norm(moonSid(a) - k * NAKW);
    let s = reach(moonSid, k * NAKW, into < NAKW ? a - (into / RATE.moon) * MS : a + ((360 - into) / RATE.moon) * MS, RATE.moon);
    for (let g = 0; g < 40 && s < b; g++) {
      const e = reach(moonSid, ((k + 1) % 27) * NAKW, s + (NAKW / RATE.moon) * MS, RATE.moon);
      if (e > a) out.push({ i: k, start: s, end: e });
      s = reach(moonSid, k * NAKW, s + 27.3 * MS, RATE.moon);
    }
    nkMemo[key] = out;
    return out.filter((x) => x.end > a0 && x.start < b0);
  }

  /* ---------- the rules of the round-2 festivals ---------- */
  const NEW_RULE = { lastSunrise: 1, dawnMoonrise: 1, yamaDvitiya: 1, nagPanchami: 1, anant: 1 };
  // the tithi at sunrise of a day, for callers that expect a tithi window on every festival (not the festival's rule)
  function tithiOfDay(pl, x) {
    const a = sun(pl, x.y, x.m, x.d), t = a.sr || localMidnight(pl, x.y, x.m, x.d) + 6 * 3600000, sp = tithiSpan(t), td = tithiName(sp.n), lm = lunarMonth(t);
    return { tithi: sp.n, p: td.p, t: td.k, start: sp.start, endMs: sp.end, masa: lm ? lm.purnimanta.i : 0, tithiOfDay: true };
  }
  const pradoshEnd = (pl, x) => { const k = pradoshKaal(pl, x.y, x.m, x.d); return k ? k[1] : null; };
  // the day by one of the special rules, for a tithi span
  function specialDay(rule, pl, sp) {
    const s = startDay(pl, sp), days = [0, 1, 2].map((k) => addDays(s.y, s.m, s.d, k));
    if (rule === "lastSunrise") {
      // Durga Puja begins (Kalparambha) on Shashthi in the morning; when Shashthi holds at two sunrises, Drik Panchang (Kolkata, 2026)
      // gives the second, so: the last day on which it holds at sunrise, else the day it begins
      let last = null;
      for (const x of days) { const sr = sun(pl, x.y, x.m, x.d).sr; if (sr && sr >= sp.start && sr < sp.end) last = x; }
      return last || s;
    }
    if (rule === "dawnMoonrise") {
      // Naraka Chaturdashi, Dharmasindhu 2 (Ashvina Krishna Chaturdashi; Nirnaya Sagar ed. 1888, archive.org
      // dharmasindhubykashinathupadhyaya1888nirnaysagarpress_498_a): "चन्द्रोदयव्यापिन्यां नरकभीरुभिस्तिलतैलेनाभ्यङ्गस्नानं कार्यम् ... पूर्वदिने एव
      // चन्द्रोदयव्याप्तौ पूर्वा परत्रैव तद्व्याप्तौ परा ... दिनद्वये चन्द्रोदयव्याप्तौ पूर्वा": the day whose pre-dawn moonrise falls in Chaturdashi, the
      // first if both; when neither does, the day whose dawn (arunodaya, 96 minutes before sunrise) has it ("उषःकालैकदेशे चतुर्दशीयुक्ते")
      for (const x of days) {
        const a = sun(pl, x.y, x.m, x.d); if (!a.sr) continue;
        const mr = moonEvent(pl, +1, localMidnight(pl, x.y, x.m, x.d), a.sr);
        if (mr && mr >= sp.start && mr < sp.end) return x;
      }
      for (const x of days) { const a = sun(pl, x.y, x.m, x.d); if (a.sr && a.sr - 96 * 60000 >= sp.start && a.sr - 96 * 60000 < sp.end) return x; }
      return sunriseDay(pl, sp);
    }
    if (rule === "anant" || rule === "nagPanchami") {
      // a muhurta is a fifteenth of the daytime; srIn: the days whose sunrise falls in the tithi
      const mu = (x) => { const a = sun(pl, x.y, x.m, x.d); return a.sr && a.ss ? (a.ss - a.sr) / 15 : 3600000; };
      const srIn = days.filter((x) => { const sr = sun(pl, x.y, x.m, x.d).sr; return sr && sr >= sp.start && sr < sp.end; });
      if (!srIn.length) return s;
      if (rule === "anant") {
        // Anant Chaturdashi, Dharmasindhu 2 (Bhadrapada Shukla Chaturdashi): "तत्रोदये त्रिमुहूर्तव्यापिनी चतुर्दशी ग्राह्येति मुख्यः पक्षस्तदभावे
        // द्विमुहूर्ता ग्राह्येत्यनुकल्पः। द्विमुहूर्तन्यूना तु पूर्वैव ग्राह्या। दिनद्वये सूर्योदयव्यापित्वे सम्पूर्णत्वात्पूर्वैव।" The day it holds at sunrise for two
        // muhurtas or more (three is best); the first when it holds at two sunrises; with less than two muhurtas, the day before.
        const x = srIn[0];
        if (srIn.length > 1 || sp.end - sun(pl, x.y, x.m, x.d).sr >= 2 * mu(x)) return x;
        return addDays(x.y, x.m, x.d, -1);
      }
      // Nag Panchami, Dharmasindhu 2 (Shravana Shukla Panchami): "इयमुदये त्रिमुहूर्तव्यापिनी परविद्धा ग्राह्या। परेद्युस्त्रिमुहूर्तन्यूना पञ्चमी पूर्वेद्यु-
      // स्त्रिमुहूर्तन्यूनचतुर्थ्या विद्धा तदा पूर्वैव। त्रिमुहूर्ताधिकचतुर्थीवेधे द्विमुहूर्तापि परैव। मुहूर्तमात्रा तु न ग्राह्येति मम प्रतिभाति।" (also Nirnaya Sindhu
      // 1: "पञ्चमी नागपूजायां कार्या षष्ठीसमन्विता"): the later day, the one joined with Shashthi, when Panchami lasts three muhurtas after its
      // sunrise; with less, the day before if Chaturthi lasted less than three muhurtas after that day's sunrise; else the later day if
      // Panchami lasts two muhurtas, but not one.
      const x = srIn[srIn.length - 1], rem = sp.end - sun(pl, x.y, x.m, x.d).sr;
      if (rem >= 3 * mu(x)) return x;
      const p = addDays(x.y, x.m, x.d, -1), srp = sun(pl, p.y, p.m, p.d).sr, chat = srp ? Math.max(0, sp.start - srp) : 0;
      if (chat < 3 * mu(p)) return p;
      return rem >= 2 * mu(x) ? x : p;
    }
    if (rule === "yamaDvitiya") {
      // Bhai Dooj (Yama Dvitiya), Dharmasindhu 2 (Kartika Shukla Dvitiya): "इयं पूर्वेद्युरेवापराह्णव्याप्तौ पूर्वा उभयत्र व्याप्त्यव्याप्त्यादिपक्षान्तरेषु परैव":
      // the first day only when Dvitiya covers its afternoon (the fourth fifth of daylight) and not the next day's; otherwise the second
      const ap = (x) => { const a = sun(pl, x.y, x.m, x.d); return a.sr && a.ss ? [a.sr + 0.6 * (a.ss - a.sr), a.sr + 0.8 * (a.ss - a.sr)] : null; };
      const w1 = ap(days[0]), w2 = ap(days[1]), sr2 = sun(pl, days[1].y, days[1].m, days[1].d).sr;
      const full1 = w1 && w1[0] >= sp.start && w1[1] <= sp.end, touch2 = w2 && w2[1] > sp.start && w2[0] < sp.end;
      return (full1 && !touch2) || !(sr2 && sp.end > sr2) ? days[0] : days[1];
    }
    return sunriseDay(pl, sp);
  }
  /* Raksha Bandhan. Dharmasindhu 2, Shravana Purnima (1888 ed. p. 49): "अथ रक्षाबन्धनम् अस्यामेव पूर्णिमायां भद्रारहितायां त्रिमुहूर्ताधिकोदयव्यापिन्याम्
     अपराह्णे प्रदोषे वा कार्यम्। उदये त्रिमुहूर्तन्यूनत्वे पूर्वेद्युर्भद्रारहिते प्रदोषादिकाले कार्यम्।" Nirnaya Sindhu 2 adds that it is not done in Bhadra
     ("भद्रायां द्वे न कर्तव्ये श्रावणी फाल्गुनी तथा") and, while Bhadra lasts, it is done after it ends, even at night (quoting the Nirnayamrita:
     "तत्सत्त्वे तु रात्रावपि तदन्ते कुर्यात्"). Bhadra (Vishti karana) is the first half of Purnima.
     So: on a day when Purnima holds at sunrise for more than three muhurtas, from the end of Bhadra (or sunrise) until Purnima ends,
     at the latest the end of pradosh (Drik Panchang shows the same window: 28 Aug 2026 5:57 to 9:48 am, New Delhi);
     otherwise on the day before, in pradosh after Bhadra, or after Bhadra at night when it lasts past pradosh. */
  function rakhiOf(pl, sp0) {
    // the Purnima from apparent longitudes, as day() gives it (the window is printed to the minute)
    const sp = { start: reach(elongApp, 168, sp0.start, RATE.tithi), end: reach(elongApp, 180, sp0.end, RATE.tithi) };
    const bhadraEnd = sp.start + (sp.end - sp.start) / 2, s = startDay(pl, sp);
    for (let k = 0; k <= 2; k++) {
      const x = addDays(s.y, s.m, s.d, k), a = sun(pl, x.y, x.m, x.d);
      if (!a.sr || !a.ss || a.sr < sp.start) continue;
      if (a.sr >= sp.end) break;
      if (sp.end - a.sr > (3 * (a.ss - a.sr)) / 15) {
        const pe = pradoshEnd(pl, x) || a.ss;
        return { day: x, rule: "udaya", bhadra: [sp.start, bhadraEnd], window: [Math.max(a.sr, bhadraEnd), Math.min(sp.end, pe)] };
      }
      const p = addDays(x.y, x.m, x.d, -1), b = sun(pl, p.y, p.m, p.d), pe = pradoshEnd(pl, p);
      if (b.ss && pe) {
        const from = Math.max(b.ss, bhadraEnd);
        return from < Math.min(pe, sp.end) ? { day: p, rule: "pradosh", bhadra: [sp.start, bhadraEnd], window: [from, Math.min(pe, sp.end)] }
          : { day: p, rule: "night", bhadra: [sp.start, bhadraEnd], window: [Math.max(from, bhadraEnd), sp.end] };
      }
    }
    // Purnima touches no sunrise: the day it begins, after Bhadra
    const a = sun(pl, s.y, s.m, s.d), pe = pradoshEnd(pl, s) || sp.end, from = Math.max(bhadraEnd, a.ss || bhadraEnd);
    return { day: s, rule: from < pe ? "pradosh" : "night", bhadra: [sp.start, bhadraEnd], window: [from, from < pe ? Math.min(pe, sp.end) : sp.end] };
  }
  // the festival day of a Makar-type sankranti: the day of the moment, or the next day when it comes after sunset
  function sankDay(pl, ms) {
    const l = local(pl, ms), a = sun(pl, l.y, l.m, l.d);
    return a.ss && ms > a.ss ? addDays(l.y, l.m, l.d, 1) : { y: l.y, m: l.m, d: l.d };
  }
  // the day a nakshatra festival is kept within a solar month [m0, m1) (civil days): `at` sunrise, the Hindu day (sunrise to sunrise)
  // or the night (sunset to sunrise) that holds most of the nakshatra
  function nakDay(pl, k, at, m0, m1) {
    const a = localMidnight(pl, m0.y, m0.m, m0.d), b = localMidnight(pl, m1.y, m1.m, m1.d), out = [];
    for (const sp of nakSpans(k, a - MS, b + MS)) {
      const s = local(pl, sp.start); let best = null, most = 0;
      for (let j = -1; j <= 2; j++) {
        const x = addDays(s.y, s.m, s.d, j);
        if (dkey(x) < dkey(m0) || dkey(x) >= dkey(m1)) continue;
        const sr = sun(pl, x.y, x.m, x.d), n = addDays(x.y, x.m, x.d, 1), sr2 = sun(pl, n.y, n.m, n.d).sr;
        if (at === "sunrise" && sr.sr && sr.sr >= sp.start && sr.sr < sp.end) { best = x; most = Infinity; break; }
        // (sunrise: when the nakshatra touches no sunrise in the month, the Hindu day that holds most of it)
        const w = at === "night" ? [sr.ss, sr2] : [sr.sr, sr2];
        if (!w[0] || !w[1]) continue;
        const ov = Math.min(w[1], sp.end) - Math.max(w[0], sp.start);
        if (ov > most + 1000) { most = ov; best = x; }
      }
      if (best) out.push({ day: best, sp });
    }
    return out;
  }
  // the dated festivals of one round-2 rule between two instants (the caller filters by date)
  function festRules(id, r, pl, fromMs, toMs, lean) {
    const out = [], tod = (x) => (lean ? {} : tithiOfDay(pl, x));
    if (r.eve || r.solarDay !== undefined) {
      // Lohri: the day before Makar Sankranti (Drik Panchang: "celebrated one day before"); Baisakhi: the Mesha sankranti, kept on the
      // next day when it comes after sunset, as Makar Sankranti (Drik Panchang practice)
      const rashi = r.eve ? 9 : r.solarDay;
      skCover(fromMs - 40 * MS, toMs + 40 * MS);
      for (const { ms } of SKS.filter((x) => x.rashi === rashi && x.ms >= fromMs - 40 * MS && x.ms < toMs + 40 * MS)) {
        const d0 = sankDay(pl, ms), x = r.eve ? addDays(d0.y, d0.m, d0.d, -1) : d0;
        out.push({ id, ...x, ...tod(x), solar: { system: "sidereal", rashi, ms } });
      }
      return out;
    }
    if (r.solar) {
      const months = solarMonths(pl, fromMs - 35 * MS, toMs + 35 * MS, r.solar);
      months.forEach((M, k) => {
        if (M.i !== r.month) return;
        const info = { system: r.solar, i: M.i, en: M.en, hi: M.hi, ms: M.ms, rashi: M.rashi, year: M.year, ...(r.dawn ? { dawn: true } : {}) };
        if (r.nak !== undefined) {
          const N = months[k + 1]; if (!N) return;
          const hits = nakDay(pl, r.nak, r.at, M.start, N.start);
          // two in one month: the later one. NOT YET VERIFIED against Drik Panchang (its pages for those years could not be fetched); it gives
          // Onam 15 Sep 2024, Karthigai Deepam 13 Dec 2024 and Thaipusam 10 Feb 2025, as these were widely kept (the earlier occurrences
          // fall in the first days of the month). In 2026 and 2027 each month has one.
          const h = hits[hits.length - 1];
          if (h) out.push({ id, ...h.day, ...tod(h.day), solar: info, nak: { i: r.nak, en: NAKSHATRA[r.nak][0], hi: NAKSHATRA[r.nak][1], start: h.sp.start, end: h.sp.end } });
          return;
        }
        // Vishu: Vishukkani is seen at the first dawn after the Mesha sankranti (Drik Panchang: Vishu 15 Apr 2026 and 2027, Thiruvananthapuram,
        // although Medam 1 was 14 Apr 2026)
        let x = M.start;
        if (r.dawn) { const l = local(pl, M.ms), a = sun(pl, l.y, l.m, l.d); x = a.sr && M.ms < a.sr ? { y: l.y, m: l.m, d: l.d } : addDays(l.y, l.m, l.d, 1); }
        out.push({ id, ...x, ...tod(x), solar: info });
      });
      return out;
    }
    if (r.span) {
      const [A0, B0] = r.span;
      for (const sp of spansFor(A0.mas, A0.p, A0.t, fromMs - 5 * MS, toMs + 5 * MS)) {
        const sp2 = spansFor(B0.mas, B0.p, B0.t, sp.start, sp.start + 40 * MS).find((x) => x.start > sp.start);
        if (!sp2) continue;
        const d1 = NEW_RULE[A0.rule] ? specialDay(A0.rule, pl, sp) : dayFor(A0.rule, pl, sp), d2 = NEW_RULE[B0.rule] ? specialDay(B0.rule, pl, sp2) : dayFor(B0.rule, pl, sp2);
        out.push({ id, y: d1.y, m: d1.m, d: d1.d, end: { y: d2.y, m: d2.m, d: d2.d }, span: { from: { y: d1.y, m: d1.m, d: d1.d }, to: { y: d2.y, m: d2.m, d: d2.d } },
          tithi: sp.n, start: sp.start, endMs: sp.end, masa: sp.masa, p: A0.p, t: A0.t });
      }
      return out;
    }
    for (const sp of spansFor(r.mas, r.p, r.t, fromMs - 5 * MS, toMs + 5 * MS)) {
      let day, extra = {};
      if (r.rakhi) { const k = rakhiOf(pl, sp); day = k.day; extra = { rakhi: { rule: k.rule, bhadra: k.bhadra, window: k.window } }; }
      else day = specialDay(r.rule, pl, sp);
      out.push({ id, y: day.y, m: day.m, d: day.d, tithi: sp.n, start: sp.start, endMs: sp.end, masa: sp.masa, p: r.p, t: r.t, exact: true, ...extra });
    }
    return out;
  }

  /* The visitor's place as the site remembers it (shared by every page): localStorage "place" holds a PLACES key, or "custom" with
     {en, lat, lon, tz} in "placeObj" (set on /panchang/). Returns a PLACES key, or the custom place object (key "custom"); every
     function here accepts either. Without a saved place, a default from the browser's time zone. */
  const ZONE = { "Asia/Calcutta": "delhi", "Asia/Kolkata": "delhi", "Europe/London": "london", "America/New_York": "newyork", "America/Toronto": "toronto", "Asia/Dubai": "dubai", "Asia/Singapore": "singapore", "Australia/Sydney": "sydney" };
  function savedPlace() {
    let k = "", o = null, tz = "";
    try { k = G.localStorage.getItem("place") || ""; o = JSON.parse(G.localStorage.getItem("placeObj") || "null"); } catch (e) { /* no storage */ }
    if (k && PLACES[k]) return k;
    if (k === "custom" && o && isFinite(o.lat) && isFinite(o.lon) && Math.abs(o.lat) <= 90 && Math.abs(o.lon) <= 180 && typeof o.tz === "string") {
      try { new Intl.DateTimeFormat("en-US", { timeZone: o.tz }); const n = String(o.en || "").slice(0, 80); return { key: "custom", en: n, hi: n, lat: +o.lat, lon: +o.lon, tz: o.tz }; } catch (e) { /* bad zone */ }
    }
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* ignore */ }
    return ZONE[tz] || Object.keys(PLACES).find((x) => PLACES[x].tz === tz) || "delhi";
  }
  const placeOf = (pl) => (typeof pl === "string" ? { key: pl, ...PLACES[pl] } : pl);

  G.Panchang = { savedPlace, placeOf, PLACES, MASA, TITHI, NAKSHATRA, FEST, VRATA, tithiName, tithiAt, tithiSpan, months, festivals, now, nextVrata, local, offsetMin, sun, sankranti,
    day, month, events, EKADASHI, RITU, AYANA, YOGA, KARANA, RASHI, VARA, RAHU_PART, lunarMonth, samvat, sankrantis,
    solarMonths, solarDate, SOLAR, FEST_NAME, SPAN_NAME, festHref, nakSpans,
    _: { refMoment, firstDay, ekadashiDays, parana, madhyahnaDay, sunriseDay, moonriseOf, moonEvent, reach, parts, elong, elongApp, moonSid, sunSid, yogaLon, localMidnight, phaseAfter, dayFor, solarStart, mahadvadashi, rakhiOf, specialDay, spansFor } };
})(typeof window !== "undefined" ? window : globalThis);
