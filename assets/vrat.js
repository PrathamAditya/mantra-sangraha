/* Vrat pages (/vrat/ and /vrat/<id>/): the next dates of each vrat for the visitor's place, the name of each Ekadashi,
   the Vaishnava day and the parana window. Dates come from assets/panchang.js (Panchang.events when it exists, else the
   same rules as the engine, re-implemented here from its public functions). Needs astronomy.min.js, kundli.js, panchang.js.
   The calculation part (window.VratCalc) also runs in Node for testing. */
(function (G) {
  "use strict";
  const DAY = 86400000, MIN = 60000;

  /* ---------------- calculation ---------------- */
  function makeCalc(P, A) {
    const phase = (deg, fromMs, days) => { const r = A.SearchMoonPhase(((deg % 360) + 360) % 360, new Date(fromMs), days); return r ? r.date.getTime() : null; };
    const midnight = (pl, y, m, d) => { const g = Date.UTC(y, m - 1, d); let o = P.offsetMin(pl.tz, g); o = P.offsetMin(pl.tz, g - o * MIN); return g - o * MIN; };
    const civil = (ms) => { const x = new Date(ms); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; };
    const shift = (o, n) => civil(Date.UTC(o.y, o.m - 1, o.d) + n * DAY);
    const key = (o) => Date.UTC(o.y, o.m - 1, o.d);
    const wd = (o) => new Date(key(o)).getUTCDay();
    const sun = (pl, o) => P.sun(pl, o.y, o.m, o.d);
    function moonrise(pl, o) {
      try { const r = A.SearchRiseSet(A.Body.Moon, new A.Observer(pl.lat, pl.lon, 0), +1, A.MakeTime(new Date(midnight(pl, o.y, o.m, o.d))), 1); return r ? r.date.getTime() : null; }
      catch (e) { return null; }
    }
    // the reference moment of a civil day for a rule (same definitions as refMoment in panchang.js)
    function ref(rule, pl, o) {
      const a = sun(pl, o); if (!a.sr || !a.ss) return null;
      const L = a.ss - a.sr;
      switch (rule) {
        case "sunrise": return a.sr;
        case "purvahna": return a.sr + 0.2 * L;
        case "madhyahna": return a.sr + 0.5 * L;
        case "aparahna": return a.sr + 0.7 * L;
        case "sunset": return a.ss;
        case "pradosh": return a.ss + 36 * MIN;
        case "moonrise": return moonrise(pl, o);
        case "nishita": { const b = sun(pl, shift(o, 1)); return b.sr ? (a.ss + b.sr) / 2 : null; }
      }
      return a.sr;
    }
    // the civil day on which a tithi span holds at the rule's moment; else the day it starts (as dayFor in panchang.js)
    function dayFor(rule, pl, span) {
      const s = P.local(pl, span.start);
      let o = shift(s, -1);
      for (let k = 0; k < 4; k++) {
        const r = ref(rule, pl, o), w = rule === "nishita" ? 24 * MIN : 0;
        if (r && r + w >= span.start && r - w < span.end) return { y: o.y, m: o.m, d: o.d, exact: true };
        o = shift(o, 1);
      }
      return { y: s.y, m: s.m, d: s.d, exact: false };
    }
    // every span of tithi n (1..30) that starts between two instants
    function spans(n, fromMs, toMs) {
      const out = []; let t = fromMs;
      for (let g = 0; g < 60; g++) {
        const s = phase((n - 1) * 12, t, 32); if (!s || s > toMs) break;
        const e = phase(n * 12, s + MIN, 3);
        if (e) out.push({ n, start: s, end: e });
        t = s + 25 * DAY;
      }
      return out;
    }
    // lunar month of an instant: amanta month, and the purnimanta name used for the Krishna paksha
    function monthOf(ms) {
      const list = P.months(ms - 40 * DAY, ms + 40 * DAY), i = list.findIndex((M) => ms >= M.s && ms < M.e);
      if (i < 0) return null;
      const M = list[i], N = list[i + 1];
      return { amanta: M.idx, adhika: M.adhika, nextIdx: N ? N.idx : (M.idx + 1) % 12, nextAdhika: N ? N.adhika : false };
    }
    const todayOf = (pl, ms) => { const l = P.local(pl, ms); return { y: l.y, m: l.m, d: l.d }; };

    /* monthly vrats: { ts: [tithis], rule } -> dated list from a moment */
    function monthly(pl, calc, fromMs, days) {
      const today = key(todayOf(pl, fromMs)), out = [];
      for (const n of calc.ts) for (const sp of spans(n, fromMs - 3 * DAY, fromMs + days * DAY)) {
        let d = dayFor(calc.rule, pl, sp);
        // fallback "sunrise": when the tithi misses the rule's moment on every day, take the day it holds at sunrise (as Drik does for Vinayaka Chaturthi)
        if (!d.exact && calc.fallback === "sunrise") { const u = dayFor("sunrise", pl, sp); if (u.exact) d = u; }
        if (key(d) < today) continue;
        out.push({ y: d.y, m: d.m, d: d.d, wd: wd(d), n, p: n <= 15 ? "S" : "K", start: sp.start, end: sp.end, exact: d.exact });
      }
      return out.sort((a, b) => key(a) - key(b));
    }

    /* Ekadashi: the Smarta day, the Vaishnava day, the name, and the Dvadashi parana window.
       Smarta (householders): the day Ekadashi holds at sunrise; if it holds at two sunrises, the second day; if Dvadashi
       is over before the following sunrise (no Dvadashi left for parana), the day before; if it holds at no sunrise, the
       day it begins. Vaishnava: the first day whose arunodaya (96 minutes, 4 ghatikas, before sunrise) falls in Ekadashi,
       so a day touched by Dashami at arunodaya is left; if Ekadashi also holds at the next arunodaya, the next day.
       These reproduce Drik Panchang's Smarta and Vaishnava dates for New Delhi, 2026-2027 (checked 5 Dec 2026). */
    function ekadashi(pl, fromMs, days) {
      const today = key(todayOf(pl, fromMs)), out = [];
      const inSpan = (sp, t) => t !== null && t >= sp.start && t < sp.end;
      const aru = (o) => { const s = sun(pl, o).sr; return s ? s - 96 * MIN : null; };
      for (const n of [11, 26]) for (const sp of spans(n, fromMs - 3 * DAY, fromMs + days * DAY)) {
        const s0 = P.local(pl, sp.start), first = shift(s0, -1), days4 = [0, 1, 2, 3].map((k) => shift(first, k));
        const atSunrise = days4.filter((o) => inSpan(sp, sun(pl, o).sr));
        const dv = { start: sp.end, end: phase((n + 1) * 12, sp.end + MIN, 3) };
        let sm;
        // Dharmasindhu 1 (p. 17 of the 1888 print): when Ekadashi and Dvadashi both last past the next sunrise, Smartas keep
        // the second day; when only Ekadashi does, householders keep the first and ascetics the second
        if (atSunrise.length >= 2) { const sr3 = sun(pl, shift(atSunrise[1], 1)).sr; sm = sr3 && dv.end > sr3 ? atSunrise[1] : atSunrise[0]; }
        else if (atSunrise.length === 1) { const x = atSunrise[0], srn = sun(pl, shift(x, 1)).sr; sm = srn && dv.end < srn ? shift(x, -1) : x; }
        else sm = { y: s0.y, m: s0.m, d: s0.d };
        const atAru = days4.filter((o) => inSpan(sp, aru(o)));
        let va = atAru.length >= 2 ? atAru[1] : atAru.length === 1 ? atAru[0] : shift(s0, 1);
        if (atAru.length === 1 && inSpan(sp, aru(shift(atAru[0], 1)))) va = shift(atAru[0], 1);
        if (key(sm) < today && key(va) < today) continue;
        const mo = monthOf(sp.start);
        let masa = null, adhika = false;
        if (mo) {
          if (n === 11) { masa = mo.amanta; adhika = mo.adhika; }
          else if (mo.adhika) { masa = mo.amanta; adhika = true; }
          else masa = mo.nextIdx;
        }
        // parana on the day after the fast, after sunrise and after Hari-vasara (the first quarter of Dvadashi), within Dvadashi
        const hv = dv.start + (dv.end - dv.start) / 4;
        // window: from sunrise (or the end of Hari-vasara, if later) to the end of Dvadashi; when Dvadashi runs long, the
        // preferred time is the first three muhurtas of the day, a fifth of the daylight (Dharmasindhu 1, p. 19)
        const parana = (day) => {
          const pd = shift(day, 1), s = sun(pl, pd), from = Math.max(s.sr || 0, hv), pratah = s.sr && s.ss ? s.sr + (s.ss - s.sr) / 5 : null;
          let f = from, to = dv.end <= from ? null : pratah && from < pratah ? Math.min(dv.end, pratah) : dv.end;
          // Hari-vasara still running when the three muhurtas end: not at midday but in the afternoon (Dharmasindhu 1, "aparahna eva iti kecit")
          if (to && pratah && from >= pratah && s.ss) { const a0 = s.sr + 0.6 * (s.ss - s.sr), a1 = s.sr + 0.8 * (s.ss - s.sr); if (dv.end > a0) { f = Math.max(from, a0); to = Math.min(a1, dv.end); } }
          return { y: pd.y, m: pd.m, d: pd.d, wd: wd(pd), sunrise: s.sr, hariVasaraEnd: hv, dvEnd: dv.end, from: f, to };
        };
        const vDiff = key(va) !== key(sm);
        out.push({ y: sm.y, m: sm.m, d: sm.d, wd: wd(sm), n, p: n === 11 ? "S" : "K", start: sp.start, end: sp.end, masa, adhika, dv,
          vaishnava: Object.assign({}, va, { wd: wd(va) }), vDiff, viddha: vDiff && key(va) > key(sm) && !inSpan(sp, aru(sm)),
          parana: parana(sm) });
      }
      return out.sort((a, b) => key(a) - key(b));
    }

    /* annual vrats with a lunar-month rule { mas (0 = Chaitra, purnimanta for Krishna paksha), p, t, rule } */
    function annual(pl, calc, fromMs, days) {
      const today = key(todayOf(pl, fromMs)), n = calc.p === "S" ? calc.t : 15 + calc.t, out = [];
      for (const sp of spans(n, fromMs - 3 * DAY, fromMs + days * DAY)) {
        const mo = monthOf(sp.start); if (!mo) continue;
        // Shukla paksha: the amanta month; Krishna paksha: named by the purnimanta month (the next amanta month). Adhika months are skipped.
        const masa = calc.p === "S" ? mo.amanta : mo.nextIdx;
        if (masa !== calc.mas || mo.adhika) continue;
        let d = dayFor(calc.rule, pl, sp);
        if (!d.exact && calc.fallback === "sunrise") { const u = dayFor("sunrise", pl, sp); if (u.exact) d = u; }
        if (key(d) < today) continue;
        out.push({ y: d.y, m: d.m, d: d.d, wd: wd(d), n, start: sp.start, end: sp.end, exact: d.exact });
      }
      return out.sort((a, b) => key(a) - key(b));
    }

    // next dates of a weekday
    function weekday(pl, w, fromMs, count) {
      const t = todayOf(pl, fromMs), out = [];
      for (let i = 0; out.length < count && i < 7 * count + 7; i++) { const o = shift(t, i); if (wd(o) === w) out.push(Object.assign(o, { wd: w })); }
      return out;
    }
    return { monthly, ekadashi, annual, weekday, spans, dayFor, monthOf, ref, key, shift, wd, todayOf };
  }
  G.VratCalc = { make: makeCalc };
  if (typeof document === "undefined") return;

  /* ---------------- page ---------------- */
  const MS = G.MS, P = G.Panchang, A = G.Astronomy;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const DATA = (() => { try { return JSON.parse($("#page-data").textContent).vrat; } catch (e) { return null; } })();
  if (!MS || !DATA) return;
  const { Lh, devNum, lang, esc, store } = MS;
  const N = (n) => devNum(n);

  // "add to my practice" buttons ([data-sadhana-add]) are labelled by assets/sadhana.js when it is on the page; CSS hides them while empty
  $$("[data-vr-print]").forEach((b) => b.addEventListener("click", () => G.print()));

  if (!P || !A || !P.months) { $$("[data-vr-dates]").forEach((el) => { el.innerHTML = `<p class="small muted">${Lh("The panchang could not be loaded. Please reload the page.", "पंचांग लोड नहीं हो सका। पृष्ठ फिर से लोड करें।")}</p>`; }); return; }
  const C = makeCalc(P, A);

  /* ---- the place (same key and defaults as the festivals page) ---- */
  const ZONE = { "Asia/Calcutta": "delhi", "Asia/Kolkata": "delhi", "Europe/London": "london", "America/New_York": "newyork", "America/Toronto": "toronto", "Asia/Dubai": "dubai", "Asia/Singapore": "singapore", "Australia/Sydney": "sydney" };
  function placeKey() {
    const k = store.get("place", "");
    if (k && P.PLACES[k]) return k;
    let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* ignore */ }
    return ZONE[tz] || "delhi";
  }
  // the one place every page uses (Panchang.savedPlace); it may be a city key or a custom place object
  let KEY = P.savedPlace ? P.savedPlace() : placeKey();
  const place = () => (typeof KEY === "string" ? P.PLACES[KEY] : KEY);

  /* ---- formatting: both languages at once, switched by CSS ---- */
  const WD = [["Sun", "रवि"], ["Mon", "सोम"], ["Tue", "मंगल"], ["Wed", "बुध"], ["Thu", "गुरु"], ["Fri", "शुक्र"], ["Sat", "शनि"]];
  const WDL = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]];
  const MON = [["Jan", "जनवरी"], ["Feb", "फ़रवरी"], ["Mar", "मार्च"], ["Apr", "अप्रैल"], ["May", "मई"], ["Jun", "जून"], ["Jul", "जुलाई"], ["Aug", "अगस्त"], ["Sep", "सितम्बर"], ["Oct", "अक्टूबर"], ["Nov", "नवम्बर"], ["Dec", "दिसम्बर"]];
  const dateL = (o, year) => { const w = C.wd(o); return Lh(`${WD[w][0]} ${o.d} ${MON[o.m - 1][0]}${year ? " " + o.y : ""}`, `${WD[w][1]} ${N(o.d)} ${MON[o.m - 1][1]}${year ? " " + N(o.y) : ""}`); };
  function timeL(ms) {
    const l = P.local(place(), ms), h12 = l.h % 12 || 12, mm = String(l.mi).padStart(2, "0");
    return Lh(`${h12}:${mm} ${l.h < 12 ? "am" : "pm"}`, `${N(String(l.h).padStart(2, "0"))}:${N(mm)}`);
  }
  const dtL = (ms) => { const l = P.local(place(), ms); return Lh(`${l.d} ${MON[l.m - 1][0]} `, `${N(l.d)} ${MON[l.m - 1][1]}, `) + timeL(ms); };
  const tzL = () => {
    const p = place();
    if (p.tz === "Asia/Kolkata") return Lh("IST", "भारतीय समय");
    let z = ""; try { z = new Intl.DateTimeFormat("en-US", { timeZone: p.tz, timeZoneName: "short" }).formatToParts(new Date()).find((x) => x.type === "timeZoneName").value; } catch (e) { /* ignore */ }
    return Lh(esc(z), "स्थानीय समय");
  };
  const masaL = (i, adh) => (adh ? Lh("Adhika ", "अधिक ") : "") + Lh(P.MASA[i][0], P.MASA[i][1]);
  const pakshaL = (p) => (p === "S" ? Lh("Shukla", "शुक्ल") : Lh("Krishna", "कृष्ण"));
  const tithiL = (n) => { const t = P.tithiName(n); return Lh(t.en, t.hi); };
  const dayDiff = (o) => Math.round((C.key(o) - C.key(C.todayOf(place(), Date.now()))) / DAY);
  const relL = (o) => { const d = dayDiff(o); return d === 0 ? Lh("today", "आज") : d === 1 ? Lh("tomorrow", "कल") : Lh(`in ${d} days`, `${N(d)} दिन में`); };
  const badge = (o) => `<span class="vr-badge"><b>${Lh(o.d, N(o.d))}</b><span>${Lh(MON[o.m - 1][0], MON[o.m - 1][1])}</span><small>${Lh(WD[C.wd(o)][0], WD[C.wd(o)][1])}</small></span>`;

  /* ---- dates for each vrat ---- */
  const BY = {}; DATA.list.forEach((v) => { BY[v.id] = v; });
  const EK = {}; (DATA.ekadashi || []).forEach((x) => { EK[(x.adhika ? "A" : x.masa) + x.p] = x; });
  const ekName = (e) => EK[(e.adhika ? "A" : e.masa) + e.p] || null;
  let cache = {};
  // events from the panchang engine when it provides them (keeps every page on the site in step). The engine may list two days
  // for one tithi: the Vaishnava Ekadashi (skipped here; computed below), and for Purnima/Amavasya both the sunrise day and the
  // fast (Purnima vrat) or Darsha (shraddha) day; the fast/Darsha day is the vrat day.
  function fromEvents(id, fromMs, days) {
    if (typeof P.events !== "function") return null;
    try {
      if (!cache.ev) cache.ev = P.events(KEY, fromMs, fromMs + 400 * DAY) || [];
      const today = C.key(C.todayOf(place(), fromMs)), flag = id === "purnima" ? "fast" : id === "amavasya" ? "darsha" : null;
      let l = cache.ev.filter((e) => e.id === id && !e.vaishnava && C.key(e) >= today && C.key(e) <= fromMs + days * DAY);
      if (flag) l = l.filter((e) => e[flag] || !l.some((o) => o !== e && o[flag] && o.start === e.start));
      return l.length ? l.map((e) => ({ y: e.y, m: e.m, d: e.d, wd: C.wd(e), n: e.tithi, p: e.p, start: e.start, end: e.end })) : null;
    } catch (e) { return null; }
  }
  // Ekadashis with name, Vaishnava day and parana: from the engine's events when it has them, else from VratCalc
  function ekFromEvents(days) {
    if (typeof P.events !== "function") return null;
    try {
      if (!cache.ev) cache.ev = P.events(KEY, Date.now(), Date.now() + 400 * DAY) || [];
      const today = C.key(C.todayOf(place(), Date.now())), all = cache.ev.filter((e) => e.id === "ekadashi" && e.start);
      const sm = all.filter((e) => !e.vaishnava && C.key(e) >= today - DAY && C.key(e) <= Date.now() + days * DAY);
      if (!sm.length) return null;
      return sm.map((e) => {
        const v = all.find((x) => x.vaishnava && x.start === e.start), pr = e.parana;
        const o = { y: e.y, m: e.m, d: e.d, wd: C.wd(e), n: e.tithi, p: e.p, start: e.start, end: e.end,
          masa: e.masa ? e.masa.i : null, adhika: !!(e.masa && e.masa.adhika), vDiff: !!v, vaishnava: v ? { y: v.y, m: v.m, d: v.d, wd: C.wd(v) } : null };
        if (pr) o.parana = { y: pr.y, m: pr.m, d: pr.d, wd: C.wd(pr), from: pr.start, to: pr.end > pr.start ? pr.end : null, dvEnd: pr.dvadashiEnd, sunrise: pr.start };
        return o;
      }).filter((o) => C.key(o) >= today || (o.vaishnava && C.key(o.vaishnava) >= today));
    } catch (e) { return null; }
  }
  function ekList(days) {
    const k = "ek" + days;
    if (!cache[k]) {
      const ev = days <= 400 ? ekFromEvents(days) : null;
      if (ev) cache[k] = ev;
      else {
        // beyond the engine's window (the Ekadashi table looks four years ahead), engine dates are used where they exist
        const list = C.ekadashi(place(), Date.now(), days), e2 = ekFromEvents(400);
        if (e2) list.forEach((e, i) => { const m = e2.find((x) => x.start && Math.abs(x.start - e.start) < 6 * 3600000); if (m) list[i] = m; });
        cache[k] = list;
      }
    }
    return cache[k];
  }
  function festDates(ids, days) {
    const k = "f" + days, want = [].concat(ids);
    if (!cache[k]) cache[k] = P.festivals(KEY, Date.now(), Date.now() + days * DAY);
    return cache[k].filter((x) => want.includes(x.id)).map((x) => ({ y: x.y, m: x.m, d: x.d, wd: C.wd(x), fest: x.id }));
  }
  // dated occurrences of a vrat over the next `days` days
  function dates(id, days) {
    const v = BY[id]; if (!v || !v.calc) return [];
    const c = v.calc;
    if (c.ekadashi) return ekList(days);
    if (c.ts) return fromEvents(id, Date.now(), days) || C.monthly(place(), c, Date.now(), days);
    if (c.fest) { const f = festDates(c.fest, days); if (f.length) return f; }
    if (c.ekName) return ekList(days).filter((e) => { const n = ekName(e); return n && n.id === c.ekName; });
    if (c.mas !== undefined) return fromEvents(id, Date.now(), days) || C.annual(place(), c, Date.now(), days);
    if (c.weekday !== undefined) return C.weekday(place(), c.weekday, Date.now(), Math.ceil(days / 7));
    return [];
  }
  // the name shown for one occurrence (Ekadashi names, weekday pradosh, Angaraki etc.)
  function sub(id, o) {
    if (id === "ekadashi") { const n = ekName(o); return n ? Lh(`${esc(n.en)} Ekadashi`, `${esc(n.hi)} एकादशी`) : ""; }
    if (o.fest && BY[id] && BY[id].calc.fest.length > 1 && DATA.fest && DATA.fest[o.fest]) return Lh(esc(DATA.fest[o.fest].en), esc(DATA.fest[o.fest].hi));
    if (id === "pradosh") { const w = C.wd(o); return w === 1 ? Lh("Soma pradosh", "सोम प्रदोष") : w === 2 ? Lh("Bhauma pradosh", "भौम प्रदोष") : w === 6 ? Lh("Shani pradosh", "शनि प्रदोष") : ""; }
    return "";
  }

  /* ---- "Next vrats" on /vrat/ ---- */
  function nextList(box) {
    const items = [];
    DATA.list.forEach((v) => {
      if (!v.calc || v.calc.weekday !== undefined || v.calc.ekName) return;
      dates(v.id, v.group === "annual" ? 60 : 45).forEach((o) => items.push({ o, v }));
    });
    items.sort((a, b) => C.key(a.o) - C.key(b.o) || (a.v.group === "annual" ? -1 : 1));
    const seen = new Set(), rows = [];
    for (const it of items) {
      const k = it.v.id + C.key(it.o); if (seen.has(k)) continue; seen.add(k);
      rows.push(it); if (rows.length >= 10) break;
    }
    box.innerHTML = rows.length ? `<ol class="vr-next">${rows.map(({ o, v }) => {
      const s = sub(v.id, o);
      return `<li><a href="${v.href}" style="--god:${v.color}">${badge(o)}<span class="vr-nm"><b>${Lh(esc(v.en), esc(v.hi))}</b>${s ? `<small>${s}</small>` : ""}</span><span class="vr-rel">${relL(o)}</span></a></li>`;
    }).join("")}</ol>` : `<p class="small muted">${Lh("No dates found.", "कोई तिथि नहीं मिली।")}</p>`;
  }

  /* ---- a short list of the next dates of one vrat ---- */
  function shortList(el) {
    const id = el.dataset.vrDates, n = +(el.dataset.n || 3), v = BY[id]; if (!v) return;
    const days = v.group === "annual" ? 760 : v.calc && v.calc.weekday !== undefined ? 7 * n + 7 : 30 * Math.max(2, n);
    const list = dates(id, days).slice(0, n);
    if (!list.length) { el.innerHTML = v.calc && (v.calc.fest || v.calc.mas !== undefined || v.calc.ekName) ? `<p class="small muted">${Lh("No date in the next two years.", "अगले दो वर्षों में कोई तिथि नहीं।")}</p>` : ""; return; }
    if (el.dataset.full) { el.innerHTML = `<ol class="vr-dates">${list.map((o) => fullRow(id, o)).join("")}</ol>`; return; }
    el.innerHTML = `<p class="vr-when-next"><span class="vr-nx">${Lh("Next", "अगली तिथि")}</span> ${list.map((o) => { const s = sub(id, o); return `<b>${dateL(o, v.group === "annual")}</b>${s ? ` <small>(${s})</small>` : ""}`; }).join(Lh(", ", ", "))}</p>`;
  }
  // one row in the full list on a vrat's own page: date, tithi window, and for Ekadashi the name, Vaishnava day and parana
  function fullRow(id, o) {
    let h = `<li>${badge(o)}<div class="vr-dd"><b>${dateL(o, true)}</b> <span class="vr-rel">${relL(o)}</span>`;
    const s = sub(id, o);
    if (s) h += `<br><span class="vr-sub">${s}</span>`;
    if (o.start && o.end && o.n) h += `<br><small>${o.n === 15 || o.n === 30 ? "" : pakshaL(o.p) + " "}${tithiL(o.n)}${Lh(": ", ": ")}${dtL(o.start)}${Lh(" to ", " से ")}${dtL(o.end)} ${tzL()}</small>`;
    if (id === "ekadashi" && o.parana) {
      const pr = o.parana;
      h += `<br><small>${Lh("Parana (breaking the fast): ", "पारण: ")}${dateL(pr)}, `;
      const onDay = (ms) => { const l = P.local(place(), ms); return l.y === pr.y && l.m === pr.m && l.d === pr.d; };
      h += pr.to ? `${timeL(pr.from)}${Lh(" to ", " से ")}${onDay(pr.to) ? timeL(pr.to) : dtL(pr.to)}${Lh("", " तक")}${pr.to < pr.dvEnd ? Lh(" (Dvadashi lasts till ", " (द्वादशी ") + dtL(pr.dvEnd) + Lh(")", " तक है)") : ""}`
        : `${Lh("after ", "")}${timeL(pr.from)}${Lh("", " के बाद")}${Lh(" (Dvadashi ended at ", " (द्वादशी ") + dtL(pr.dvEnd) + Lh(")", " पर समाप्त)")}`;
      h += `</small>`;
      if (o.vDiff && o.vaishnava) h += `<br><small class="vr-vaish">${Lh("Vaishnava fast: ", "वैष्णव व्रत: ")}${dateL(o.vaishnava)}${Lh(" (see the rules below)", " (नीचे नियम देखें)")}</small>`;
    }
    return h + `</div></li>`;
  }

  /* ---- the 26 Ekadashis: next date of each ---- */
  function ekTable(tb) {
    const list = ekList(1500), first = {};
    list.forEach((e) => { const n = ekName(e); if (n && !first[n.id]) first[n.id] = e; });
    $$("tr[data-ek]", tb).forEach((tr) => {
      const td = $("[data-ek-next]", tr), e = first[tr.dataset.ek];
      td.innerHTML = e ? `${dateL(e, true)}${e.vDiff && e.vaishnava ? `<br><small>${Lh("Vaishnava: ", "वैष्णव: ")}${dateL(e.vaishnava)}</small>` : ""}` : Lh("not in the next four years", "अगले चार वर्षों में नहीं");
      tr.classList.toggle("vr-soon", !!e && dayDiff(e) <= 20);
    });
  }

  /* ---- today line ---- */
  function todayLine(el) {
    const n = P.now(KEY, Date.now());
    el.innerHTML = `<b>${Lh("Today", "आज")}</b> ${n.adhika ? Lh("Adhika ", "अधिक ") : ""}${Lh(P.MASA[n.masa][0], P.MASA[n.masa][1])} ${pakshaL(n.p)} ${tithiL(n.tithi)}${Lh(", until ", ", ")}${dtL(n.end)} ${tzL()}${Lh("", " तक")}`;
  }

  function fill() {
    cache = {};
    try {
      $$("[data-vr-today]").forEach(todayLine);
      $$("[data-vr-next]").forEach(nextList);
      $$("[data-vr-dates]").forEach(shortList);
      $$("[data-vr-ektable]").forEach(ekTable);
      $$("[data-vr-place-name]").forEach((el) => { el.innerHTML = Lh(esc(place().en), esc(place().hi)); });
    } catch (e) { if (G.console) console.error(e); }
  }
  $$("[data-vr-place]").forEach((sel) => {
    sel.innerHTML = Object.keys(P.PLACES).map((k) => `<option value="${k}" data-en="${esc(P.PLACES[k].en)}" data-hi="${esc(P.PLACES[k].hi)}">${esc(lang() === "hi" ? P.PLACES[k].hi : P.PLACES[k].en)}</option>`).join("");
    if (typeof KEY !== "string") sel.insertAdjacentHTML("afterbegin", `<option value="custom">${esc(KEY.en || "")}</option>`);
    sel.value = typeof KEY === "string" ? KEY : "custom";
    sel.addEventListener("change", () => { if (sel.value === "custom") return; KEY = sel.value; store.set("place", KEY); $$("[data-vr-place]").forEach((s) => { s.value = KEY; }); fill(); });
  });
  fill();
})(typeof window !== "undefined" ? window : globalThis);
