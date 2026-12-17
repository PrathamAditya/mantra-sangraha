/* Kundli engine: sidereal (Lahiri) birth chart, vargas, Vimshottari dasha, panchang and yogas.
   Astronomy: Astronomy Engine (VSOP87 planets, Brown/ILE Moon, IAU 2000B nutation) — assets/vendor/astronomy.min.js.
   Rules: Brihat Parashara Hora Shastra (BPHS), chapter and verse noted beside each rule.
   Works in the browser (window.Kundli) and in Node for testing (globalThis.Kundli, needs globalThis.Astronomy). */
(function (G) {
  "use strict";
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const norm = (x) => ((x % 360) + 360) % 360;
  const sdiff = (a, b) => { const d = norm(a - b); return d > 180 ? d - 360 : d; };
  const NAK = 360 / 27, PADA = NAK / 4;

  /* ---------- names ---------- */
  const P = ["Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa", "Ra", "Ke"];
  const PN = {
    Su: ["Sun", "सूर्य", "Su", "सू"], Mo: ["Moon", "चन्द्र", "Mo", "चं"], Ma: ["Mars", "मंगल", "Ma", "मं"], Me: ["Mercury", "बुध", "Me", "बु"],
    Ju: ["Jupiter", "गुरु", "Ju", "गु"], Ve: ["Venus", "शुक्र", "Ve", "शु"], Sa: ["Saturn", "शनि", "Sa", "श"], Ra: ["Rahu", "राहु", "Ra", "रा"],
    Ke: ["Ketu", "केतु", "Ke", "के"], As: ["Lagna", "लग्न", "As", "ल"]
  };
  const SIGNS = [["Aries", "Mesha", "मेष"], ["Taurus", "Vrishabha", "वृषभ"], ["Gemini", "Mithuna", "मिथुन"], ["Cancer", "Karka", "कर्क"], ["Leo", "Simha", "सिंह"], ["Virgo", "Kanya", "कन्या"],
    ["Libra", "Tula", "तुला"], ["Scorpio", "Vrishchika", "वृश्चिक"], ["Sagittarius", "Dhanu", "धनु"], ["Capricorn", "Makara", "मकर"], ["Aquarius", "Kumbha", "कुम्भ"], ["Pisces", "Meena", "मीन"]];
  const NAKS = [["Ashwini", "अश्विनी"], ["Bharani", "भरणी"], ["Krittika", "कृत्तिका"], ["Rohini", "रोहिणी"], ["Mrigashira", "मृगशिरा"], ["Ardra", "आर्द्रा"], ["Punarvasu", "पुनर्वसु"],
    ["Pushya", "पुष्य"], ["Ashlesha", "आश्लेषा"], ["Magha", "मघा"], ["Purva Phalguni", "पूर्वाफाल्गुनी"], ["Uttara Phalguni", "उत्तराफाल्गुनी"], ["Hasta", "हस्त"], ["Chitra", "चित्रा"],
    ["Swati", "स्वाती"], ["Vishakha", "विशाखा"], ["Anuradha", "अनुराधा"], ["Jyeshtha", "ज्येष्ठा"], ["Mula", "मूल"], ["Purva Ashadha", "पूर्वाषाढा"], ["Uttara Ashadha", "उत्तराषाढा"],
    ["Shravana", "श्रवण"], ["Dhanishtha", "धनिष्ठा"], ["Shatabhisha", "शतभिषा"], ["Purva Bhadrapada", "पूर्वाभाद्रपदा"], ["Uttara Bhadrapada", "उत्तराभाद्रपदा"], ["Revati", "रेवती"]];
  const TITHIS = [["Pratipada", "प्रतिपदा"], ["Dwitiya", "द्वितीया"], ["Tritiya", "तृतीया"], ["Chaturthi", "चतुर्थी"], ["Panchami", "पञ्चमी"], ["Shashthi", "षष्ठी"], ["Saptami", "सप्तमी"],
    ["Ashtami", "अष्टमी"], ["Navami", "नवमी"], ["Dashami", "दशमी"], ["Ekadashi", "एकादशी"], ["Dwadashi", "द्वादशी"], ["Trayodashi", "त्रयोदशी"], ["Chaturdashi", "चतुर्दशी"]];
  const YOGAS = [["Vishkambha", "विष्कम्भ"], ["Priti", "प्रीति"], ["Ayushman", "आयुष्मान्"], ["Saubhagya", "सौभाग्य"], ["Shobhana", "शोभन"], ["Atiganda", "अतिगण्ड"], ["Sukarma", "सुकर्मा"],
    ["Dhriti", "धृति"], ["Shula", "शूल"], ["Ganda", "गण्ड"], ["Vriddhi", "वृद्धि"], ["Dhruva", "ध्रुव"], ["Vyaghata", "व्याघात"], ["Harshana", "हर्षण"], ["Vajra", "वज्र"], ["Siddhi", "सिद्धि"],
    ["Vyatipata", "व्यतीपात"], ["Variyan", "वरीयान्"], ["Parigha", "परिघ"], ["Shiva", "शिव"], ["Siddha", "सिद्ध"], ["Sadhya", "साध्य"], ["Shubha", "शुभ"], ["Shukla", "शुक्ल"],
    ["Brahma", "ब्रह्म"], ["Indra", "ऐन्द्र"], ["Vaidhriti", "वैधृति"]];
  const KARANAS = [["Bava", "बव"], ["Balava", "बालव"], ["Kaulava", "कौलव"], ["Taitila", "तैतिल"], ["Gara", "गर"], ["Vanija", "वणिज"], ["Vishti", "विष्टि"],
    ["Shakuni", "शकुनि"], ["Chatushpada", "चतुष्पद"], ["Naga", "नाग"], ["Kimstughna", "किंस्तुघ्न"]];
  const VARAS = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]];

  /* ---------- BPHS ch. 3: lords, exaltation, moolatrikona, friendship ---------- */
  const LORD = ["Ma", "Ve", "Me", "Mo", "Su", "Me", "Ve", "Ma", "Ju", "Sa", "Sa", "Ju"];
  // 3.49–50: exaltation signs and the degree of deepest exaltation; debilitation is the 7th sign
  const EXALT = { Su: [0, 10], Mo: [1, 3], Ma: [9, 28], Me: [5, 15], Ju: [3, 5], Ve: [11, 27], Sa: [6, 20] };
  // 3.51–54: moolatrikona sign and degree range (rest of that sign is own sign)
  const MT = { Su: [4, 0, 20], Mo: [1, 3, 30], Ma: [0, 0, 12], Me: [5, 15, 20], Ju: [8, 0, 10], Ve: [6, 0, 15], Sa: [10, 0, 20] };
  const SEVEN = ["Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa"];
  // 3.55: lords of the 2nd, 4th, 5th, 8th, 9th, 12th from the moolatrikona sign, and the lord of the exaltation sign,
  // are friends; lords of the other houses are enemies; a planet that is both is neutral.
  const NAISARGIKA = {};
  for (const p of SEVEN) {
    const m = MT[p][0], good = new Set([2, 4, 5, 8, 9, 12].map((h) => LORD[(m + h - 1) % 12]).concat(LORD[EXALT[p][0]]));
    const bad = new Set([3, 6, 7, 10, 11].map((h) => LORD[(m + h - 1) % 12]));
    NAISARGIKA[p] = {};
    for (const q of SEVEN) if (q !== p) NAISARGIKA[p][q] = good.has(q) && bad.has(q) ? 0 : good.has(q) ? 1 : -1;
  }
  const house = (from, to) => ((to - from + 12) % 12) + 1;
  // 3.56: planets in the 2nd, 3rd, 4th, 10th, 11th, 12th from each other are temporary friends
  const tatkalika = (sp, sq) => ([2, 3, 4, 10, 11, 12].includes(house(sp, sq)) ? 1 : -1);
  // 3.57–58: compound relationship  (2 great friend, 1 friend, 0 neutral, -1 enemy, -2 great enemy)
  const compound = (p, q, sp, sq) => NAISARGIKA[p][q] + tatkalika(sp, sq);

  function dignity(p, lon, signOf) {
    if (!EXALT[p]) return null;
    const s = Math.floor(lon / 30), deg = lon - s * 30;
    if (p === "Mo" && s === 1) return deg < 3 ? "exalted" : "moolatrikona";
    if (p === "Me" && s === 5) return deg < 15 ? "exalted" : deg < 20 ? "moolatrikona" : "own";
    if (s === EXALT[p][0]) return "exalted";
    if (s === (EXALT[p][0] + 6) % 12) return "debilitated";
    if (s === MT[p][0] && deg >= MT[p][1] && deg < MT[p][2]) return "moolatrikona";
    if (LORD[s] === p) return "own";
    const r = compound(p, LORD[s], signOf[p], signOf[LORD[s]]);
    return ["great enemy", "enemy", "neutral", "friend", "great friend"][r + 2];
  }

  /* ---------- BPHS ch. 6: the sixteen divisional charts ---------- */
  const VARGAS = [1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60];
  const VARGA_NAMES = { 1: ["Rashi", "राशि"], 2: ["Hora", "होरा"], 3: ["Drekkana", "द्रेष्काण"], 4: ["Chaturthamsha", "चतुर्थांश"], 7: ["Saptamsha", "सप्तमांश"],
    9: ["Navamsha", "नवांश"], 10: ["Dashamsha", "दशमांश"], 12: ["Dvadashamsha", "द्वादशांश"], 16: ["Shodashamsha", "षोडशांश"], 20: ["Vimshamsha", "विंशांश"],
    24: ["Chaturvimshamsha", "चतुर्विंशांश"], 27: ["Bhamsha", "भांश"], 30: ["Trimshamsha", "त्रिंशांश"], 40: ["Khavedamsha", "खवेदांश"], 45: ["Akshavedamsha", "अक्षवेदांश"], 60: ["Shashtyamsha", "षष्ट्यंश"] };
  function varga(lon, D) {
    const s = Math.floor(lon / 30), deg = lon - s * 30, odd = s % 2 === 0, q = s % 3; // q: 0 movable, 1 fixed, 2 dual
    const part = (n) => Math.min(n - 1, Math.floor(deg / (30 / n)));
    switch (D) {
      case 1: return s;
      case 2: return (odd ? deg < 15 : deg >= 15) ? 4 : 3;                       // 6.5: Sun's hora = Leo, Moon's = Cancer
      case 3: return (s + [0, 4, 8][part(3)]) % 12;                               // 6.8: own, 5th, 9th
      case 4: return (s + [0, 3, 6, 9][part(4)]) % 12;                            // 6.9: own sign and its kendras
      case 7: return ((odd ? s : s + 6) + part(7)) % 12;                          // 6.10: odd from itself, even from the 7th
      case 9: return ((q === 0 ? s : q === 1 ? s + 8 : s + 4) + part(9)) % 12;    // 6.12: movable itself, fixed 9th, dual 5th
      case 10: return ((odd ? s : s + 8) + part(10)) % 12;                        // 6.13: odd itself, even from the 9th
      case 12: return (s + part(12)) % 12;                                        // 6.15: from the sign itself
      case 16: return ([0, 4, 8][q] + part(16)) % 12;                             // 6.16: Aries, Leo, Sagittarius
      case 20: return ([0, 8, 4][q] + part(20)) % 12;                             // 6.17: Aries, Sagittarius, Leo
      case 24: return ((odd ? 4 : 3) + part(24)) % 12;                            // 6.22: odd from Leo, even from Cancer
      case 27: return ([0, 9, 6, 3][s % 4] + part(27)) % 12;                      // 6.26: Aries, Cancer, Libra, Capricorn by element (fire, water, air, earth)
      case 30:                                                                    // 6.27: Mars 5, Saturn 5, Jupiter 8, Mercury 7, Venus 5
        if (odd) return deg < 5 ? 0 : deg < 10 ? 10 : deg < 18 ? 8 : deg < 25 ? 2 : 6;
        return deg < 5 ? 1 : deg < 12 ? 5 : deg < 20 ? 11 : deg < 25 ? 9 : 7;
      case 40: return ((odd ? 0 : 6) + part(40)) % 12;                            // 6.29: odd from Aries, even from Libra
      case 45: return ([0, 4, 8][q] + part(45)) % 12;                             // 6.31: Aries, Leo, Sagittarius
      case 60: return (s + Math.min(59, Math.floor(deg * 2))) % 12;               // 6.33: twice the degrees, counted from the sign
    }
    throw new Error("unknown varga D" + D);
  }

  /* ---------- BPHS ch. 46: Vimshottari ---------- */
  // 46.12–15: lords from Krittika in the order Sun, Moon, Mars, Rahu, Jupiter, Saturn, Mercury, Ketu, Venus; years 6,10,7,18,16,19,17,7,20.
  // Counted from Ashwini the same cycle starts with Ketu.
  const DASHA = ["Ke", "Ve", "Su", "Mo", "Ma", "Ra", "Ju", "Sa", "Me"];
  const DASHA_YEARS = { Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17 };
  const YEAR_MS = 365.25 * 864e5;
  function vimshottari(moonLon, birthMs) {
    const n = Math.floor(moonLon / NAK), elapsed = (moonLon - n * NAK) / NAK, first = n % 9;
    // 46.16: the part of the first dasha already passed = its years × elapsed part of the nakshatra
    let start = birthMs - elapsed * DASHA_YEARS[DASHA[first]] * YEAR_MS;
    const out = [];
    for (let k = 0; k < 9; k++) {
      const lord = DASHA[(first + k) % 9], len = DASHA_YEARS[lord] * YEAR_MS, md = { lord, start, end: start + len, sub: [] };
      // 51.1–2: antardasha = dasha years × antardasha lord's years ÷ 120, starting with the dasha lord itself
      let s2 = start;
      for (let j = 0; j < 9; j++) {
        const al = DASHA[(first + k + j) % 9], l2 = len * DASHA_YEARS[al] / 120, ad = { lord: al, start: s2, end: s2 + l2, sub: [] };
        let s3 = s2;
        for (let i = 0; i < 9; i++) { const pl = DASHA[(first + k + j + i) % 9], l3 = l2 * DASHA_YEARS[pl] / 120; ad.sub.push({ lord: pl, start: s3, end: s3 + l3 }); s3 += l3; }
        md.sub.push(ad); s2 += l2;
      }
      out.push(md); start += len;
    }
    return { balance: (1 - elapsed) * DASHA_YEARS[DASHA[first]], periods: out };
  }

  /* ---------- Lahiri ayanamsa ---------- */
  // Lahiri (Indian Calendar Reform Committee, 1955): 23°15'00.66" at 1956 March 21.0 (JD 2435553.5, the value used by
  // the Swiss Ephemeris), carried forward by the general precession in longitude (Lieske 1977, IAU 1976).
  const pA = (T) => (5029.0966 * T + 1.11113 * T * T - 0.000006 * T * T * T) / 3600;
  const T1956 = (2435553.5 - 2451545.0) / 36525;
  const ayanamsa = (T) => 23.245524743 + pA(T) - pA(T1956);

  /* ---------- Moon's mean node (Meeus, Astronomical Algorithms, eq. 47.7) ---------- */
  const lunarNode = (T) => norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T * T * T / 467441 - T * T * T * T / 60616000);

  /* ---------- time zones ---------- */
  // offset (minutes east of UTC, may be fractional for old local mean times) of an IANA zone at a UTC instant
  function zoneOffset(tz, ms) {
    const f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric", era: "short" });
    const p = {}; for (const x of f.formatToParts(new Date(ms))) p[x.type] = x.value;
    let y = +p.year; if (/^B/.test(p.era || "")) y = 1 - y;
    const d = new Date(0); d.setUTCFullYear(y, +p.month - 1, +p.day); d.setUTCHours(+p.hour % 24, +p.minute, +p.second, 0);
    return (d.getTime() - Math.floor(ms / 1000) * 1000) / 60000;
  }
  function localOffset(tz, y, m, d, h, mi, s) {
    const g = new Date(0); g.setUTCFullYear(y, m - 1, d); g.setUTCHours(h, mi, s || 0, 0);
    const guess = g.getTime();
    let off = zoneOffset(tz, guess);
    off = zoneOffset(tz, guess - off * 60000);
    return off;
  }

  /* ---------- sidereal positions at an instant ---------- */
  const A_ = () => { const A = G.Astronomy; if (!A) throw new Error("Astronomy Engine not loaded"); return A; };
  const bodyOf = (A) => ({ Su: A.Body.Sun, Mo: A.Body.Moon, Ma: A.Body.Mars, Me: A.Body.Mercury, Ju: A.Body.Jupiter, Ve: A.Body.Venus, Sa: A.Body.Saturn });
  // true-equinox longitude minus (Lahiri + nutation in longitude)
  function sidereal(p, t) {
    const A = A_(), tilt = A.e_tilt(t), ay = ayanamsa(t.tt / 36525) + tilt.dpsi / 3600;
    const trop = p === "Mo" ? A.EclipticGeoMoon(t).lon : A.Ecliptic(A.GeoVector(bodyOf(A)[p], t, true)).elon;
    return norm(trop - ay);
  }
  function positions(utc, node) {
    const A = A_(), t = A.MakeTime(new Date(utc)), T = t.tt / 36525;
    const tilt = A.e_tilt(t), nut = tilt.dpsi / 3600, eps = tilt.tobl;
    const ayM = ayanamsa(T), ayT = ayM + nut;   // positions are of the true equinox, so nutation is included
    const BODY = bodyOf(A);
    const trop = (p, tm) => (p === "Mo" ? A.EclipticGeoMoon(tm).lon : A.Ecliptic(A.GeoVector(BODY[p], tm, true)).elon);
    const pl = {};
    for (const p of SEVEN) {
      const lon = norm(trop(p, t) - ayT);
      const speed = sdiff(trop(p, t.AddDays(0.5)), trop(p, t.AddDays(-0.5)));
      pl[p] = { lon, speed, retro: speed < 0 };
    }
    // Rahu: mean node (Meeus 47.7), or the true (osculating) node from the Moon's instantaneous orbit
    const trueNode = (tm) => {
      const st = A.GeoMoonState(tm), rot = A.Rotation_EQJ_ECT(tm);
      const r = A.RotateVector(rot, new A.Vector(st.x, st.y, st.z, tm)), v = A.RotateVector(rot, new A.Vector(st.vx, st.vy, st.vz, tm));
      const hx = r.y * v.z - r.z * v.y, hy = r.z * v.x - r.x * v.z;
      return norm(R2D * Math.atan2(hx, -hy) - (ayanamsa(tm.tt / 36525) + A.e_tilt(tm).dpsi / 3600));
    };
    let rahu, nodeSpeed;
    if (node === "true") { rahu = trueNode(t); nodeSpeed = sdiff(trueNode(t.AddDays(0.5)), trueNode(t.AddDays(-0.5))); }
    else { rahu = norm(lunarNode(T) - ayM); nodeSpeed = -0.05295; }
    pl.Ra = { lon: rahu, speed: nodeSpeed, retro: nodeSpeed < 0 };
    pl.Ke = { lon: norm(rahu + 180), speed: nodeSpeed, retro: nodeSpeed < 0 };
    for (const p of P) { const x = pl[p]; x.sign = Math.floor(x.lon / 30); x.deg = x.lon - x.sign * 30; x.nak = Math.floor(x.lon / NAK); x.pada = Math.floor((x.lon - x.nak * NAK) / PADA) + 1; }
    return { t, T, eps, ayM, ayT, pl };
  }

  /* ---------- the chart ---------- */
  const COMBUST = { Mo: 12, Ma: 17, Me: 14, Ju: 11, Ve: 10, Sa: 15 }, COMBUST_R = { Me: 12, Ve: 8 };
  function compute(inp) {
    const A = A_();
    const g = new Date(0); g.setUTCFullYear(inp.y, inp.m - 1, inp.d); g.setUTCHours(inp.h, inp.mi, inp.s || 0, 0);
    const utc = g.getTime() - inp.off * 60000;
    const { t, eps, ayM, ayT, pl } = positions(utc, inp.node);
    // ascendant from local apparent sidereal time
    const ramc = norm(A.SiderealTime(t) * 15 + inp.lon), th = ramc * D2R, e = eps * D2R, phi = inp.lat * D2R;
    const ascT = norm(R2D * Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(e) + Math.tan(phi) * Math.sin(e))));
    const mcT = norm(R2D * Math.atan2(Math.sin(th), Math.cos(th) * Math.cos(e)));
    const asc = norm(ascT - ayT), mc = norm(mcT - ayT);
    const lagna = Math.floor(asc / 30);
    const signOf = {}; for (const p of P) signOf[p] = Math.floor(pl[p].lon / 30);
    const elong = norm(pl.Mo.lon - pl.Su.lon);
    for (const p of P) {
      const x = pl[p], s = signOf[p];
      x.sign = s; x.deg = x.lon - s * 30; x.house = house(lagna, s);
      x.nak = Math.floor(x.lon / NAK); x.pada = Math.floor((x.lon - x.nak * NAK) / PADA) + 1; x.nakLord = DASHA[x.nak % 9];
      x.dignity = dignity(p, x.lon, signOf);
      if (COMBUST[p]) x.combust = Math.abs(sdiff(x.lon, pl.Su.lon)) < (x.retro && COMBUST_R[p] ? COMBUST_R[p] : COMBUST[p]);
      x.vargas = {}; for (const D of VARGAS) x.vargas[D] = varga(x.lon, D);
    }
    const ascObj = { lon: asc, sign: lagna, deg: asc - lagna * 30, nak: Math.floor(asc / NAK), house: 1 };
    ascObj.pada = Math.floor((asc - ascObj.nak * NAK) / PADA) + 1; ascObj.nakLord = DASHA[ascObj.nak % 9];
    ascObj.vargas = {}; for (const D of VARGAS) ascObj.vargas[D] = varga(asc, D);

    // panchang at the moment of birth
    const tithi = Math.floor(elong / 12) + 1;
    const yoga = Math.floor(norm(pl.Su.lon + pl.Mo.lon) / NAK);
    const k = Math.floor(elong / 6);
    const karana = k === 0 ? 10 : k >= 57 ? k - 50 : (k - 1) % 7;
    const obs = new A.Observer(inp.lat, inp.lon, 0);
    const mid = new Date(0); mid.setUTCFullYear(inp.y, inp.m - 1, inp.d); mid.setUTCHours(0, 0, 0, 0);
    const day0 = A.MakeTime(new Date(mid.getTime() - inp.off * 60000));
    let rise = null, set = null;
    try { rise = A.SearchRiseSet(A.Body.Sun, obs, +1, day0, 1); set = A.SearchRiseSet(A.Body.Sun, obs, -1, day0, 1); } catch (err) { /* polar */ }
    const civilDay = mid.getUTCDay();
    // the Hindu day runs from sunrise to sunrise
    const vara = rise && utc < rise.date.getTime() ? (civilDay + 6) % 7 : civilDay;

    const moon = pl.Mo;
    const avakahada = avak(moon);
    const yogasFound = yogas(pl, signOf, lagna, elong);
    return {
      utc, jdUT: t.ut + 2451545, ayanamsa: ayT, ayanamsaMean: ayM, ramc, mc, obliquity: eps,
      asc: ascObj, planets: pl, lagna,
      panchang: { tithi, paksha: tithi <= 15 ? "shukla" : "krishna", yoga, karana, vara, sunrise: rise ? rise.date.getTime() : null, sunset: set ? set.date.getTime() : null, elong },
      dasha: vimshottari(moon.lon, utc), avakahada, yogas: yogasFound, ashtakavarga: ashtakavarga(signOf, lagna),
      manglik: { lagna: [1, 2, 4, 7, 8, 12].includes(pl.Ma.house), moon: [1, 2, 4, 7, 8, 12].includes(house(signOf.Mo, signOf.Ma)), venus: [1, 2, 4, 7, 8, 12].includes(house(signOf.Ve, signOf.Ma)) }
    };
  }

  /* ---------- yogas (each rule as BPHS states it) ---------- */
  const KENDRA = [1, 4, 7, 10];
  const TARA = ["Ma", "Me", "Ju", "Ve", "Sa"];
  // graha drishti (BPHS 26): every planet aspects the 7th; Mars also the 4th and 8th, Jupiter the 5th and 9th, Saturn the 3rd and 10th
  const ASPECTS = { Ma: [4, 7, 8], Ju: [5, 7, 9], Sa: [3, 7, 10] };
  const aspects = (p, from, to) => (ASPECTS[p] || [7]).includes(house(from, to));
  function yogas(pl, signOf, lagna, elong) {
    const out = [];
    const waxing = elong < 180;
    const malefic = (p) => ["Su", "Ma", "Sa", "Ra", "Ke"].includes(p) || (p === "Mo" && !waxing);
    // BPHS 3: the waning Moon is malefic; Mercury joined with a malefic becomes malefic
    const benefic = (p) => p === "Ju" || p === "Ve" || (p === "Mo" && waxing) || (p === "Me" && !P.some((q) => q !== "Me" && signOf[q] === signOf.Me && malefic(q)));
    const inSign = (s) => P.filter((p) => signOf[p] === s);
    const from = (base, h) => (base + h - 1) % 12;
    const add = (id, en, hi, ref, ruleEn, ruleHi, why) => out.push({ id, en, hi, ref, ruleEn, ruleHi, why });

    // 75.1–2 Pancha Mahapurusha: Mars, Mercury, Jupiter, Venus, Saturn in own or exaltation sign in a kendra
    const MP = { Ma: ["Ruchaka", "रुचक"], Me: ["Bhadra", "भद्र"], Ju: ["Hamsa", "हंस"], Ve: ["Malavya", "मालव्य"], Sa: ["Shasha", "शश"] };
    for (const p of TARA) {
      const s = signOf[p], own = LORD[s] === p, ex = EXALT[p][0] === s;
      if ((own || ex) && KENDRA.includes(house(lagna, s)))
        add(MP[p][0].toLowerCase(), MP[p][0] + " yoga", MP[p][1] + " योग", "BPHS 75.1–2",
          "Mars, Mercury, Jupiter, Venus or Saturn in its own or exaltation sign, in a kendra (1st, 4th, 7th or 10th) from the Lagna.",
          "मंगल, बुध, गुरु, शुक्र या शनि अपनी या उच्च राशि में, लग्न से केन्द्र (१, ४, ७, १०) में।",
          { p, house: house(lagna, s), own, ex });
    }
    // 36.3 Gajakesari
    {
      const s = signOf.Ju, fromL = house(lagna, s), fromM = house(signOf.Mo, s);
      const bad = s === (EXALT.Ju[0] + 6) % 12 || pl.Ju.combust || NAISARGIKA.Ju[LORD[s]] === -1;
      const helped = ["Mo", "Me", "Ve"].some((q) => benefic(q) && (signOf[q] === s || aspects(q, signOf[q], s)));
      if ((KENDRA.includes(fromL) || KENDRA.includes(fromM)) && helped && !bad)
        add("gajakesari", "Gajakesari yoga", "गजकेसरी योग", "BPHS 36.3",
          "Jupiter in a kendra from the Lagna or the Moon, joined or aspected by a benefic, and not debilitated, combust or in an enemy's sign.",
          "गुरु लग्न या चन्द्र से केन्द्र में, शुभ ग्रह से युत या दृष्ट, और नीच, अस्त या शत्रु-राशि में न हो।", { fromL, fromM });
    }
    // 36.5 Amala: only benefics in the 10th from the Lagna or the Moon
    for (const [base, en, hi] of [[lagna, "Lagna", "लग्न"], [signOf.Mo, "Moon", "चन्द्र"]]) {
      const occ = inSign(from(base, 10)).filter((p) => p !== "Mo" || base !== signOf.Mo);
      if (occ.length && occ.every(benefic)) {
        add("amala", "Amala yoga", "अमल योग", "BPHS 36.5", "Only benefic planets in the 10th house from the Lagna or the Moon.", "लग्न या चन्द्र से दशम भाव में केवल शुभ ग्रह।", { base: en, baseHi: hi, occ });
        break;
      }
    }
    // 37.5 Adhi: benefics in the 6th, 7th and 8th from the Moon
    if (["Me", "Ju", "Ve"].every((p) => [6, 7, 8].includes(house(signOf.Mo, signOf[p]))))
      add("adhi", "Adhi yoga", "अधि योग", "BPHS 37.5", "Mercury, Jupiter and Venus all in the 6th, 7th or 8th from the Moon.", "बुध, गुरु और शुक्र तीनों चन्द्र से छठे, सातवें या आठवें भाव में।", {});
    // 37.7 Sunapha / Anapha / Durudhara, 37.11–12 Kemadruma  (planets other than the Sun; the nodes are not counted)
    {
      const in2 = TARA.filter((p) => signOf[p] === from(signOf.Mo, 2)), in12 = TARA.filter((p) => signOf[p] === from(signOf.Mo, 12)), with1 = TARA.filter((p) => signOf[p] === signOf.Mo);
      if (in2.length && in12.length) add("durudhara", "Durudhara yoga", "दुरधरा योग", "BPHS 37.7", "Planets other than the Sun on both sides of the Moon (2nd and 12th from it).", "सूर्य के अतिरिक्त ग्रह चन्द्र के दोनों ओर (दूसरे और बारहवें भाव में)।", { in2, in12 });
      else if (in2.length) add("sunapha", "Sunapha yoga", "सुनफा योग", "BPHS 37.7", "A planet other than the Sun in the 2nd from the Moon.", "सूर्य के अतिरिक्त कोई ग्रह चन्द्र से दूसरे भाव में।", { in2 });
      else if (in12.length) add("anapha", "Anapha yoga", "अनफा योग", "BPHS 37.7", "A planet other than the Sun in the 12th from the Moon.", "सूर्य के अतिरिक्त कोई ग्रह चन्द्र से बारहवें भाव में।", { in12 });
      if (!in2.length && !in12.length && !with1.length) add("kemadruma", "Kemadruma yoga", "केमद्रुम योग", "BPHS 37.11–12", "No planet other than the Sun with the Moon or in the 2nd or 12th from it.", "चन्द्र के साथ या उससे दूसरे-बारहवें भाव में सूर्य के अतिरिक्त कोई ग्रह नहीं।", {});
    }
    // 38.1 Veshi / Voshi / Ubhayachari (planets other than the Moon, from the Sun)
    {
      const in2 = TARA.filter((p) => signOf[p] === from(signOf.Su, 2)), in12 = TARA.filter((p) => signOf[p] === from(signOf.Su, 12));
      if (in2.length && in12.length) add("ubhayachari", "Ubhayachari yoga", "उभयचरी योग", "BPHS 38.1", "Planets other than the Moon on both sides of the Sun.", "चन्द्र के अतिरिक्त ग्रह सूर्य के दोनों ओर।", { in2, in12 });
      else if (in2.length) add("veshi", "Veshi yoga", "वेशि योग", "BPHS 38.1", "A planet other than the Moon in the 2nd from the Sun.", "चन्द्र के अतिरिक्त कोई ग्रह सूर्य से दूसरे भाव में।", { in2 });
      else if (in12.length) add("voshi", "Voshi yoga", "वोशि योग", "BPHS 38.1", "A planet other than the Moon in the 12th from the Sun.", "चन्द्र के अतिरिक्त कोई ग्रह सूर्य से बारहवें भाव में।", { in12 });
    }
    return out;
  }

  /* ---------- avakahada (birth-star attributes used in marriage matching) ---------- */
  const GANA = "DMRMDMDDRRMMDRDRDRRMMDRRMMD"; // Deva, Manushya, Rakshasa by nakshatra
  const NADI = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2];
  const YONI = ["horse", "elephant", "sheep", "serpent", "serpent", "dog", "cat", "sheep", "cat", "rat", "rat", "cow", "buffalo", "tiger", "buffalo", "tiger", "deer", "deer", "dog", "monkey", "mongoose", "monkey", "lion", "horse", "lion", "cow", "elephant"];
  const YONI_HI = { horse: "अश्व", elephant: "गज", sheep: "मेष", serpent: "सर्प", dog: "श्वान", cat: "मार्जार", rat: "मूषक", cow: "गौ", buffalo: "महिष", tiger: "व्याघ्र", deer: "मृग", monkey: "वानर", mongoose: "नकुल", lion: "सिंह" };
  const AKSHAR = ["चू चे चो ला", "ली लू ले लो", "अ इ उ ए", "ओ वा वी वू", "वे वो का की", "कु घ ङ छ", "के को हा ही", "हु हे हो डा", "डी डू डे डो", "मा मी मू मे", "मो टा टी टू", "टे टो पा पी", "पू ष ण ठ", "पे पो रा री",
    "रू रे रो ता", "ती तू ते तो", "ना नी नू ने", "नो या यी यू", "ये यो भा भी", "भू धा फा ढा", "भे भो जा जी", "खी खू खे खो", "गा गी गु गे", "गो सा सी सू", "से सो दा दी", "दू थ झ ञ", "दे दो चा ची"].map((s) => s.split(" "));
  const AKSHAR_EN = ["Chu Che Cho La", "Li Lu Le Lo", "A I U E", "O Va Vi Vu", "Ve Vo Ka Ki", "Ku Gha Na Chha", "Ke Ko Ha Hi", "Hu He Ho Da", "Di Du De Do", "Ma Mi Mu Me", "Mo Ta Ti Tu", "Te To Pa Pi", "Pu Sha Na Tha", "Pe Po Ra Ri",
    "Ru Re Ro Ta", "Ti Tu Te To", "Na Ni Nu Ne", "No Ya Yi Yu", "Ye Yo Bha Bhi", "Bhu Dha Pha Dha", "Bhe Bho Ja Ji", "Khi Khu Khe Kho", "Ga Gi Gu Ge", "Go Sa Si Su", "Se So Da Di", "Du Tha Jha Na", "De Do Cha Chi"].map((s) => s.split(" "));
  function avak(moon) {
    const s = moon.sign, n = moon.nak, deg = moon.deg;
    const varna = [1, 2, 3, 0][s % 4]; // fire Kshatriya, earth Vaishya, air Shudra, water Brahmin
    let vashya = ["quad", "quad", "human", "water", "wild", "human", "human", "insect", "human", "quad", "human", "water"][s];
    if (s === 8 && deg >= 15) vashya = "quad";
    if (s === 9 && deg >= 15) vashya = "water";
    return { varna, vashya, yoni: YONI[n], gana: { D: "deva", M: "manushya", R: "rakshasa" }[GANA[n]], nadi: NADI[n], akshar: AKSHAR[n][moon.pada - 1], aksharEn: AKSHAR_EN[n][moon.pada - 1] };
  }

  /* ---------- BPHS ch. 66: Ashtakavarga ---------- */
  // For each planet, the houses counted from each of the eight contributors (seven planets and the Lagna) that receive a
  // benefic point (rekha in BPHS; most almanacs call it a bindu). 66.16–42 list the malefic places, 66.43–60 the benefic ones;
  // the tables below are their complement, checked against both.
  const AV_FROM = ["Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa", "La"];
  const AV = {
    Su: [[1, 2, 4, 7, 8, 9, 10, 11], [3, 6, 10, 11], [1, 2, 4, 7, 8, 9, 10, 11], [3, 5, 6, 9, 10, 11, 12], [5, 6, 9, 11], [6, 7, 12], [1, 2, 4, 7, 8, 9, 10, 11], [3, 4, 6, 10, 11, 12]],
    Mo: [[3, 6, 7, 8, 10, 11], [1, 3, 6, 7, 9, 10, 11], [2, 3, 5, 6, 10, 11], [1, 3, 4, 5, 7, 8, 10, 11], [1, 2, 4, 7, 8, 10, 11], [3, 4, 5, 7, 9, 10, 11], [3, 5, 6, 11], [3, 6, 10, 11]],
    Ma: [[3, 5, 6, 10, 11], [3, 6, 11], [1, 2, 4, 7, 8, 10, 11], [3, 5, 6, 11], [6, 10, 11, 12], [6, 8, 11, 12], [1, 4, 7, 8, 9, 10, 11], [1, 3, 6, 10, 11]],
    Me: [[5, 6, 9, 11, 12], [2, 4, 6, 8, 10, 11], [1, 2, 4, 7, 8, 9, 10, 11], [1, 3, 5, 6, 9, 10, 11, 12], [6, 8, 11, 12], [1, 2, 3, 4, 5, 8, 9, 11], [1, 2, 4, 7, 8, 9, 10, 11], [1, 2, 4, 6, 8, 10, 11]],
    Ju: [[1, 2, 3, 4, 7, 8, 9, 10, 11], [2, 5, 7, 9, 11], [1, 2, 4, 7, 8, 10, 11], [1, 2, 4, 5, 6, 9, 10, 11], [1, 2, 3, 4, 7, 8, 10, 11], [2, 5, 6, 9, 10, 11], [3, 5, 6, 12], [1, 2, 4, 5, 6, 7, 9, 10, 11]],
    Ve: [[8, 11, 12], [1, 2, 3, 4, 5, 8, 9, 11, 12], [3, 4, 6, 9, 11, 12], [3, 5, 6, 9, 11], [5, 8, 9, 10, 11], [1, 2, 3, 4, 5, 8, 9, 10, 11], [3, 4, 5, 8, 9, 10, 11], [1, 2, 3, 4, 5, 8, 9, 11]],
    Sa: [[1, 2, 4, 7, 8, 10, 11], [3, 6, 11], [3, 5, 6, 10, 11, 12], [6, 8, 9, 10, 11, 12], [5, 6, 11, 12], [6, 11, 12], [3, 5, 6, 11], [1, 3, 4, 6, 10, 11]]
  };
  function ashtakavarga(signOf, lagna) {
    const bav = {}, sav = Array(12).fill(0);
    for (const p of SEVEN) {
      bav[p] = Array(12).fill(0);
      AV_FROM.forEach((c, i) => { const base = c === "La" ? lagna : signOf[c]; for (const h of AV[p][i]) bav[p][(base + h - 1) % 12]++; });
      bav[p].forEach((n, s) => { sav[s] += n; });
    }
    return { bav, sav };
  }

  /* ---------- Saturn's transit over the natal Moon (Sade Sati, Dhaiya) ---------- */
  // Saturn's sidereal sign is followed from `from` to `to` (ms); each sign change is found to within about a minute.
  function saturnSigns(from, to) {
    const A = A_(), signAt = (ms) => Math.floor(sidereal("Sa", A.MakeTime(new Date(ms))) / 30);
    const STEP = 4 * 864e5, out = [];
    let t0 = from, s0 = signAt(t0), start = from;
    for (let t1 = from + STEP; t0 < to; t1 += STEP) {
      const s1 = signAt(Math.min(t1, to));
      if (s1 !== s0) {
        let a = t0, b = Math.min(t1, to);
        while (b - a > 60000) { const m = (a + b) / 2; if (signAt(m) === s0) a = m; else b = m; }
        out.push({ sign: s0, start, end: b }); start = b; s0 = s1;
      }
      t0 = Math.min(t1, to);
    }
    out.push({ sign: s0, start, end: to });
    return out;
  }
  function saturnTransits(moonSign, from, to) {
    const spells = saturnSigns(from, to).map((x) => ({ ...x, h: house(moonSign, x.sign) }));
    const cycles = [], dhaiya = [];
    for (const x of spells) {
      if ([12, 1, 2].includes(x.h)) {
        const c = cycles[cycles.length - 1];
        // a retrograde dip back into the 11th for a few months does not end the Sade Sati
        if (c && x.start - c.end < 400 * 864e5) { c.parts.push(x); c.end = x.end; } else cycles.push({ start: x.start, end: x.end, parts: [x] });
      } else if (x.h === 4 || x.h === 8) dhaiya.push(x);
    }
    return { cycles, dhaiya, spells };
  }

  /* ---------- Ashtakoota marriage matching ---------- */
  const YONI_ORDER = ["horse", "elephant", "sheep", "serpent", "dog", "cat", "rat", "cow", "buffalo", "tiger", "deer", "monkey", "mongoose", "lion"];
  const YONI_PTS = [
    [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1], [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0], [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
    [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2], [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1], [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
    [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2], [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1], [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
    [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1], [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1], [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
    [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2], [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4]];
  const VASHYA_ORDER = ["quad", "human", "water", "wild", "insect"];
  // point grids are later practice (Muhurta Chintamani gives only the rules); these follow the common North Indian tables
  const VASHYA_PTS = [[2, 1, 1, 0, 1], [1, 2, 0.5, 0, 0], [1, 0.5, 2, 1, 1], [0, 0, 1, 2, 0], [1, 1, 1, 0, 2]]; // rows groom, columns bride
  const GANA_ORDER = ["deva", "manushya", "rakshasa"];
  const GANA_PTS = [[6, 5, 1], [6, 6, 0], [0, 0, 6]]; // rows groom, columns bride
  const MAITRI = { "1,1": 5, "0,1": 4, "0,0": 3, "-1,1": 1, "-1,0": 0.5, "-1,-1": 0 };
  const taraOf = (from, to) => { const r = (((to - from + 27) % 27) + 1) % 9; return r === 0 ? 9 : r; };
  // a = groom's chart, b = bride's chart (results of compute)
  function match(a, b) {
    const ma = a.planets.Mo, mb = b.planets.Mo, va = a.avakahada, vb = b.avakahada;
    const la = LORD[ma.sign], lb = LORD[mb.sign];
    const rel = la === lb ? null : [NAISARGIKA[la][lb], NAISARGIKA[lb][la]].sort((x, y) => x - y);
    const taraA = taraOf(mb.nak, ma.nak), taraB = taraOf(ma.nak, mb.nak), badTara = (t) => [3, 5, 7].includes(t);
    const dist = house(mb.sign, ma.sign), distBack = house(ma.sign, mb.sign); // counted from the bride's sign, and back
    const bhakootBad = [2, 12, 5, 9, 6, 8].includes(dist);
    const k = [
      { id: "varna", max: 1, score: va.varna <= vb.varna ? 1 : 0, a: va.varna, b: vb.varna },
      { id: "vashya", max: 2, score: VASHYA_PTS[VASHYA_ORDER.indexOf(va.vashya)][VASHYA_ORDER.indexOf(vb.vashya)], a: va.vashya, b: vb.vashya },
      { id: "tara", max: 3, score: (badTara(taraA) ? 0 : 1.5) + (badTara(taraB) ? 0 : 1.5), a: taraA, b: taraB },
      { id: "yoni", max: 4, score: YONI_PTS[YONI_ORDER.indexOf(va.yoni)][YONI_ORDER.indexOf(vb.yoni)], a: va.yoni, b: vb.yoni },
      { id: "maitri", max: 5, score: rel ? MAITRI[rel.join(",")] : 5, a: la, b: lb, rel: rel ? [NAISARGIKA[la][lb], NAISARGIKA[lb][la]] : null },
      { id: "gana", max: 6, score: GANA_PTS[GANA_ORDER.indexOf(va.gana)][GANA_ORDER.indexOf(vb.gana)], a: va.gana, b: vb.gana },
      { id: "bhakoot", max: 7, score: bhakootBad ? 0 : 7, a: ma.sign, b: mb.sign, dist: [dist, distBack] },
      { id: "nadi", max: 8, score: va.nadi === vb.nadi ? 0 : 8, a: va.nadi, b: vb.nadi }
    ];
    const total = k.reduce((s, x) => s + x.score, 0);
    // exceptions (parihara), Muhurta Chintamani, vivaha prakarana 32–35
    const sameNak = ma.nak === mb.nak, sameSign = ma.sign === mb.sign, nadiBad = va.nadi === vb.nadi;
    const friends = (x, y) => x === y || (NAISARGIKA[x][y] === 1 && NAISARGIKA[y][x] === 1);
    const na = LORD[ma.vargas[9]], nb = LORD[mb.vargas[9]]; // lords of the Moons' navamsha signs
    const nadiEx = [], bhakootEx = [], ganaEx = [];
    // 35: same sign but different nakshatras, or the same nakshatra in different signs: no nadi or gana dosha;
    //     the same nakshatra in different padas is auspicious
    if (sameSign && !sameNak) { nadiEx.push("sameSignDiffNak"); ganaEx.push("sameSignDiffNak"); }
    if (sameNak && !sameSign) { nadiEx.push("sameNakDiffSign"); ganaEx.push("sameNakDiffSign"); }
    if (sameNak && ma.pada !== mb.pada) nadiEx.push("sameNakDiffPada");
    // 32: a bad bhakoot is allowed when one planet rules both signs, or the two lords are friends, provided nadi and nakshatra are clean;
    //     also when the navamsha lords are friends, under the same proviso
    if (bhakootBad && !nadiBad && !sameNak) {
      if (la === lb) bhakootEx.push("sameLord");
      else if (friends(la, lb)) bhakootEx.push("friendLords");
      else if (friends(na, nb)) bhakootEx.push("friendNavLords");
    }
    // 33: friendship of the sign lords, or of the navamsha lords, removes gana dosha
    if (friends(la, lb)) ganaEx.push(la === lb ? "sameLord" : "friendLords");
    else if (friends(na, nb)) ganaEx.push("friendNavLords");
    const mg = (r) => r.manglik.lagna || r.manglik.moon || r.manglik.venus;
    return {
      kootas: k, total,
      nadi: { dosha: nadiBad, ex: nadiEx },
      bhakoot: { dosha: bhakootBad, ex: bhakootEx },
      gana: { dosha: k[5].score <= 1, ex: ganaEx },
      sameNak, sameSign, navLords: [na, nb],
      manglik: { a: mg(a), b: mg(b) }
    };
  }

  G.Kundli = { compute, positions, sidereal, ashtakavarga, AV, AV_FROM, saturnSigns, saturnTransits, match, YONI_ORDER, YONI_PTS, VASHYA_ORDER, VASHYA_PTS, GANA_ORDER, GANA_PTS, MAITRI,
    varga, vimshottari, ayanamsa, lunarNode, zoneOffset, localOffset, dignity, NAISARGIKA, house,
    P, PN, SIGNS, NAKS, TITHIS, YOGAS, KARANAS, VARAS, LORD, VARGAS, VARGA_NAMES, DASHA, DASHA_YEARS, YONI_HI, NAK, norm };
})(typeof window !== "undefined" ? window : globalThis);
