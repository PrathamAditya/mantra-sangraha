/* Family dates (/jeevan/dates/): Hindu birthdays, shraddha tithis, wedding anniversaries and a family's own vrats, saved
   once. Names are typed by the reader. Everything is kept in localStorage "family" = { id: item } and worked out in the
   browser; a signed-in reader's list is synced like other progress (SYNC_KEYS in app.js, newest change of an item wins,
   a removed item stays as { id, t, del: 1 }).
   Needs window.MS (app.js) for the page. Working out days also needs astronomy, kundli, panchang and sanskar.js
   (window.SanskarCalc.calc); the Today page loads those only when a saved date has to be worked out again.
   Also runs in Node for checks (window.FamilyDates.make(calc, panchang)).

   Which civil day is taken:
   - shraddha: the day whose afternoon has the tithi (SanskarCalc.parvanaDay; Dharmasindhu 3 uttarardha p. 216), the
     regular month in later years, the leap month for a death in a leap month and in the first year (ibid.), and the
     Pitru Paksha day (Dharmasindhu 2, Mahalaya), as on /sanskar/shraddha/.
   - Hindu birthday: SanskarCalc.birthdayDay (Dharmasindhu 3 purvardha, vardhapana), as on /sanskar/janma-tithi/.
   - anniversary and own vrat: the day whose sunrise falls in the tithi, else the day on which it begins. No text was read
     for these; the page says it is a simple rule. */
(function (G) {
  "use strict";
  const DAY = 86400000, KEY = "family", CACHE = "familyNext";
  const WD = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]];
  const MON = [["January", "जनवरी"], ["February", "फ़रवरी"], ["March", "मार्च"], ["April", "अप्रैल"], ["May", "मई"], ["June", "जून"], ["July", "जुलाई"], ["August", "अगस्त"], ["September", "सितम्बर"], ["October", "अक्टूबर"], ["November", "नवम्बर"], ["December", "दिसम्बर"]];
  const KINDS = { birthday: ["Birthday", "जन्मदिन"], shraddha: ["Shraddha", "श्राद्ध"], anniv: ["Wedding anniversary", "विवाह की वर्षगाँठ"], vrat: ["Vrat", "व्रत"] };
  const MODES = { tithi: 1, date: 1, monthly: 1, weekly: 1 };
  const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;

  /* ---------- the saved list ---------- */
  function read() {
    try { const o = JSON.parse(G.localStorage.getItem(KEY)); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; }
  }
  function ok(x) {
    if (!x || typeof x !== "object" || x.del || !KINDS[x.kind] || !MODES[x.mode] || typeof x.id !== "string" || !/^[a-z0-9]{4,24}$/.test(x.id)) return false;
    if (x.mode === "tithi") return int(x.month, 0, 11) && int(x.tithi, 1, 30);
    if (x.mode === "monthly") return int(x.tithi, 1, 30);
    if (x.mode === "weekly") return int(x.wd, 0, 6);
    return int(x.gm, 1, 12) && int(x.gd, 1, 31);
  }
  const list = () => Object.values(read()).filter(ok);
  function write(o) {
    if (G.MS) G.MS.store.put(KEY, o); else G.localStorage.setItem(KEY, JSON.stringify(o));
  }
  const uid = () => (Date.now().toString(36) + Math.random().toString(36).slice(2, 7)).slice(-12);
  const same = (a, b) => ["kind", "mode", "name", "month", "tithi", "wd", "gm", "gd"].every((k) => a[k] === b[k]);
  // adds or changes one item; an identical entry is not added twice
  function save(item) {
    const o = read(), it = Object.assign({}, item);
    it.name = String(it.name || "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, 60);
    const twin = !it.id && Object.values(o).find((x) => ok(x) && same(x, it));
    if (twin) return twin;
    it.id = it.id || uid(); it.t = Date.now(); o[it.id] = it; write(o); return it;
  }
  function remove(id) { const o = read(); if (!o[id]) return; o[id] = { id, t: Date.now(), del: 1 }; write(o); }

  // an item from the moment of a birth, death or wedding: m is SanskarCalc's moment(at)
  // (without a time of day noon is taken, as on the shraddha and janma-tithi pages)
  function fromMoment(kind, m, at, name, date) {
    return { kind, name, mode: "tithi", month: m.amanta.i, adhika: !!m.amanta.adhika, tithi: m.tithi, nak: m.nak, at: Math.round(at), ms0: Math.round(m.monthStart), date: date || "" };
  }

  /* ---------- working out the days ---------- */
  const key = (o) => Date.UTC(o.y, o.m - 1, o.d);
  const ymdOf = (ms) => { const x = new Date(ms); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; };
  const shiftDay = (o, n) => ymdOf(key(o) + n * DAY);
  const wdOf = (o) => new Date(key(o)).getUTCDay();
  // today's civil date at a place (IANA zone), without the panchang engine
  function todayAt(tz, now) {
    try {
      const p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(now));
      const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(p); if (m) return { y: +m[1], m: +m[2], d: +m[3] };
    } catch (e) { /* fall through */ }
    const x = new Date(now); return { y: x.getFullYear(), m: x.getMonth() + 1, d: x.getDate() };
  }
  // the dates that need no panchang: every week, or once a year by the English calendar
  function civil(it, today, count) {
    const out = [];
    if (it.mode === "weekly") {
      const off = (it.wd - wdOf(today) + 7) % 7;
      for (let i = 0; i < count; i++) out.push(shiftDay(today, off + 7 * i));
    } else if (it.mode === "date") {
      for (let y = today.y; out.length < count && y < today.y + count + 2; y++) {
        const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
        const d = { y, m: it.gm, d: it.gm === 2 && it.gd === 29 && !leap ? 28 : it.gd };
        if (key(d) >= key(today)) out.push(d);
      }
    }
    return out;
  }

  function make(C, P) {
    // the day whose sunrise falls in the tithi, else the day on which it begins
    function sunriseDay(pl, sp) {
      const first = C.hinduDay(pl, sp.start);
      for (let o = first, g = 0; g < 4; o = C.shift(o, 1), g++) {
        const sr = P.sun(pl, o.y, o.m, o.d).sr;
        if (!sr || sr >= sp.end) break;
        if (sr >= sp.start) return o;
      }
      return first;
    }
    function yearly(it, pl, now, count) {
      const today = C.dayOf(pl, now), recent = !!it.ms0 && it.ms0 > now - 420 * DAY;
      const groups = C.monthsNamed(it.month, recent ? it.ms0 - 40 * DAY : now - 70 * DAY, now + (count + 2) * 384 * DAY);
      const out = [];
      let k = 0;
      for (const g of groups) {
        const M0 = g.adhika || g.nija;
        if (it.ms0 && M0.s <= it.ms0 + DAY) continue;   // the month of the event itself, or earlier
        k++;
        let M = g.nija || g.adhika;
        if (it.kind === "shraddha" && ((recent && k === 1) || it.adhika)) M = g.adhika || g.nija;
        const sp = C.span(M, it.tithi); if (!sp) continue;
        const day = it.kind === "shraddha" ? C.parvanaDay(pl, sp).day
          : it.kind === "birthday" ? C.birthdayDay(pl, sp, it.nak == null ? -1 : it.nak).day : sunriseDay(pl, sp);
        if (key(day) < key(today)) continue;
        out.push({ y: day.y, m: day.m, d: day.d });
        if (out.length >= count) break;
      }
      return out;
    }
    // the same tithi in the dark fortnight after Bhadrapada Purnima; Dvadashi and Amavasya for Purnima and Chaturdashi (DS)
    function pitru(it, pl, now, count) {
      const today = C.dayOf(pl, now), k = it.tithi <= 15 ? it.tithi : it.tithi - 15;
      const want = it.tithi === 15 ? [15, 27, 30] : k === 14 ? [27, 30] : [it.tithi === 30 ? 30 : 15 + k];
      const out = [];
      let years = 0;
      for (const g of C.monthsNamed(5, now - 70 * DAY, now + (count + 1) * 384 * DAY)) {
        if (!g.nija) continue;
        const days = [];
        for (const t of want) {
          const sp = C.span(g.nija, t); if (!sp) continue;
          const d = C.parvanaDay(pl, sp).day;
          if (key(d) >= key(today)) days.push({ y: d.y, m: d.m, d: d.d, tag: "pitru", tithi: t });
        }
        if (days.length) { out.push(...days); if (++years >= count) break; }
      }
      return out;
    }
    function monthly(it, pl, now, count) {
      const today = C.dayOf(pl, now), out = [];
      for (const M of C.months(now - 40 * DAY, now + (count + 2) * 31 * DAY)) {
        const sp = C.span(M, it.tithi); if (!sp) continue;
        const d = sunriseDay(pl, sp);
        if (key(d) >= key(today) && !(out.length && key(out[out.length - 1]) === key(d))) out.push({ y: d.y, m: d.m, d: d.d });
        if (out.length >= count) break;
      }
      return out;
    }
    // the next `count` days of an item (shraddha also its Pitru Paksha days, tagged "pitru"), in date order
    function next(it, pl, now, count) {
      if (it.mode === "weekly" || it.mode === "date") return civil(it, C.dayOf(pl, now), count);
      if (it.mode === "monthly") return monthly(it, pl, now, count);
      const a = yearly(it, pl, now, count);
      if (it.kind !== "shraddha") return a;
      // for a death in the dark fortnight of amanta Bhadrapada the two can be the same day: list it once
      const taken = new Set(a.map(key));
      return a.concat(pitru(it, pl, now, count).filter((o) => !taken.has(key(o)))).sort((x, y) => key(x) - key(y));
    }
    return { next, sunriseDay };
  }

  /* ---------- calendar file (RFC 5545) ---------- */
  const icsEsc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  function fold(line) {
    const enc = new G.TextEncoder(), out = []; let cur = "", n = 0;
    for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 75) { out.push(cur); cur = " "; n = 1; } cur += ch; n += b; }
    out.push(cur); return out.join("\r\n");
  }
  const pad = (n) => String(n).padStart(2, "0");
  const stampDate = (o) => `${o.y}${pad(o.m)}${pad(o.d)}`;
  // events: [{ uid, y, m, d, title, desc, rrule }]; alarm: remind at 6 pm on the evening before
  function ics(events, alarm, now) {
    const t = new Date(now || Date.now()), stamp = `${t.getUTCFullYear()}${pad(t.getUTCMonth() + 1)}${pad(t.getUTCDate())}T${pad(t.getUTCHours())}${pad(t.getUTCMinutes())}${pad(t.getUTCSeconds())}Z`;
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mantra Sangraha//Family dates//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
    for (const e of events) {
      L.push("BEGIN:VEVENT", `UID:${e.uid}@mantra.amoebax.in`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${stampDate(e)}`, `DTEND;VALUE=DATE:${stampDate(shiftDay(e, 1))}`);
      if (e.rrule) L.push(`RRULE:${e.rrule}`);
      L.push(`SUMMARY:${icsEsc(e.title)}`, `DESCRIPTION:${icsEsc(e.desc)}`, "TRANSP:TRANSPARENT");
      if (alarm) L.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(e.title)}`, "TRIGGER:-PT6H", "END:VALARM");
      L.push("END:VEVENT");
    }
    L.push("END:VCALENDAR");
    return L.map(fold).join("\r\n") + "\r\n";
  }

  G.FamilyDates = { KINDS, read, list, ok, save, remove, fromMoment, make, civil, ics, todayAt };

  /* ================================================== the pages ================================================== */
  const D = G.document;
  if (!D || !G.MS) return;
  const MS = G.MS, { Lh, esc, store, devNum, lang } = MS;
  const hi = () => lang() === "hi", T = (en, h) => (hi() ? h : en), L2 = (p) => Lh(p[0], p[1]);
  const pageRoot = D.querySelector('[data-family="page"]'), nextBox = D.querySelector("[data-family-next]"), home = D.body.classList.contains("home");
  if (!pageRoot && !nextBox && !home) return;
  const ver = () => { const s = D.querySelector("script[src*='/assets/app.js']"); return s ? s.src.split("?")[1] || "" : ""; };
  const engine = () => (G.SanskarCalc && G.SanskarCalc.calc ? make(G.SanskarCalc.calc, G.Panchang) : null);

  // the place the dates are for (the site's saved place). Before the panchang engine is there, its time zone is taken
  // from what is stored, so cached dates can be read without it.
  const placeSig = () => `${store.get("place", "")}|${store.get("place", "") === "custom" ? store.get("placeObj", "") : ""}`;
  function place() {
    const P = G.Panchang; let pl = P.savedPlace();
    if (typeof pl === "string") pl = P.placeOf(pl); else if (!pl || !isFinite(pl.lat) || !pl.tz) pl = P.placeOf("delhi");
    return pl;
  }
  const todayHere = () => { const c = store.json(CACHE, {}), tz = G.Panchang ? place().tz : c.sig === placeSig() && c.tz ? c.tz : undefined; return todayAt(tz, Date.now()); };

  /* ---------- names of days ---------- */
  const tithiName = (n) => { const t = G.Panchang.tithiName(n); return t.k === 15 ? [t.en, t.hi] : t.p === "S" ? [`Shukla ${t.en}`, `शुक्ल ${t.hi}`] : [`Krishna ${t.en}`, `कृष्ण ${t.hi}`]; };
  // "Magha Krishna Chaturthi": the site names the dark fortnight by the purnimanta month
  function whenText(it) {
    if (it.mode === "weekly") return [`every ${WD[it.wd][0]}`, `हर ${WD[it.wd][1]}`];
    if (it.mode === "date") return [`every year on ${it.gd} ${MON[it.gm - 1][0]}`, `हर वर्ष ${it.gd} ${MON[it.gm - 1][1]} को`];
    if (!G.Panchang) return ["", ""];
    const t = tithiName(it.tithi);
    if (it.mode === "monthly") return [`every month on ${t[0]}`, `हर महीने ${t[1]} को`];
    const m = G.Panchang.MASA[it.tithi > 15 ? (it.month + 1) % 12 : it.month];
    return [`${m[0]} ${t[0]}`, `${m[1]} ${t[1]}`];
  }
  const kindName = (it, o) => (o && o.tag === "pitru" ? ["Pitru Paksha shraddha", "पितृपक्ष श्राद्ध"] : it.kind === "birthday" && it.mode === "tithi" ? ["Hindu birthday", "जन्मदिन (तिथि से)"] : KINDS[it.kind]);
  const inDays = (o, today) => {
    const n = Math.round((key(o) - key(today)) / DAY);
    return n === 0 ? ["today", "आज"] : n === 1 ? ["tomorrow", "कल"] : [`in ${n} days`, `${n} दिन में`];
  };
  const fullDate = (o) => [`${WD[wdOf(o)][0]}, ${o.d} ${MON[o.m - 1][0]} ${o.y}`, `${WD[wdOf(o)][1]}, ${o.d} ${MON[o.m - 1][1]} ${o.y}`];

  /* ---------- the next day of each saved item, cached so that it is worked out about once a year ---------- */
  function cached(items, today) {
    const c = store.json(CACHE, {}), rows = [], missing = [];
    for (const it of items) {
      if (it.mode === "weekly" || it.mode === "date") { const o = civil(it, today, 1)[0]; if (o) rows.push({ it, o }); continue; }
      const h = c.sig === placeSig() && c.items && c.items[it.id];
      if (h && h.t === it.t && h.days.length && h.days.every((o) => key(o) >= key(today))) h.days.forEach((o) => rows.push({ it, o }));
      else missing.push(it);
    }
    return { rows, missing };
  }
  // one item per turn of the event loop, so a long list does not freeze an old phone
  function compute(missing, done) {
    const E = engine(); if (!E) return done(false);
    const pl = place(), c = store.json(CACHE, {});
    if (c.sig !== placeSig() || !c.items) { c.sig = placeSig(); c.items = {}; }
    c.tz = pl.tz;
    let i = 0;
    const step = () => {
      if (i >= missing.length) { store.set(CACHE, JSON.stringify(c)); return done(true); }
      const it = missing[i++];
      try {
        const all = E.next(it, pl, Date.now(), 1);
        // shraddha: the annual day and the next Pitru Paksha day(s)
        c.items[it.id] = { t: it.t, days: all };
      } catch (e) { if (G.console) G.console.error(e); }
      setTimeout(step, 0);
    };
    step();
  }
  const sorted = (rows) => rows.sort((a, b) => key(a.o) - key(b.o) || (a.o.tag ? 1 : 0) - (b.o.tag ? 1 : 0));

  // the date rules, loaded only when a saved date has to be worked out. On Today app.js is already loading the panchang
  // engine, so only sanskar.js is added there.
  function withEngine(done) {
    if (engine()) return done();
    const add = (files, then) => {
      if (!files.length) return then();
      const s = D.createElement("script"); s.src = files[0] + "?" + ver(); s.onload = () => add(files.slice(1), then); D.head.appendChild(s);
    };
    const rules = () => add(["/assets/sanskar.js"], () => { if (engine()) done(); });
    const ready = () => G.Panchang && G.Astronomy && G.Kundli;
    if (ready()) return rules();
    if (!D.querySelector("[data-panchang]")) return add([!G.Astronomy && "/assets/vendor/astronomy.min.js", !G.Kundli && "/assets/kundli.js", !G.Panchang && "/assets/panchang.js"].filter(Boolean), rules);
    let tries = 0;
    const wait = () => { if (ready()) rules(); else if (++tries < 80) setTimeout(wait, 250); };
    wait();
  }

  /* ---------- Today: the dates of the next 30 days, only when there are some ---------- */
  function todayBlock() {
    const items = list(); if (!items.length) return;
    const paint = (rows, today) => {
      const soon = sorted(rows).filter((r) => key(r.o) - key(today) <= 30 * DAY).slice(0, 3);
      let box = D.querySelector("[data-family-today]");
      if (!soon.length) { if (box) box.remove(); return; }
      if (!box) {
        const after = D.querySelector("[data-sadhana-today]") || D.querySelector("#now"); if (!after) return;
        box = D.createElement("section"); box.className = "jv-today"; box.setAttribute("data-family-today", "");
        after.parentNode.insertBefore(box, after.nextSibling);
        const css = D.createElement("link"); css.rel = "stylesheet"; css.href = "/assets/css/jeevan.css?" + ver(); D.head.appendChild(css);
      }
      box.innerHTML = `<p class="eyebrow">${Lh("Family dates", "परिवार की तिथियाँ")}</p><ul>${soon.map((r) => `<li><a href="/jeevan/dates/"><b>${esc(r.it.name)}</b> <span class="jv-k">${L2(kindName(r.it, r.o))}</span> <span class="jv-in">${L2(inDays(r.o, today))}</span> <span class="jv-d">${L2(fullDate(r.o))}</span></a></li>`).join("")}</ul>`;
    };
    const run = () => {
      const today = todayHere(), { rows, missing } = cached(items, today);
      paint(rows, today);
      if (missing.length) withEngine(() => compute(missing, () => { const t = todayHere(); paint(cached(items, t).rows, t); }));
    };
    run();
  }
  if (home) { todayBlock(); return; }

  /* ---------- the hub: the next three, whenever they are ---------- */
  function hubBlock() {
    const paint = (again) => {
      const items = list();
      if (!items.length) { nextBox.innerHTML = `<p>${Lh("Nothing saved yet. Save a birthday, a shraddha tithi, an anniversary or a family vrat once, and see its next day here and on Today.", "अभी कुछ सहेजा नहीं। जन्मदिन, श्राद्ध-तिथि, वर्षगाँठ या कुल का व्रत एक बार सहेजें, और उसका अगला दिन यहाँ और ‘आज’ पर देखें।")}</p>`; return; }
      const today = todayHere(), { rows, missing } = cached(items, today);
      nextBox.innerHTML = `<ul class="jv-mini">${sorted(rows).slice(0, 3).map((r) => `<li><b>${esc(r.it.name)}</b> <span class="jv-k">${L2(kindName(r.it, r.o))}</span> <span class="jv-d">${L2(fullDate(r.o))}</span> <span class="jv-in">${L2(inDays(r.o, today))}</span></li>`).join("")}</ul>`;
      if (missing.length && !again) withEngine(() => compute(missing, (done) => { if (done) paint(true); }));
    };
    paint();
    D.addEventListener("langchange", () => paint(true));
  }
  if (nextBox) { hubBlock(); if (!pageRoot) return; }

  /* ---------- /jeevan/dates/ ---------- */
  const P = G.Panchang;
  if (!P || !engine()) return;
  const root = pageRoot, $ = (s) => root.querySelector(s);
  const out = $("[data-fm-list]"), form = $("[data-fm-form]"), errBox = $("[data-fm-err]"), chooser = $("[data-fm-choose]"), acts = $("[data-fm-actions]"), placeSel = $("[data-fm-place]");
  const C = G.SanskarCalc.calc, F = (n) => form.elements[n];
  let editing = null, editSig = "", pickedTime = null;

  const opts = (sel, pairs) => {
    const keep = sel.value;
    sel.innerHTML = pairs.map(([v, p]) => `<option value="${v}">${esc(p[hi() ? 1 : 0])}</option>`).join("");
    if (pairs.some(([v]) => String(v) === keep)) sel.value = keep;
  };
  const placePairs = () => {
    const s = P.savedPlace(), own = typeof s === "string" ? [] : [["custom", [s.en || "Saved place", s.hi || s.en || "सहेजा स्थान"]]];
    return own.concat(Object.keys(P.PLACES).map((k) => [k, [P.PLACES[k].en, P.PLACES[k].hi]]));
  };
  const savedKey = () => { const s = P.savedPlace(); return typeof s === "string" ? s : "custom"; };
  const placeByKey = (k) => (k === "custom" ? place() : P.PLACES[k] || P.PLACES.delhi);

  // the choices of "how do you know the day" depend on the kind
  function hows() {
    return F("kind").value === "vrat"
      ? [["weekly", ["Every week", "हर सप्ताह"]], ["monthly", ["Every lunar month, on a tithi", "हर चान्द्र मास, एक तिथि को"]], ["tithi", ["Once a year, on a tithi", "वर्ष में एक बार, एक तिथि को"]]]
      : [["fromdate", ["I know the date (English calendar)", "तारीख़ पता है (अंग्रेज़ी कैलेंडर)"]], ["tithi", ["I know the tithi", "तिथि पता है"]]];
  }
  function shape() {
    const kind = F("kind").value;
    opts(F("how"), hows());
    const how = F("how").value;
    const show = (n, on) => { const el = root.querySelector(`[data-fm-part="${n}"]`); if (el) el.hidden = !on; };
    show("date", how === "fromdate");
    show("keep", how === "fromdate" && (kind === "birthday" || kind === "anniv"));
    const byDate = how === "fromdate" && (kind === "birthday" || kind === "anniv") && F("keep").value === "date";
    show("clock", how === "fromdate" && !byDate);
    show("month", how === "tithi");
    show("tithi", how === "tithi" || how === "monthly");
    show("weekday", how === "weekly");
    const dl = root.querySelector("[data-fm-datelabel]");
    if (dl) dl.innerHTML = L2(kind === "shraddha" ? ["Date of death", "मृत्यु की तारीख़"] : kind === "anniv" ? ["Date of the wedding", "विवाह की तारीख़"] : ["Date of birth", "जन्म की तारीख़"]);
    chooser.hidden = true; chooser.innerHTML = "";
  }
  function paintForm() {
    opts(F("kind"), [["birthday", ["Birthday", "जन्मदिन"]], ["shraddha", ["Shraddha (death anniversary)", "श्राद्ध (पुण्यतिथि)"]], ["anniv", KINDS.anniv], ["vrat", ["A vrat of our own", "हमारा अपना व्रत"]]]);
    opts(F("keep"), [["tithi", ["By the Hindu tithi", "हिन्दू तिथि से"]], ["date", ["By the English date", "अंग्रेज़ी तारीख़ से"]]]);
    opts(F("month"), P.MASA.map((m, i) => [i, m]));
    opts(F("paksha"), [["S", ["Shukla (bright fortnight)", "शुक्ल पक्ष"]], ["K", ["Krishna (dark fortnight)", "कृष्ण पक्ष"]]]);
    paintTithis();
    opts(F("naming"), [["purnimanta", ["Month ends at Purnima (north India)", "पूर्णिमा पर (उत्तर भारत)"]], ["amanta", ["Month ends at Amavasya (west and south)", "अमावस्या पर (पश्चिम और दक्षिण)"]]]);
    opts(F("wd"), WD.map((w, i) => [i, w]));
    opts(F("evplace"), placePairs());
    opts(placeSel, placePairs()); placeSel.value = savedKey();
    F("name").placeholder = T("For example, Dadi ji", "जैसे, दादी जी");
    shape();
  }
  function paintTithis() {
    const k = F("paksha").value;
    opts(F("tnum"), Array.from({ length: 15 }, (_, i) => {
      const n = i + 1, t = P.tithiName(k === "K" ? 15 + n : n);
      return [n, [t.en, t.hi]];
    }));
  }

  // the fields that decide the day; when an edit leaves them alone, only the name changes
  const daySig = () => ["kind", "how", "keep", "date", "time", "evplace", "month", "naming", "paksha", "tnum", "wd"].map((n) => F(n).value).join("|");
  function fail(en, h) { errBox.innerHTML = Lh(esc(en), esc(h)); errBox.hidden = false; return null; }
  // reads the form into an item; null with a message, or null after asking which part of the day
  function itemFromForm() {
    errBox.hidden = true;
    const kind = F("kind").value, how = F("how").value, name = F("name").value.trim();
    if (!name) { F("name").focus(); return fail("Write a name for this date.", "इस तिथि के लिए कोई नाम लिखें।"); }
    const it = { kind, name };
    const old = editing && daySig() === editSig && list().find((x) => x.id === editing);
    if (old) return Object.assign({}, old, { name });
    if (how === "weekly") return Object.assign(it, { mode: "weekly", wd: +F("wd").value });
    if (how === "monthly" || how === "tithi") {
      const krishna = F("paksha").value === "K", tithi = (krishna ? 15 : 0) + +F("tnum").value;
      if (how === "monthly") return Object.assign(it, { mode: "monthly", tithi });
      // stored as the amanta month; a north Indian panchang names the dark fortnight after the next month
      const month = (+F("month").value + (krishna && F("naming").value === "purnimanta" ? 11 : 0)) % 12;
      return Object.assign(it, { mode: "tithi", month, tithi, nak: -1 });
    }
    const date = F("date").value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail("Enter the date.", "तारीख़ भरें।");
    const [y, m, d] = date.split("-").map(Number);
    if (y < 1900 || y > 2100) return fail("Dates from 1900 to 2100 are supported.", "१९०० से २१०० तक की तारीख़ें ही मान्य हैं।");
    if (key({ y, m, d }) > key(todayHere())) return fail("That date is in the future.", "यह तारीख़ भविष्य में है।");
    if ((kind === "birthday" || kind === "anniv") && F("keep").value === "date") return Object.assign(it, { mode: "date", gm: m, gd: d, date });
    const pl = placeByKey(F("evplace").value), time = F("time").value || pickedTime || "";
    const at = (h, mi) => C.instant(pl, y, m, d, h, mi, 0, null);
    if (!time) {
      // without a time: ask only when the tithi changed during that day
      const a = at(0, 0), b = a + DAY - 1, spans = [];
      for (let t = a, g = 0; t <= b && g < 4; g++) { const sp = P.tithiSpan(t); spans.push({ n: sp.n, from: Math.max(a, sp.start), to: Math.min(b, sp.end) }); t = sp.end + 1000; }
      if (spans.length > 1) {
        const hm = (ms) => { const x = P.local(pl, ms); return `${pad(x.h)}:${pad(x.mi)}`; };
        chooser.innerHTML = `<p>${Lh("The tithi changed during that day. Choose the part of the day:", "उस दिन तिथि बदली थी। दिन का वह भाग चुनें:")}</p><div class="jv-choose">${spans.map((s) => `<button type="button" class="btn" data-fm-time="${hm((s.from + s.to) / 2)}">${L2([`${hm(s.from)} to ${hm(s.to)}: ${tithiName(s.n)[0]}`, `${hm(s.from)} से ${hm(s.to)}: ${tithiName(s.n)[1]}`])}</button>`).join("")}</div>`;
        chooser.hidden = false; return null;
      }
    }
    const [h, mi] = (time || "12:00").split(":").map(Number), ms = at(h, mi);
    if (ms > Date.now()) return fail("That date is in the future.", "यह तारीख़ भविष्य में है।");
    return Object.assign(it, fromMoment(kind, C.moment(ms), ms, name, date), { time: F("time").value || pickedTime || "", evplace: F("evplace").value });
  }
  function submit() {
    const it = itemFromForm(); pickedTime = null;
    if (!it) return;
    if (editing) it.id = editing;
    save(it); stopEdit(); render();
    MS.toast(T("Saved", "सहेजा गया"));
    out.scrollIntoView({ block: "start" });
  }
  function stopEdit() {
    editing = null; form.reset(); paintForm();
    root.querySelector("[data-fm-cancel]").hidden = true;
    root.querySelector("[data-fm-formh]").innerHTML = Lh("Add a date", "तिथि जोड़ें");
    root.querySelector("[data-fm-submit]").innerHTML = Lh("Save", "सहेजें");
  }
  function edit(id) {
    const it = list().find((x) => x.id === id); if (!it) return;
    stopEdit(); editing = id;
    F("kind").value = it.kind; shape();
    F("name").value = it.name;
    const how = it.mode === "weekly" || it.mode === "monthly" ? it.mode : it.date ? "fromdate" : it.mode === "tithi" ? "tithi" : "fromdate";
    F("how").value = how; F("keep").value = it.mode === "date" ? "date" : "tithi";
    if (it.wd != null) F("wd").value = it.wd;
    if (it.tithi) { F("paksha").value = it.tithi > 15 ? "K" : "S"; paintTithis(); F("tnum").value = it.tithi > 15 ? it.tithi - 15 : it.tithi; }
    if (it.month != null) F("month").value = F("naming").value === "purnimanta" && it.tithi > 15 ? (it.month + 1) % 12 : it.month;
    if (it.date) F("date").value = it.date;
    if (it.time) F("time").value = it.time;
    if (it.evplace) F("evplace").value = it.evplace;
    shape();
    editSig = daySig();
    root.querySelector("[data-fm-cancel]").hidden = false;
    root.querySelector("[data-fm-formh]").innerHTML = Lh("Change this date", "यह तिथि बदलें");
    root.querySelector("[data-fm-submit]").innerHTML = Lh("Save the change", "बदलाव सहेजें");
    form.scrollIntoView({ block: "start" }); F("name").focus({ preventScroll: true });
  }

  /* ---------- the list ---------- */
  function card(r, today) {
    const o = r.o, it = r.it, w = o.tag === "pitru" ? tithiName(o.tithi) : whenText(it);
    return `<li class="jv-item"><p class="jv-when"><b>${L2([String(o.d), devNum(o.d)])}</b><span>${L2([`${MON[o.m - 1][0].slice(0, 3)} ${o.y}`, `${MON[o.m - 1][1]} ${o.y}`])}</span><span>${L2(WD[wdOf(o)])}</span></p>
<div class="jv-what"><p class="jv-name">${esc(it.name)}</p><p class="jv-kind">${L2(kindName(it, o))} · ${L2(w)}</p><p class="jv-in">${L2(inDays(o, today))}</p>
<p class="jv-btns jv-small"><button type="button" class="linkbtn" data-fm-ics="${esc(it.id)}">${Lh("Calendar file", "कैलेंडर फ़ाइल")}</button> <button type="button" class="linkbtn" data-fm-edit="${esc(it.id)}">${Lh("Change", "बदलें")}</button> <button type="button" class="linkbtn" data-fm-del="${esc(it.id)}">${Lh("Remove", "हटाएँ")}</button></p></div></li>`;
  }
  let shown = [];
  function render(again) {
    const items = list();
    acts.hidden = !items.length;
    if (!items.length) { out.innerHTML = `<p class="jv-empty">${Lh("Nothing saved yet. Add the first date below.", "अभी कुछ सहेजा नहीं। पहली तिथि नीचे जोड़ें।")}</p>`; return; }
    const today = todayHere(), { rows, missing } = cached(items, today);
    shown = sorted(rows);
    const note = !missing.length ? "" : again ? Lh(`No day could be worked out for: ${missing.map((x) => esc(x.name)).join(", ")}. Reload the page to try again.`, `इनका दिन नहीं निकल सका: ${missing.map((x) => esc(x.name)).join(", ")}। पृष्ठ फिर से लोड करें।`) : Lh("Working out the days…", "दिन निकाले जा रहे हैं…");
    out.innerHTML = `<ol class="jv-list">${shown.map((r) => card(r, today)).join("")}</ol>${note ? `<p class="muted">${note}</p>` : ""}`;
    if (missing.length && !again) compute(missing, (done) => { if (done) render(true); });
  }

  /* ---------- export ---------- */
  const lunarDesc = (it) => { const w = whenText(it)[hi() ? 1 : 0]; return (hi() ? devNum(w) : w); };
  function events(it) {
    const E = engine(), pl = place(), n = it.mode === "monthly" ? 24 : it.mode === "weekly" ? 1 : 10;
    const title = (o) => `${kindName(it, o)[hi() ? 1 : 0]}: ${it.name}`;
    const note = T(`${lunarDesc(it)}. Days worked out for ${pl.en}. https://mantra.amoebax.in/jeevan/dates/`, `${lunarDesc(it)}। ${pl.hi || pl.en} के लिए निकाले गए दिन। https://mantra.amoebax.in/jeevan/dates/`);
    return E.next(it, pl, Date.now(), n).map((o) => ({ uid: `fam-${it.id}-${o.tag || "a"}-${stampDate(o)}`, y: o.y, m: o.m, d: o.d, title: title(o), desc: note, rrule: it.mode === "weekly" ? "FREQ=WEEKLY" : "" }));
  }
  function download(items) {
    const alarm = $("[data-fm-alarm]").checked;
    MS.toast(T("Making the calendar file…", "कैलेंडर फ़ाइल बन रही है…"));
    let ev = [], i = 0;
    const step = () => {
      if (i < items.length) {
        try { ev = ev.concat(events(items[i])); } catch (e) { if (G.console) G.console.error(e); }
        i++; setTimeout(step, 0); return;
      }
      if (!ev.length) return;
      const url = URL.createObjectURL(new Blob([ics(ev, alarm)], { type: "text/calendar;charset=utf-8" })), a = D.createElement("a");
      a.href = url; a.download = "family-dates.ics"; D.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
    };
    setTimeout(step, 60);
  }
  function shareList() {
    const lines = shown.map((r) => `${r.it.name}, ${kindName(r.it, r.o)[hi() ? 1 : 0]}: ${fullDate(r.o)[hi() ? 1 : 0]}`);
    const text = T("*Family dates*", "*परिवार की तिथियाँ*") + "\n" + lines.map((l) => (hi() ? l.replace(/\d+/g, (d) => devNum(d)) : l)).join("\n");
    MS.share(T("Family dates", "परिवार की तिथियाँ"), text, location.origin + "/jeevan/dates/");
  }

  /* ---------- events ---------- */
  form.addEventListener("submit", (e) => { e.preventDefault(); submit(); });
  form.addEventListener("change", (e) => {
    const n = e.target.name;
    if (n === "kind" || n === "how" || n === "keep") shape();
    else if (n === "paksha") paintTithis();
    if (n === "date" || n === "time") { pickedTime = null; chooser.hidden = true; }
  });
  chooser.addEventListener("click", (e) => { const b = e.target.closest("[data-fm-time]"); if (b) { pickedTime = b.dataset.fmTime; chooser.hidden = true; submit(); } });
  $("[data-fm-cancel]").addEventListener("click", stopEdit);
  out.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.fmEdit) edit(b.dataset.fmEdit);
    else if (b.dataset.fmIcs) download(list().filter((x) => x.id === b.dataset.fmIcs));
    else if (b.dataset.fmDel) {
      const it = list().find((x) => x.id === b.dataset.fmDel);
      if (it && G.confirm(T(`Remove “${it.name}”?`, `“${it.name}” हटाएँ?`))) { remove(it.id); if (editing === it.id) stopEdit(); render(); }
    }
  });
  $("[data-fm-icsall]").addEventListener("click", () => download(list()));
  $("[data-fm-share]").addEventListener("click", shareList);
  placeSel.addEventListener("change", () => { if (P.PLACES[placeSel.value]) store.set("place", placeSel.value); render(); });
  D.addEventListener("langchange", () => { paintForm(); render(); });
  MS.onUser && MS.onUser(() => render());
  paintForm(); render();
})(typeof window !== "undefined" ? window : globalThis);
