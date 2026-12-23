/* The day tools of the panchang: choghadiya, hora, Bhadra, Panchak, Varjyam, the day's yogas, tara and chandra bala, and the
   eclipses seen from a place with their sutak. Adds to window.Panchang (assets/panchang.js, which must be loaded first) and runs
   in the browser and in Node (checked by tools/panchang_day_check.cjs).

   Sources, read in Dec 2026: MC = Muhurta Chintamani (verse numbers as on Sanskrit Wikisource, मुहूर्त्तचिन्तामणिः);
   DS = Dharmasindhu, pariccheda 1, Grahana nirnaya (Nirnaya Sagar, 1888); SS = Surya Siddhanta.
   - Choghadiya: popular practice; no classical text is cited for it. Only the order of the lords is the hora order.
   - Hora: the lords run downward from Saturn (SS 12.78-79); one hora is 2.5 ghatis, one hour (MC 1.55). Counted here from local
     sunrise. (MC 1.54 begins the weekday by the Lanka meridian; Drik Panchang splits day and night into twelve parts each.)
   - Bhadra (the Vishti karana): MC 1.43 (where it falls), 1.44 (mukha, puchha, and the half that does no harm), 1.45 (where it dwells).
   - Panchak (Moon in Kumbha or Meena): MC 2.48.
   - Varjyam (visha ghati): MC 6.49-51. Amrit kaal is left out: no text for it was found.
   - Yogas: barred combinations MC 1.20-22 and 1.31; Anandadi MC 1.23-26; Ravi yoga MC 1.27; Sarvartha Siddhi MC 1.28-29;
     Dvipushkar and Tripushkar MC 2.50. Abhijit nakshatra for the Anandadi count: MC 6.55.
   - Tara and Chandra bala: MC 4.1-4 and 4.11-13.
   - Eclipses: DS. Sacred time and sutak only while the eclipse can be seen from the place; sutak from the fourth prahar before the
     prahar in which a solar eclipse begins, the third before a lunar one; for a Moon that rises eclipsed, the whole day before;
     children, the old and the sick one and a half prahars. Penumbral lunar eclipses, which the eye does not see, are left out. */
(function (G) {
  "use strict";
  const P = G.Panchang;
  if (!P || !P.day || !P._ || !P._.parts) return;
  const { moonSid, sunSid, elongApp, reach, parts, moonEvent, localMidnight } = P._;
  const A = () => G.Astronomy;
  const DAY = 86400000, HOUR = 3600000, NAKW = 360 / 27, MOON = 13.18, TITHI_RATE = 12.19, SUN = 0.9856;
  const norm = (x) => ((x % 360) + 360) % 360;
  const T = (ms) => A().MakeTime(new Date(ms));
  const nakAt = (ms) => Math.floor(moonSid(ms) / NAKW);
  const tithiNo = (ms) => Math.floor(elongApp(ms) / 12) + 1;

  /* ---------- planets and the hora order ---------- */
  const PLANET = { Su: ["Sun", "सूर्य"], Mo: ["Moon", "चन्द्र"], Ma: ["Mars", "मंगल"], Me: ["Mercury", "बुध"], Ju: ["Jupiter", "गुरु"], Ve: ["Venus", "शुक्र"], Sa: ["Saturn", "शनि"] };
  const HORA_ORDER = ["Sa", "Ju", "Ma", "Su", "Ve", "Me", "Mo"];   // SS 12.78-79, downward from Saturn
  const WD_LORD = ["Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa"];
  const planet = (k) => ({ lord: k, en: PLANET[k][0], hi: PLANET[k][1] });

  /* ---------- choghadiya (popular practice) ---------- */
  const CHOG = { Su: ["Udveg", "उद्वेग", -1], Ve: ["Char", "चर", 0], Me: ["Labh", "लाभ", 1], Mo: ["Amrit", "अमृत", 1], Sa: ["Kaal", "काल", -1], Ju: ["Shubh", "शुभ", 1], Ma: ["Rog", "रोग", -1] };
  // eight parts of the day from the weekday's lord, stepping down the hora order; eight of the night from the fifth weekday's lord,
  // stepping five places
  function choghadiya(D) {
    const sr = D.sunrise, ss = D.sunset, nx = D.nextSunrise;
    if (!sr || !ss || !nx) return null;
    const run = (a, b, first, step) => Array.from({ length: 8 }, (_, i) => {
      const lord = HORA_ORDER[(HORA_ORDER.indexOf(first) + step * i) % 7], c = CHOG[lord];
      return { lord, en: c[0], hi: c[1], good: c[2], start: a + (i * (b - a)) / 8, end: a + ((i + 1) * (b - a)) / 8 };
    });
    return { day: run(sr, ss, WD_LORD[D.wd], 1), night: run(ss, nx, WD_LORD[(D.wd + 4) % 7], 5) };
  }

  /* ---------- hora ---------- */
  function horas(D) {
    if (!D.sunrise || !D.nextSunrise) return null;
    const s = HORA_ORDER.indexOf(WD_LORD[D.wd]);
    return Array.from({ length: 24 }, (_, i) => ({ ...planet(HORA_ORDER[(s + i) % 7]), start: D.sunrise + i * HOUR, end: i === 23 ? D.nextSunrise : D.sunrise + (i + 1) * HOUR }));
  }

  /* ---------- Bhadra ---------- */
  // tithi number 1..30 -> [prahar of the mukha, prahar of the puchha] (MC 1.44; a prahar is an eighth of the tithi, a ghati a sixtieth)
  const BHADRA = { 4: [5, 8], 8: [2, 1], 11: [7, 6], 15: [4, 3], 18: [8, 7], 22: [3, 2], 25: [6, 5], 29: [1, 4] };
  // MC 1.45: the Moon's sign (0 = Mesha) -> 0 earth, 1 heaven, 2 the netherworld
  const LOKA = [1, 1, 1, 0, 0, 2, 2, 1, 2, 2, 0, 0];
  function bhadra(D) {
    return D.karana.filter((k) => k.i === 6).map((k) => {
      const half = Math.floor(elongApp((k.start + k.end) / 2) / 6), tithi = Math.floor(half / 2) + 1, second = half % 2 === 1;
      const ts = second ? reach(elongApp, (tithi - 1) * 12, k.start - (k.end - k.start), TITHI_RATE) : k.start;
      const te = second ? k.end : reach(elongApp, (tithi * 12) % 360, k.end + (k.end - k.start), TITHI_RATE);
      const praharLen = (te - ts) / 8, ghati = (te - ts) / 60, [m, p] = BHADRA[tithi] || [];
      const mukha = m ? [ts + (m - 1) * praharLen, ts + (m - 1) * praharLen + 5 * ghati] : null;
      const puchha = p ? [ts + p * praharLen - 3 * ghati, ts + p * praharLen] : null;
      const dwell = parts(moonSid, 30, 12, k.start, k.end, MOON).map((x) => ({ loka: LOKA[x.i], rashi: x.i, start: Math.max(x.start, k.start), end: Math.min(x.end, k.end) }))
        .reduce((out, x) => { const last = out[out.length - 1]; if (last && last.loka === x.loka) last.end = x.end; else out.push(x); return out; }, []);
      return { start: k.start, end: k.end, tithi, second, mukha, puchha, dwell };
    });
  }

  /* ---------- Panchak ---------- */
  // the span that holds at `ms`, or the next one
  function panchak(ms) {
    const x = moonSid(ms);
    const start = x >= 300 ? reach(moonSid, 300, ms - ((x - 300) / MOON) * DAY, MOON) : reach(moonSid, 300, ms + ((300 - x) / MOON) * DAY, MOON);
    const end = reach(moonSid, 0, start + (60 / MOON) * DAY, MOON);
    return { start, end };
  }

  /* ---------- Varjyam ---------- */
  // ghatis after which the four barred ghatis start, for a nakshatra of 60 ghatis (MC 6.49-50), Ashvini first; both numbers scale
  // with the nakshatra's real length (MC 6.51)
  const VISHA = [50, 24, 30, 40, 14, 21, 30, 20, 32, 30, 20, 18, 21, 20, 14, 14, 10, 14, 56, 24, 20, 10, 10, 18, 16, 24, 30];
  function varjyam(D) {
    return D.nakshatra.map((n) => { const g = (n.end - n.start) / 60; return { nak: n.i, start: n.start + VISHA[n.i] * g, end: n.start + (VISHA[n.i] + 4) * g }; })
      .filter((v) => v.end > D.from && v.start < D.to);
  }

  /* ---------- the day's yogas ---------- */
  // cuts the day at the given moments, names each piece with fn(middle) (null: none) and joins equal neighbours
  function pieces(D, cuts, fn) {
    const pts = [D.from, ...cuts.filter((t) => t > D.from && t < D.to).sort((a, b) => a - b), D.to], out = [];
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1];
      if (b - a < 60000) continue;
      const k = fn((a + b) / 2);
      if (k == null) continue;
      const last = out[out.length - 1];
      if (last && last.k === k && Math.abs(last.end - a) < 60000) last.end = b; else out.push({ k, start: a, end: b });
    }
    return out;
  }
  // MC 1.20-21, barred for all work: weekday -> [nakshatra, tithi of either paksha]
  const BARRED = [[12, 5], [4, 6], [0, 7], [16, 8], [7, 9], [26, 10], [3, 11]];
  // MC 1.28-29, Sarvartha Siddhi: weekday -> nakshatras
  const SARVA = [[12, 18, 11, 20, 25, 7, 0], [21, 3, 4, 7, 16], [0, 25, 2, 8], [3, 16, 12, 2, 4], [26, 16, 0, 6, 7], [26, 16, 0, 6, 21], [21, 3, 14]];
  const RAVI = [4, 6, 9, 10, 13, 20];                                      // MC 1.27: the Moon's nakshatra counted from the Sun's
  const PUSHKAR3 = [15, 11, 24, 6, 2, 20], PUSHKAR2 = [22, 13, 4];          // MC 2.50, on Bhadra tithis (2, 7, 12), Sunday, Tuesday, Saturday
  function yogas(D) {
    const cuts = [];
    D.tithi.forEach((x) => cuts.push(x.end));
    D.nakshatra.forEach((x) => cuts.push(x.end));
    const s0 = Math.floor(sunSid(D.from) / NAKW), s1 = Math.floor(sunSid(D.to) / NAKW);
    if (s0 !== s1) cuts.push(reach(sunSid, s1 * NAKW, D.from + DAY / 2, SUN));
    const wd = D.wd, k = (ms) => { const t = tithiNo(ms); return t > 15 ? t - 15 : t; };
    const span = (id, test) => pieces(D, cuts, (ms) => (test(ms) ? id : null)).map((x) => ({ id, start: x.start, end: x.end }));
    const list = [
      ...span("barred", (ms) => nakAt(ms) === BARRED[wd][0] && k(ms) === BARRED[wd][1]),
      ...span("sarvartha", (ms) => SARVA[wd].includes(nakAt(ms))),
      ...span("ravi", (ms) => RAVI.includes((nakAt(ms) - Math.floor(sunSid(ms) / NAKW) + 27) % 27 + 1)),
      ...span("dvipushkar", (ms) => [0, 2, 6].includes(wd) && [2, 7, 12].includes(k(ms)) && PUSHKAR2.includes(nakAt(ms))),
      ...span("tripushkar", (ms) => [0, 2, 6].includes(wd) && [2, 7, 12].includes(k(ms)) && PUSHKAR3.includes(nakAt(ms))),
      ...span("gurupushya", (ms) => wd === 4 && nakAt(ms) === 7)
    ];
    return list;
  }

  /* ---------- Anandadi yogas ---------- */
  const ANANDADI = [["Ananda", "आनन्द"], ["Kaladanda", "कालदण्ड"], ["Dhumra", "धूम्र"], ["Dhata", "धाता"], ["Saumya", "सौम्य"], ["Dhvanksha", "ध्वांक्ष"], ["Ketu", "केतु"],
    ["Shrivatsa", "श्रीवत्स"], ["Vajra", "वज्र"], ["Mudgara", "मुद्गर"], ["Chhatra", "छत्र"], ["Mitra", "मित्र"], ["Manasa", "मानस"], ["Padma", "पद्म"], ["Lumba", "लुम्ब"],
    ["Utpata", "उत्पात"], ["Mrityu", "मृत्यु"], ["Kana", "काण"], ["Siddhi", "सिद्धि"], ["Shubha", "शुभ"], ["Amrita", "अमृत"], ["Musala", "मुसल"], ["Gada", "गद"],
    ["Matanga", "मातङ्ग"], ["Raksha", "रक्ष"], ["Chara", "चर"], ["Susthira", "सुस्थिर"], ["Pravardhamana", "प्रवर्धमान"]];
  // MC 1.26: ghatis to leave out at the start of the yoga; 0 = the whole of it
  const AVOID = { 1: 0, 2: 1, 5: 5, 8: 5, 9: 5, 13: 4, 14: 4, 15: 0, 16: 0, 17: 2, 21: 2, 22: 7, 24: 0 };
  const START = [0, 4, 8, 12, 16, 20, 24];                                  // MC 1.25: the count begins here on Sunday..Saturday
  // the 28 nakshatras with Abhijit: the last quarter of Uttara Ashadha and the first fifteenth of Shravana (MC 6.55)
  const B28 = [...Array.from({ length: 21 }, (_, i) => i * NAKW), 276 + 2 / 3, 280 + 53 / 60 + 20 / 3600, ...[22, 23, 24, 25, 26].map((i) => i * NAKW)];
  const n28 = (lon) => { let i = 27; while (lon < B28[i]) i--; return i; };
  function anandadi(D) {
    const cuts = [];
    let x = moonSid(D.from), i = n28(x), t = D.from;
    for (let g = 0; g < 4; g++) {
      const next = B28[(i + 1) % 28];
      t = reach(moonSid, next, t + (norm(next - x) / MOON) * DAY, MOON);
      if (t >= D.to) break;
      cuts.push(t); i = (i + 1) % 28; x = next;
    }
    return pieces(D, cuts, (ms) => (n28(moonSid(ms)) - START[D.wd] + 28) % 28)
      .map((p) => ({ i: p.k, en: ANANDADI[p.k][0], hi: ANANDADI[p.k][1], start: p.start, end: p.end, avoid: p.k in AVOID ? AVOID[p.k] : null }));
  }

  /* ---------- tara and chandra bala, from the birth nakshatra (0..26) and the birth sign (0..11) ---------- */
  const TARA = [["Janma", "जन्म"], ["Sampat", "सम्पत्"], ["Vipat", "विपत्"], ["Kshema", "क्षेम"], ["Pratyari", "प्रत्यरि"], ["Sadhaka", "साधक"], ["Vadha", "वध"], ["Maitra", "मैत्र"], ["Atimaitra", "अतिमैत्र"]];
  function taraOf(birthNak, dayNak) {
    const n = (dayNak - birthNak + 27) % 27, t = (n % 9) + 1, cycle = Math.floor(n / 9) + 1;
    // MC 4.12: results as the names say; 4.13: Vipat, Pratyari and Vadha are wholly bad in the first round, in part in the second
    // (their first, middle and last third), and good in the third; the verse names a gift for the Janma tara too
    let state = "good";
    if ([3, 5, 7].includes(t)) state = cycle === 1 ? "bad" : cycle === 2 ? "part" : "good";
    else if (t === 1) state = "mixed";
    return { t, cycle, en: TARA[t - 1][0], hi: TARA[t - 1][1], state };
  }
  function moonFrom(birthSign, moonSign, paksha) {
    const h = ((moonSign - birthSign + 12) % 12) + 1;
    return { house: h, good: [1, 3, 6, 7, 10, 11].includes(h) || (paksha === "S" && [2, 5, 9].includes(h)) };
  }

  /* ---------- eclipses seen from a place ---------- */
  const obsOf = (pl) => new (A().Observer)(pl.lat, pl.lon, 0);
  const altitude = (body, obs, ms, refr) => {
    const eq = A().Equator(body, new Date(ms), obs, true, true);
    return A().Horizon(new Date(ms), obs, eq.ra, eq.dec, refr).altitude;
  };
  // the part of [a, b] during which the eclipsed body is above the horizon (the Sun's upper limb; the Moon's centre, as for moonrise)
  function seen(pl, sunBody, a, b) {
    const obs = obsOf(pl);
    const up = (ms) => (sunBody ? altitude(A().Body.Sun, obs, ms, "normal") > -0.27 : altitude(A().Body.Moon, obs, ms, null) > 0);
    const next = (dir, from) => {
      if (sunBody) { const r = A().SearchRiseSet(A().Body.Sun, obs, dir, T(from), (b - from) / DAY); return r && r.date.getTime() < b ? r.date.getTime() : null; }
      return moonEvent(pl, dir, from, b);
    };
    let from = a, rose = false;
    if (!up(a)) { const r = next(+1, a); if (!r) return null; from = r; rose = true; }
    const s = next(-1, from + 60000);
    return { from, to: s || b, rose, set: !!s };
  }
  // the eight prahars of each day from two days before to the day after, as start times in order
  function prahars(pl, ms) {
    const l = P.local(pl, ms), out = [];
    for (let k = -2; k <= 1; k++) {
      const d = new Date(Date.UTC(l.y, l.m - 1, l.d + k)), n = new Date(Date.UTC(l.y, l.m - 1, l.d + k + 1));
      const a = P.sun(pl, d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()), b = P.sun(pl, n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate());
      if (!a.sr || !a.ss || !b.sr) return null;
      for (let i = 0; i < 4; i++) out.push(a.sr + (i * (a.ss - a.sr)) / 4);
      for (let i = 0; i < 4; i++) out.push(a.ss + (i * (b.sr - a.ss)) / 4);
    }
    return out;
  }
  function sutakOf(pl, e) {
    const B = prahars(pl, e.from);
    if (!B) return null;
    let E = B.length - 1; while (E > 0 && B[E] > e.from) E--;
    const k = e.body === "sun" ? 4 : 3;
    // a Moon that rises eclipsed: no food the whole of that day, from sunrise (DS; some count three prahars when it is partial)
    let from = E - k >= 0 ? B[E - k] : null;
    if (e.body === "moon" && e.rose) { const l = P.local(pl, e.from), s = P.sun(pl, l.y, l.m, l.d); if (s.sr && s.sr < e.from) from = s.sr; }
    const weak = E >= 2 ? B[E - 2] + (B[E - 1] - B[E - 2]) / 2 : null;
    return from ? { from, weak, prahars: e.body === "moon" && e.rose ? 4 : k } : null;
  }
  function solarAt(pl, x) {
    const a = x.partial_begin.time.date.getTime(), b = x.partial_end.time.date.getTime(), v = seen(pl, true, a, b);
    if (!v || v.to - v.from < 60000) return null;
    const peak = x.peak.time.date.getTime(), e = { body: "sun", kind: x.kind, begin: a, peak, end: b, from: v.from, to: v.to, rose: v.rose, set: v.set };
    const mid = (z) => z && z.time.date.getTime();
    if (x.kind !== "partial" && !(mid(x.total_end) > v.from && mid(x.total_begin) < v.to)) e.partialOnly = true;
    e.cover = peak >= v.from && peak <= v.to ? x.obscuration : null;
    return e;
  }
  function lunarAt(pl, x) {
    if (x.kind === "penumbral") return null;
    const peak = x.peak.date.getTime(), a = peak - x.sd_partial * 60000, b = peak + x.sd_partial * 60000, v = seen(pl, false, a, b);
    if (!v || v.to - v.from < 60000) return null;
    const e = { body: "moon", kind: x.kind, begin: a, peak, end: b, from: v.from, to: v.to, rose: v.rose, set: v.set, cover: peak >= v.from && peak <= v.to ? x.obscuration : null };
    if (x.kind === "total" && !(peak + x.sd_total * 60000 > v.from && peak - x.sd_total * 60000 < v.to)) e.partialOnly = true;
    return e;
  }
  const eclMemo = {};
  // the next `count` eclipses seen from the place that are not over at `fromMs`, oldest first, each with its sutak
  function eclipses(place, fromMs, count) {
    const pl = typeof place === "string" ? P.PLACES[place] : place;
    const day = Math.floor(fromMs / DAY), key = `${pl.lat},${pl.lon},${pl.tz},${day},${count}`;
    let list = eclMemo[key];
    if (!list) {
      const obs = obsOf(pl), start = new Date(day * DAY - 2 * DAY), found = [];
      let s = A().SearchLocalSolarEclipse(start, obs);
      for (let i = 0, n = 0; i < 60 && n < count + 1; i++) {
        const e = solarAt(pl, s);
        if (e && e.to >= day * DAY) { found.push(e); n++; }
        s = A().NextLocalSolarEclipse(s.peak.time, obs);
      }
      let l = A().SearchLunarEclipse(start);
      for (let i = 0, n = 0; i < 60 && n < count + 1; i++) {
        const e = lunarAt(pl, l);
        if (e && e.to >= day * DAY) { found.push(e); n++; }
        l = A().NextLunarEclipse(l.peak);
      }
      list = eclMemo[key] = found.sort((x, y) => x.from - y.from);
    }
    return list.filter((e) => e.to >= fromMs).slice(0, count).map((e) => ({ ...e, sutak: sutakOf(pl, e) }));
  }
  // eclipses somewhere on earth in [fromMs, toMs] that cannot be seen from the place (no sutak there)
  function unseen(place, fromMs, toMs) {
    const pl = typeof place === "string" ? P.PLACES[place] : place, out = [];
    const obs = obsOf(pl);
    let g = A().SearchGlobalSolarEclipse(new Date(fromMs));
    for (let i = 0; i < 12 && g.peak.date.getTime() <= toMs; i++) {
      const peak = g.peak.date.getTime(), x = A().SearchLocalSolarEclipse(new Date(peak - 2 * DAY), obs);
      if (!(Math.abs(x.peak.time.date.getTime() - peak) < DAY && solarAt(pl, x))) out.push({ body: "sun", kind: g.kind, peak });
      g = A().NextGlobalSolarEclipse(g.peak);
    }
    let l = A().SearchLunarEclipse(new Date(fromMs));
    for (let i = 0; i < 12 && l.peak.date.getTime() <= toMs; i++) {
      if (l.kind !== "penumbral" && !lunarAt(pl, l)) out.push({ body: "moon", kind: l.kind, peak: l.peak.date.getTime() });
      l = A().NextLunarEclipse(l.peak);
    }
    return out.sort((x, y) => x.peak - y.peak);
  }

  // the eclipse seen from the place whose sutak or sight touches the Hindu day D, or null. Cheap: eclipses fall only at new and full
  // moon, so most days need no search at all (this runs on the home page)
  function nearby(place, D) {
    const e12 = elongApp(D.from) % 180;
    if (e12 > 5 && e12 < 156) return null;
    const pl = typeof place === "string" ? P.PLACES[place] : place, from = new Date(D.from - 2 * DAY), list = [];
    const l = A().SearchLunarEclipse(from);
    if (Math.abs(l.peak.date.getTime() - D.from) < 3 * DAY) list.push(lunarAt(pl, l));
    const g = A().SearchGlobalSolarEclipse(from);
    if (Math.abs(g.peak.date.getTime() - D.from) < 3 * DAY) {
      const x = A().SearchLocalSolarEclipse(from, obsOf(pl));
      if (Math.abs(x.peak.time.date.getTime() - g.peak.date.getTime()) < DAY) list.push(solarAt(pl, x));
    }
    for (const e of list) {
      if (!e) continue;
      e.sutak = sutakOf(pl, e);
      if (e.to > D.from && (e.sutak ? e.sutak.from : e.from) < D.to) return e;
    }
    return null;
  }

  /* ---------- what the home page and the Now box need to know about a day ---------- */
  // Bhadra, Panchak and an eclipse (or its sutak) that touch the Hindu day D
  function dayNotes(place, D) {
    const out = [];
    for (const b of bhadra(D)) if (b.end > D.from && b.start < D.to) out.push({ id: "bhadra", start: b.start, end: b.end });
    const p = panchak(D.from);
    if (p.start < D.to) out.push({ id: "panchak", start: p.start, end: p.end });
    const e = nearby(place, D);
    if (e) out.unshift({ id: "eclipse", start: e.sutak ? e.sutak.from : e.from, end: e.to, e });
    return out;
  }

  Object.assign(P, { PLANET, choghadiya, horas, bhadra, panchak, varjyam, yogas, anandadi, taraOf, moonFrom, eclipses, unseen, dayNotes });
})(typeof window !== "undefined" ? window : globalThis);
