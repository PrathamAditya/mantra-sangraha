/* Dates on the festivals page and the home page, from assets/panchang.js. Loaded by app.js where a page has [data-panchang]. */
(function () {
  "use strict";
  const MS = window.MS, P = window.Panchang;
  if (!MS || !P) return;
  const { Lh, devNum, lang, esc, store } = MS;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const DAY = 86400000;

  const WD = [["Sun", "रवि"], ["Mon", "सोम"], ["Tue", "मंगल"], ["Wed", "बुध"], ["Thu", "गुरु"], ["Fri", "शुक्र"], ["Sat", "शनि"]];
  const MON = [["Jan", "जनवरी"], ["Feb", "फ़रवरी"], ["Mar", "मार्च"], ["Apr", "अप्रैल"], ["May", "मई"], ["Jun", "जून"], ["Jul", "जुलाई"], ["Aug", "अगस्त"], ["Sep", "सितम्बर"], ["Oct", "अक्टूबर"], ["Nov", "नवम्बर"], ["Dec", "दिसम्बर"]];
  const MONL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const N = (n) => devNum(n);

  /* ---------- the place ---------- */
  const ZONE = { "Asia/Calcutta": "delhi", "Asia/Kolkata": "delhi", "Europe/London": "london", "America/New_York": "newyork", "America/Toronto": "toronto", "Asia/Dubai": "dubai", "Asia/Singapore": "singapore", "Australia/Sydney": "sydney" };
  function placeKey() {
    const k = store.get("place", "");
    if (k && P.PLACES[k]) return k;
    let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* ignore */ }
    return ZONE[tz] || "delhi";
  }
  // KEY is a PLACES key or a custom place object chosen on /panchang/ (P.savedPlace); every engine function takes either
  let KEY = P.savedPlace ? P.savedPlace() : placeKey();
  const place = () => (typeof KEY === "string" ? P.PLACES[KEY] : KEY);

  /* ---------- formatting (both languages in one string, switched by CSS) ---------- */
  const dateEn = (d) => `${WD[d.wd][0]} ${d.d} ${MON[d.m - 1][0]}`, dateHi = (d) => `${WD[d.wd][1]} ${N(d.d)} ${MON[d.m - 1][1]}`;
  const wdOf = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const D = (y, m, d) => ({ y, m, d, wd: wdOf(y, m, d) });
  const dateL = (d) => { d = d.wd === undefined ? D(d.y, d.m, d.d) : d; return Lh(dateEn(d), dateHi(d)); };
  // times are rounded to the nearest minute, as on /panchang/ (assets/panchang-page.js), so the two pages agree
  const atMin = (pl, ms) => P.local(pl, Math.round(ms / 60000) * 60000);
  function timeL(ms) {
    const l = atMin(place(), ms), h12 = l.h % 12 || 12, mm = String(l.mi).padStart(2, "0");
    return Lh(`${h12}:${mm} ${l.h < 12 ? "am" : "pm"}`, `${N(String(l.h).padStart(2, "0"))}:${N(mm)}`);
  }
  // a span of time: "9:35–10:53 am", "11:40 am–1:02 pm"; Hindi in 24-hour time
  function rangeL(a, b) {
    const x = atMin(place(), a), y = atMin(place(), b), f = (l) => `${l.h % 12 || 12}:${String(l.mi).padStart(2, "0")}`, ap = (l) => (l.h < 12 ? "am" : "pm"), g = (l) => `${N(String(l.h).padStart(2, "0"))}:${N(String(l.mi).padStart(2, "0"))}`;
    return Lh(ap(x) === ap(y) ? `${f(x)}–${f(y)} ${ap(y)}` : `${f(x)} ${ap(x)}–${f(y)} ${ap(y)}`, `${g(x)}–${g(y)}`);
  }
  const dtL = (ms) => { const l = atMin(place(), ms); return Lh(`${l.d} ${MON[l.m - 1][0]}, `, `${N(l.d)} ${MON[l.m - 1][1]}, `) + timeL(ms); };
  const tzL = () => {
    const p = place();
    if (p.tz === "Asia/Kolkata") return Lh("IST", "भारतीय समय");
    let z = ""; try { z = new Intl.DateTimeFormat("en-US", { timeZone: p.tz, timeZoneName: "short" }).formatToParts(new Date()).find((x) => x.type === "timeZoneName").value; } catch (e) { /* ignore */ }
    return Lh(z, "स्थानीय समय");
  };
  const masaL = (idx) => Lh(P.MASA[idx][0], P.MASA[idx][1]);
  const pakshaL = (p) => (p === "S" ? Lh("Shukla", "शुक्ल") : Lh("Krishna", "कृष्ण"));
  const tithiL = (n) => { const t = P.tithiName(n); return Lh(t.en, t.hi); };
  const daysFromNow = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - Date.UTC(...(() => { const l = P.local(place(), Date.now()); return [l.y, l.m - 1, l.d]; })())) / DAY);

  const rangeStart = () => Date.now();
  const upcoming = () => P.festivals(KEY, rangeStart(), Date.now() + 400 * DAY);

  /* ---------- the panchang of today ---------- */
  function todayLine() {
    const n = P.now(KEY, Date.now()), adh = n.adhika ? Lh("Adhika ", "अधिक ") : "";
    return `${masaL(n.masa)} ${pakshaL(n.p)} ${tithiL(n.tithi)}`.replace(/^/, adh)
      + ` · ${Lh(`${P.NAKSHATRA[n.nak][0]} nakshatra`, `${P.NAKSHATRA[n.nak][1]} नक्षत्र`)}`
      + ` · ${Lh("tithi ends ", "तिथि समाप्त ")}${dtL(n.end)} ${tzL()}`;
  }

  /* ---------- festivals page ---------- */
  function festivalsPage(root) {
    const sel = $("[data-place]", root), now = $("[data-pnow]", root), months = $(".months");
    try { const l = P.local(place(), Date.now()), s = P.sun(place(), l.y, l.m, l.d); if (MS.sky && s.sr && s.ss) MS.sky.update(s.sr, s.ss); } catch (e) { /* ignore */ }
    if (!months) return;
    const articles = {}; $$(".fest", months).forEach((a) => { articles[a.id] = a; });
    // a holder for the dated list; the static month list stays as the fallback and is emptied into it
    let tl = $(".ftimeline"); if (!tl) { tl = document.createElement("div"); tl.className = "ftimeline"; months.before(tl); }
    const fill = () => {
      Object.values(articles).forEach((a) => { months.appendChild(a); a.classList.remove("is-soon"); const x = $(".fdate", a); if (x) x.remove(); const c = $(".fcalc", a); if (c) c.remove(); const w0 = $(".when", a); if (w0) w0.hidden = false; const s = $(".soon", a); if (s) s.hidden = true; });
      $$(".fgroup", tl).forEach((g) => g.remove());
      const list = upcoming(), used = new Set();
      let cur = "", box = null;
      for (const e of list) {
        const a = articles[e.id]; if (!a || used.has(e.id)) continue; used.add(e.id);
        const k = e.y + "-" + e.m;
        if (k !== cur) { cur = k; box = document.createElement("section"); box.className = "fgroup"; box.innerHTML = `<h2>${Lh(`${MONL[e.m - 1]} ${e.y}`, `${MON[e.m - 1][1]} ${N(e.y)}`)}</h2>`; tl.appendChild(box); }
        const date = D(e.y, e.m, e.d), dd = daysFromNow(e.y, e.m, e.d);
        const badge = document.createElement("span"); badge.className = "fdate";
        badge.innerHTML = `<b>${Lh(e.d, N(e.d))}</b><span>${Lh(MON[e.m - 1][0], MON[e.m - 1][1])}</span><small>${Lh(WD[date.wd][0], WD[date.wd][1])}</small>`;
        $("summary", a).prepend(badge);
        const calc = document.createElement("p"); calc.className = "fcalc";
        let h = "";
        if (e.monthSpan) h = `${Lh("The month runs from ", "यह मास ")}${dateL(D(e.y, e.m, e.d))}${Lh(" to ", " से ")}${dateL(D(e.end.y, e.end.m, e.end.d))}${Lh(". Mondays fall within it.", " तक चलता है। सोमवार इसी में पड़ते हैं।")}`;
        else if (e.sankranti) h = `${Lh("The Sun enters Capricorn on ", "सूर्य का मकर में प्रवेश: ")}${dtL(e.ms)} ${tzL()}${Lh(". If this is after sunset, the festival moves to the next day.", "। यदि यह सूर्यास्त के बाद हो, तो पर्व अगले दिन होता है।")}`;
        else if (e.span) h = `${Lh("From ", "")}${dateL(D(e.y, e.m, e.d))}${Lh(" to ", " से ")}${dateL(D(e.end.y, e.end.m, e.end.d))}${Lh(".", " तक।")}`;
        else if (e.nak) h = `${Lh(`${e.nak.en} nakshatra in the solar month ${e.solar.en}, from `, `सौर मास ${e.solar.hi} में ${e.nak.hi} नक्षत्र, `)}${dtL(e.nak.start)}${Lh(" to ", " से ")}${dtL(e.nak.end)} ${tzL()}${Lh(".", " तक।")}`;
        else if (e.solar) {
          const r = P.RASHI[e.solar.rashi] || ["", ""], sk = `${Lh(`the Sun enters sidereal ${r[0]} on `, `सूर्य का निरयण ${r[1]} राशि में प्रवेश `)}${dtL(e.solar.ms)} ${tzL()}`;
          if (e.id === "lohri") h = `${Lh("The day before Makar Sankranti; ", "मकर संक्रान्ति से एक दिन पहले; ")}${sk}${Lh(".", " को।")}`;
          else if (e.solar.dawn) h = `${Lh("At the first sunrise after ", "")}${sk}${Lh(".", " के बाद पहले सूर्योदय पर।")}`;
          else if (e.solar.system === "sidereal") h = `${Lh("The day of the Mesha sankranti: ", "मेष संक्रान्ति का दिन: ")}${sk}${Lh(".", " को।")}`;
          else h = `${Lh(`The first day of ${e.solar.en} in the regional solar calendar; `, `क्षेत्रीय सौर पंचांग में ${e.solar.hi} का पहला दिन; `)}${sk}${Lh(".", " को।")}`;
        }
        else {
          h = `${masaL(e.masa)} ${pakshaL(e.p)} ${tithiL(e.p === "S" ? e.t : 15 + e.t)}${Lh(", from ", ", ")}${dtL(e.start)}${Lh(" to ", " से ")}${dtL(e.endMs)} ${tzL()}`;
          if (e.dahan) h += `<br>${Lh("Holika Dahan the evening before, ", "होलिका दहन एक दिन पहले, ")}${dateL(e.dahan)}${Lh(".", "।")}`;
          if (e.rakhi && e.rakhi.window) h += `<br>${Lh("Rakhi after Bhadra, ", "भद्रा के बाद राखी, ")}${dtL(e.rakhi.window[0])}${Lh(" to ", " से ")}${dtL(e.rakhi.window[1])}${e.rakhi.rule === "night" ? Lh(" (Bhadra lasts past the evening, so after it ends, at night).", " तक (भद्रा सन्ध्या के बाद तक है, इसलिए उसके समाप्त होने पर, रात में)।") : Lh(".", " तक।")}`;
          if (e.alt) h += `<br>${Lh("Bhadra lasts past midnight, so some panchangs give Holika Dahan on ", "भद्रा मध्यरात्रि के बाद तक रहती है, इसलिए कुछ पंचांगों में होलिका दहन ")}${dateL(e.alt.dahan)}${Lh(" and Holi on ", " को और होली ")}${dateL(e.alt.holi)}${Lh(".", " को है।")}`;
        }
        calc.innerHTML = h;
        $(".when", a).hidden = true; $(".fest-in", a).prepend(calc);
        const s = $(".soon", a);
        if (s) {
          // how far off it is, on every row; the coming thirty days stand out
          s.hidden = false; s.innerHTML = dd < 0 ? Lh("now", "चल रहा है") : dd === 0 ? Lh("today", "आज") : dd === 1 ? Lh("tomorrow", "कल") : Lh(`in ${dd} days`, `${N(dd)} दिन में`);
          a.classList.toggle("is-soon", dd <= 30);
        }
        box.appendChild(a);
      }
      // anything with no date in the next 13 months goes last, undated
      const rest = Object.values(articles).filter((x) => !used.has(x.id));
      if (rest.length) { box = document.createElement("section"); box.className = "fgroup"; box.innerHTML = `<h2>${Lh("Later", "बाद में")}</h2>`; rest.forEach((x) => box.appendChild(x)); tl.appendChild(box); }
      months.hidden = true;
      if (now) now.innerHTML = `<b>${Lh("Today", "आज")}</b> ${todayLine()}`;
    };
    if (sel) {
      sel.innerHTML = Object.keys(P.PLACES).map((k) => `<option value="${k}" data-en="${esc(P.PLACES[k].en)}" data-hi="${esc(P.PLACES[k].hi)}">${esc(lang() === "hi" ? P.PLACES[k].hi : P.PLACES[k].en)}</option>`).join("");
      if (typeof KEY !== "string") sel.insertAdjacentHTML("afterbegin", `<option value="custom">${esc(KEY.en || "")}</option>`);
      sel.value = typeof KEY === "string" ? KEY : "custom";
      sel.addEventListener("change", () => { if (sel.value === "custom") return; KEY = sel.value; store.set("place", KEY); fill(); monthly(); });
    }
    fill();
    monthly();
    // arriving at one festival (/festivals/#diwali, linked from all over the site): app.js opens it, but the list has just been
    // put in date order, so its place on the page is a new one
    { const a = articles[location.hash.slice(1)]; if (a) { a.open = true; a.scrollIntoView({ block: "start", behavior: "instant" }); } }
    // monthly vratas
    function monthly() {
      $$("[data-vrata]").forEach((row) => {
        let v = $(".vnext", row); if (!v) { v = document.createElement("span"); v.className = "vnext"; row.appendChild(v); }
        // the same days as /vrat/, the home page and the calendars (Panchang.events); nextVrata only without it
        let next = [];
        if (typeof P.events === "function") { try { const l = P.local(place(), Date.now()), from = Date.UTC(l.y, l.m - 1, l.d) - 14 * 3600e3; next = P.events(KEY, from, from + 75 * DAY).filter((e) => e.id === row.dataset.vrata).slice(0, 3); } catch (e) { next = []; } }
        if (!next.length) next = P.nextVrata(KEY, row.dataset.vrata, Date.now());
        v.innerHTML = next.length ? `${Lh("Next: ", "अगली: ")}${next.map((x) => dateL(D(x.y, x.m, x.d))).join(Lh(", ", ", "))}` : "";
      });
    }
    document.addEventListener("langchange", () => { if (now) now.innerHTML = `<b>${Lh("Today", "आज")}</b> ${todayLine()}`; });
  }

  /* ---------- home: the leaf of today's panchang, the masthead's lunar date, the days ahead, the moon ----------
     Uses Panchang.day() / Panchang.events() where the engine has them, otherwise Panchang.now(), sun(), festivals(), nextVrata(). */
  const WDL = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]];
  const VRATA_IDS = ["ekadashi", "pradosh", "sankashti", "purnima", "amavasya"];
  const keyOf = (x) => Date.UTC(x.y, x.m - 1, x.d);
  // Rahu kaal: the day from sunrise to sunset in eight parts; the part by weekday (Sun 8, Mon 2, Tue 7, Wed 5, Thu 6, Fri 4, Sat 3), as in printed panchangs
  const rahuOf = (sr, ss, wd) => { const p = (ss - sr) / 8, i = [7, 1, 6, 4, 5, 3, 2][wd]; return [sr + i * p, sr + (i + 1) * p]; };
  // Vikram Samvat begins at Chaitra Shukla Pratipada (amanta new year); Shaka = Vikram - 135
  const samvatOf = (l, n) => { if (n.masa == null) return null; const a = n.p === "K" ? (n.masa + 11) % 12 : n.masa; const v = l.m <= 4 && a >= 8 ? l.y + 56 : l.y + 57; return { vikram: v, shaka: v - 135 }; };
  function fallbackDay(l) {
    const pl = place(), s = P.sun(pl, l.y, l.m, l.d), nx = new Date(Date.UTC(l.y, l.m - 1, l.d) + DAY), s2 = P.sun(pl, nx.getUTCFullYear(), nx.getUTCMonth() + 1, nx.getUTCDate());
    const at = s.sr || Date.now(), n = P.now(KEY, at), tithi = [{ n: n.tithi, p: n.p, k: n.k, en: n.tithiEn, hi: n.tithiHi, start: n.start, end: n.end }];
    if (n.end && s2.sr && n.end < s2.sr) { const m = P.now(KEY, n.end + 60000); tithi.push({ n: m.tithi, p: m.p, k: m.k, en: m.tithiEn, hi: m.tithiHi, start: m.start, end: m.end }); }
    return { y: l.y, m: l.m, d: l.d, wd: l.wd, sunrise: s.sr, sunset: s.ss, nextSunrise: s2.sr, tithi, nakshatra: [{ i: n.nak, en: n.nakEn, hi: n.nakHi, end: null }],
      masa: n.masa == null ? null : { i: n.masa, en: P.MASA[n.masa][0], hi: P.MASA[n.masa][1], adhika: n.adhika }, paksha: n.p, samvat: samvatOf(l, n),
      muhurta: s.sr && s.ss ? { rahu: rahuOf(s.sr, s.ss, l.wd) } : {}, events: null };
  }
  function eventsBetween(fromMs, toMs, names) {
    if (typeof P.events === "function") { try { return P.events(KEY, fromMs, toMs); } catch (e) { /* fall back */ } }
    const out = [];
    for (const e of P.festivals(KEY, fromMs, toMs)) if (names.fest[e.id]) out.push({ id: e.id, kind: "festival", y: e.y, m: e.m, d: e.d, href: window.guideHref("/festivals/#" + e.id) });
    for (const id of VRATA_IDS) for (const x of P.nextVrata(KEY, id, fromMs)) if (keyOf(x) <= toMs) out.push({ id, kind: "vrat", y: x.y, m: x.m, d: x.d, href: window.guideHref("/vrat/#" + id) });
    return out.sort((a, b) => keyOf(a) - keyOf(b));
  }
  const evName = (e, names) => { const f = (e.kind === "festival" ? names.fest[e.id] : names.vrata[e.id]) || {}; return Lh(esc(e.en || f.en || e.id), esc(e.hi || f.hi || e.id)); };
  const kindL = (k) => (k === "festival" ? Lh("festival", "पर्व") : k === "sankranti" ? Lh("sankranti", "संक्रान्ति") : Lh("vrat", "व्रत"));
  // the Moon, drawn at its phase (Moon minus Sun elongation, 0 to 360) and placed by its altitude and azimuth
  function moonSVG(e, south) {
    const r = 12, c = 13, rx = Math.abs(r * Math.cos((e * Math.PI) / 180)).toFixed(2), wax = e < 180, gib = e > 90 && e < 270;
    const d = `M${c} ${c - r}A${r} ${r} 0 0 ${wax ? 1 : 0} ${c} ${c + r}A${rx} ${r} 0 0 ${wax ? (gib ? 1 : 0) : (gib ? 0 : 1)} ${c} ${c - r}Z`;
    return `<svg viewBox="0 0 26 26"${south ? ' style="transform:scaleX(-1)"' : ""}><circle cx="13" cy="13" r="12" fill="#fff6dd" fill-opacity=".14" stroke="#fff6dd" stroke-opacity=".25" stroke-width=".6"/><path d="${d}" fill="#f6ebcc"/></svg>`;
  }
  function placeMoon(sr, ss) {
    const el = $("[data-sky-body]"), A = window.Astronomy, now = Date.now();
    if (!el || !A || (sr && ss && now >= sr && now <= ss)) return;
    try {
      const pl = place(), obs = new A.Observer(pl.lat, pl.lon, 0), t = new Date(now);
      const eq = A.Equator(A.Body.Moon, t, obs, true, true), hor = A.Horizon(t, obs, eq.ra, eq.dec, "normal");
      if (hor.altitude < 2) { if (el.classList.contains("moon")) el.className = "sky-body"; el.hidden = true; return; }
      let x = Math.min(0.97, Math.max(0.03, (hor.azimuth - 90) / 180)); if (pl.lat < 0) x = 1 - x;
      el.className = "sky-body moon"; el.innerHTML = moonSVG(A.MoonPhase(t), pl.lat < 0); el.hidden = false;
      el.style.left = (x * 100).toFixed(2) + "%"; el.style.top = ((300 - 288 * Math.sin((hor.altitude * Math.PI) / 180)) / 3).toFixed(2) + "%";
    } catch (e) { /* no moon then */ }
  }
  // the Moon at its phase as a small glyph beside the lunar date: the lit part in moonlight cream, the dark part shaded, on any field
  function moonGlyph(e, south) {
    const r = 11, c = 13, rx = Math.abs(r * Math.cos((e * Math.PI) / 180)).toFixed(2), wax = e < 180, gib = e > 90 && e < 270;
    const d = `M${c} ${c - r}A${r} ${r} 0 0 ${wax ? 1 : 0} ${c} ${c + r}A${rx} ${r} 0 0 ${wax ? (gib ? 1 : 0) : (gib ? 0 : 1)} ${c} ${c - r}Z`;
    return `<svg viewBox="0 0 26 26"${south ? ' style="transform:scaleX(-1)"' : ""}><circle cx="13" cy="13" r="11" fill="#14100c" fill-opacity=".42" stroke="currentColor" stroke-opacity=".45" stroke-width="1"/><path d="${d}" fill="#fff6df"/></svg>`;
  }
  /* The line of the day on the home page: local midnight to midnight at the visitor's place. Daylight is the heavy part;
     the auspicious muhurtas (Brahma, Abhijit, Pradosh) are marked above the line, Rahu kaal hatched below it, and a ring
     marks now. Every time comes from Panchang.day() (muhurtas() in panchang.js gives the rule and source of each). */
  function dayline(d, l) {
    const el = $("[data-dayline]"); if (!el) return;
    let m0 = null; try { m0 = P._.localMidnight(place(), l.y, l.m, l.d); } catch (e) { m0 = null; }
    if (!m0 || !d.sunrise || !d.sunset) { el.innerHTML = ""; el.hidden = true; return; }
    const m1 = m0 + DAY, now = Date.now(), mu = d.muhurta || {};
    const pct = (t) => Math.max(0, Math.min(100, ((t - m0) / (m1 - m0)) * 100)).toFixed(2);
    const seg = (a, b, cls) => (a && b && b > m0 && a < m1 ? `<span class="${cls}" style="left:${pct(a)}%;width:${(pct(b) - pct(a)).toFixed(2)}%"></span>` : "");
    // Wednesday has no Abhijit (Muhurta Chintamani 6.54): the strip says so, and keeps the same entries every day
    const none = [];
    const items = [
      ["good", "Brahma muhurta", "ब्रह्म मुहूर्त", mu.brahma],
      ["", "Sunrise", "सूर्योदय", [d.sunrise]],
      ["good", "Abhijit muhurta", "अभिजित् मुहूर्त", mu.abhijit || (l.wd === 3 ? none : null)],
      ["bad", "Rahu kaal", "राहुकाल", mu.rahu],
      ["", "Sunset", "सूर्यास्त", [d.sunset]],
      ["good", "Pradosh kaal", "प्रदोष काल", mu.pradosh]
    ].filter((x) => x[3] && (x[3][0] || x[3] === none));
    const inDay = now >= m0 && now < m1;
    const track = `<div class="dl-track" aria-hidden="true">${seg(d.sunrise, d.sunset, "dl-day")}${items.filter((x) => x[0]).map((x) => seg(x[3][0], x[3][1], "dl-seg" + (x[0] === "bad" ? " bad" : ""))).join("")}${inDay ? `<span class="dl-now" style="left:${pct(now)}%"></span>` : ""}</div>`;
    const hl = (h) => Lh(h % 24 === 0 ? "12 am" : h === 12 ? "noon" : h < 12 ? `${h} am` : `${h - 12} pm`, `${N(String(h % 24).padStart(2, "0"))}:${N("00")}`);
    const hours = `<div class="dl-hours" aria-hidden="true">${[0, 6, 12, 18, 24].map((h) => `<span style="left:${(h / 24) * 100}%">${hl(h)}</span>`).join("")}</div>`;
    const on = (x) => x[3][1] && now >= x[3][0] && now < x[3][1];
    const legend = `<dl class="dl-legend">${inDay ? `<div class="k-now"><dt>${Lh("Now", "अभी")}</dt><dd>${timeL(now - (now % 60000))}</dd></div>` : ""}${items.map((x) => `<div class="k-${x[0] || "sun"}${on(x) ? " on" : ""}"><dt>${Lh(x[1], x[2])}</dt><dd>${x[3][1] ? rangeL(x[3][0], x[3][1]) : x[3][0] ? timeL(x[3][0]) : Lh("not on Wednesday", "बुधवार को नहीं")}</dd></div>`).join("")}</dl>`;
    el.innerHTML = `<h2 class="vh">${Lh("The day at a glance", "एक दृष्टि में आज का दिन")}</h2>${track}${hours}${legend}`;
    // once per visit the "now" ring travels from midnight to its place; the minute refresh redraws without it
    if (!el.dataset.drawn) { el.dataset.drawn = "1"; el.classList.add("dl-draw"); setTimeout(() => el.classList.remove("dl-draw"), 1500); }
  }
  // the hanging word must fit its row: shrink the shared size (the bar is drawn from the same size, so it stays aligned);
  // the date column sits beside the word when there is room and wraps under it when there is not (class "stacked")
  function fitHang() {
    const w = $("[data-hang-w]"), row = w && w.closest(".hang-row"); if (!w || !row) return;
    // (the inline script's --hr-en/--hr-hi go too: they are for the weekday, and a festival name may stand here instead)
    row.removeAttribute("style"); row.classList.remove("stacked");
    const word = w.querySelector(lang() === "hi" ? ".l-hi" : ".l-en") || w, ww = word.getBoundingClientRect().width, room = row.clientWidth;
    if (ww > room && room > 0) row.style.setProperty("--hang-fs", `${Math.floor((parseFloat(getComputedStyle(w).fontSize) * room * 0.98) / ww)}px`);
    const sub = row.querySelector(".hero-sub"); if (sub && sub.offsetTop > w.offsetTop + 8) row.classList.add("stacked");
  }
  /* The place is changed here, on Today: the list opens from its name. "Another town" goes to the full search on /panchang/.
     The names come with the page's data (home-data.json), because the small New Delhi engine (delhi-days.js) knows only Delhi;
     for a town it does not know, the page is loaded again and app.js picks the full engine. */
  function placePick(places) {
    const sel = $("[data-placepick]"); if (!sel || !places) return;
    if (sel.dataset.l !== lang()) {
      const hi = lang() === "hi", opt = (v, en, h) => `<option value="${esc(v)}">${esc(hi ? h : en)}</option>`,
        group = (out) => `<optgroup label="${out ? (hi ? "अन्य देश" : "Other countries") : hi ? "भारत" : "India"}">${places.filter((p) => !!p[3] === out).sort((x, y) => (hi ? x[2].localeCompare(y[2], "hi") : x[1].localeCompare(y[1]))).map((p) => opt(p[0], p[1], p[2])).join("")}</optgroup>`;
      sel.innerHTML = (typeof KEY !== "string" ? opt("custom", KEY.en || "", KEY.hi || KEY.en || "") : "") + group(false) + group(true) + opt("+", "Another town…", "कोई और नगर…");
      if (!sel.dataset.l) sel.addEventListener("change", () => {
        if (sel.value === "+") { location.href = "/panchang/#place"; return; }
        if (sel.value === "custom") return;
        store.set("place", sel.value);
        if (P.PLACES[sel.value]) { KEY = sel.value; home(); } else location.reload();
      });
      sel.dataset.l = lang(); sel.hidden = false; const a = $("[data-place-link]"); if (a) a.hidden = true;
    }
    sel.value = typeof KEY === "string" ? KEY : "custom";
  }
  let homeD = null, homeL = null;
  let homeDay = "", homeSr = null, homeSs = null, homeTimer = false;
  function home() {
    const leaf = $(".leaf[data-panchang]"); if (!leaf) return;
    const inlineEl = $("#page-data");
    const pd = inlineEl ? (() => { try { return JSON.parse(inlineEl.textContent); } catch (e) { return {}; } })() : (MS.homeData || null);
    if (!pd) { if (MS.homeDataP && !home._waited) { home._waited = true; MS.homeDataP.then(() => home()); } return; }
    const names = { fest: {}, vrata: pd.vrata || {} }; (pd.fest || []).forEach((f) => { names.fest[f.id] = f; });
    const pl = place(), l = P.local(pl, Date.now());
    let d = null;
    if (typeof P.day === "function") { try { d = P.day(KEY, l.y, l.m, l.d); } catch (e) { d = null; } }
    if (!d) d = fallbackDay(l);
    const sr = d.sunrise, ss = d.sunset, mu = d.muhurta || {};
    if (MS.sky && sr && ss) MS.sky.update(sr, ss, mu.brahma || null);
    const nextSr = d.nextSunrise || (sr ? sr + DAY : null);
    const until = (ms) => { if (!ms) return ""; const x = atMin(pl, ms), other = keyOf(x) !== keyOf(l); return Lh("until ", "") + (other ? Lh(`${x.d} ${MON[x.m - 1][0]}, `, `${N(x.d)} ${MON[x.m - 1][1]}, `) : "") + timeL(ms) + Lh("", " तक"); };
    const pk = (p) => (p === "S" ? Lh("Shukla ", "शुक्ल ") : Lh("Krishna ", "कृष्ण "));
    const t0 = d.tithi[0], t1 = d.tithi[1], n0 = d.nakshatra && d.nakshatra[0];
    const set = (k, h) => { const el = $(`[data-l="${k}"]`, leaf); if (el) el.innerHTML = h; };
    set("tithi", `<b>${pk(t0.p)}${Lh(esc(t0.en), esc(t0.hi))}</b><small>${t0.end && nextSr && t0.end < nextSr ? until(t0.end) + (t1 ? `, ${Lh("then ", "फिर ")}${Lh(esc(t1.en), esc(t1.hi))}` : "") : Lh("all day", "पूरे दिन")}</small>`);
    set("nak", n0 ? `<b>${Lh(esc(n0.en), esc(n0.hi))}</b><small>${n0.end ? until(n0.end) : "&nbsp;"}</small>` : "");
    const limb = (x) => (x ? `<b>${Lh(esc(x.en), esc(x.hi))}</b><small>${x.end && nextSr && x.end < nextSr ? until(x.end) : Lh("all day", "पूरे दिन")}</small>` : "");
    set("yoga", limb(d.yoga && d.yoga[0]));
    set("kar", limb(d.karana && d.karana[0]));
    // today's observances, or the next one
    const today = keyOf(l);
    const ahead = eventsBetween(Date.now() - DAY / 2, Date.now() + 75 * DAY, names).filter((e) => keyOf(e) >= today);
    const todays = (d.events && d.events.length ? d.events : ahead.filter((e) => keyOf(e) === today));
    const link = (e) => `<a href="${window.guideHref(e.href || (e.kind === "festival" ? "/festivals/#" : "/vrat/#") + e.id)}">${evName(e, names)}</a> <span class="k">${kindL(e.kind)}</span>`;
    const nxt = ahead.find((e) => keyOf(e) > today);
    set("obs", `<b>${Lh("Today", "आज")}</b> ` + (todays.length ? todays.map(link).join(" ") : `<span>${Lh("No vrat or festival.", "कोई व्रत या पर्व नहीं।")}</span>` + (nxt ? ` <span class="k">${Lh("Next:", "अगला:")}</span> ${link(nxt)} <span class="k">${keyOf(nxt) - today === DAY ? Lh("tomorrow", "कल") : dateL(D(nxt.y, nxt.m, nxt.d))}</span>` : "")));
    // an eclipse, Bhadra or Panchak that touches today: one short line, with the details on /panchang/ (assets/panchang-day.js)
    if (P.dayNotes && d.karana) {
      let notes = [];
      try { notes = P.dayNotes(pl, d); } catch (e) { if (window.console) console.error(e); }
      // a start on another date is not shown as a bare time
      const onToday = (ms) => keyOf(P.local(pl, ms)) === today;
      const text = (n) => n.id === "bhadra" ? `${Lh("Bhadra", "भद्रा")} ${onToday(n.start) ? rangeL(n.start, n.end) : until(n.end)}` : n.id === "panchak" ? Lh("Panchak", "पंचक")
        : `${n.e.body === "sun" ? Lh("Solar eclipse, sutak from", "सूर्य ग्रहण, सूतक") : Lh("Lunar eclipse, sutak from", "चन्द्र ग्रहण, सूतक")} ${onToday(n.start) ? timeL(n.start) : dtL(n.start)}${Lh("", " से")}`;
      const obs = $('[data-l="obs"]', leaf);
      if (obs && notes.length) obs.insertAdjacentHTML("beforeend", ` <span class="obs-note"><span class="k">${Lh("Keep in mind:", "ध्यान रखें:")}</span> <a href="/panchang/#keep-in-mind">${notes.map(text).join(", ")}</a></span>`);
    }
    // masthead: weekday and date at the place, the lunar date and the samvat
    const q = (s) => $(s), adh = d.masa && d.masa.adhika ? Lh("Adhika ", "अधिक ") : "";
    if (q("[data-wd]")) q("[data-wd]").innerHTML = Lh(WDL[l.wd][0], WDL[l.wd][1]);
    if (q("[data-gdate]")) q("[data-gdate]").innerHTML = Lh(`${l.d} ${MONL[l.m - 1]} ${l.y}`, `${N(l.d)} ${MON[l.m - 1][1]} ${N(l.y)}`);
    if (q("[data-lunar]")) q("[data-lunar]").innerHTML = d.masa ? `${adh}${Lh(esc(d.masa.en), esc(d.masa.hi))} ${pk(d.paksha || t0.p)}${Lh(esc(t0.en), esc(t0.hi))}` : `${pk(t0.p)}${Lh(esc(t0.en), esc(t0.hi))}`;
    if (q("[data-samvat]") && d.samvat) q("[data-samvat]").innerHTML = Lh(`Vikram Samvat ${d.samvat.vikram}`, `विक्रम संवत् ${N(d.samvat.vikram)}`);
    // the masthead: what today is (or what comes next), and the three times people look for
    if (q("[data-today-event]")) q("[data-today-event]").innerHTML = todays.length ? (todays.some((e) => e.kind === "festival") ? todays.filter((e) => e.kind === "festival") : todays).slice(0, 2).map((e) => link(e)).join(", ") : nxt ? `<span class="k">${Lh("Next:", "अगला:")}</span> ${link(nxt)} <span class="k">${keyOf(nxt) - today === DAY ? Lh("tomorrow", "कल") : dateL(D(nxt.y, nxt.m, nxt.d))}</span>` : "";
    { const box = q("[data-sunline]"), dd = box ? $$("dd", box) : []; if (dd.length === 3) { dd[0].innerHTML = sr ? timeL(sr) : "–"; dd[1].innerHTML = ss ? timeL(ss) : "–"; dd[2].innerHTML = mu.rahu ? rangeL(mu.rahu[0], mu.rahu[1]) : "–"; } }
    // P.moonPhase: the precomputed New Delhi values (assets/delhi-days.js), which come without the astronomy library
    try { const A = window.Astronomy, e = P.moonPhase ? P.moonPhase(Date.now()) : A ? A.MoonPhase(new Date()) : null; if (q("[data-moon]") && e != null) q("[data-moon]").innerHTML = moonGlyph(e, place().lat < 0); } catch (e) { /* no glyph */ }
    const fest = todays.find((e) => e.kind === "festival"), hw = q("[data-hang-w]"), sk = q(".sky-home");
    if (fest && MS.festPaath) MS.festPaath(names.fest[fest.id]);
    if (hw && fest) { const f = names.fest[fest.id] || {}; const hi = fest.hi || f.hi, en = fest.en || f.en; if (hi) { hw.innerHTML = Lh(esc(en || hi), esc(hi)); if (sk) sk.classList.add("is-fest"); } }
    homeD = d; homeL = l; dayline(d, l); fitHang();
    // "Share today's panchang": plain text in the reader's language, WhatsApp's *bold* for the heading, the link added by share()
    const sb = q("[data-share-today]");
    if (sb && !sb._on) { sb._on = true; sb.hidden = false; const msg = () => {
      const hi = lang() === "hi", pl2 = place(), dd = homeD, ll = homeL;
      const tp = (ms) => { const x = atMin(pl2, ms); return hi ? `${N(String(x.h).padStart(2, "0"))}:${N(String(x.mi).padStart(2, "0"))}` : `${x.h % 12 || 12}:${String(x.mi).padStart(2, "0")} ${x.h < 12 ? "am" : "pm"}`; };
      const t = dd.tithi[0], n = dd.nakshatra && dd.nakshatra[0], mr = (dd.muhurta || {}).rahu, nx = dd.nextSunrise;
      const tEnd = t.end && nx && t.end < nx ? (hi ? `, ${tp(t.end)} तक` : `, until ${tp(t.end)}`) : "";
      const nEnd = n && n.end && nx && n.end < nx ? (hi ? `, ${tp(n.end)} तक` : `, until ${tp(n.end)}`) : "";
      const pk = t.p === "S" ? (hi ? "शुक्ल " : "Shukla ") : (hi ? "कृष्ण " : "Krishna ");
      const ev = todays.length ? todays.map((e) => { const f = (e.kind === "festival" ? names.fest[e.id] : names.vrata[e.id]) || {}; return hi ? (e.hi || f.hi || "") : (e.en || f.en || e.id); }).filter(Boolean).join(", ") : "";
      const lines = hi ? [`*आज का पंचांग, ${pl2.hi || pl2.en}*`, `${WDL[ll.wd][1]}, ${N(ll.d)} ${MON[ll.m - 1][1]} ${N(ll.y)}`, `तिथि: ${pk}${t.hi}${tEnd}`, n ? `नक्षत्र: ${n.hi}${nEnd}` : "",
          dd.sunrise && dd.sunset ? `सूर्योदय ${tp(dd.sunrise)}, सूर्यास्त ${tp(dd.sunset)}` : "", mr ? `राहुकाल: ${tp(mr[0])}–${tp(mr[1])}` : "", ev ? `आज: ${ev}` : ""]
        : [`*Today's panchang, ${pl2.en}*`, `${WDL[ll.wd][0]}, ${ll.d} ${MONL[ll.m - 1]} ${ll.y}`, `Tithi: ${pk}${t.en}${tEnd}`, n ? `Nakshatra: ${n.en}${nEnd}` : "",
          dd.sunrise && dd.sunset ? `Sunrise ${tp(dd.sunrise)}, sunset ${tp(dd.sunset)}` : "", mr ? `Rahu kaal: ${tp(mr[0])}–${tp(mr[1])}` : "", ev ? `Today: ${ev}` : ""];
      return { title: hi ? "आज का पंचांग" : "Today's panchang", text: lines.filter(Boolean).join("\n") };
    };
      sb.addEventListener("click", () => { const m = msg(); MS.share(m.title, m.text, location.origin + "/"); });
      // the same text on the clipboard, for pasting into WhatsApp, with the site's address at the end
      const wa = document.createElement("button"); wa.type = "button"; wa.className = "btn ghost"; wa.innerHTML = Lh("Copy for WhatsApp", "व्हाट्सऐप के लिए कॉपी");
      wa.addEventListener("click", async () => MS.toast((await MS.copyText(msg().text + "\n\nhttps://mantra.amoebax.in/")) ? MS.T("Copied. Paste it in WhatsApp.", "कॉपी हुआ। व्हाट्सऐप में चिपकाएँ।") : MS.T("Could not copy. Try again.", "कॉपी नहीं हो सका। फिर आज़माएँ।")));
      sb.after(" ", wa);
    }
    if (!fitHang._on) { fitHang._on = true; addEventListener("resize", fitHang); document.addEventListener("langchange", fitHang); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHang); }
    $$("[data-place-name]").forEach((x) => { x.innerHTML = Lh(esc(pl.en), esc(pl.hi)); });
    placePick(pd.places);
    // the days ahead
    const list = $("[data-coming]");
    if (list) {
      const rows = ahead.filter((e) => keyOf(e) > today).filter((e, i, a) => a.findIndex((x) => x.id === e.id && keyOf(x) === keyOf(e)) === i).slice(0, 8);
      list.innerHTML = rows.map((e) => { const dd = daysFromNow(e.y, e.m, e.d), dt = D(e.y, e.m, e.d);
        return `<li><a href="${window.guideHref(e.href || (e.kind === "festival" ? "/festivals/#" : "/vrat/#") + e.id)}"><span class="cdate"><b>${Lh(e.d, N(e.d))}</b><span>${Lh(MON[e.m - 1][0], MON[e.m - 1][1])}</span><span>${Lh(WD[dt.wd][0], WD[dt.wd][1])}</span></span><span class="cname"><b>${evName(e, names)}</b><small>${kindL(e.kind)} · ${dd === 1 ? Lh("tomorrow", "कल") : Lh(`in ${dd} days`, `${N(dd)} दिन में`)}</small></span></a></li>`; }).join("");
    }
    placeMoon(sr, ss);
    homeDay = `${l.y}-${l.m}-${l.d}`; homeSr = sr; homeSs = ss;
    // live refresh: when the place's date rolls over (or the tab becomes visible again on a new day), redraw the leaf;
    // otherwise just keep the Moon placed. Registered once, however often home() runs.
    if (!homeTimer) {
      homeTimer = true;
      const refresh = () => { const nl = P.local(place(), Date.now()); if (`${nl.y}-${nl.m}-${nl.d}` !== homeDay) home(); else { placeMoon(homeSr, homeSs); if (homeD) dayline(homeD, homeL); } };
      setInterval(refresh, 60000);
      document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
    }
  }

  const page = $("[data-panchang]");
  if (page) {
    try { if (page.dataset.panchang === "festivals") festivalsPage(page); else home(); }
    catch (e) { if (window.console) console.error(e); }
  }
})();
