/* What applies to a kundli on a given day: the Moon counted from the birth Moon (chandra bala), tara bala, the Moon in
   the 8th (commonly called chandrashtama), dasha change dates, what can be said when the birth time is not known, and
   calendar files. Calculation only, no page code: needs astronomy.min.js and kundli.js; also runs in Node.

   Muhurta Chintamani (MC), chapter 4 (gochara), Sanskrit text on Sanskrit Wikisource, read for this file:
   - 4.1-3: for each planet, the places counted from the birth Moon's sign where it is good, each paired with the place
     that obstructs it (vedha).
   - 4.4: no obstruction between father and son (Sun and Saturn, Moon and Mercury); a planet in a bad place is made good
     by the reverse obstruction; in the bright fortnight the Moon is also good in the 2nd, 5th and 9th.
   - 4.5: some count the vedha differently, and Kashyapa holds that it applies only between the Himalaya and the Vindhya.
   - 4.11-12: count from the birth star in three rounds of nine: Janma, Sampat, Vipat, Kshema, Pratyari, Sadhaka, Vadha,
     Maitra, Atimaitra; each gives results like its name.
   - 4.13: in the first round Vipat, Pratyari and Vadha are wholly bad; in the second only the first quarter of Vipat,
     the last of Pratyari and the third of Vadha; in the third all are good. Gifts: greens in the janma taras, jaggery in
     Vipat, salt in Pratyari, gold and sesame in Vadha. */
(function (G) {
  "use strict";
  const K = G.Kundli;
  if (!K) return;
  const HOUR = 36e5, DAY = 864e5, PADA = 360 / 108, YEAR = 365.25 * DAY;

  // good place -> the place that obstructs it (MC 4.1-3); Saturn and Rahu share the verse line with Mars
  const MALE = { 6: 9, 11: 5, 3: 12 };
  const GOCHAR = {
    Su: { 6: 12, 10: 4, 3: 9, 11: 5 },
    Mo: { 10: 4, 3: 9, 11: 8, 1: 5, 6: 12, 7: 2 },
    Ma: MALE,
    Me: { 2: 5, 4: 3, 6: 9, 8: 1, 10: 8, 11: 12 },
    Ju: { 5: 4, 2: 12, 9: 10, 7: 3, 11: 8 },
    Ve: { 1: 8, 2: 7, 3: 1, 4: 10, 5: 9, 8: 5, 9: 11, 12: 6, 11: 3 },
    Sa: MALE, Ra: MALE
  };
  const KIN = { Su: "Sa", Sa: "Su", Mo: "Me", Me: "Mo" };
  const TARAS = [["Janma", "जन्म"], ["Sampat", "सम्पत्"], ["Vipat", "विपत्"], ["Kshema", "क्षेम"], ["Pratyari", "प्रत्यरि"], ["Sadhaka", "साधक"], ["Vadha", "वध"], ["Maitra", "मैत्र"], ["Atimaitra", "अतिमैत्र"]];
  const GIFTS = { 1: ["greens (vegetables)", "शाक"], 3: ["jaggery", "गुड़"], 5: ["salt", "लवण (नमक)"], 7: ["gold and sesame", "स्वर्ण और तिल"] };

  // a planet's place from the birth Moon, judged by MC 4.1-4. pl = K.positions().pl
  function gochar(p, moonSign, pl, waxing) {
    const tbl = GOCHAR[p];
    const h = K.house(moonSign, pl[p].sign);
    if (!tbl) return { h, v: "none", by: [] };
    const inPlace = (n) => K.P.filter((q) => q !== p && q !== KIN[p] && K.house(moonSign, pl[q].sign) === n);
    if (tbl[h]) {
      const by = inPlace(tbl[h]);
      return { h, v: by.length ? "vedha" : "good", by, at: tbl[h] };
    }
    if (p === "Mo" && waxing && (h === 2 || h === 5 || h === 9)) return { h, v: "bright", by: [] };
    const from = Object.keys(tbl).map(Number).find((g) => tbl[g] === h);
    const rev = from ? inPlace(from) : [];
    return rev.length ? { h, v: "reverse", by: rev, at: from } : { h, v: "bad", by: [] };
  }
  const isGood = (v) => v === "good" || v === "bright" || v === "reverse";

  // tara from the birth star to a day's star; pada 1-4 of the day's star matters in the second round (MC 4.13)
  function tara(birthNak, nak, pada) {
    const d = (nak - birthNak + 27) % 27, n = (d % 9) + 1, round = Math.floor(d / 9) + 1;
    let bad = n === 3 || n === 5 || n === 7;
    if (bad && round === 2) bad = pada === { 3: 1, 5: 4, 7: 3 }[n];
    if (round === 3) bad = false;
    return { n, round, bad, janma: n === 1 };
  }

  const moonLon = (ms) => K.sidereal("Mo", G.Astronomy.MakeTime(new Date(ms)));

  // the spans between a and b over which f(ms) keeps one value; changes are found to within half a minute
  function segments(f, a, b, step) {
    const out = [];
    let start = a, t = a, v = f(a);
    while (t < b) {
      const t2 = Math.min(t + step, b);
      if (f(t2) === v) { t = t2; continue; }
      let lo = t, hi = t2;
      while (hi - lo > 30000) { const m = (lo + hi) / 2; if (f(m) === v) lo = m; else hi = m; }
      out.push({ from: start, to: hi, v });
      start = t = hi; v = f(hi);
    }
    out.push({ from: start, to: b, v });
    return out;
  }
  const merge = (list, same) => list.reduce((out, x) => {
    const last = out[out.length - 1];
    if (last && same(last, x)) last.to = x.to; else out.push({ ...x });
    return out;
  }, []);

  // the Moon at one instant, judged from the birth Moon sign
  function moonState(ms, moonSign, node) {
    const pl = K.positions(ms, node).pl, waxing = K.norm(pl.Mo.lon - pl.Su.lon) < 180;
    return { sign: pl.Mo.sign, ...gochar("Mo", moonSign, pl, waxing) };
  }
  // chandra bala between two instants: [{ from, to, sign, h, v, by, at }]. Split where the Moon changes sign or the fortnight
  // turns, and where another planet changes sign (it can start or stop obstructing; they are slow, so one look a day),
  // then spans with the same judgement are joined
  function chandra(a, b, moonSign, node) {
    const sun = (ms) => K.sidereal("Su", G.Astronomy.MakeTime(new Date(ms)));
    const moon = segments((ms) => { const m = moonLon(ms); return Math.floor(m / 30) * 2 + (K.norm(m - sun(ms)) < 180 ? 1 : 0); }, a, b, 6 * HOUR);
    // the six other visible planets one at a time (cheap); the nodes only in the rare week when they change sign
    const seven = (ms) => { const t = G.Astronomy.MakeTime(new Date(ms)); return ["Su", "Ma", "Me", "Ju", "Ve", "Sa"].map((p) => Math.floor(K.sidereal(p, t) / 30)).join(); };
    const rahu = (ms) => K.positions(ms, node).pl.Ra.sign;
    const others = segments(seven, a, b, DAY).concat(rahu(a) === rahu(b) ? [] : segments(rahu, a, b, DAY));
    const cuts = [...new Set([...moon, ...others].map((s) => s.from).concat(b))].sort((x, y) => x - y);
    const segs = cuts.slice(0, -1).map((from, i) => ({ from, to: cuts[i + 1], ...moonState(i ? (from + cuts[i + 1]) / 2 : from, moonSign, node) }));
    return merge(segs, (x, y) => x.sign === y.sign && x.v === y.v && x.at === y.at && String(x.by) === String(y.by));
  }
  // tara bala between two instants: [{ from, to, nak, n, round, bad, janma }]
  function taras(a, b, birthNak) {
    const segs = segments((ms) => Math.floor(moonLon(ms) / PADA), a, b, 2 * HOUR)
      .map((s) => { const nak = Math.floor(s.v / 4); return { from: s.from, to: s.to, nak, ...tara(birthNak, nak, (s.v % 4) + 1) }; });
    return merge(segs, (x, y) => x.nak === y.nak && x.bad === y.bad);
  }
  // the next spans with the Moon in the 8th sign from the birth Moon (a running one first)
  function eighth(moonSign, from, count) {
    const target = (moonSign + 7) % 12;
    return segments((ms) => Math.floor(moonLon(ms) / 30), from - 3 * DAY, from + (count * 27.4 + 30) * DAY, 12 * HOUR)
      .filter((s) => s.v === target && s.to > from).slice(0, count);
  }

  function dashaAt(dasha, now) {
    const inside = (x) => x.start <= now && now < x.end;
    const md = dasha.periods.find(inside), ad = md && md.sub.find(inside), pd = ad && ad.sub.find(inside);
    return { md, ad, pd };
  }
  // the moments a period begins between a and b; depth 1 = mahadasha only, 2 = also antardasha, 3 = also pratyantardasha
  function dashaChanges(dasha, a, b, depth) {
    const out = [], inR = (t) => t > a && t <= b;
    const add = (level, md, ad, pd) => out.push({ ms: level === 1 ? md.start : level === 2 ? ad.start : pd.start, level, md: md.lord, ad: ad.lord, pd: pd.lord });
    for (const md of dasha.periods) {
      if (inR(md.start)) add(1, md, md.sub[0], md.sub[0].sub[0]);
      md.sub.forEach((ad, j) => {
        if (j && depth > 1 && inR(ad.start)) add(2, md, ad, ad.sub[0]);
        if (depth > 2) ad.sub.forEach((pd, i) => { if (i && inR(pd.start)) add(3, md, ad, pd); });
      });
    }
    return out.sort((x, y) => x.ms - y.ms);
  }

  /* ---------- birth time not known ---------- */
  // the choices of the form: [first minute, last minute] of the day, and the clock time the chart is worked out for
  const WINDOWS = { day: [0, 1439, "12:00"], n: [0, 240, "02:00"], e: [240, 480, "06:00"], m: [480, 720, "10:00"], a: [720, 960, "14:00"], v: [960, 1200, "18:00"], r: [1200, 1439, "22:00"] };
  // the chart is worked out at five times across the window, to see what stays the same
  function uncertain(inp, tu) {
    const w = WINDOWS[tu];
    if (!w) return null;
    const [a, b] = w, mins = [0, 1, 2, 3, 4].map((i) => Math.round(a + ((b - a) * i) / 4));
    const rs = mins.map((m) => K.compute({ ...inp, h: Math.floor(m / 60), mi: m % 60, s: 0 }));
    const uniq = (f) => [...new Set(rs.map(f))];
    const day = new Date(0); day.setUTCFullYear(inp.y, inp.m - 1, inp.d); day.setUTCHours(0, 0, 0, 0);
    const u0 = day.getTime() - inp.off * 60000;
    const moonSegs = (f) => segments(f, u0 + a * 60000, u0 + b * 60000, HOUR);
    return {
      from: a, to: b,
      lagnas: uniq((r) => r.lagna),
      signs: moonSegs((ms) => Math.floor(moonLon(ms) / 30)),
      stars: moonSegs((ms) => Math.floor(moonLon(ms) / (4 * PADA))),
      padas: moonSegs((ms) => Math.floor(moonLon(ms) / PADA)),
      tithis: uniq((r) => r.panchang.tithi),
      others: K.P.filter((p) => p !== "Mo" && new Set(rs.map((r) => r.planets[p].sign)).size > 1),
      // how far apart the dasha dates of the earliest and the latest time are (days), when the star is the same
      shift: Math.round(Math.abs(rs[rs.length - 1].dasha.periods[1].start - rs[0].dasha.periods[1].start) / DAY)
    };
  }

  /* ---------- calendar file (RFC 5545), all-day events on the device's own dates ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (ms) => { const d = new Date(ms); return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`; };
  const dayAfter = (ms) => { const d = new Date(ms); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + 1); return ymd(d.getTime()); };
  const icsText = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  function fold(line) { // at most 75 octets a line, continuation lines begin with a space; a character is never split
    const enc = new TextEncoder(), out = [];
    let cur = "", n = 0;
    for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 75) { out.push(cur); cur = " "; n = 1; } cur += ch; n += b; }
    out.push(cur);
    return out.join("\r\n");
  }
  const hash = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16); };
  // events: [{ kind, ms, title, desc }]; seed makes the ids stable for one kundli, so adding twice updates the same entries
  function ics(events, seed) {
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z/, "Z");
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mantra Sangraha//Kundli//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
    for (const e of events) {
      L.push("BEGIN:VEVENT", `UID:kundli-${e.kind}-${ymd(e.ms)}-${hash(seed)}@mantra.amoebax.in`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${ymd(e.ms)}`, `DTEND;VALUE=DATE:${dayAfter(e.ms)}`,
        `SUMMARY:${icsText(e.title)}`, `DESCRIPTION:${icsText(e.desc)}`, "TRANSP:TRANSPARENT", "END:VEVENT");
    }
    L.push("END:VCALENDAR");
    return L.map(fold).join("\r\n") + "\r\n";
  }

  G.KToday = { GOCHAR, TARAS, GIFTS, WINDOWS, gochar, isGood, tara, segments, moonState, chandra, taras, eighth, dashaAt, dashaChanges, uncertain, ics, DAY, YEAR };
})(typeof window !== "undefined" ? window : globalThis);
