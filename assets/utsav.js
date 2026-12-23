/* Festival guide pages (/festivals/<id>/): the next date of the festival for the visitor's place and the muhurta its rule asks for.
   Dates come only from the panchang engine, by festival id (Panchang.events); the times inside the day (pradosh, madhyahna, Bhadra,
   nishita, moonrise, the tithi, nakshatra and yoga that run through it) come from Panchang.day(). Each rule is cited on the page.
   Needs astronomy.min.js, kundli.js and panchang.js before it; page data in #page-data under "utsav". */
(function (G) {
  "use strict";
  const MS = G.MS, P = G.Panchang;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const DATA = (() => { try { return JSON.parse($("#page-data").textContent).utsav; } catch (e) { return null; } })();
  if (!MS || !DATA) return;
  const { Lh, devNum, esc, store } = MS;
  const N = (n) => devNum(n);
  const DAY = 86400000, MIN = 60000, GHATI = 24 * MIN;

  /* ---------- print, and the samagri checklist (ticks kept on this device only) ---------- */
  $$("[data-ut-print]").forEach((b) => b.addEventListener("click", () => G.print()));
  const LKEY = "utsavItems";
  const ticks = () => store.json(LKEY, {});
  $$("[data-ut-item]").forEach((cb) => {
    const k = DATA.id, i = +cb.dataset.utItem, t = ticks();
    cb.checked = !!(t[k] && t[k].includes(i));
    cb.addEventListener("change", () => {
      const o = ticks(), l = new Set(o[k] || []);
      if (cb.checked) l.add(i); else l.delete(i);
      o[k] = [...l].sort((a, b) => a - b); if (!o[k].length) delete o[k];
      store.put(LKEY, o);
    });
  });
  $$("[data-ut-clear]").forEach((b) => b.addEventListener("click", () => { const o = ticks(); delete o[DATA.id]; store.put(LKEY, o); $$("[data-ut-item]").forEach((cb) => { cb.checked = false; }); }));

  /* ---------- the samagri as a list to copy or send; what is ticked is left out ---------- */
  const isHi = () => document.documentElement.getAttribute("data-lang") === "hi";
  const textOf = (el) => { const x = el && (el.querySelector(isHi() ? ".l-hi" : ".l-en") || el); return x ? x.textContent.replace(/\s+/g, " ").trim() : ""; };
  function listText() {
    const items = $$("[data-ut-item]"), left = items.filter((cb) => !cb.checked), some = left.length > 0 && left.length < items.length;
    const head = some ? (isHi() ? "अभी लाना है" : "Still to get") : (isHi() ? "पूजा सामग्री" : "What you need");
    return `${textOf($(".page-head h1"))}\n${head}:\n${(some ? left : items).map((cb) => "- " + textOf(cb.parentNode.querySelector("span"))).join("\n")}`;
  }
  const pageUrl = () => { const c = $('link[rel="canonical"]'); return c ? c.href : G.location.href; };
  const copyList = async () => { if (await MS.copyText(`${listText()}\n${pageUrl()}`)) MS.toast(Lh("List copied", "सूची कॉपी हुई")); };
  $$("[data-ut-copy]").forEach((b) => b.addEventListener("click", copyList));
  $$("[data-ut-share]").forEach((b) => b.addEventListener("click", () => (G.navigator.share ? MS.share(textOf($(".page-head h1")), listText(), pageUrl()) : copyList())));

  /* ---------- the puja one step at a time: full screen, large text, the screen kept awake (styles: dialog.paath + .ut-do) ---------- */
  function doPuja() {
    const steps = $$(".ut-steps > li");
    if (!steps.length) return;
    const n = steps.length, SKEY = "utsavStep:" + DATA.id;
    let i = 0, scale = Math.min(1.6, Math.max(0.85, +store.get("utsavScale", "1") || 1)), lock = null, closed = false;
    try { i = Math.max(0, Math.min(n - 1, +G.sessionStorage.getItem(SKEY) || 0)); } catch (e) { /* ignore */ }
    const dlg = document.createElement("dialog"); dlg.className = "paath ut-do";
    dlg.setAttribute("aria-label", isHi() ? "पूजा, एक-एक चरण" : "The puja, one step at a time");
    dlg.innerHTML = `<div class="pm"><div class="pm-bar" aria-hidden="true"><i></i></div>
      <div class="pm-top"><span class="pm-title">${Lh(esc(DATA.t.en), esc(DATA.t.hi))}</span><span><button type="button" class="tbtn" data-ut-size="-1" aria-label="${isHi() ? "छोटे अक्षर" : "Smaller text"}">${Lh("A−", "अ−")}</button><button type="button" class="tbtn" data-ut-size="1" aria-label="${isHi() ? "बड़े अक्षर" : "Larger text"}">${Lh("A+", "अ+")}</button><button type="button" class="x" data-ut-close aria-label="${isHi() ? "बन्द करें" : "Close"}">×</button></span></div>
      <div class="pm-stage" tabindex="-1"></div>
      <div class="pm-foot"><button type="button" class="btn" data-ut-prev>${Lh("Back", "पीछे")}</button><span class="pm-n" aria-live="polite"></span><button type="button" class="btn primary" data-ut-next>${Lh("Next", "आगे")}</button></div></div>`;
    document.body.appendChild(dlg);
    const stage = $(".pm-stage", dlg);
    const show = () => {
      $(".pm-bar i", dlg).style.width = (i >= n ? 100 : ((i + 1) / n) * 100) + "%";
      $("[data-ut-prev]", dlg).disabled = i === 0;
      $("[data-ut-next]", dlg).hidden = i >= n;
      if (i >= n) {
        const recite = $("#recite .pills");
        stage.innerHTML = `<div class="ut-slide ut-end"><h2>${Lh("The steps are complete", "विधि पूरी हुई")}</h2>${recite ? `<p>${Lh("To recite", "पढ़ने के लिए")}</p><div class="pills">${recite.innerHTML}</div>` : ""}<p><button type="button" class="btn" data-ut-close>${Lh("Close", "बन्द करें")}</button></p></div>`;
        $(".pm-n", dlg).innerHTML = "";
      } else {
        const body = steps[i].querySelector(":scope > div").cloneNode(true);
        // the words are open here; their link would leave the puja, so it is kept only where the words are not on this page
        body.querySelectorAll("details.ut-words").forEach((d) => { d.open = true; if (d.nextElementSibling && d.nextElementSibling.matches("a.linkbtn")) d.nextElementSibling.remove(); });
        body.querySelectorAll("a.linkbtn").forEach((a) => { a.target = "_blank"; a.rel = "noopener"; });
        stage.innerHTML = `<div class="ut-slide">${body.innerHTML}</div>`;
        $(".pm-n", dlg).innerHTML = Lh(`Step ${i + 1} of ${n}`, `चरण ${N(i + 1)} / ${N(n)}`);
      }
      stage.scrollTop = 0;
      try { G.sessionStorage.setItem(SKEY, String(i >= n ? 0 : i)); } catch (e) { /* ignore */ }
    };
    const go = (d) => { const j = Math.max(0, Math.min(n, i + d)); if (j !== i) { i = j; show(); stage.focus({ preventScroll: true }); } };
    const size = () => dlg.style.setProperty("--ut-scale", scale);
    const wake = async () => {
      try {
        if (!("wakeLock" in G.navigator) || lock || closed || document.visibilityState !== "visible") return;
        const l = await G.navigator.wakeLock.request("screen");
        if (closed) { l.release().catch(() => {}); return; }
        lock = l; l.addEventListener("release", () => { lock = null; });
      } catch (e) { /* the phone may refuse, e.g. on low battery */ }
    };
    dlg.addEventListener("click", (e) => {
      if (e.target.closest("[data-ut-close]")) return dlg.close();
      if (e.target.closest("[data-ut-prev]")) return go(-1);
      if (e.target.closest("[data-ut-next]")) return go(1);
      const z = e.target.closest("[data-ut-size]");
      if (z) { scale = Math.min(1.6, Math.max(0.85, Math.round((scale + 0.15 * +z.dataset.utSize) * 100) / 100)); store.set("utsavScale", String(scale)); size(); }
    });
    dlg.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    });
    let tx = null, ty = 0;
    stage.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener("touchend", (e) => {
      if (tx === null) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8) go(dx < 0 ? 1 : -1);
    });
    document.addEventListener("visibilitychange", wake);
    dlg.addEventListener("close", () => {
      closed = true; document.removeEventListener("visibilitychange", wake);
      if (lock) lock.release().catch(() => {});
      dlg.remove(); document.body.classList.remove("menu-open");
    });
    size(); dlg.showModal(); document.body.classList.add("menu-open"); show(); stage.focus({ preventScroll: true }); wake();
  }
  $$("[data-ut-do]").forEach((b) => b.addEventListener("click", doPuja));

  const box = $("[data-ut-when]");
  if (!box) return;
  if (!P || typeof P.events !== "function" || typeof P.day !== "function") { box.innerHTML = `<p class="small muted">${Lh("The panchang could not be loaded. Please reload the page.", "पंचांग लोड नहीं हो सका। पृष्ठ फिर से लोड करें।")}</p>`; return; }

  /* ---------- the place: the one every page uses (Panchang.savedPlace), changeable here ---------- */
  const ZONE = { "Asia/Calcutta": "delhi", "Asia/Kolkata": "delhi", "Europe/London": "london", "America/New_York": "newyork", "America/Toronto": "toronto", "Asia/Dubai": "dubai", "Asia/Singapore": "singapore", "Australia/Sydney": "sydney" };
  function placeKey() {
    const k = store.get("place", "");
    if (k && P.PLACES[k]) return k;
    let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* ignore */ }
    return ZONE[tz] && P.PLACES[ZONE[tz]] ? ZONE[tz] : "delhi";
  }
  let KEY = P.savedPlace ? P.savedPlace() : placeKey();
  const place = () => (typeof KEY === "string" ? P.PLACES[KEY] : KEY);

  /* ---------- formatting: both languages in one string, switched by CSS ---------- */
  const WD = [["Sun", "रवि"], ["Mon", "सोम"], ["Tue", "मंगल"], ["Wed", "बुध"], ["Thu", "गुरु"], ["Fri", "शुक्र"], ["Sat", "शनि"]];
  const WDL = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]];
  const MON = [["Jan", "जनवरी"], ["Feb", "फ़रवरी"], ["Mar", "मार्च"], ["Apr", "अप्रैल"], ["May", "मई"], ["Jun", "जून"], ["Jul", "जुलाई"], ["Aug", "अगस्त"], ["Sep", "सितम्बर"], ["Oct", "अक्टूबर"], ["Nov", "नवम्बर"], ["Dec", "दिसम्बर"]];
  const civil = (ms) => { const x = new Date(ms); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; };
  const key = (o) => Date.UTC(o.y, o.m - 1, o.d);
  const shift = (o, n) => civil(key(o) + n * DAY);
  const wdOf = (o) => new Date(key(o)).getUTCDay();
  const todayO = () => { const l = P.local(place(), Date.now()); return { y: l.y, m: l.m, d: l.d }; };
  const dateL = (o, long) => { const w = wdOf(o); return long ? Lh(`${WDL[w][0]}, ${o.d} ${MON[o.m - 1][0]} ${o.y}`, `${WDL[w][1]}, ${N(o.d)} ${MON[o.m - 1][1]} ${N(o.y)}`) : Lh(`${WD[w][0]} ${o.d} ${MON[o.m - 1][0]}`, `${WD[w][1]} ${N(o.d)} ${MON[o.m - 1][1]}`); };
  function timeL(ms) {
    const l = P.local(place(), ms), h12 = l.h % 12 || 12, mm = String(l.mi).padStart(2, "0");
    return Lh(`${h12}:${mm} ${l.h < 12 ? "am" : "pm"}`, `${N(String(l.h).padStart(2, "0"))}:${N(mm)}`);
  }
  // a moment with its date when it is not on the day `o`
  const atL = (ms, o) => { const l = P.local(place(), ms); return (o && l.y === o.y && l.m === o.m && l.d === o.d ? "" : Lh(`${l.d} ${MON[l.m - 1][0]}, `, `${N(l.d)} ${MON[l.m - 1][1]}, `)) + timeL(ms); };
  const sameDay = (a, b) => { const x = P.local(place(), a), y = P.local(place(), b); return x.y === y.y && x.m === y.m && x.d === y.d; };
  // a span of time; the date is shown when it is not the day o, and only once when both ends fall on the same other day
  const rangeL = (w, o) => `${atL(w[0], o)}${Lh(" to ", " से ")}${sameDay(w[0], w[1]) && !(o && atL(w[0], o) === timeL(w[0])) ? timeL(w[1]) : atL(w[1], o)}${Lh("", " तक")}`;
  const tzL = () => {
    const p = place();
    if (p.tz === "Asia/Kolkata") return Lh("IST", "भारतीय समय");
    let z = ""; try { z = new Intl.DateTimeFormat("en-US", { timeZone: p.tz, timeZoneName: "short" }).formatToParts(new Date()).find((x) => x.type === "timeZoneName").value; } catch (e) { /* ignore */ }
    return Lh(esc(z), "स्थानीय समय");
  };
  const relL = (o) => { const d = Math.round((key(o) - key(todayO())) / DAY); return d === 0 ? Lh("today", "आज") : d === 1 ? Lh("tomorrow", "कल") : d < 0 ? Lh(`${-d} days ago`, `${N(-d)} दिन पहले`) : Lh(`in ${d} days`, `${N(d)} दिन में`); };
  const tithiL = (n) => { const t = P.tithiName(n); return (n === 15 || n === 30 ? "" : n <= 15 ? Lh("Shukla ", "शुक्ल ") : Lh("Krishna ", "कृष्ण ")) + Lh(t.en, t.hi); };
  const nakL = (i) => Lh(P.NAKSHATRA[i][0], P.NAKSHATRA[i][1]);
  const badge = (o) => `<span class="ut-badge"><b>${Lh(o.d, N(o.d))}</b><span>${Lh(MON[o.m - 1][0], MON[o.m - 1][1])}</span><small>${Lh(WD[wdOf(o)][0], WD[wdOf(o)][1])}</small></span>`;

  /* ---------- windows of time ---------- */
  const cut = (a, b) => (a && b && Math.max(a[0], b[0]) < Math.min(a[1], b[1]) - MIN ? [Math.max(a[0], b[0]), Math.min(a[1], b[1])] : null);
  function minus(w, list) {
    let out = w ? [w] : [];
    for (const x of list) {
      if (!x) continue;
      const next = [];
      for (const a of out) {
        if (x[1] <= a[0] || x[0] >= a[1]) { next.push(a); continue; }
        if (x[0] > a[0] + MIN) next.push([a[0], x[0]]);
        if (x[1] < a[1] - MIN) next.push([x[1], a[1]]);
      }
      out = next;
    }
    return out;
  }
  const dayOf = (o) => { try { return P.day(KEY, o.y, o.m, o.d); } catch (e) { return null; } };
  const sunOf = (o) => P.sun(place(), o.y, o.m, o.d);
  // a part of the day by fifths of daylight (Dharmasindhu, Pariccheda 1: pratah, sangava, madhyahna, aparahna, sayahna, three muhurtas each)
  const fifth = (o, k) => { const a = sunOf(o); return a.sr && a.ss ? [a.sr + ((k - 1) * (a.ss - a.sr)) / 5, a.sr + (k * (a.ss - a.sr)) / 5] : null; };
  // every segment of a limb (tithi, nakshatra, yoga, karana) that runs through the days around o
  function segs(o, limb, test, back = 1, fwd = 1) {
    const out = [];
    for (let k = -back; k <= fwd; k++) {
      const d = dayOf(shift(o, k)); if (!d || !d[limb]) continue;
      for (const x of d[limb]) if (test(x) && !out.some((y) => Math.abs(y.start - x.start) < MIN)) out.push(x);
    }
    return out.sort((a, b) => a.start - b.start);
  }
  // the span of tithi n (1..30) nearest to the day o: the one that holds on that day, else the first found
  function tithiSpan(o, n) {
    const d = dayOf(o), l = segs(o, "tithi", (x) => x.n === n, 2, 2);
    if (!l.length) return null;
    const on = d ? l.find((x) => x.start < d.to && x.end > d.from) : null;
    const x = on || l[0];
    return [x.start, x.end];
  }
  const holdsAt = (span, t) => !!(span && t && t >= span[0] && t < span[1]);

  /* ---------- events from the engine, by id ---------- */
  let cache = {};
  function evList(ids, fromMs, toMs) {
    const k = ids.join(",") + "|" + Math.round(fromMs / DAY) + "|" + Math.round(toMs / DAY);
    if (!cache[k]) { try { cache[k] = (P.events(KEY, fromMs, toMs) || []).filter((e) => ids.includes(e.id)); } catch (e) { cache[k] = []; } }
    return cache[k];
  }
  // upcoming events with these ids (from yesterday, so a festival that began last night is still shown), sorted
  const upcoming = (ids) => { const t = key(todayO()), t0 = t - 2 * DAY; return evList(ids, t0, t0 + 402 * DAY).filter((e) => key(e) >= t); };
  const firstOf = (ids, after, within = 20) => evList(ids, key(after) - DAY, key(after) + within * DAY).find((e) => key(e) >= key(after));

  /* ---------- rows ---------- */
  const row = (label, value, cls = "") => `<div class="ut-row${cls ? " " + cls : ""}"><dt>${label}</dt><dd>${value}</dd></div>`;
  const none = (en, hi) => `<span class="ut-none">${Lh(en, hi)}</span>`;
  const list = (ws, o) => ws.map((w) => rangeL(w, o)).join(Lh("; ", "; "));
  const dl = (rows) => `<dl class="ut-mu">${rows.join("")}</dl>`;
  const soon = (en, hi) => `<p class="ut-soon">${Lh(en || "Dates coming soon: the calendar does not list this festival yet.", hi || "तिथियाँ शीघ्र: पंचांग में यह पर्व अभी नहीं जुड़ा है।")}</p>`;
  const head = (o, name) => `<div class="ut-next">${badge(o)}<div><b>${name}</b><small>${dateL(o, true)} · ${relL(o)}</small></div></div>`;
  // the engine's name for the event; a festival it does not name yet takes the site's name for that id
  const nameOf = (e) => { const n = (DATA.names || {})[e && e.id]; return e && e.en && e.en !== e.id ? Lh(esc(e.en), esc(e.hi && e.hi !== e.id ? e.hi : e.en)) : n ? Lh(esc(n.en), esc(n.hi)) : Lh(esc(DATA.t.en), esc(DATA.t.hi)); };
  // a tithi with both its dates (it runs across two days)
  const tithiRow = (span, n) => (span ? row(tithiL(n), rangeL(span, null)) : "");

  /* ---------- one calculator per guide ---------- */
  const CALC = {
    // Lakshmi puja in pradosh on Amavasya (Dharmasindhu 2, p. 77; Nirnaya Sindhu 2, p. 148-149), and the other days of Dipavali
    diwali(e) {
      const o = e, d = dayOf(o), am = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 30), pd = d && d.muhurta.pradosh, main = cut(pd, am);
      const rows = [
        tithiRow(am, 30, o),
        pd ? row(Lh("Pradosh kaal", "प्रदोष काल"), rangeL(pd, o)) : "",
        row(Lh("Lakshmi puja: pradosh while Amavasya holds", "लक्ष्मी पूजन: प्रदोष, जब तक अमावस्या रहे"), main ? rangeL(main, o) : none("Amavasya does not reach pradosh at this place; see the rule below.", "इस स्थान पर प्रदोष में अमावस्या नहीं है; नीचे का नियम देखें।"), "ut-main"),
        d && d.muhurta.nishita ? row(Lh("Nishita (the middle of the night)", "निशीथ (मध्यरात्रि)"), rangeL(d.muhurta.nishita, o) + (holdsAt(am, d.muhurta.nishita[0]) ? "" : ` <small>${Lh("(Amavasya has ended)", "(अमावस्या समाप्त)")}</small>`)) : ""
      ];
      if (G.UTSAV_CAPTURE) return dl(rows);   // the year pages take the main rows only; the lists below cost many more days
      const five = [];
      const add = (id, label, f) => { const x = firstOf([id], shift(o, id === "govardhan" || id === "bhai-dooj" ? 0 : -4), 8); five.push(row(label, x ? `${dateL(x)}${f ? " · " + f(x) : ""}` : none("date coming soon", "तिथि शीघ्र"))); };
      add("dhanteras", Lh("Dhanteras: lamp for Yama at nightfall", "धनतेरस: सन्ध्या को यम-दीप"), (x) => { const p = dayOf(x); return p && p.muhurta.pradosh ? rangeL(p.muhurta.pradosh, x) : ""; });
      add("naraka-chaturdashi", Lh("Naraka Chaturdashi: oil bath before sunrise", "नरक चतुर्दशी: सूर्योदय से पहले अभ्यंग स्नान"), (x) => { const w = moonToSunrise(x); return w ? rangeL(w, x) + ` <small>${Lh("(moonrise to sunrise)", "(चन्द्रोदय से सूर्योदय)")}</small>` : ""; });
      five.push(row(Lh("Lakshmi puja", "लक्ष्मी पूजन"), dateL(o)));
      add("govardhan", Lh("Govardhan puja, Bali pratipada", "गोवर्धन पूजा, बलि प्रतिपदा"));
      add("bhai-dooj", Lh("Bhai Dooj: afternoon", "भाई दूज: अपराह्न"), (x) => { const w = fifth(x, 4); return w ? rangeL(w, x) : ""; });
      return dl(rows) + `<h3 class="ut-h3">${Lh("The five days", "पाँच दिन")}</h3>` + dl(five);
    },
    // Madhyahna on Bhadrapada Shukla Chaturthi (Dharmasindhu 2, p. 55); no looking at the Moon; visarjan days
    ganesh(e) {
      const o = e, d = dayOf(o), ch = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 4), mid = fifth(o, 3), main = cut(mid, ch);
      const rows = [
        tithiRow(ch, 4, o),
        mid ? row(Lh("Madhyahna (the middle fifth of the day)", "मध्याह्न (दिन का मध्य पंचमांश)"), rangeL(mid, o)) : "",
        row(Lh("Sthapana and puja: madhyahna while Chaturthi holds", "स्थापना और पूजा: मध्याह्न, जब तक चतुर्थी रहे"), main ? rangeL(main, o) : mid ? rangeL(mid, o) + ` <small>${Lh("(Chaturthi does not cover all of it)", "(चतुर्थी पूरे समय नहीं)")}</small>` : "", "ut-main"),
        d && d.moonrise && d.moonset ? row(Lh("The Moon is up (do not look at it)", "चन्द्रमा आकाश में (दर्शन न करें)"), `${Lh("rises ", "उदय ")}${atL(d.moonrise, o)}, ${Lh("sets ", "अस्त ")}${atL(d.moonset, o)}`) : ""
      ];
      if (G.UTSAV_CAPTURE) return dl(rows);
      const v = firstOf(["anant-chaturdashi"], o, 15);
      const vis = [1, 2, 4, 6].map((k) => row(Lh(["", "On the next day (one and a half days)", "Third day", "", "Fifth day", "", "Seventh day"][k], ["", "अगले दिन (डेढ़ दिन)", "तीसरा दिन", "", "पाँचवाँ दिन", "", "सातवाँ दिन"][k]), dateL(shift(o, k))));
      vis.push(row(Lh("Anant Chaturdashi (the tenth day or so)", "अनन्त चतुर्दशी (प्रायः दसवाँ दिन)"), v ? dateL(v) : none("date coming soon", "तिथि शीघ्र")));
      return dl(rows) + `<h3 class="ut-h3">${Lh("Visarjan: days families commonly choose", "विसर्जन: परिवार प्रायः ये दिन चुनते हैं")}</h3>` + dl(vis);
    },
    // Ghatasthapana (Dharmasindhu 2, p. 65-66): within ten ghatikas of sunrise on Pratipada, avoiding if possible its first sixteen
    // ghatikas, Chitra and Vaidhriti; else Abhijit at midday; never in the afternoon
    navratri(e) {
      const o = e, d = dayOf(o); if (!d || !d.sunrise) return "";
      const pr = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 1), ten = [d.sunrise, d.sunrise + 10 * GHATI], w = cut(ten, pr);
      const chitra = segs(o, "nakshatra", (x) => x.i === 13).map((x) => [x.start, x.end]), vaidh = segs(o, "yoga", (x) => x.i === 26).map((x) => [x.start, x.end]);
      const first16 = pr ? [pr[0], pr[0] + 16 * GHATI] : null, best = w ? minus(w, [first16, ...chitra, ...vaidh]) : [];
      const len = d.sunset - d.sunrise, abh = cut([d.sunrise + (7 * len) / 15, d.sunrise + (8 * len) / 15], pr);
      const hit = [];
      if (w && chitra.some((x) => cut(x, w))) hit.push(Lh("Chitra nakshatra", "चित्रा नक्षत्र"));
      if (w && vaidh.some((x) => cut(x, w))) hit.push(Lh("Vaidhriti yoga", "वैधृति योग"));
      if (w && first16 && cut(first16, w)) hit.push(Lh("the first sixteen ghatikas of Pratipada", "प्रतिपदा की पहली सोलह घटी"));
      const hitL = hit.length > 1 ? hit.slice(0, -1).join(", ") + Lh(" and ", " और ") + hit[hit.length - 1] : hit.join("");
      const rows = [
        tithiRow(pr, 1, o),
        row(Lh("Ten ghatikas (4 hours) from sunrise, while Pratipada holds", "सूर्योदय से दस घटी (४ घण्टे), जब तक प्रतिपदा रहे"), w ? rangeL(w, o) : none("Pratipada does not hold in this window", "इस समय प्रतिपदा नहीं")),
        row(Lh("Ghatasthapana", "घटस्थापना"), best.length ? list(best, o) + (hit.length ? ` <small>${Lh("(the part free of ", "(")}${hitL}${Lh(")", " से मुक्त भाग)")}</small>` : "")
          : w ? rangeL(w, o) + ` <small>${Lh("(no part is free of ", "(इसका कोई भाग ")}${hitL}${Lh("; the morning time is kept)", " से मुक्त नहीं; प्रातःकाल ही रखा जाता है)")}</small>` : abh ? rangeL(abh, o) + ` <small>${Lh("(Abhijit)", "(अभिजित्)")}</small>` : "", "ut-main"),
        abh ? row(Lh("Abhijit muhurta, if the morning cannot be used", "अभिजित् मुहूर्त, यदि प्रातःकाल सम्भव न हो"), rangeL(abh, o)) : ""
      ];
      if (G.UTSAV_CAPTURE) return dl(rows);
      // the nine days: the tithi at each sunrise, and a tithi that begins and ends between two sunrises
      const FORMS = [["Shailaputri", "शैलपुत्री"], ["Brahmacharini", "ब्रह्मचारिणी"], ["Chandraghanta", "चन्द्रघण्टा"], ["Kushmanda", "कूष्माण्डा"], ["Skandamata", "स्कन्दमाता"], ["Katyayani", "कात्यायनी"], ["Kalaratri", "कालरात्रि"], ["Mahagauri", "महागौरी"], ["Siddhidatri", "सिद्धिदात्री"]];
      const days = [];
      for (let k = 0; k < 12; k++) {
        const x = shift(o, k), dx = dayOf(x); if (!dx || !dx.tithi.length) break;
        const t = dx.tithi[0].n, t2 = dx.tithi.length > 2 ? dx.tithi[1].n : null;
        if (t < 1 || t > 10) break;
        const chaitra = e.id === "chaitra-navratri";
        const f = (n) => (n >= 1 && n <= 9 ? ` <small>${Lh(FORMS[n - 1][0], FORMS[n - 1][1])}${n === 9 && chaitra ? Lh(", Ram Navami", ", रामनवमी") : ""}</small>` : n === 10 && !chaitra ? ` <small>${Lh("Vijayadashami", "विजयादशमी")}</small>` : "");
        days.push(row(dateL(x), tithiL(t) + f(t) + (t2 ? `<br><small>${Lh("and ", "और ")}${tithiL(t2)}${Lh(", which ends before the next sunrise", ", जो अगले सूर्योदय से पहले समाप्त")}</small>` : "")));
        if (t === 10 || t2 === 10) break;
      }
      return dl(rows) + `<h3 class="ut-h3">${Lh("The days and their tithis", "दिन और उनकी तिथियाँ")}</h3><p class="small muted">${Lh("The tithi at sunrise of each day. The form of Durga named for each day is popular practice.", "हर दिन सूर्योदय की तिथि। हर दिन के साथ दुर्गा का रूप लोक-प्रचलित परम्परा है।")}</p>` + dl(days);
    },
    // Nishita on Bhadrapada Krishna Ashtami; Rohini (Dharmasindhu 2, p. 51)
    janmashtami(e) {
      const o = e, d = dayOf(o), ni = d && d.muhurta.nishita, ash = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 23);
      const roh = segs(o, "nakshatra", (x) => x.i === 3).map((x) => [x.start, x.end]), mid = ni ? (ni[0] + ni[1]) / 2 : null;
      return dl([
        tithiRow(ash, 23, o),
        roh.length ? row(Lh("Rohini nakshatra", "रोहिणी नक्षत्र"), list(roh, o)) : "",
        ni ? row(Lh("Nishita puja (the eighth muhurta of the night)", "निशीथ पूजा (रात्रि का आठवाँ मुहूर्त)"), rangeL(ni, o), "ut-main") : "",
        mid ? row(Lh("At midnight", "मध्यरात्रि में"), `${holdsAt(ash, mid) ? Lh("Ashtami holds", "अष्टमी है") : Lh("Ashtami has ended", "अष्टमी समाप्त")}, ${roh.some((w) => holdsAt(w, mid)) ? Lh("Rohini holds", "रोहिणी है") : Lh("not Rohini", "रोहिणी नहीं")}`) : ""
      ]);
    },
    // Shravana Purnima free of Bhadra, in the aparahna or pradosh (Dharmasindhu 2, p. 49): on the day the Purnima holds at sunrise for
    // more than three muhurtas, the aparahna or pradosh of that day; if it holds for less, the day before, in pradosh or the aparahna,
    // in Purnima and free of Bhadra
    rakhi(e) {
      const o = e, pu = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 15);
      if (!pu) return "";
      const bh = segs(o, "karana", (x) => x.i === 6, 2, 2).map((x) => [x.start, x.end]).filter((x) => cut(x, pu));
      const days = [-1, 0, 1].map((k) => shift(o, k)).map((d) => {
        const dd = dayOf(d); if (!dd || !dd.sunrise || !dd.sunset) return null;
        if (!(pu[0] < dd.to && pu[1] > dd.from)) return null;
        const muh = (dd.sunset - dd.sunrise) / 15, udaya = holdsAt(pu, dd.sunrise) && pu[1] - dd.sunrise > 3 * muh;
        const ap = fifth(d, 4), pd = dd.muhurta.pradosh;
        return { d, udaya, A: minus(udaya ? ap : cut(ap, pu), bh), P: minus(udaya ? pd : cut(pd, pu), bh) };
      }).filter(Boolean);
      const best = days.find((x) => x.udaya && (x.A.length || x.P.length)) || days.find((x) => x.A.length || x.P.length) || null;
      const rows = [
        tithiRow(pu, 15),
        row(Lh("Bhadra (Vishti karana)", "भद्रा (विष्टि करण)"), bh.length ? list(bh, null) : none("none in this Purnima", "इस पूर्णिमा में नहीं"))
      ];
      if (best) {
        rows.push(row(Lh("Day for the rakhi", "राखी का दिन"), dateL(best.d) + (best.udaya ? ` <small>${Lh("(Purnima holds at sunrise for more than three muhurtas)", "(सूर्योदय पर पूर्णिमा तीन मुहूर्त से अधिक)")}</small>` : "")));
        rows.push(row(Lh("In the aparahna, after Bhadra", "अपराह्न में, भद्रा के बाद"), best.A.length ? list(best.A, best.d) : none("no time", "समय नहीं"), best.A.length ? "ut-main" : ""));
        rows.push(row(Lh("In pradosh, after Bhadra", "प्रदोष में, भद्रा के बाद"), best.P.length ? list(best.P, best.d) : none("no time", "समय नहीं"), best.A.length ? "" : "ut-main"));
      } else rows.push(row(Lh("Rakhi", "राखी"), none("Bhadra leaves no time in the aparahna or pradosh of these days; follow your family custom or local panchang.", "इन दिनों के अपराह्न या प्रदोष में भद्रा के कारण समय नहीं बचता; कुल-रीति या स्थानीय पंचांग देखें।"), "ut-main"));
      return dl(rows);
    },
    // Kartika Krishna Chaturthi at moonrise (Dharmasindhu 2, p. 76)
    karva(e) {
      const o = e, d = dayOf(o), ch = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 19), mr = d && d.moonrise;
      return dl([
        tithiRow(ch, 19, o),
        d && d.sunrise && mr ? row(Lh("The fast: sunrise to moonrise", "व्रत: सूर्योदय से चन्द्रोदय तक"), rangeL([d.sunrise, mr], o)) : "",
        d && d.sunset ? row(Lh("Sunset (the evening puja and katha follow)", "सूर्यास्त (फिर सन्ध्या की पूजा और कथा)"), timeL(d.sunset)) : "",
        row(Lh("Moonrise: arghya to the Moon", "चन्द्रोदय: चन्द्रमा को अर्घ्य"), mr ? atL(mr, o) + (holdsAt(ch, mr) ? "" : ` <small>${Lh("(Chaturthi has ended by then)", "(तब तक चतुर्थी समाप्त)")}</small>`) : none("the Moon does not rise this evening", "इस सन्ध्या चन्द्रोदय नहीं"), "ut-main")
      ]);
    },
    // Holika Dahan: Purnima in pradosh free of Bhadra; if Bhadra lasts past midnight, its mukha is avoided (Dharmasindhu 2, p. 94-95)
    holika(e) {
      const pair = evList(["holi"], key(e) - 3 * DAY, key(e) + 3 * DAY).filter((x) => x.start && e.start && Math.abs(x.start - e.start) < MIN).sort((a, b) => key(a) - key(b));
      const dahan = pair.length > 1 ? pair[0] : e, holi = pair.length > 1 ? pair[pair.length - 1] : shift(e, 1);
      const o = dahan, d = dayOf(o), pu = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 15);
      const bh = segs(o, "karana", (x) => x.i === 6).map((x) => [x.start, x.end]).filter((x) => cut(x, pu));
      const pd = d && d.muhurta.pradosh, free = minus(cut(pd, pu), bh), b = bh[0] || null, mid = d && d.sunset && d.nextSunrise ? (d.sunset + d.nextSunrise) / 2 : null;
      let main = "", extra = "";
      if (free.length) main = list(free, o);
      else if (b && mid && b[1] <= mid && holdsAt(pu, b[1])) main = `${Lh("after Bhadra ends at ", "भद्रा समाप्त होने के बाद, ")}${atL(b[1], o)}${Lh(", before midnight", ", मध्यरात्रि से पहले")}`;
      else if (b) {
        const q = (b[1] - b[0]) / 4, puchha = [b[0] + 3 * q - 3 * GHATI, b[0] + 3 * q], mukha = [b[0] + 3 * q, b[0] + 3 * q + 5 * GHATI], inPd = minus(cut(pd, pu), [mukha]);
        main = inPd.length ? `${list(inPd, o)} <small>${Lh("(in Bhadra, avoiding its mukha)", "(भद्रा में, भद्रा-मुख छोड़कर)")}</small>` : none("see the rule below", "नीचे का नियम देखें");
        extra = row(Lh("Bhadra puchha (allowed)", "भद्रा-पुच्छ (ग्राह्य)"), rangeL(puchha, o)) + row(Lh("Bhadra mukha (avoid)", "भद्रा-मुख (वर्जित)"), rangeL(mukha, o));
      }
      let alt = "";
      try { const f = (P.festivals(KEY, key(o) - 3 * DAY, key(o) + 5 * DAY) || []).find((x) => x.id === "holi" && x.alt); if (f) alt = row(Lh("Some panchangs", "कुछ पंचांग"), `${Lh("Holika Dahan ", "होलिका दहन ")}${dateL(f.alt.dahan)}, ${Lh("Holi ", "होली ")}${dateL(f.alt.holi)}`); } catch (er) { /* none */ }
      return head(o, Lh("Holika Dahan", "होलिका दहन")) + dl([
        tithiRow(pu, 15, o),
        row(Lh("Bhadra (Vishti karana)", "भद्रा (विष्टि करण)"), bh.length ? list(bh, o) : none("none on this day", "इस दिन नहीं")),
        pd ? row(Lh("Pradosh kaal", "प्रदोष काल"), rangeL(pd, o)) : "",
        row(Lh("Holika Dahan", "होलिका दहन"), main || none("see the rule below", "नीचे का नियम देखें"), "ut-main"),
        extra,
        row(Lh("Holi, the day of colours", "होली, रंगों का दिन"), dateL(holi)),
        alt
      ]);
    },
    // the four watches of the night and nishita (Shiva Purana, Koti Rudra Samhita 38)
    shivratri(e) {
      const o = e, d = dayOf(o), ch = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 29);
      if (!d || !d.sunset || !d.nextSunrise) return dl([tithiRow(ch, 29, o)]);
      const q = (d.nextSunrise - d.sunset) / 4, names = [["First watch", "प्रथम प्रहर"], ["Second watch", "द्वितीय प्रहर"], ["Third watch", "तृतीय प्रहर"], ["Fourth watch", "चतुर्थ प्रहर"]];
      return dl([
        tithiRow(ch, 29, o),
        ...names.map((nm, k) => row(Lh(nm[0], nm[1]), rangeL([d.sunset + k * q, d.sunset + (k + 1) * q], o))),
        d.muhurta.nishita ? row(Lh("Nishita (the eighth muhurta of the night)", "निशीथ (रात्रि का आठवाँ मुहूर्त)"), rangeL(d.muhurta.nishita, o), "ut-main") : ""
      ]);
    },
    // Thai 1: the Sun's entry into sidereal Capricorn; Bhogi the day before, Mattu and Kaanum Pongal after
    pongal(e) {
      const o = e, d = dayOf(o);
      let ms = e.ms || null;
      if (!ms && P.sankranti) { try { ms = (P.sankranti(270, key(o) - 3 * DAY, key(o) + 2 * DAY) || []).find((t) => Math.abs(t - key(o)) < 3 * DAY) || null; } catch (er) { ms = null; } }
      return dl([
        ms ? row(Lh("The Sun enters Makara (Capricorn)", "सूर्य का मकर में प्रवेश"), atL(ms, o)) : "",
        row(Lh("Bhogi", "भोगी"), dateL(shift(o, -1))),
        row(Lh("Thai Pongal", "थै पोंगल"), dateL(o) + (d && d.sunrise ? ` · ${Lh("sunrise ", "सूर्योदय ")}${timeL(d.sunrise)}` : ""), "ut-main"),
        row(Lh("Mattu Pongal", "माट्टु पोंगल"), dateL(shift(o, 1))),
        row(Lh("Kaanum Pongal", "काणुम पोंगल"), dateL(shift(o, 2)))
      ]);
    },
    // Thiruvonam (Shravana nakshatra) in Chingam
    onam(e) {
      const o = e, d = dayOf(o), on = segs(o, "nakshatra", (x) => x.i === 21).map((x) => [x.start, x.end]);
      let atham = null;
      for (let k = 12; k >= 7 && !atham; k--) { const x = shift(o, -k), dx = dayOf(x); if (dx && dx.nakshatra.length && dx.nakshatra[0].i === 12) atham = x; }
      return dl([
        atham ? row(Lh("Atham, the first of the ten days (Hasta at sunrise)", "अत्तम, दस दिनों का पहला (सूर्योदय पर हस्त)"), dateL(atham)) : "",
        on.length ? row(Lh("Thiruvonam nakshatra", "तिरुवोणम (श्रवण) नक्षत्र"), list(on, o)) : "",
        row(Lh("Thiruvonam day", "तिरुवोणम का दिन"), dateL(o) + (d && d.sunrise ? ` · ${Lh("sunrise ", "सूर्योदय ")}${timeL(d.sunrise)}` : ""), "ut-main")
      ]);
    },
    // Kartika Shukla Shashthi: arghya at sunset; Saptami: arghya at sunrise
    chhath(e) {
      const o = e, d = dayOf(o), n = shift(o, 1), dn = dayOf(n), sh = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 6);
      return dl([
        row(Lh("Nahay-khay", "नहाय-खाय"), dateL(shift(o, -2))),
        row(Lh("Kharna", "खरना"), dateL(shift(o, -1)) + (dayOf(shift(o, -1)) && dayOf(shift(o, -1)).sunset ? ` · ${Lh("sunset ", "सूर्यास्त ")}${timeL(dayOf(shift(o, -1)).sunset)}` : "")),
        tithiRow(sh, 6, o),
        d && d.sunset ? row(Lh("Evening arghya to the setting Sun", "डूबते सूर्य को सन्ध्या अर्घ्य"), `${dateL(o)} · ${Lh("sunset ", "सूर्यास्त ")}${timeL(d.sunset)}`, "ut-main") : "",
        dn && dn.sunrise ? row(Lh("Morning arghya to the rising Sun", "उगते सूर्य को प्रातः अर्घ्य"), `${dateL(n)} · ${Lh("sunrise ", "सूर्योदय ")}${timeL(dn.sunrise)}`, "ut-main") : ""
      ]);
    },
    // Chaitra Purnima: the texts read give no time; the morning is popular practice
    hanuman(e) {
      const o = e, d = dayOf(o), pu = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 15);
      const morning = d && d.sunrise && d.sunset ? cut([d.sunrise, (d.sunrise + d.sunset) / 2], pu) : null;
      return dl([
        tithiRow(pu, 15, o),
        d && d.sunrise ? row(Lh("Sunrise", "सूर्योदय"), timeL(d.sunrise)) : "",
        morning ? row(Lh("Morning puja, while Purnima holds (popular practice)", "प्रातः पूजा, जब तक पूर्णिमा रहे (लोक-प्रचलित)"), rangeL(morning, o), "ut-main") : ""
      ]);
    },
    // the Sun's entry into Makara and its holy time (Dharmasindhu 2, p. 85)
    makar(e) {
      const o = e, d = dayOf(o), ms = e.ms || null;
      if (!d || !d.sunrise || !d.sunset) return "";
      const half = (d.sunrise + d.sunset) / 2, byDay = !!ms && ms > d.sunrise && ms < d.sunset;
      let punya = null, note = "";
      if (byDay && d.sunset - ms > GHATI) punya = [ms, Math.min(d.sunset, ms + 40 * GHATI)];
      else if (byDay) { punya = [ms - 2 * GHATI, ms]; note = Lh("(the day is almost over, so just before the entry)", "(दिन लगभग बीत चुका, इसलिए संक्रान्ति से ठीक पहले)"); }
      else punya = [d.sunrise, d.sunset];
      return dl([
        ms ? row(Lh("The Sun enters Makara (Capricorn)", "सूर्य का मकर में प्रवेश"), atL(ms, o)) : "",
        row(Lh("Punya kaal, the holy time", "पुण्यकाल"), rangeL(punya, o) + (note ? ` <small>${note}</small>` : ""), "ut-main"),
        byDay ? "" : row(Lh("Holiest: the first two hours after sunrise", "विशेष पुण्य: सूर्योदय के बाद दो घण्टे"), rangeL([d.sunrise, d.sunrise + 5 * GHATI], o)),
        byDay ? "" : row(Lh("The first half of the day", "दिन का पूर्वार्ध"), rangeL([d.sunrise, half], o)),
        row(Lh("Sunrise and sunset", "सूर्योदय और सूर्यास्त"), `${timeL(d.sunrise)}, ${timeL(d.sunset)}`)
      ]);
    },
    // the Panchami of the forenoon (Dharmasindhu 2, p. 89)
    vasant(e) {
      const o = e, d = dayOf(o), pa = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 5);
      const fore = d && d.sunrise && d.sunset ? [d.sunrise, (d.sunrise + d.sunset) / 2] : null, main = cut(fore, pa);
      return dl([
        tithiRow(pa, 5, o),
        fore ? row(Lh("Forenoon (sunrise to midday)", "पूर्वाह्न (सूर्योदय से मध्याह्न)"), rangeL(fore, o)) : "",
        row(Lh("Saraswati puja: the forenoon while Panchami holds", "सरस्वती पूजा: पूर्वाह्न, जब तक पंचमी रहे"), main ? rangeL(main, o) : fore ? rangeL(fore, o) + ` <small>${Lh("(Panchami does not cover it)", "(पंचमी इस समय नहीं)")}</small>` : "", "ut-main")
      ]);
    },
    // Ashadha Purnima present at sunrise (Dharmasindhu 2, p. 43)
    guru(e) {
      const o = e, d = dayOf(o), pu = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 15);
      const morning = d && d.sunrise && d.sunset ? cut([d.sunrise, (d.sunrise + d.sunset) / 2], pu) : null;
      return dl([
        tithiRow(pu, 15, o),
        d && d.sunrise ? row(Lh("Sunrise", "सूर्योदय"), timeL(d.sunrise)) : "",
        morning ? row(Lh("Guru puja: the morning while Purnima holds (popular practice)", "गुरु पूजन: प्रातःकाल, जब तक पूर्णिमा रहे (लोक-प्रचलित)"), rangeL(morning, o), "ut-main") : ""
      ]);
    },
    // Dashami in the aparahna; Vijaya muhurta, the eleventh of the day (Dharmasindhu 2, p. 71-72)
    dussehra(e) {
      const o = e, d = dayOf(o), da = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 10), ap = fifth(o, 4), main = cut(ap, da);
      return dl([
        tithiRow(da, 10, o),
        row(Lh("Aparajita and shami puja: the aparahna while Dashami holds", "अपराजिता और शमी पूजन: अपराह्न, जब तक दशमी रहे"), main ? rangeL(main, o) : ap ? rangeL(ap, o) + ` <small>${Lh("(Dashami does not cover it)", "(दशमी इस समय नहीं)")}</small>` : "", "ut-main"),
        d && d.muhurta.vijaya ? row(Lh("Vijaya muhurta (the eleventh of the day)", "विजय मुहूर्त (दिन का ग्यारहवाँ)"), rangeL(d.muhurta.vijaya, o)) : "",
        d && d.sunset ? row(Lh("Sunset", "सूर्यास्त"), timeL(d.sunset)) : ""
      ]);
    },
    // Trayodashi: Yama's lamp at nightfall; Chaturdashi: the bath after moonrise, before sunrise (Dharmasindhu 2, p. 76-77)
    dhanteras(e) {
      const dt = e.id === "dhanteras" ? e : evList(["dhanteras"], key(e) - 4 * DAY, key(e) + DAY).filter((x) => key(x) <= key(e)).pop();
      const nc = e.id === "naraka-chaturdashi" ? e : firstOf(["naraka-chaturdashi"], e, 4);
      const rows = [];
      if (dt) {
        const d = dayOf(dt), t = dt.start && dt.end ? [dt.start, dt.end] : tithiSpan(dt, 28), pd = d && d.muhurta.pradosh;
        rows.push(row(Lh("Dhanteras", "धनतेरस"), dateL(dt, true)));
        rows.push(tithiRow(t, 28, dt));
        if (pd) rows.push(row(Lh("Lamp for Yama: nightfall (pradosh)", "यम-दीप: सन्ध्या (प्रदोष)"), rangeL(pd, dt), "ut-main"));
      }
      if (nc) {
        const d = dayOf(nc), t = nc.start && nc.end ? [nc.start, nc.end] : tithiSpan(nc, 29), w = moonToSunrise(nc), pd = d && d.muhurta.pradosh;
        rows.push(row(Lh("Naraka Chaturdashi", "नरक चतुर्दशी"), dateL(nc, true)));
        rows.push(tithiRow(t, 29, nc));
        rows.push(row(Lh("Oil bath: moonrise to sunrise", "अभ्यंग स्नान: चन्द्रोदय से सूर्योदय"), w ? rangeL(w, nc) : d && d.sunrise ? `${Lh("before sunrise, ", "सूर्योदय से पहले, ")}${timeL(d.sunrise)}` : "", "ut-main"));
        if (pd) rows.push(row(Lh("Lamps at dusk", "सन्ध्या के दीप"), rangeL(pd, nc)));
      }
      return dl(rows);
    },
    // Pratipada: ten muhurtas from sunrise keep the rites on that day (Dharmasindhu 2, p. 78)
    govardhan(e) {
      const o = e, d = dayOf(o), pr = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 1);
      const day = d && d.sunrise && d.sunset ? [d.sunrise, d.sunset] : null, main = cut(day, pr);
      const muh = day && pr ? Math.floor((pr[1] - day[0]) / ((day[1] - day[0]) / 15)) : null;
      return dl([
        tithiRow(pr, 1, o),
        day ? row(Lh("Sunrise and sunset", "सूर्योदय और सूर्यास्त"), `${timeL(day[0])}, ${timeL(day[1])}`) : "",
        muh > 0 ? row(Lh("Pratipada after sunrise", "सूर्योदय के बाद प्रतिपदा"), muh >= 15 ? Lh("the whole day", "पूरे दिन") : Lh(`${muh} muhurtas`, `${N(muh)} मुहूर्त`)) : "",
        main ? row(Lh("Bali and Govardhan puja: by day while Pratipada holds", "बलि और गोवर्धन पूजा: दिन में, जब तक प्रतिपदा रहे"), rangeL(main, o), "ut-main") : ""
      ]);
    },
    // Dvitiya in the aparahna (Dharmasindhu 2, p. 79)
    bhaidooj(e) {
      const o = e, dv = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 2), ap = fifth(o, 4), main = cut(ap, dv);
      return dl([
        tithiRow(dv, 2, o),
        row(Lh("Yama puja, tilak and meal: the aparahna while Dvitiya holds", "यम-पूजन, तिलक और भोजन: अपराह्न, जब तक द्वितीया रहे"), main ? rangeL(main, o) : ap ? rangeL(ap, o) + ` <small>${Lh("(Dvitiya does not cover it)", "(द्वितीया इस समय नहीं)")}</small>` : "", "ut-main")
      ]);
    },
    // Bhadrapada Shukla Tritiya, the later day (Dharmasindhu 2, p. 55); no hour is fixed in the texts read
    hartalika(e) {
      const o = e, d = dayOf(o), tr = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 3);
      return dl([
        tithiRow(tr, 3, o),
        d && d.sunrise ? row(Lh("Sunrise", "सूर्योदय"), timeL(d.sunrise), "ut-main") : "",
        d && d.muhurta.pradosh ? row(Lh("Pradosh, when many families do the evening puja (popular practice)", "प्रदोष, जब अनेक परिवार सन्ध्या पूजा करते हैं (लोक-प्रचलित)"), rangeL(d.muhurta.pradosh, o)) : ""
      ]);
    },
    // the two below serve the year pages: the part of the day that fixes the date (FEST in panchang.js), while the tithi holds
    ramnavami(e) {
      const o = e, na = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 9), mid = fifth(o, 3), main = cut(mid, na);
      return dl([tithiRow(na, 9, o), main || mid ? row(Lh("Madhyahna (midday)", "मध्याह्न"), rangeL(main || mid, o), "ut-main") : ""]);
    },
    akshaya(e) {
      const o = e, d = dayOf(o), tr = e.start && e.end ? [e.start, e.end] : tithiSpan(o, 3);
      const fore = d && d.sunrise && d.sunset ? [d.sunrise, (d.sunrise + d.sunset) / 2] : null, main = cut(fore, tr);
      return dl([tithiRow(tr, 3, o), main || fore ? row(Lh("Forenoon", "पूर्वाह्न"), rangeL(main || fore, o), "ut-main") : ""]);
    },
    // Ashvina Shukla Shashthi to Dashami; the sandhi of Ashtami and Navami
    durga(e) {
      let first = null;
      const start = e.id === "sharad-navratri" ? shift(e, 4) : shift(e, -1), rows = [], DAYS = { 6: ["Shashthi: bodhana", "षष्ठी: बोधन"], 7: ["Saptami: navapatrika", "सप्तमी: नवपत्रिका"], 8: ["Maha Ashtami", "महाअष्टमी"], 9: ["Maha Navami", "महानवमी"], 10: ["Vijayadashami: visarjan", "विजयादशमी: विसर्जन"] };
      let a8 = null;
      for (const n of [6, 7, 8, 9, 10]) {
        const sp = tithiSpan(shift(start, n - 5), n); if (!sp) continue;
        if (n === 8) a8 = sp;
        let day = null;
        for (let k = 0; k < 8 && !day; k++) { const x = shift(start, k), dx = dayOf(x); if (dx && dx.sunrise && holdsAt(sp, dx.sunrise)) day = x; }
        if (!day) { const l = P.local(place(), sp[0]); day = { y: l.y, m: l.m, d: l.d }; }
        if (!first) first = day;
        rows.push(row(Lh(DAYS[n][0], DAYS[n][1]), `${dateL(day)} <small>${Lh("tithi ", "तिथि ")}${rangeL(sp)}</small>`));
      }
      if (a8 && DATA.sandhi) rows.push(row(Lh("Sandhi puja: the last ghatika of Ashtami and the first of Navami", "सन्धि पूजा: अष्टमी की अन्तिम और नवमी की पहली घटी"), rangeL([a8[1] - GHATI, a8[1] + GHATI]), "ut-main"));
      return (first ? head(first, Lh(esc(DATA.t.en), esc(DATA.t.hi))) : "") + dl(rows);
    }
  };
  // Naraka Chaturdashi: the bath is best after moonrise and before sunrise (Dharmasindhu 2, p. 76-77); the Moon rises before dawn
  function moonToSunrise(o) {
    const A = G.Astronomy, s = sunOf(o); if (!A || !s.sr) return null;
    try {
      const pl = place(), l0 = P.local(pl, s.sr), mid = s.sr - (l0.h * 60 + l0.mi) * MIN;
      const r = A.SearchRiseSet(A.Body.Moon, new A.Observer(pl.lat, pl.lon, 0), +1, A.MakeTime(new Date(mid)), 1);
      const t = r ? r.date.getTime() : null;
      return t && t < s.sr ? [t, s.sr] : null;
    } catch (er) { return null; }
  }

  // pages/yearly.mjs runs this file at build time to get the same times for its city tables
  if (G.UTSAV_CAPTURE) return G.UTSAV_CAPTURE({ CALC, setPlace: (k) => { KEY = k; cache = {}; } });

  /* ---------- fill ---------- */
  function fill() {
    cache = {};
    let html = "";
    try {
      const ids = DATA.fest || [], calc = CALC[DATA.calc];
      const list0 = upcoming(ids);
      let e = list0[0];
      let fallback = false;
      if (!e && DATA.fallback) { const f = upcoming([DATA.fallback])[0]; if (f) { e = f; fallback = true; } }
      if (!e) html = soon(DATA.soon && DATA.soon.en, DATA.soon && DATA.soon.hi);
      else {
        if (DATA.calc !== "holika" && DATA.calc !== "durga") html += head(e, nameOf(e));
        if (fallback) html += `<p class="small muted">${Lh("Dates for Durga Puja itself are coming soon; the tithis below are worked out from the start of Sharad Navratri.", "दुर्गा पूजा की अपनी तिथियाँ शीघ्र; नीचे की तिथियाँ शारदीय नवरात्रि के आरम्भ से निकाली गई हैं।")}</p>`;
        html += calc ? calc(e) : "";
        // the next occurrence after this one
        const later = fallback ? [] : evList(ids, key(e) + 200 * DAY, key(e) + 420 * DAY).filter((x) => key(x) > key(e) + 20 * DAY);
        const other = ids.length > 1 ? list0.find((x) => x.id !== e.id) : null;
        const more = [];
        if (other) more.push(`${nameOf(other)}: ${dateL(other, true)}`);
        if (later[0] && (!other || later[0].id === e.id)) more.push(`${Lh("Next after that: ", "उसके बाद: ")}${dateL(later[0], true)}`);
        if (more.length) html += `<p class="ut-also">${more.join("<br>")}</p>`;
        html += `<p class="ut-tz small muted">${Lh("Times are for ", "समय ")}${Lh(esc(place().en || ""), esc(place().hi || place().en || ""))}${Lh(", in ", " के लिए, ")}${tzL()}${Lh(".", " में।")}</p>`;
      }
    } catch (er) { if (G.console) console.error(er); html = `<p class="small muted">${Lh("The dates could not be worked out. Please reload the page.", "तारीख़ें नहीं निकल सकीं। पृष्ठ फिर से लोड करें।")}</p>`; }
    box.innerHTML = html;
  }

  const sel = $("[data-ut-place]");
  if (sel) {
    const L = document.documentElement.getAttribute("data-lang") === "hi";
    sel.innerHTML = Object.keys(P.PLACES).map((k) => `<option value="${k}">${esc(L ? P.PLACES[k].hi : P.PLACES[k].en)}</option>`).join("");
    if (typeof KEY !== "string") sel.insertAdjacentHTML("afterbegin", `<option value="custom">${esc(KEY.en || "")}</option>`);
    sel.value = typeof KEY === "string" ? KEY : "custom";
    sel.addEventListener("change", () => { if (sel.value === "custom") return; KEY = sel.value; store.set("place", KEY); fill(); });
    document.addEventListener("langchange", () => { const hi = document.documentElement.getAttribute("data-lang") === "hi"; [...sel.options].forEach((op) => { if (P.PLACES[op.value]) op.textContent = hi ? P.PLACES[op.value].hi : P.PLACES[op.value].en; }); });
  }
  try { const l = P.local(place(), Date.now()), s = P.sun(place(), l.y, l.m, l.d); if (MS.sky && s.sr && s.ss) MS.sky.update(s.sr, s.ss); } catch (er) { /* ignore */ }
  fill();
})(typeof window !== "undefined" ? window : globalThis);
