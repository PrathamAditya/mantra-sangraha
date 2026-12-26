/* My Sadhana: core. The practitioner's own niyam (daily discipline), sankalp (vows) and record, kept in localStorage.
   This file is small enough to load on any page: it holds the store and its logic, the home-page widget
   (<section data-sadhana-today hidden>), the add-to-practice buttons ([data-sadhana-add]) and two listeners that log
   paath and japa done elsewhere on the site, so it counts without a tick. The /sadhana/ page itself is sadhana-page.js.

   localStorage "sadhana", schema v1. Every `t` is whole seconds since 2026-01-01 00:00 UTC. Dates are local
   "YYYY-MM-DD", the same keys as japalog: the day changes at local midnight.
   {
     v: 1,
     wiped: t,                 // when the data was last erased; a merge drops anything with t <= wiped
     items: { [id]: {          // the niyam. id = 4 base-36 chars: h4(kind:ref) for site content, random for one's own
       id, t, kind,            // "text" | "japa" | "gita" (reading plan) | "free" (one's own) | "vrat"
       ref,                    // text id = paath key ("hanuman-chalisa", "gita-2"), mantra id, "plan-18|30|700", vrat id, or ""
       sk,                     // kind shown to the reader: chalisa, aarti, mantra, gita ... (optional)
       u, en, hi,              // link and labels (one's own items: what was typed, in both)
       n,                      // daily target: text = times a day, japa = malas a day (108 each); otherwise 1
       wd,                     // weekdays, 0 = Sunday; missing or all seven = every day (vrat items ignore it)
       when,                   // "" any time, "m" morning, "d" midday, "e" evening, "n" night
       o,                      // order in the list
       on: [[from, to]],       // spans when the item was in the niyam; to is exclusive, "" while it still is
       ps                      // reading plans: the date the current reading began
     } },
     vows: { [id]: {           // sankalp
       id, t, item,            // the niyam item it is about
       kind, target,           // "days": every day for `target` days; "count": reach `target` repetitions or readings
       dur,                    // count vows: optional number of days to finish in
       start,                  // date
       st, end,                // "a" active | "d" completed | "x" closed, and the date it was completed or closed
       pz: [[from, to]],       // pauses; to is exclusive, "" while paused
       note
     } },
     days: { [date]: { [key]: [value, t] } },
                               // key = "d"+item: tick (1 done, 0 not done, -1 left to the counts)
                               //       "c"+item: count added by hand;  "v"+item: the vrat fell on that day
                               //       "p"+h4(text id): paath marked read on that day;  "j"+h4(mantra id): japa counted there
     arc: { [year]: string },  // days older than DETAIL days, one character per day of the year:
                               // "." nothing due, "0" none done, "1" under half, "2" half or more, "3" all done
     sealed: date,             // days up to and including this date live in arc, not in days
     acc: { [id]: [upTo, n, from] }   // vow / plan totals over sealed days (count, kept days or plan days read), from = start
   }
   Merge rule for account sync (merge() below; app.js needs the same function): items and vows by id, newest t wins;
   days by [date][key], newest t wins; arc character by character, the higher wins; sealed = the later date, and day
   entries up to it are dropped; acc by the later upTo; nothing with t <= the later `wiped` survives, and the arc/acc of a
   side wiped earlier are dropped. A device-local helper key "sadhana:local" holds a paath snapshot and a vrat-date cache;
   it is never synced.
   Read, never written here: `paath` {textId: total}, `japalog` {date: total}, `japadays` {date: {mantraId: count}} (the
   japa mala writes it on every bead). Japa for a mantra on a day comes from japadays; for a day japadays does not have,
   from our own "j" log, and japa nobody attributed to a mantra (japalog minus those) is shared among the day's japa items.
*/
(function (G) {
  "use strict";
  if (G.Sadhana) return;            // loaded twice (site-wide and by the page): keep the first
  const EPOCH = Date.UTC(2026, 0, 1), DETAIL = 120, DAY = 864e5;
  const GITA = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 34, 27, 20, 24, 28, 78]; // verses per chapter (src/gita.js)
  const VRAT = {
    ekadashi: ["Ekadashi", "एकादशी"], pradosh: ["Pradosh", "प्रदोष"], purnima: ["Purnima", "पूर्णिमा"], amavasya: ["Amavasya", "अमावस्या"],
    sankashti: ["Sankashti Chaturthi", "संकष्टी चतुर्थी"], "vinayaka-chaturthi": ["Vinayaka Chaturthi", "विनायक चतुर्थी"], "masik-shivratri": ["Masik Shivratri", "मासिक शिवरात्रि"],
    "somvar": ["Somvar vrat (Monday)", "सोमवार व्रत"], "mangalvar": ["Mangalvar vrat (Tuesday)", "मंगलवार व्रत"], "budhvar": ["Budhvar vrat (Wednesday)", "बुधवार व्रत"], "guruvar": ["Guruvar vrat (Thursday)", "गुरुवार व्रत"], "shukravar": ["Shukravar vrat (Friday)", "शुक्रवार व्रत"], "shanivar": ["Shanivar vrat (Saturday)", "शनिवार व्रत"], "ravivar": ["Ravivar vrat (Sunday)", "रविवार व्रत"], "navratri": ["Navratri", "नवरात्र"], "maha-shivratri": ["Mahashivratri", "महाशिवरात्रि"], "janmashtami": ["Janmashtami", "जन्माष्टमी"], "karva-chauth": ["Karva Chauth", "करवा चौथ"], "hartalika-teej": ["Hartalika Teej", "हरतालिका तीज"], "vat-savitri": ["Vat Savitri", "वट सावित्री"], "ahoi-ashtami": ["Ahoi Ashtami", "अहोई अष्टमी"], "chhath": ["Chhath", "छठ"], "nirjala-ekadashi": ["Nirjala Ekadashi", "निर्जला एकादशी"], "rishi-panchami": ["Rishi Panchami", "ऋषि पंचमी"], "solah-somvar": ["Solah Somvar", "सोलह सोमवार"], "satyanarayan": ["Satyanarayan vrat", "सत्यनारायण व्रत"]
  };
  const PLAN = { "plan-18": ["The Gita in 18 days", "१८ दिन में गीता"], "plan-30": ["The Gita in 30 days", "३० दिन में गीता"], "plan-700": ["A verse a day (700 days)", "प्रतिदिन एक श्लोक (७०० दिन)"] };

  /* ---------- small helpers ---------- */
  const nowT = () => Math.floor((Date.now() - EPOCH) / 1000);
  const pad = (n) => String(n).padStart(2, "0");
  const guide = (h) => (G.guideHref ? G.guideHref(h) : h);   // to the guide page where there is one (app.js)
  const dkey = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const today = () => dkey(new Date());
  const ymd = (k) => k.split("-").map(Number);
  const utc = (k) => { const [y, m, d] = ymd(k); return Date.UTC(y, m - 1, d); };
  const fromUtc = (ms) => { const x = new Date(ms); return x.getUTCFullYear() + "-" + pad(x.getUTCMonth() + 1) + "-" + pad(x.getUTCDate()); };
  const addDays = (k, n) => fromUtc(utc(k) + n * DAY);
  const diff = (a, b) => Math.round((utc(b) - utc(a)) / DAY);     // b - a, in days
  const wdOf = (k) => new Date(utc(k)).getUTCDay();
  const isDate = (k) => typeof k === "string" && /^\d{4}-\d\d-\d\d$/.test(k);
  const h4 = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1679616).toString(36).padStart(4, "0"); };
  const rid = () => Math.floor(Math.random() * 1679616).toString(36).padStart(4, "0");
  const num = (x, d = 0) => (typeof x === "number" && isFinite(x) ? x : d);
  // Indian digit grouping: 125000 -> "1,25,000"
  const group = (n) => { const s = String(Math.max(0, Math.round(n))); if (s.length <= 3) return s; let r = s.slice(0, -3); const p = []; while (r.length > 2) { p.unshift(r.slice(-2)); r = r.slice(0, -2); } if (r) p.unshift(r); return p.join(",") + "," + s.slice(-3); };
  const LEVELS = ".0123";

  /* ---------- the stored shape ---------- */
  function fresh() { return { v: 1, wiped: 0, items: {}, vows: {}, days: {}, arc: {}, sealed: "", acc: {} }; }
  const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  function norm(s) {
    s = obj(s); const o = fresh();
    o.wiped = num(s.wiped);
    for (const [id, it] of Object.entries(obj(s.items))) {
      if (!it || typeof it !== "object" || !/^[0-9a-z]{4}$/.test(id) || !["text", "japa", "gita", "free", "vrat"].includes(it.kind)) continue;
      const on = Array.isArray(it.on) ? it.on.filter((p) => Array.isArray(p) && isDate(p[0]) && (p[1] === "" || isDate(p[1]))) : [];
      o.items[id] = { id, t: num(it.t), kind: it.kind, ref: String(it.ref || ""), sk: String(it.sk || ""), u: String(it.u || ""),
        en: String(it.en || "").slice(0, 120), hi: String(it.hi || it.en || "").slice(0, 120), n: Math.max(1, Math.min(100000, Math.round(num(it.n, 1)))),
        wd: Array.isArray(it.wd) ? [...new Set(it.wd.filter((d) => d >= 0 && d <= 6 && d % 1 === 0))].sort() : [],
        when: ["m", "d", "e", "n"].includes(it.when) ? it.when : "", o: num(it.o), on: on.length ? on : [[today(), ""]], ps: isDate(it.ps) ? it.ps : "" };
      if (it.del) o.items[id].del = 1;
    }
    for (const [id, v] of Object.entries(obj(s.vows))) {
      if (!v || typeof v !== "object" || !/^[0-9a-z]{4,8}$/.test(id) || !["days", "count"].includes(v.kind) || !isDate(v.start)) continue;
      o.vows[id] = { id, t: num(v.t), item: String(v.item || ""), kind: v.kind, target: Math.max(1, Math.round(num(v.target, 1))), dur: Math.max(0, Math.round(num(v.dur))),
        start: v.start, st: ["a", "d", "x"].includes(v.st) ? v.st : "a", end: isDate(v.end) ? v.end : "",
        pz: Array.isArray(v.pz) ? v.pz.filter((p) => Array.isArray(p) && isDate(p[0]) && (p[1] === "" || isDate(p[1]))) : [], note: String(v.note || "").slice(0, 300) };
      if (v.del) o.vows[id].del = 1;
    }
    for (const [d, e] of Object.entries(obj(s.days))) {
      if (!isDate(d)) continue;
      const out = {};
      for (const [k, x] of Object.entries(obj(e))) if (/^[dcvpj][0-9a-z]{4}$/.test(k) && Array.isArray(x) && typeof x[0] === "number" && typeof x[1] === "number") out[k] = [x[0], x[1]];
      if (Object.keys(out).length) o.days[d] = out;
    }
    for (const [y, str] of Object.entries(obj(s.arc))) if (/^\d{4}$/.test(y) && typeof str === "string" && /^[.0-3]{366}$/.test(str)) o.arc[y] = str;
    o.sealed = isDate(s.sealed) ? s.sealed : "";
    for (const [id, a] of Object.entries(obj(s.acc))) if (Array.isArray(a) && isDate(a[0]) && typeof a[1] === "number" && isDate(a[2])) o.acc[id] = [a[0], a[1], a[2]];
    return o;
  }

  /* ---------- merge (account sync and restoring a file) ---------- */
  function merge(a, b) {
    a = norm(a); b = norm(b);
    const wiped = Math.max(a.wiped, b.wiped), out = fresh(); out.wiped = wiped;
    for (const f of ["items", "vows"]) for (const s of [a, b]) for (const [id, x] of Object.entries(s[f])) if (x.t > wiped && (!out[f][id] || x.t > out[f][id].t)) out[f][id] = x;
    for (const s of [a, b]) for (const [d, e] of Object.entries(s.days)) for (const [k, x] of Object.entries(e)) {
      if (x[1] <= wiped) continue;
      const o = out.days[d] || (out.days[d] = {});
      if (!o[k] || x[1] > o[k][1]) o[k] = x;
    }
    for (const s of [a, b].filter((x) => x.wiped === wiped)) {
      for (const [y, str] of Object.entries(s.arc)) {
        const cur = out.arc[y] || ".".repeat(366);
        out.arc[y] = [...str].map((c, i) => (LEVELS.indexOf(c) > LEVELS.indexOf(cur[i]) ? c : cur[i])).join("");
      }
      if (s.sealed > out.sealed) out.sealed = s.sealed;
      for (const [id, x] of Object.entries(s.acc)) { const o = out.acc[id]; if (!o || x[2] > o[2] || (x[2] === o[2] && (x[0] > o[0] || (x[0] === o[0] && x[1] > o[1])))) out.acc[id] = x; }
    }
    if (out.sealed) for (const d of Object.keys(out.days)) if (d <= out.sealed) delete out.days[d];
    return out;
  }

  // restoring a downloaded copy adds it to what is here. It is a deliberate act, so it also undoes an earlier erase:
  // entries from the file that are older than the erase count as made just after it (the file's own erase is ignored)
  function restore(local, file) {
    local = norm(local); const inn = norm(file), w = local.wiped;
    inn.wiped = w;
    if (w) {
      for (const f of ["items", "vows"]) for (const x of Object.values(inn[f])) if (x.t <= w) x.t = w + 1;
      for (const e of Object.values(inn.days)) for (const x of Object.values(e)) if (x[1] <= w) x[1] = w + 1;
    }
    return merge(local, inn);
  }

  /* ---------- storage ---------- */
  const ls = {
    get(k) { try { return G.localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { G.localStorage.setItem(k, v); } catch (e) { /* full or blocked */ } },
    del(k) { try { G.localStorage.removeItem(k); } catch (e) { /* ignore */ } },
    json(k, d) { try { const v = JSON.parse(G.localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  };
  const listeners = [];
  const notify = (s) => listeners.forEach((f) => { try { f(s); } catch (e) { if (G.console) console.error(e); } });
  function read() { return norm(ls.json("sadhana", null)); }
  function write(s) {
    if (G.MS && G.MS.store) G.MS.store.put("sadhana", s); else ls.set("sadhana", JSON.stringify(s));
    watched = snap(); notify(s);
  }
  // views refresh when practice is counted elsewhere (the japa mala, the reader, another tab) or a new day begins
  const WATCH = ["japadays", "japalog", "paath", "sadhana"];
  const snap = () => { const o = { day: today() }; for (const k of WATCH) o[k] = ls.get(k); return o; };
  let watched = {};
  function poll() {
    const n = snap(); if (!WATCH.concat("day").some((k) => n[k] !== watched[k])) return;
    const paathMoved = n.paath !== watched.paath || n.day !== watched.day;
    watched = n;
    if (paathMoved) { try { reconcile(); } catch (e) { /* keep going */ } }
    watched = snap(); notify(read());
  }
  const local = () => obj(ls.json("sadhana:local", {}));
  const setLocal = (o) => ls.set("sadhana:local", JSON.stringify(o));
  const ext = () => ({ japalog: obj(ls.json("japalog", {})), japadays: obj(ls.json("japadays", {})), paath: obj(ls.json("paath", {})) });

  /* ---------- day entries ---------- */
  const ent = (s, d, k) => { const e = s.days[d]; return e && e[k] ? e[k][0] : undefined; };
  function setEnt(s, d, k, v) { (s.days[d] || (s.days[d] = {}))[k] = [v, nowT()]; }

  /* ---------- the niyam ---------- */
  const live = (s) => Object.values(s.items).filter((it) => !it.del).sort((a, b) => a.o - b.o || (a.t - b.t));
  const inSpans = (sp, d) => (sp || []).some(([f, t]) => d >= f && (!t || d < t));
  const current = (it, d) => !it.del && inSpans(it.on, d || today());
  const target = (it) => (it.kind === "japa" ? it.n * 108 : it.kind === "text" ? it.n : 1);

  // reading plans: the portions, in order
  const planCache = {};
  function portions(ref) {
    if (planCache[ref]) return planCache[ref];
    let out = [];
    if (ref === "plan-18") out = GITA.map((n, i) => [i + 1, 1, n]);
    else if (ref === "plan-700") GITA.forEach((n, i) => { for (let v = 1; v <= n; v++) out.push([i + 1, v, v]); });
    else if (ref === "plan-30") {
      // 30 days that never cross a chapter: each chapter gets a day, the rest go one by one to the heaviest chapter
      const k = GITA.map(() => 1);
      for (let x = GITA.length; x < 30; x++) { let best = 0; GITA.forEach((n, i) => { if (n / k[i] > GITA[best] / k[best]) best = i; }); k[best]++; }
      GITA.forEach((n, i) => { let a = 1; for (let j = 0; j < k[i]; j++) { const b = Math.round((n * (j + 1)) / k[i]); out.push([i + 1, a, b]); a = b + 1; } });
    }
    return (planCache[ref] = out);
  }

  // per-state memo (each write makes a new state object, so the memo goes with it)
  const memo = new WeakMap();
  const M = (s) => { let m = memo.get(s); if (!m) memo.set(s, (m = { pos: {}, share: {}, sj: {} })); return m; };

  // how many plan portions were read before day d
  function planPos(s, it, d, cx) {
    const m = M(s), key = it.id + d;
    if (m.pos[key] !== undefined) return m.pos[key];
    const start = it.ps || it.on[0][0];
    if (d <= start) return (m.pos[key] = 0);
    const acc = s.acc[it.id] && s.acc[it.id][2] === start ? s.acc[it.id] : null;
    let pos = acc && acc[0] < d ? acc[1] : 0, from = acc && acc[0] < d ? addDays(acc[0], 1) : start;
    if (s.sealed && from <= s.sealed) from = addDays(s.sealed, 1) < d ? addDays(s.sealed, 1) : d;
    // walk forward, reusing any day already worked out
    for (let x = from; x < d; x = addDays(x, 1)) {
      const k2 = it.id + x; m.pos[k2] = pos;
      if (inSpans(it.on, x) && dueWd(it, x) && pos < portions(it.ref).length && planDone(s, it, x, pos)) pos++;
    }
    return (m.pos[key] = pos);
  }
  function planDone(s, it, d, pos) {
    const tk = ent(s, d, "d" + it.id);
    if (tk === 1) return true; if (tk === 0) return false;
    if (it.ref === "plan-18") return (ent(s, d, "p" + h4("gita-" + (pos + 1))) || 0) >= 1;
    return false;
  }
  const dueWd = (it, d) => !it.wd.length || it.wd.length === 7 || it.wd.includes(wdOf(d));

  // is the item part of the niyam on day d
  function due(s, it, d, cx) {
    if (it.del || !inSpans(it.on, d)) return false;
    if (it.kind === "vrat") return ent(s, d, "v" + it.id) === 1 || ent(s, d, "d" + it.id) === 1 || !!(cx && cx.vrat && d === cx.td && cx.vrat.has(it.ref));
    if (!dueWd(it, d)) return false;
    if (it.kind === "gita") { const st = it.ps || it.on[0][0]; return d >= st && planPos(s, it, d, cx) < portions(it.ref).length; }
    return true;
  }

  // japa logged on the site without a known mantra goes to the japa items of the day, in order, up to their target
  // site japa per mantra on day d: the mala's own per-day log (japadays) where it has the day, else what we logged
  function siteJapa(s, d, cx) {
    const jd = cx && cx.japadays && cx.japadays[d];
    if (jd && typeof jd === "object") { const out = {}; for (const [id, n] of Object.entries(jd)) out[h4(id)] = Math.max(0, num(n)); return out; }
    const e = s.days[d] || {}, out = {};
    for (const k in e) if (k[0] === "j") out[k.slice(1)] = Math.max(0, e[k][0]);
    return out;
  }
  function shares(s, d, cx) {
    const m = M(s);
    if (m.share[d]) return m.share[d];
    const sj = (m.sj[d] = siteJapa(s, d, cx));
    let logged = 0; for (const k in sj) logged += sj[k];
    let pool = Math.max(0, num(((cx && cx.japalog) || {})[d]) - logged);
    const items = live(s).filter((it) => it.kind === "japa" && due(s, it, d, cx)), out = {};
    for (const it of items) { const g = Math.min(pool, Math.max(0, target(it) - own(s, it, d, cx))); out[it.id] = g; pool -= g; }
    if (pool > 0 && items.length) { const v = items.find((it) => Object.values(s.vows).some((w) => !w.del && w.item === it.id && w.kind === "count" && w.st === "a")); out[(v || items[0]).id] += pool; }
    return (m.share[d] = out);
  }
  function own(s, it, d, cx) {
    const c = ent(s, d, "c" + it.id) || 0;
    if (it.kind === "text") return c + (ent(s, d, "p" + h4(it.ref)) || 0);
    if (it.kind === "japa") { if (!it.ref) return c; const m = M(s), sj = m.sj[d] || (m.sj[d] = siteJapa(s, d, cx)); return c + (sj[h4(it.ref)] || 0); }
    return c;
  }
  function count(s, it, d, cx) { return it.kind === "japa" ? own(s, it, d, cx) + (shares(s, d, cx)[it.id] || 0) : own(s, it, d, cx); }
  function done(s, it, d, cx) {
    const tk = ent(s, d, "d" + it.id);
    if (it.kind === "gita") return planDone(s, it, d, planPos(s, it, d, cx));
    if (tk === 1) return true; if (tk === 0) return false;
    if (it.kind === "text" || it.kind === "japa") return count(s, it, d, cx) >= target(it);
    return false;
  }

  // one day: what was due, what was done, and the shade
  function dayInfo(s, d, cx) {
    if (s.sealed && d <= s.sealed) { const str = s.arc[d.slice(0, 4)]; const c = str ? str[diff(d.slice(0, 4) + "-01-01", d)] : "."; return { sealed: true, level: c || ".", due: [], done: 0 }; }
    const list = live(s).filter((it) => due(s, it, d, cx)), n = list.filter((it) => done(s, it, d, cx)).length;
    const level = !list.length ? "." : n === 0 ? "0" : n === list.length ? "3" : n * 2 >= list.length ? "2" : "1";
    return { sealed: false, level, due: list, done: n };
  }

  /* ---------- sankalp ---------- */
  const paused = (v, d) => inSpans(v.pz, d);
  function vowInfo(s, v, cx) {
    const it = s.items[v.item], td = (cx && cx.td) || today();
    const last = v.st !== "a" && v.end && v.end < td ? v.end : td;
    const out = { it, begun: v.start <= td, dayNo: 0, kept: 0, n: 0, pausedDays: 0, isPaused: v.st === "a" && v.pz.some((p) => p[1] === ""), end: "", reached: false, todayN: 0 };
    if (!it) return out;
    const acc = s.acc[v.id] && s.acc[v.id][2] === v.start ? s.acc[v.id] : null;
    for (let d = v.start; d <= last; d = addDays(d, 1)) {
      if (paused(v, d)) { out.pausedDays++; continue; }
      out.dayNo++;
      if (acc && d <= acc[0]) continue;
      if (v.kind === "days") out.kept += done(s, it, d, cx) ? 1 : 0;
      else out.n += count(s, it, d, cx);
    }
    if (acc) { if (v.kind === "days") out.kept += acc[1]; else out.n += acc[1]; }
    out.todayN = count(s, it, td, cx);
    // days in a pause that runs into the future are not known yet; count the ones so far
    const perDay = target(it);
    if (v.kind === "days") {
      out.reached = out.dayNo >= v.target;
      out.end = addDays(v.start, v.target - 1 + out.pausedDays);
    } else {
      out.reached = out.n >= v.target;
      if (v.dur) out.end = addDays(v.start, v.dur - 1 + out.pausedDays);
      else if (!out.reached && perDay > 0 && (it.kind === "japa" || it.kind === "text")) {
        const rem = v.target - out.n, met = out.todayN >= perDay, from = v.start > td ? v.start : td;
        out.end = addDays(from, Math.ceil(rem / perDay) - (met && from === td ? 0 : 1));
      }
    }
    return out;
  }

  /* ---------- runs of kept days ---------- */
  function earliest(s) {
    let e = today();
    for (const it of Object.values(s.items)) for (const p of it.on) if (p[0] < e) e = p[0];
    for (const d of Object.keys(s.days)) if (d < e) e = d;
    for (const y of Object.keys(s.arc)) { const i = s.arc[y].search(/[0-3]/); if (i >= 0) { const d = addDays(y + "-01-01", i); if (d < e) e = d; } }
    const floor = addDays(today(), -366 * 3);
    return e < floor ? floor : e;
  }
  function runs(s, cx) {
    const td = (cx && cx.td) || today(), lv = {};
    let longest = 0, run = 0, keptN = 0;
    for (let d = earliest(s); d <= td; d = addDays(d, 1)) {
      const l = (lv[d] = dayInfo(s, d, cx).level);
      if (l === "3") { run++; keptN++; if (run > longest) longest = run; } else if (l !== "." && d !== td) run = 0;
    }
    // the current run: today counts once done, and an unfinished today does not break it
    let cur = 0;
    for (let d = td; lv[d] !== undefined; d = addDays(d, -1)) { const l = lv[d]; if (l === "3") cur++; else if (l === "." || d === td) continue; else break; }
    return { current: cur, longest, kept: keptN, levels: lv };
  }

  /* ---------- sealing old days into arc ---------- */
  function seal(s, cx) {
    const cut = addDays((cx && cx.td) || today(), -DETAIL);
    const first = s.sealed ? addDays(s.sealed, 1) : earliest(s);
    if (first > cut) return false;
    const vows = Object.values(s.vows).filter((v) => !v.del), plans = live(s).filter((it) => it.kind === "gita");
    // plan positions and vow totals must be worked out before the detail goes
    for (const it of plans) { const st = it.ps || it.on[0][0]; if (st <= cut) s.acc[it.id] = [cut, planPos(s, it, addDays(cut, 1), cx), st]; }
    for (const v of vows) {
      if (v.start > cut) continue;
      const acc = s.acc[v.id] && s.acc[v.id][2] === v.start ? s.acc[v.id] : null, it = s.items[v.item];
      let n = acc ? acc[1] : 0;
      if (it) for (let d = acc ? addDays(acc[0], 1) : v.start; d <= cut; d = addDays(d, 1)) {
        if (paused(v, d) || (v.st !== "a" && v.end && d > v.end)) continue;
        n += v.kind === "days" ? (done(s, it, d, cx) ? 1 : 0) : count(s, it, d, cx);
      }
      s.acc[v.id] = [cut, n, v.start];
    }
    for (let d = first; d <= cut; d = addDays(d, 1)) {
      const l = dayInfo(s, d, cx).level, y = d.slice(0, 4), i = diff(y + "-01-01", d);
      const str = s.arc[y] || ".".repeat(366);
      if (LEVELS.indexOf(l) > LEVELS.indexOf(str[i])) s.arc[y] = str.slice(0, i) + l + str.slice(i + 1); else s.arc[y] = str;
    }
    for (const d of Object.keys(s.days)) if (d <= cut) delete s.days[d];
    for (const y of Object.keys(s.arc)) if (!/[0-3]/.test(s.arc[y])) delete s.arc[y];
    s.sealed = cut;
    return true;
  }

  /* ---------- changing the store ---------- */
  function itemId(s, kind, ref) {
    if (kind === "free" || !ref) { let id; do id = rid(); while (s.items[id]); return id; }
    let id = h4(kind + ":" + ref), salt = 0;
    while (s.items[id] && (s.items[id].kind !== kind || s.items[id].ref !== ref)) id = h4(kind + ":" + ref + ":" + ++salt);
    return id;
  }
  // put an item into the niyam (or back into it). spec: { kind, ref, en, hi, u, sk, n, wd, when }
  function addItem(s, spec) {
    const td = today(), kind = spec.kind, ref = spec.ref || "";
    const id = itemId(s, kind, kind === "free" ? "" : ref);
    const old = s.items[id], maxO = live(s).reduce((m, it) => Math.max(m, it.o), 0);
    const it = old ? { ...old } : { id, kind, ref, on: [], o: maxO + 1 };
    delete it.del;
    Object.assign(it, { sk: spec.sk || it.sk || "", u: spec.u || it.u || "", en: String(spec.en || it.en || ref).slice(0, 120), hi: String(spec.hi || it.hi || spec.en || ref).slice(0, 120),
      n: Math.max(1, Math.round(num(spec.n, it.n || 1))), wd: Array.isArray(spec.wd) ? spec.wd : it.wd || [], when: spec.when !== undefined ? spec.when : it.when || "", t: nowT() });
    if (!inSpans(it.on, td)) it.on = (it.on || []).concat([[td, ""]]);
    if (kind === "gita" && (!old || !current(old, td) || spec.restart)) it.ps = td;
    s.items[id] = norm({ items: { [id]: it } }).items[id] || it;
    return s.items[id];
  }
  function removeItem(s, id) {
    const it = s.items[id]; if (!it) return;
    const td = today();
    it.on = it.on.map((p) => (p[1] === "" ? [p[0], td] : p)).filter((p) => p[1] > p[0] || p[0] < td);
    if (!it.on.length) it.del = 1;
    it.t = nowT();
  }
  function updateItem(s, id, patch) { const it = s.items[id]; if (!it) return; Object.assign(it, patch, { t: nowT() }); s.items[id] = norm({ items: { [id]: it } }).items[id] || it; }
  function tick(s, id, d, on) { setEnt(s, d || today(), "d" + id, on === null ? -1 : on ? 1 : 0); }
  function addCount(s, id, d, delta) {
    d = d || today(); const k = "c" + id;
    setEnt(s, d, k, Math.max(0, (ent(s, d, k) || 0) + delta));
    const tk = ent(s, d, "d" + id); if (tk === 0 || tk === 1) setEnt(s, d, "d" + id, -1);   // the count decides again
  }
  function addVow(s, spec) {
    let id; do id = rid(); while (s.vows[id]);
    s.vows[id] = { id, t: nowT(), item: spec.item, kind: spec.kind === "count" ? "count" : "days", target: Math.max(1, Math.round(num(spec.target, 1))), dur: Math.max(0, Math.round(num(spec.dur))),
      start: isDate(spec.start) ? spec.start : today(), st: "a", end: "", pz: [], note: String(spec.note || "").slice(0, 300) };
    return s.vows[id];
  }
  function vowAct(s, id, act, arg) {
    const v = s.vows[id]; if (!v) return; const td = today();
    if (act === "pause" && !v.pz.some((p) => p[1] === "")) v.pz.push([td, ""]);
    else if (act === "resume") v.pz = v.pz.map((p) => (p[1] === "" ? [p[0], td] : p)).filter((p) => p[1] > p[0]);
    else if (act === "done" || act === "close") { v.pz = v.pz.map((p) => (p[1] === "" ? [p[0], td] : p)).filter((p) => p[1] > p[0]); v.st = act === "done" ? "d" : "x"; v.end = td; }
    else if (act === "reopen") { v.st = "a"; v.end = ""; }
    else if (act === "note") v.note = String(arg || "").slice(0, 300);
    else if (act === "remove") { v.del = 1; }
    v.t = nowT();
  }
  function wipe() { const s = fresh(); s.wiped = nowT(); write(s); ls.del("sadhana:local"); return s; }

  /* ---------- practice done elsewhere on the site ---------- */
  // paath: the reader keeps only a running total per text, so compare with a snapshot taken earlier today
  function reconcile() {
    const s = read(), td = today(), paath = ext().paath, loc = local(), seen = obj(loc.seen);
    let changed = false;
    if (live(s).length && seen.d === td && seen.p) {
      for (const [id, n] of Object.entries(paath)) {
        const k = "p" + h4(id), logged = ent(s, td, k) || 0;
        const extra = num(n) - num(seen.p[id]) - (logged - num(obj(seen.l)[id]));
        // a few readings since the last look are readings; a big jump at once is an account sync bringing in old totals
        if (extra > 0 && extra <= 3) { setEnt(s, td, k, logged + extra); changed = true; }
      }
    }
    // seal days that are older than the detail window (at most once a day)
    if (loc.sealed !== td) { const e = ext(); if (seal(s, { td, japalog: e.japalog, japadays: e.japadays })) changed = true; loc.sealed = td; }
    if (changed) write(s);
    const l = {}; for (const id in paath) { const v = ent(s, td, "p" + h4(id)); if (v) l[id] = v; }
    loc.seen = { d: td, p: paath, l }; setLocal(loc);
  }
  function logged(prefix, ref, delta) {
    const s = read(); if (!live(s).length || !ref || !delta) return;
    const td = today(), k = prefix + h4(ref);
    setEnt(s, td, k, Math.max(0, (ent(s, td, k) || 0) + delta)); write(s);
  }
  function listen() {
    if (typeof document === "undefined") return;
    // "Mark as read" at the end of a text or Gita chapter (app.js counts it into `paath` first)
    document.addEventListener("click", (e) => {
      if (!e.target.closest || !e.target.closest('[data-r="done"]')) return;
      const rw = document.querySelector(".read-wrap"); if (rw && rw.dataset.text) setTimeout(() => logged("p", rw.dataset.text, 1), 0);
    });
    // japa beads, on /japa/ and in the japa dialog of mantra cards: app.js adds to japalog, we note which mantra it was.
    // Not needed once the mala keeps japadays itself (then this logs nothing).
    let base = { d: today(), n: num(obj(ls.json("japalog", {}))[today()]) }, dlgMantra = "";
    const jnow = () => num(obj(ls.json("japalog", {}))[today()]);
    G.addEventListener && G.addEventListener("storage", (e) => { if (e.key === "japalog") base = { d: today(), n: jnow() }; });
    document.addEventListener("click", (e) => {
      if (!e.target.closest) return;
      const open = e.target.closest('[data-act="japa"]');
      if (open) { const c = open.closest(".mcard"); if (c && c.dataset.id) dlgMantra = c.dataset.id; }
      const b = e.target.closest("[data-japa-tap], [data-japa-undo]"); if (!b) return;
      const td = today(), n = jnow(), delta = n - (base.d === td ? base.n : 0); base = { d: td, n };
      const sel = document.querySelector("main [data-japa-select]");
      const id = b.closest("#japa") ? dlgMantra : sel ? sel.value : "";
      if (delta && ls.get("japadays") === null) logged("j", id, delta);
    });
  }

  /* ---------- vrat days from the panchang engine ---------- */
  const ZONE = { "Asia/Calcutta": "delhi", "Asia/Kolkata": "delhi", "Europe/London": "london", "America/New_York": "newyork", "America/Toronto": "toronto", "Asia/Dubai": "dubai", "Asia/Singapore": "singapore", "Australia/Sydney": "sydney" };
  function placeKey() {   // a PLACES key or the custom place object (Panchang.savedPlace, shared with every page)
    const P = G.Panchang; if (P && P.savedPlace) return P.savedPlace();
    const k = ls.get("place") || "";
    if (k && P && P.PLACES[k]) return k;
    let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* ignore */ }
    return ZONE[tz] || "delhi";
  }
  // vrat (and festival) days from today for `span` days: [{ id, kind, date, en, hi, href }], or null without the engine
  function upcoming(span = 16, only) {
    const P = G.Panchang; if (!P) return null;
    const pk = placeKey(), td = today(), ck = (typeof pk === "string" ? pk : [pk.lat, pk.lon, pk.tz].join(",")) + "|" + td + "|" + span + "|" + (only ? only.join(",") : "*"), loc = local();
    if (loc.vr && loc.vr.k === ck) return loc.vr.r;
    const [y, m, d] = ymd(td), from = Date.UTC(y, m - 1, d) - 14 * 3600e3, to = Date.UTC(y, m - 1, d) + span * DAY, last = addDays(td, span - 1);
    let out = [];
    try {
      if (typeof P.events === "function") {
        out = P.events(pk, from, to).filter((e) => e.kind === "vrat" || e.kind === "festival")
          .map((e) => ({ id: e.id, kind: e.kind, date: e.y + "-" + pad(e.m) + "-" + pad(e.d), en: e.en || (VRAT[e.id] || [e.id])[0], hi: e.hi || (VRAT[e.id] || [, e.id])[1], href: guide(e.href || (e.kind === "vrat" ? "/vrat/#" + e.id : "/festivals/#" + e.id)) }));
      } else {
        for (const id of Object.keys(P.VRATA || {})) {
          if (!VRAT[id] || (only && !only.includes(id))) continue;
          for (const x of P.nextVrata(pk, id, Date.now())) out.push({ id, kind: "vrat", date: x.y + "-" + pad(x.m) + "-" + pad(x.d), en: VRAT[id][0], hi: VRAT[id][1], href: guide("/vrat/#" + id) });
        }
      }
    } catch (e) { if (G.console) console.error(e); return null; }
    out = out.filter((e) => e.date >= td && e.date <= last && (!only || only.includes(e.id))).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    loc.vr = { k: ck, r: out }; setLocal(loc);
    return out;
  }
  const whenEngine = (f, tries = 40) => { if (G.Panchang) return f(); if (tries > 0) setTimeout(() => whenEngine(f, tries - 1), 400); };
  // note on the day that a vrat in the niyam fell today, so the record knows it was due
  function markVrat(s, ids) {
    const td = today(); let ch = false;
    for (const it of live(s)) if (it.kind === "vrat" && ids.has(it.ref) && current(it, td) && ent(s, td, "v" + it.id) !== 1) { setEnt(s, td, "v" + it.id, 1); ch = true; }
    return ch;
  }

  /* ---------- text for both languages (needs app.js: MS) ---------- */
  const MSx = () => G.MS || { Lh: (a) => a, devNum: (n) => String(n), esc: (s) => String(s), T: (a) => a, lang: () => "en" };
  const Lh = (en, hi) => MSx().Lh(en, hi);
  const esc = (s) => MSx().esc(s);
  const Ng = (n) => Lh(group(n), group(n));            // Lh turns the Hindi digits into Devanagari
  const WD = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]];
  const WDS = [["Sun", "रवि"], ["Mon", "सोम"], ["Tue", "मंगल"], ["Wed", "बुध"], ["Thu", "गुरु"], ["Fri", "शुक्र"], ["Sat", "शनि"]];
  const MON = [["Jan", "जनवरी"], ["Feb", "फ़रवरी"], ["Mar", "मार्च"], ["Apr", "अप्रैल"], ["May", "मई"], ["Jun", "जून"], ["Jul", "जुलाई"], ["Aug", "अगस्त"], ["Sep", "सितम्बर"], ["Oct", "अक्टूबर"], ["Nov", "नवम्बर"], ["Dec", "दिसम्बर"]];
  const MONL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function dateL(k, opt = {}) {
    const [y, m, d] = ymd(k), w = wdOf(k), yr = opt.year || y !== +today().slice(0, 4);
    const en = `${opt.long ? WD[w][0] : WDS[w][0]} ${d} ${opt.long ? MONL[m - 1] : MON[m - 1][0]}${yr ? " " + y : ""}`;
    const hi = `${opt.long ? WD[w][1] : WDS[w][1]}, ${d} ${MON[m - 1][1]}${yr ? " " + y : ""}`;
    return Lh(en, hi);
  }
  function relDay(k) { const n = diff(today(), k); return n === 0 ? Lh("today", "आज") : n === 1 ? Lh("tomorrow", "कल") : dateL(k); }
  const WHEN = { m: ["Morning", "प्रातः"], d: ["Midday", "मध्याह्न"], e: ["Evening", "सायं"], n: ["Night", "रात्रि"], "": ["Any time", "किसी भी समय"] };
  const SK = { mantra: ["Mantra", "मन्त्र"], chalisa: ["Chalisa", "चालीसा"], aarti: ["Aarti", "आरती"], stotra: ["Stotra", "स्तोत्र"], stuti: ["Stuti", "स्तुति"], paath: ["Paath", "पाठ"], veda: ["Veda", "वेद"], bhajan: ["Bhajan", "भजन"], gita: ["Gita", "गीता"] };
  function kindL(it) {
    if (it.kind === "japa") return Lh("Japa", "जप");
    if (it.kind === "gita") return Lh("Gita reading", "गीता पाठ");
    if (it.kind === "vrat") return Lh("Vrat", "व्रत");
    if (it.kind === "free") return Lh("Your practice", "आपका नियम");
    const k = SK[it.sk]; return k ? Lh(k[0], k[1]) : Lh("Prayer", "पाठ");
  }
  const titleL = (it) => (it.kind === "free" ? `<span class="sd-own">${esc(it.en)}</span>` : Lh(esc(it.en), esc(it.hi)));
  function targetL(it) {
    if (it.kind === "japa") return Lh(`${it.n} ${it.n === 1 ? "mala" : "malas"} a day (${group(it.n * 108)})`, `दिन में ${it.n} माला (${group(it.n * 108)})`);
    if (it.kind === "text" && it.n > 1) return Lh(`${it.n} times a day`, `दिन में ${it.n} बार`);
    return "";
  }
  function daysL(it) {
    if (it.kind === "vrat") return Lh("On the vrat day", "व्रत के दिन");
    if (!it.wd.length || it.wd.length === 7) return Lh("Daily", "प्रतिदिन");
    return Lh(it.wd.map((d) => WDS[d][0]).join(", "), it.wd.map((d) => WDS[d][1]).join(", "));
  }
  function portionL(ref, i) {
    const p = portions(ref)[i]; if (!p) return "";
    const [c, a, b] = p, whole = a === 1 && b === GITA[c - 1];
    if (whole) return Lh(`Chapter ${c}`, `अध्याय ${c}`);
    if (a === b) return Lh(`Chapter ${c}, verse ${a}`, `अध्याय ${c}, श्लोक ${a}`);
    return Lh(`Chapter ${c}, verses ${a}–${b}`, `अध्याय ${c}, श्लोक ${a}–${b}`);
  }
  const portionUrl = (ref, i) => { const p = portions(ref)[i]; return p ? `/gita/${p[0]}/${p[1] > 1 ? "#v" + p[1] : ""}` : "/gita/"; };

  const ordHi = (n) => ({ 1: "पहला", 2: "दूसरा", 3: "तीसरा", 4: "चौथा", 6: "छठा" }[n] || n + "वाँ");
  // a vow in one line: "Day 12 of 40 · kept on 11 days" / "38,400 of 1,25,000"
  function vowLine(s, v, cx) {
    const x = vowInfo(s, v, cx);
    if (!x.it) return { x, text: Lh("The practice for this sankalp was removed from the niyam.", "इस संकल्प का नियम हटा दिया गया है।"), pct: 0 };
    if (v.st === "d") return { x, text: Lh("Completed on ", "पूर्ण हुआ: ") + dateL(v.end), pct: 100 };
    if (v.st === "x") return { x, text: Lh("Closed on ", "समाप्त किया: ") + dateL(v.end), pct: 0 };
    if (!x.begun) return { x, text: Lh("Begins ", "आरम्भ: ") + relDay(v.start), pct: 0 };
    let text, pct;
    if (v.kind === "days") {
      const dn = Math.min(x.dayNo, v.target);
      text = x.reached && x.dayNo > v.target ? Lh(`The ${v.target} days are over · kept on ${x.kept} days`, `${v.target} दिन पूरे हुए · ${x.kept} दिन नियम पूरा हुआ`)
        : Lh(`Day ${dn} of ${v.target} · kept on ${x.kept} ${x.kept === 1 ? "day" : "days"}`, `${v.target} दिनों में से ${ordHi(dn)} दिन · ${x.kept} दिन नियम पूरा हुआ`);
      pct = Math.min(100, (dn / v.target) * 100);
    } else {
      text = Lh(`${group(x.n)} of ${group(v.target)}`, `${group(v.target)} में से ${group(x.n)}`);
      pct = Math.min(100, (x.n / v.target) * 100);
    }
    if (x.isPaused) { const p = v.pz.find((q) => q[1] === ""); text += " · " + Lh("paused since ", "रुका हुआ, ") + dateL(p[0]); }
    return { x, text, pct };
  }
  function vowTitle(s, v) {
    const it = s.items[v.item], name = it ? titleL(it) : Lh("Sankalp", "संकल्प");
    if (v.kind === "days") {
      const per = it && it.kind === "text" && it.n > 1 ? Lh(`, ${it.n} times a day`, `, दिन में ${it.n} बार`) : it && it.kind === "japa" ? Lh(`, ${it.n} ${it.n === 1 ? "mala" : "malas"} a day`, `, दिन में ${it.n} माला`) : "";
      return name + per + Lh(` for ${v.target} days`, `, ${v.target} दिन`);
    }
    const unit = it && it.kind === "japa" ? Lh(" japa", " जप") : Lh(" readings", " पाठ");
    return name + Lh(": ", ": ") + Ng(v.target) + unit + (v.dur ? Lh(` in ${v.dur} days`, `, ${v.dur} दिन में`) : "");
  }

  /* ---------- japa items open the mala ---------- */
  const japaUrl = (it) => (it.ref ? `/japa/?m=${encodeURIComponent(it.ref)}&target=${it.n}` : "/japa/");
  function openJapa(e) {
    const a = e.target.closest && e.target.closest("a[data-sd-japa]"); if (!a) return;
    const id = a.dataset.sdJapa, n = +a.dataset.sdTarget || 1;
    if (id && G.Mala && typeof G.Mala.open === "function") { e.preventDefault(); try { G.Mala.open({ id, target: n }); } catch (er) { location.href = a.href; } }
  }
  const japaLink = (it, label) => `<a class="sd-open" href="${japaUrl(it)}"${it.ref ? ` data-sd-japa="${esc(it.ref)}" data-sd-target="${it.n}"` : ""}>${label}</a>`;

  /* ---------- the home widget ---------- */
  function ctxNow(vr) { const e = ext(); return { td: today(), japalog: e.japalog, japadays: e.japadays, vrat: vr || null }; }

  // The seven-day mark. A day is marked only from records that carry a date: our own days (a tick that is done,
  // a count, a paath or japa logged there), the japa log and the mala's per-day log. `paath` is a running total
  // per text with no date, so it cannot mark a day; a vrat entry says the vrat fell, not that it was kept.
  function practiced(s, d, cx) {
    const e = s.days[d] || {};
    for (const k in e) {
      const v = e[k][0];
      if (k[0] === "v") continue;
      if (k[0] === "d" ? v === 1 : v > 0) return true;
    }
    const jl = (cx && cx.japalog) || {}, jd = (cx && cx.japadays) || {};
    if (num(jl[d]) > 0) return true;
    if (jd[d] && typeof jd[d] === "object") for (const id in jd[d]) if (num(jd[d][id]) > 0) return true;
    return false;
  }
  // A plain row of the last seven days (today last): no streak number, and a missed day is only left unmarked.
  // Hidden when "weekmark" is "off"; the way back is on /sadhana/ (Record).
  function weekHTML(s, cx, onlyIfAny) {
    if (ls.get("weekmark") === "off") return "";
    const td = cx.td, days = [];
    for (let i = 6; i >= 0; i--) days.push(addDays(td, -i));
    const on = days.map((d) => practiced(s, d, cx));
    if (onlyIfAny && !on.some(Boolean)) return "";
    const marks = days.map((d, i) => {
      const w = wdOf(d), isTd = d === td;
      const en = `${WD[w][0]}${isTd ? ", today" : ""}, ${on[i] ? "marked" : "not marked"}`;
      const hi = `${WD[w][1]}${isTd ? ", आज" : ""}, ${on[i] ? "चिह्न है" : "चिह्न नहीं"}`;
      return `<li class="sd-week-d${on[i] ? " is-on" : ""}${isTd ? " is-today" : ""}"><span class="sd-week-m" aria-hidden="true"></span><span class="vh">${Lh(en, hi)}</span></li>`;
    }).join("");
    return `<div class="sd-week"><div class="sd-week-top"><span class="sd-week-l">${Lh("Last seven days", "पिछले सात दिन")}</span><button type="button" class="sd-week-hide" data-sdw-weekhide aria-label="${esc(MSx().T("Hide the seven-day mark", "सात दिन का चिह्न छिपाएँ"))}">${Lh("Hide", "छिपाएँ")}</button></div><ul class="sd-week-row">${marks}</ul></div>`;
  }

  // The line that says the day's niyam is complete carries the footer's lamp. It is lit (a short animation, see
  // assets/css/ui.css) only when the day goes from incomplete to complete while the page is open.
  function doneLine(box, cls, all, text) {
    if (box._all === false && all) box._lit = Date.now();
    box._all = all;
    if (!all) return `<p class="${cls}">${text}</p>`;
    const lamp = document.querySelector(".foot-diya .diya");
    return `<p class="${cls} sd-done">${lamp ? `<span class="sd-lamp${Date.now() - box._lit < 1500 ? " is-new" : ""}">${lamp.outerHTML}</span>` : ""}<span>${text}</span></p>`;
  }

  function mountToday(el) {
    if (!el || typeof document === "undefined") return;
    let vr = null;
    const paint = () => {
      const s = read(), cx = ctxNow(vr), td = cx.td, items = live(s).filter((it) => current(it, td));
      // on Today the visitor's own niyam takes the place of the day's paath; with none kept, the widget stays away
      const quiet = el.hasAttribute("data-quiet");
      if (quiet) document.documentElement.classList.toggle("has-niyam", items.length > 0);
      if (!items.length && quiet) { el.hidden = true; el.innerHTML = ""; return; }
      if (!items.length) {
        el.innerHTML = `<div class="sd-w sd-w-empty"><h2 class="sd-w-h">${Lh("Your practice today", "आज की साधना")}</h2>
          <p>${Lh("Keep your daily niyam here: the prayers, japa and reading you do each day, ticked off as you go. It stays in this browser.", "अपना नित्य नियम यहाँ रखें: रोज़ के पाठ, जप और स्वाध्याय; जो हो जाए उस पर टिक लगाएँ। यह इसी ब्राउज़र में रहता है।")}
          <a class="linkbtn" href="/sadhana/#sd-niyam">${Lh("Set up your niyam", "अपना नियम बनाएँ")}</a></p>${weekHTML(s, cx, true)}</div>`;
        el.hidden = false; return;
      }
      const list = items.filter((it) => due(s, it, td, cx)), n = list.filter((it) => done(s, it, td, cx)).length;
      const rows = list.map((it) => {
        const ok = done(s, it, td, cx), c = count(s, it, td, cx), tg = target(it);
        const prog = (it.kind === "text" && tg > 1) || it.kind === "japa" ? `<small>${Ng(c)} / ${Ng(tg)}</small>` : it.kind === "gita" ? `<small>${portionL(it.ref, planPos(s, it, td, cx))}</small>` : "";
        const go = it.kind === "japa" ? japaLink(it, Lh("Count", "गिनें")) : it.u && it.kind !== "free" ? `<a class="sd-open" href="${esc(it.kind === "gita" ? portionUrl(it.ref, planPos(s, it, td, cx)) : guide(it.u))}">${it.kind === "vrat" ? Lh("About", "विवरण") : Lh("Read", "पढ़ें")}</a>` : "";
        return `<li class="sd-w-row${ok ? " is-done" : ""}"><input type="checkbox" id="sdw-${it.id}" data-sdw-tick="${it.id}"${ok ? " checked" : ""}><label for="sdw-${it.id}">${titleL(it)}${prog}</label>${go}</li>`;
      }).join("");
      const vows = Object.values(s.vows).filter((v) => !v.del && v.st === "a" && s.items[v.item]).slice(0, 2)
        .map((v) => `<p class="sd-w-vow"><b>${Lh("Sankalp", "संकल्प")}</b> ${vowTitle(s, v)}: ${vowLine(s, v, cx).text}</p>`).join("");
      const next = vr && vr.list && vr.list.find((e) => e.kind === "vrat");
      el.innerHTML = `<div class="sd-w"><div class="sd-w-top"><h2 class="sd-w-h">${Lh("Your practice today", "आज की साधना")}</h2><a class="sd-w-more" href="/sadhana/">${Lh("My Sadhana", "मेरी साधना")}</a></div>
        ${list.length ? `${doneLine(el, "sd-w-sum", n === list.length, n === list.length ? Lh("All of today’s niyam is done.", "आज का पूरा नियम हो गया।") : Lh(`${n} of ${list.length} done`, `${list.length} में से ${n} पूरे`))}<ul class="sd-w-list">${rows}</ul>` : `<p class="sd-w-sum">${Lh("Nothing in your niyam is due today.", "आज के लिए नियम में कुछ नहीं है।")}</p>`}
        ${vows}${next ? `<p class="sd-w-vrat"><a href="${next.href}">${Lh(esc(next.en), esc(next.hi))}</a> ${relDay(next.date)}</p>` : ""}${weekHTML(s, cx)}</div>`;
      el.hidden = false;
    };
    el.addEventListener("change", (e) => {
      const c = e.target.closest("[data-sdw-tick]"); if (!c) return;
      const s = read(), id = c.dataset.sdwTick; tick(s, id, today(), c.checked); write(s);
    });
    el.addEventListener("click", (e) => {
      if (!e.target.closest || !e.target.closest("[data-sdw-weekhide]")) return;
      ls.set("weekmark", "off"); paint();
    });
    paint();
    listeners.push(paint);
    if (typeof document !== "undefined") document.addEventListener("langchange", paint);
    // vrat days, once the panchang engine is on the page (the home page loads it for its own calendar)
    const s0 = read(), vids = live(s0).filter((it) => it.kind === "vrat" && current(it)).map((it) => it.ref);
    if (vids.length) whenEngine(() => setTimeout(() => {
      const list = upcoming(16, vids); if (!list) return;
      const set = new Set(list.filter((e) => e.date === today()).map((e) => e.id));
      vr = { list }; vr.has = (id) => set.has(id);
      const s = read(); if (markVrat(s, set)) write(s); else paint();
    }, 50));
  }

  /* ---------- add-to-practice buttons ---------- */
  let indexP = null;
  const loadIndex = () => indexP || (indexP = fetch("/assets/search.json").then((r) => r.json()).catch(() => []));
  function specOf(raw) {
    let o; try { o = typeof raw === "string" ? JSON.parse(raw) : raw; } catch (e) { return null; }
    if (!o || !o.kind) return null;
    if (o.select && typeof document !== "undefined") { const el = document.querySelector(o.select); if (el) o = { ...o, id: el.value }; }
    const id = String(o.id || "");
    if (o.kind === "text" && /^gita-([1-9]|1[0-8])$/.test(id)) return { kind: "text", ref: id, u: "/gita/" + id.slice(5) + "/", sk: "gita", en: o.en, hi: o.hi, n: o.n };
    if (o.kind === "text") return { kind: "text", ref: id, u: "/read/" + id + "/", en: o.en, hi: o.hi, n: o.n };
    if (o.kind === "mantra") return { kind: "japa", ref: id, u: "/mantra/#" + id, sk: "mantra", en: o.en, hi: o.hi, n: o.n };
    if (o.kind === "vrat" && VRAT[id]) return { kind: "vrat", ref: id, u: "/vrat/#" + id, en: VRAT[id][0] + " vrat", hi: VRAT[id][1] + " व्रत" };
    if (o.kind === "gita") {
      if (PLAN[id]) return { kind: "gita", ref: id, u: "/gita/", sk: "gita", en: PLAN[id][0], hi: PLAN[id][1] };
      const c = +String(id).replace(/^gita-/, ""); if (c >= 1 && c <= 18) return { kind: "text", ref: "gita-" + c, u: "/gita/" + c + "/", sk: "gita", en: o.en, hi: o.hi };
    }
    return null;
  }
  const findItem = (s, spec) => live(s).find((it) => it.kind === spec.kind && it.ref === spec.ref && current(it));
  async function add(raw) {
    const spec = specOf(raw); if (!spec || !spec.ref) return null;
    if (!spec.en && (spec.kind === "text" || spec.kind === "japa")) {
      const rows = await loadIndex(), r = rows.find((x) => x.u === spec.u);
      if (r) { spec.en = r.en; spec.hi = r.hi; spec.sk = spec.sk || r.k; } else spec.en = spec.ref;
    }
    const s = read(), it = addItem(s, spec); write(s);
    return it;
  }
  function paintAdd(b) {
    const spec = specOf(b.dataset.sadhanaAdd), on = !!(spec && findItem(read(), spec));
    b.setAttribute("aria-pressed", String(on)); b.classList.toggle("sd-in", on);
    if (b.dataset.sdLabel !== "own") b.innerHTML = on ? Lh("In my sadhana", "मेरी साधना में है") : Lh("Add to my sadhana", "मेरी साधना में जोड़ें");
  }
  const addBtns = () => (typeof document === "undefined" ? [] : [...document.querySelectorAll("[data-sadhana-add]")]);
  function bindAdd() {
    if (typeof document === "undefined") return;
    const all = addBtns;
    all().forEach((b) => {
      if (b.textContent.trim() && !b.dataset.sdLabel) b.dataset.sdLabel = "own";
      if (b.tagName !== "BUTTON") { b.setAttribute("role", "button"); if (!b.hasAttribute("tabindex")) b.tabIndex = 0; }
      paintAdd(b);
    });
    const go = async (b) => {
      const spec = specOf(b.dataset.sadhanaAdd); if (!spec) return;
      if (findItem(read(), spec)) { location.href = "/sadhana/#sd-niyam"; return; }
      const it = await add(b.dataset.sadhanaAdd);
      if (it && G.MS) G.MS.toast(MSx().T("Added to My Sadhana. Set the days and time there.", "मेरी साधना में जोड़ा गया। दिन और समय वहाँ चुनें।"));
      all().forEach(paintAdd);
    };
    document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-sadhana-add]"); if (b) { e.preventDefault(); go(b); } });
    document.addEventListener("keydown", (e) => { const b = e.target.closest && e.target.closest("[data-sadhana-add]"); if (b && b.tagName !== "BUTTON" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); go(b); } });
    document.addEventListener("langchange", () => all().forEach(paintAdd));
    document.addEventListener("change", (e) => { if (e.target.tagName === "SELECT") all().forEach(paintAdd); });   // {"select": ...} buttons
    listeners.push(() => all().forEach(paintAdd));
  }

  /* ---------- start ---------- */
  const api = {
    // for other pages
    add, mountToday, doneLine, read, merge, onChange: (f) => listeners.push(f), upcoming, paint: () => addBtns().forEach(paintAdd),
    // for the /sadhana/ page and tests
    _: { EPOCH, DETAIL, GITA, VRAT, PLAN, WHEN, WD, WDS, MON, MONL, nowT, today, dkey, addDays, diff, wdOf, ymd, h4, group, fresh, norm, merge, restore, write, wipe, ls, ext,
      live, current, due, done, count, own, target, shares, dayInfo, vowInfo, runs, seal, portions, planPos, addItem, removeItem, updateItem, tick, addCount, addVow, vowAct,
      ent, setEnt, reconcile, placeKey, japaUrl, japaLink, siteJapa, poll, whenEngine, markVrat, specOf, findItem, loadIndex, practiced, weekHTML,
      ordHi, Lh, Ng, esc, dateL, relDay, kindL, titleL, targetL, daysL, portionL, portionUrl, vowLine, vowTitle, ctxNow }
  };
  G.Sadhana = api;
  if (typeof document !== "undefined" && G.MS) {
    try { reconcile(); } catch (e) { if (G.console) console.error(e); }
    watched = snap();
    setInterval(() => { if (document.visibilityState === "visible") poll(); }, 2000);
    document.addEventListener("visibilitychange", poll);
    G.addEventListener("storage", (e) => { if (!e.key || WATCH.includes(e.key)) poll(); });
    document.addEventListener("click", openJapa);
    listen();
    bindAdd();
    document.querySelectorAll("[data-sadhana-today]").forEach(mountToday);
  }
})(typeof window !== "undefined" ? window : globalThis);
