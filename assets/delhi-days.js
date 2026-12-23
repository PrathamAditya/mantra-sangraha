/* The home page for New Delhi without the panchang engine: today's values come precomputed with the build
   (/assets/delhi-days.json, pages/delhi-days.mjs). It provides the few parts of window.Panchang that panchang-ui.js and the
   sadhana widget use, then loads panchang-ui.js. Outside the file's window, or if it cannot be read, app.js's engine loads. */
(function () {
  "use strict";
  const MS = window.MS;
  const me = document.currentScript, v = (me && me.src.split("?")[1]) || "";
  const add = (f) => { const s = document.createElement("script"); s.src = f + "?" + v; s.async = false; document.head.appendChild(s); };
  const engine = () => { if (window.loadPanchangEngine) window.loadPanchangEngine(); };
  const DAY = 864e5, IST = 5.5 * 36e5;
  const lite = (J) => {
    const base = Date.UTC(+J.base.slice(0, 4), +J.base.slice(5, 7) - 1, +J.base.slice(8, 10));
    const pl = { key: "delhi", ...J.place };
    // one row per day from the columns; sunrise and sunset are stored as changes from the day before
    const days = J.cols[0].map((_, i) => J.cols.map((c) => c[i]));
    for (let i = 1; i < days.length; i++) { days[i][8] += days[i - 1][8]; days[i][9] += days[i - 1][9]; }
    const index = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - base) / DAY);
    const local = (_, ms) => { const d = new Date(ms + IST); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), wd: d.getUTCDay(), h: d.getUTCHours(), mi: d.getUTCMinutes(), off: 330 }; };
    const named = (t) => ({ en: t[0], hi: t[1] });
    const all = J.ev.map(([i, n]) => { const d = new Date(base + i * DAY), [id, kind, en, hi, href] = J.names[n]; return { i, y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), id, kind, en, hi, href: href && window.guideHref(href) }; });
    const events = (_, fromMs, toMs) => {
      const f = local(pl, fromMs), t = local(pl, toMs), a = index(f.y, f.m, f.d), b = index(t.y, t.m, t.d);
      return all.filter((e) => e.i >= a && e.i <= b);
    };
    function day(_, y, m, d) {
      const i = index(y, m, d), r = days[i];
      if (!r) return null;
      const t0 = base + i * DAY - IST, at = (ms) => t0 + ms, end = (min) => t0 + min * 60000;
      const [tn, te, ni, ne, yi, ye, ki, ke, sr, ss, masa] = r;
      const sunrise = at(sr), sunset = at(ss), prevSs = at((i ? days[i - 1][9] : J.s0) - DAY), nextSr = at((days[i + 1] ? days[i + 1][8] : J.s1) + DAY);
      const wd = new Date(base + i * DAY).getUTCDay();
      // the muhurtas as panchang.js muhurtas() divides them: fifteenths of the day or night, eighths of the day for Rahu
      const night = sunrise - prevSs, len = sunset - sunrise, part = J.rahu[wd];
      const muhurta = {
        brahma: [prevSs + (13 * night) / 15, prevSs + (14 * night) / 15],
        abhijit: wd === 3 ? null : [sunrise + (7 * len) / 15, sunrise + (8 * len) / 15],
        pradosh: [sunset, sunset + (3 * (nextSr - sunset)) / 15],
        rahu: [sunrise + ((part - 1) * len) / 8, sunrise + (part * len) / 8]
      };
      const tithi = (n, end) => ({ n, p: n <= 15 ? "S" : "K", ...named(J.tithi[n - 1]), end });
      let vk = null; for (const [from, year] of J.vikram) if (from <= i) vk = year;
      return {
        y, m, d, wd, sunrise, sunset, nextSunrise: nextSr,
        tithi: [tithi(tn, end(te)), tithi((tn % 30) + 1, null)],
        nakshatra: [{ i: ni, ...named(J.nak[ni]), end: end(ne) }], yoga: [{ i: yi, ...named(J.yoga[yi]), end: end(ye) }],
        karana: [{ i: ki, ...named(J.karana[ki]), end: end(ke) }],
        paksha: tn <= 15 ? "S" : "K", masa: masa < 0 ? null : { i: masa % 12, ...named(J.masa[masa % 12]), adhika: masa >= 12 },
        samvat: vk ? { vikram: vk, shaka: vk - 135 } : null, muhurta,
        events: all.filter((e) => e.i === i),
        notes: ((J.notes || {})[i] || []).map(([k, a, b]) => (k === 0 ? { id: "bhadra", start: end(a), end: end(b) } : k === 1 ? { id: "panchak" } : { id: "eclipse", start: end(a), e: { body: b ? "sun" : "moon" } }))
      };
    }
    // Moon minus Sun in degrees, near enough for the small moon beside the date: each tithi is 12 degrees
    function moonPhase(ms) {
      const l = local(pl, ms), i = index(l.y, l.m, l.d), r = days[i];
      if (!r) return null;
      const left = (base + i * DAY - IST + r[1] * 60000 - ms) / DAY;
      return (((r[0] - Math.min(1, left)) * 12) % 360 + 360) % 360;
    }
    return {
      ...(J.notes ? { dayNotes: (_, d) => d.notes } : {}),
      size: days.length, index, local, day, events, moonPhase, PLACES: { delhi: J.place }, savedPlace: () => "delhi", placeOf: () => pl,
      _: { localMidnight: (_, y, m, d) => Date.UTC(y, m - 1, d) - IST }
    };
  };
  // the home page's own data (deity, verse, names of festivals) is what panchang-ui.js waits for as well
  fetch("/assets/delhi-days.json" + (v ? "?" + v : "")).then((r) => (r.ok ? r.json() : Promise.reject(new Error("http " + r.status)))).then((J) => {
    if (window.Panchang) return;
    const P = lite(J), now = P.local(null, Date.now()), i = P.index(now.y, now.m, now.d);
    if (i < 0 || i >= P.size) return engine();
    window.Panchang = P;
    add("/assets/panchang-ui.js");
    // the Moon in the sky at night needs the astronomy library; fetch it only then, when the page is idle
    const s = P.day(null, now.y, now.m, now.d), t = Date.now();
    if (MS && (t < s.sunrise || t > s.sunset)) (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => add("/assets/vendor/astronomy.min.js"));
  }).catch(engine);
})();
