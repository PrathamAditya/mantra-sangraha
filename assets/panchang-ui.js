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
  let KEY = placeKey();
  const place = () => P.PLACES[KEY];

  /* ---------- formatting (both languages in one string, switched by CSS) ---------- */
  const dateEn = (d) => `${WD[d.wd][0]} ${d.d} ${MON[d.m - 1][0]}`, dateHi = (d) => `${WD[d.wd][1]} ${N(d.d)} ${MON[d.m - 1][1]}`;
  const wdOf = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const D = (y, m, d) => ({ y, m, d, wd: wdOf(y, m, d) });
  const dateL = (d) => { d = d.wd === undefined ? D(d.y, d.m, d.d) : d; return Lh(dateEn(d), dateHi(d)); };
  function timeL(ms) {
    const l = P.local(place(), ms), h12 = l.h % 12 || 12, mm = String(l.mi).padStart(2, "0");
    return Lh(`${h12}:${mm} ${l.h < 12 ? "am" : "pm"}`, `${N(String(l.h).padStart(2, "0"))}:${N(mm)}`);
  }
  const dtL = (ms) => { const l = P.local(place(), ms); return Lh(`${l.d} ${MON[l.m - 1][0]}, `, `${N(l.d)} ${MON[l.m - 1][1]}, `) + timeL(ms); };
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
        const badge = document.createElement("div"); badge.className = "fdate";
        badge.innerHTML = `<b>${Lh(e.d, N(e.d))}</b><span>${Lh(MON[e.m - 1][0], MON[e.m - 1][1])}</span><small>${Lh(WD[date.wd][0], WD[date.wd][1])}</small>`;
        a.prepend(badge);
        const calc = document.createElement("p"); calc.className = "fcalc";
        let h = "";
        if (e.monthSpan) h = `${Lh("The month runs from ", "यह मास ")}${dateL(D(e.y, e.m, e.d))}${Lh(" to ", " से ")}${dateL(D(e.end.y, e.end.m, e.end.d))}${Lh(". Mondays fall within it.", " तक चलता है। सोमवार इसी में पड़ते हैं।")}`;
        else if (e.sankranti) h = `${Lh("The Sun enters Capricorn on ", "सूर्य का मकर में प्रवेश: ")}${dtL(e.ms)} ${tzL()}${Lh(". If this is after sunset, the festival moves to the next day.", "। यदि यह सूर्यास्त के बाद हो, तो पर्व अगले दिन होता है।")}`;
        else {
          h = `${masaL(e.masa)} ${pakshaL(e.p)} ${tithiL(e.p === "S" ? e.t : 15 + e.t)}${Lh(", from ", ", ")}${dtL(e.start)}${Lh(" to ", " से ")}${dtL(e.endMs)} ${tzL()}`;
          if (e.dahan) h += `<br>${Lh("Holika Dahan the evening before, ", "होलिका दहन एक दिन पहले, ")}${dateL(e.dahan)}${Lh(".", "।")}`;
          if (e.alt) h += `<br>${Lh("Bhadra lasts past midnight, so some panchangs give Holika Dahan on ", "भद्रा मध्यरात्रि के बाद तक रहती है, इसलिए कुछ पंचांगों में होलिका दहन ")}${dateL(e.alt.dahan)}${Lh(" and Holi on ", " को और होली ")}${dateL(e.alt.holi)}${Lh(".", " को है।")}`;
        }
        calc.innerHTML = h;
        const w = $(".when", a); w.hidden = true; w.after(calc);
        const s = $(".soon", a);
        if (s && dd >= 0 && dd <= 30) { s.hidden = false; s.innerHTML = dd === 0 ? Lh("today", "आज") : dd === 1 ? Lh("tomorrow", "कल") : Lh(`in ${dd} days`, `${N(dd)} दिन में`); a.classList.add("is-soon"); }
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
      sel.value = KEY;
      sel.addEventListener("change", () => { KEY = sel.value; store.set("place", KEY); fill(); monthly(); });
    }
    fill();
    monthly();
    // monthly vratas
    function monthly() {
      $$("[data-vrata]").forEach((row) => {
        let v = $(".vnext", row); if (!v) { v = document.createElement("span"); v.className = "vnext"; row.appendChild(v); }
        const next = P.nextVrata(KEY, row.dataset.vrata, Date.now());
        v.innerHTML = next.length ? `${Lh("Next: ", "अगली: ")}${next.map((x) => dateL(D(x.y, x.m, x.d))).join(Lh(", ", ", "))}` : "";
      });
    }
    document.addEventListener("langchange", () => { if (now) now.innerHTML = `<b>${Lh("Today", "आज")}</b> ${todayLine()}`; });
  }

  /* ---------- home ---------- */
  function home() {
    const box = $("#fest-next"); if (!box) return;
    const data = (() => { try { return JSON.parse($("#page-data").textContent).fest; } catch (e) { return null; } })();
    if (!data) return;
    const by = {}; data.forEach((f) => { by[f.id] = f; });
    const list = upcoming().filter((e) => by[e.id]).slice(0, 5);
    if (list.length) box.innerHTML = list.map((e) => {
      const f = by[e.id], dd = daysFromNow(e.y, e.m, e.d), d = D(e.y, e.m, e.d);
      const when = dd === 0 ? Lh("today", "आज") : dd === 1 ? Lh("tomorrow", "कल") : dateL(d);
      return `<a class="fest-row" href="/festivals/#${f.id}" style="--god:${f.color}"><b>${Lh(esc(f.en), esc(f.hi))}</b><span>${when}</span></a>`;
    }).join("");
    const tm = $(".today-main h2");
    if (tm && !$(".ptoday")) { const p = document.createElement("p"); p.className = "ptoday"; p.innerHTML = todayLine(); tm.after(p); }
  }

  const page = $("[data-panchang]");
  if (page) {
    try { if (page.dataset.panchang === "festivals") festivalsPage(page); else home(); }
    catch (e) { if (window.console) console.error(e); }
  }
})();
