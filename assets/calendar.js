/* The Hindu calendar pages: /calendar/ (this year), /calendar/<year>/ (the year at a glance, by Hindu month, festivals by month) and
   /calendar/<year>/<month>/ (a wall-calendar month). Three parts:
   - CalData.month(P, place, y, m): one month of data from window.Panchang (assets/panchang.js);
   - CalView: HTML from that data (both languages at once, switched by CSS, as everywhere on the site);
   - the page controller (browser only): reckoning (localStorage "calendarMode": purnimanta | amanta | tamil | malayalam | bengali |
     odia), the year view (Gregorian months or Hindu months), today, and a repaint for the visitor's place when it is not New Delhi.
   pages/calendar.mjs runs CalData and CalView in Node at build time, so the static pages and the repaint come from the same code. */
(function (G) {
  "use strict";
  const DAY = 864e5, SYS = ["tamil", "malayalam", "bengali", "odia"];
  const MODES = ["purnimanta", "amanta"].concat(SYS);
  const MON = [["January", "जनवरी"], ["February", "फ़रवरी"], ["March", "मार्च"], ["April", "अप्रैल"], ["May", "मई"], ["June", "जून"], ["July", "जुलाई"], ["August", "अगस्त"],
    ["September", "सितम्बर"], ["October", "अक्टूबर"], ["November", "नवम्बर"], ["December", "दिसम्बर"]];
  const WD = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]];
  const WDS = [["Sun", "रवि"], ["Mon", "सोम"], ["Tue", "मंगल"], ["Wed", "बुध"], ["Thu", "गुरु"], ["Fri", "शुक्र"], ["Sat", "शनि"]];
  const WD1 = [["S", "र"], ["M", "सो"], ["T", "मं"], ["W", "बु"], ["T", "गु"], ["F", "शु"], ["S", "श"]];
  const SYS_NAME = { tamil: ["Tamil", "तमिल"], malayalam: ["Malayalam", "मलयालम"], bengali: ["Bengali", "बांग्ला"], odia: ["Odia", "ओड़िया"] };
  const DIG = "०१२३४५६७८९";
  const devNum = (s) => String(s).replace(/\d/g, (d) => DIG[d]);
  // as L() in build.mjs and Lh() in app.js: digits in the Hindi half become Devanagari (not inside tags, not stuck to Latin letters)
  const hiDigits = (s) => String(s).replace(/(<[^>]*>)|(?<![A-Za-z\d])\d+/g, (m, tag) => tag || m.replace(/\d/g, (d) => DIG[d]));
  const Lh = (en, hi) => `<span class="l-en">${en}</span><span class="l-hi" lang="hi">${hiDigits(hi)}</span>`;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
  const dkey = (y, m, d) => Date.UTC(y, m - 1, d);

  /* ======================================================================================================================
     Data
     ====================================================================================================================== */
  const code = (x) => (x ? x.i + (x.adhika ? 12 : 0) : -1);
  // kind of an observance for colour and filtering: f festival, a annual vrat, v monthly vrat, e Ekadashi, p Purnima/Amavasya entries,
  // s sankranti
  const kindOf = (e) => (e.kind === "festival" ? (e.vrat ? "a" : "f") : e.id === "ekadashi" ? "e" : e.kind === "sankranti" ? "s" : e.id === "purnima" || e.id === "amavasya" ? "p" : "v");
  // what the year's list holds: festivals, annual vrats, Ekadashis, Purnima and Amavasya (the sunrise day), sankrantis
  const yearFilter = (e) => (e.k === "f" || e.k === "a" || e.k === "e" || e.k === "s" || (e.k === "p" && !e.fast && !e.darsha));
  function monthData(P, place, y, m) {
    const pl = typeof place === "string" ? Object.assign({ key: place }, P.PLACES[place]) : place;
    const days = P.month(pl, y, m), nd = days.length;
    const from = P._.localMidnight(pl, y, m, 1), to = P._.localMidnight(pl, y, m, nd) + DAY;
    const reg = {};
    for (const s of SYS) reg[s] = P.solarMonths(pl, from - DAY, to, s);
    const mins = (ms) => { if (!ms) return null; const l = P.local(pl, ms); return l.h * 60 + l.mi; };
    const out = days.map((x) => {
      const k = dkey(y, m, x.d), r = {};
      for (const s of SYS) {
        let cur = null;
        for (const M of reg[s]) if (dkey(M.start.y, M.start.m, M.start.d) <= k) cur = M;
        r[s] = cur ? [cur.i, Math.round((k - dkey(cur.start.y, cur.start.m, cur.start.d)) / DAY) + 1, cur.year] : null;
      }
      const ev = x.events.map((e) => {
        const o = { id: e.id, k: kindOf(e), en: e.en, hi: e.hi, h: e.href || "" };
        if (e.fast) o.fast = 1; if (e.darsha) o.darsha = 1; if (e.vaishnava) o.vai = 1; if (e.spanPart) o.sp = e.spanPart;
        return o;
      });
      return { d: x.d, wd: x.wd, sr: mins(x.sunrise), ss: mins(x.sunset), t: x.tithi.n, sk: x.skip ? x.skip.n : 0, mp: code(x.masa), ma: code(x.amanta), r, ev };
    });
    const a = P.samvat(from + DAY / 2), b = P.samvat(to - DAY / 2);
    return { y, m, days: out, sv: [a.vikram, b.vikram, a.shaka, b.shaka], tz: pl.tz, place: { key: pl.key || "", en: pl.en || "", hi: pl.hi || pl.en || "" } };
  }
  // the names CalView needs, from the engine (kept with the cached data, so a cached build needs no astronomy)
  const namesOf = (P) => ({ masa: P.MASA.map((x) => [x[0], x[1]]), tithi: P.TITHI.map((x) => [x[0], x[1]]),
    solar: Object.fromEntries(SYS.map((s) => [s, { names: P.SOLAR[s].names, era: P.SOLAR[s].era }])) });

  /* ======================================================================================================================
     View
     ====================================================================================================================== */
  const masaL = (c, N) => (c < 0 ? "" : (c >= 12 ? Lh("Adhika ", "अधिक ") : "") + Lh(N.masa[c % 12][0], N.masa[c % 12][1]));
  const tithiShort = (n) => (n === 15 ? Lh("Purnima", "पूर्णिमा") : n === 30 ? Lh("Amavasya", "अमावस्या") : Lh(`${n <= 15 ? "Shukla" : "Krishna"} ${n <= 15 ? n : n - 15}`, `${n <= 15 ? "शुक्ल" : "कृष्ण"} ${n <= 15 ? n : n - 15}`));
  const tithiName = (n, N) => { const k = n <= 15 ? n : n - 15; return k === 15 ? (n === 15 ? Lh("Purnima", "पूर्णिमा") : Lh("Amavasya", "अमावस्या")) : Lh(N.tithi[k - 1][0], N.tithi[k - 1][1]); };
  const solarL = (s, i, N) => Lh(esc(N.solar[s].names[i][0]), esc(N.solar[s].names[i][1]));
  const timeL = (min) => { if (min == null) return Lh("none", "नहीं"); const h = Math.floor(min / 60), mi = pad(min % 60); return Lh(`${h % 12 || 12}:${mi}${h < 12 ? " am" : " pm"}`, `${pad(h)}:${mi}`); };
  const dateL = (y, m, d, wd) => Lh(`${d} ${MON[m - 1][0].slice(0, 3)}, ${WDS[wd][0]}`, `${d} ${MON[m - 1][1]}, ${WDS[wd][1]}`);
  const url = { month: (y, m) => `/calendar/${y}/${pad(m)}/`, year: (y) => `/calendar/${y}/` };
  const isFull = (x) => x.ev.some((e) => e.id === "purnima" && !e.fast), isNew = (x) => x.ev.some((e) => e.id === "amavasya" && !e.darsha);
  // observances shown in a day: not the Purnima/Amavasya entry when the tithi at sunrise already says so
  const shown = (x) => x.ev.filter((e) => !((x.t === 15 && e.id === "purnima" && !e.fast) || (x.t === 30 && e.id === "amavasya" && !e.darsha)));
  const evLink = (e) => { const t = Lh(esc(e.en), esc(e.hi)); return e.h ? `<a href="${esc(e.h)}">${t}</a>` : t; };

  // the Hindu months a Gregorian month spans, per reckoning (one span per mode; CSS shows the chosen one)
  function spansHead(D, N) {
    const uniq = (f) => { const o = []; for (const x of D.days) { const c = f(x); if (c != null && !o.includes(c)) o.push(c); } return o; };
    const lunar = (f) => uniq(f).filter((c) => c >= 0).map((c) => masaL(c, N)).join(" – ");
    const sol = (s) => { const o = []; for (const x of D.days) { const r = x.r[s]; if (r && !o.some((q) => q[0] === r[0])) o.push(r); }
      const yrs = [...new Set(o.map((q) => q[2]))], era = N.solar[s].era;
      return o.map((q) => solarL(s, q[0], N)).join(" – ") + ", " + Lh(esc(era[0]) + " ", esc(era[1]) + " ") + yrs.map((v) => Lh(v, v)).join("–"); };
    return `<span class="cl-only cl-only-purnimanta">${lunar((x) => x.mp)} <small>${Lh("(purnimanta)", "(पूर्णिमान्त)")}</small></span>`
      + `<span class="cl-only cl-only-amanta">${lunar((x) => x.ma)} <small>${Lh("(amanta)", "(अमान्त)")}</small></span>`
      + SYS.map((s) => `<span class="cl-only cl-only-${s}">${sol(s)} <small>(${Lh(SYS_NAME[s][0], SYS_NAME[s][1])})</small></span>`).join("");
  }
  const samvatL = (D) => { const [v1, v2, s1, s2] = D.sv, r = (a, b) => (a === b ? `${a}` : `${a}–${b}`); return Lh(`Vikram Samvat ${r(v1, v2)} · Shaka ${r(s1, s2)}`, `विक्रम संवत् ${r(v1, v2)} · शक ${r(s1, s2)}`); };

  /* ---------- a wall-calendar month ---------- */
  function monthGrid(D, N) {
    const first = new Date(dkey(D.y, D.m, 1)).getUTCDay();
    let cells = "", prevP = null, prevA = null;
    for (let i = 0; i < first; i++) cells += `<td class="cl-x" aria-hidden="true"></td>`;
    D.days.forEach((x, i) => {
      const k = x.t > 15, newP = i === 0 || x.mp !== prevP, newA = i === 0 || x.ma !== prevA; prevP = x.mp; prevA = x.ma;
      const ev = shown(x), more = ev.length > 4 ? `<li class="cl-more">${Lh(`+${ev.length - 4} more`, `+${ev.length - 4} और`)}</li>` : "";
      const moon = isFull(x) ? `<span class="cl-moon full" title="Purnima"></span>` : isNew(x) ? `<span class="cl-moon new" title="Amavasya"></span>` : "";
      const reg = SYS.map((s) => (x.r[s] ? `<span class="cl-only cl-only-${s} cl-rg${x.r[s][1] === 1 ? " cl-rg1" : ""}">${solarL(s, x.r[s][0], N)} ${Lh(x.r[s][1], x.r[s][1])}</span>` : "")).join("");
      cells += `<td class="cl-c${k ? " cl-k" : ""}${x.wd === 0 ? " cl-su" : ""}" id="d${x.d}" data-d="${ymd(D.y, D.m, x.d)}"><div class="cl-in">`
        + `<a class="cl-dn" href="/panchang/?d=${ymd(D.y, D.m, x.d)}" aria-label="${x.d} ${devNum(x.d)} ${MON[D.m - 1][0]} ${D.y}, panchang">${Lh(x.d, x.d)}</a><span class="cl-wd">${Lh(WDS[x.wd][0], WDS[x.wd][1])}</span>${moon}`
        + `<span class="cl-tt">${tithiShort(x.t)}${x.sk ? ` <span class="cl-sk">+ ${tithiShort(x.sk)}</span>` : ""}</span>`
        + (newP && x.mp >= 0 ? `<span class="cl-only cl-only-purnimanta cl-mt">${masaL(x.mp, N)}</span>` : "")
        + (newA && x.ma >= 0 ? `<span class="cl-only cl-only-amanta cl-mt">${masaL(x.ma, N)}</span>` : "") + reg
        + (ev.length ? `<ul class="cl-ev">${ev.slice(0, 4).map((e) => `<li class="cl-e-${e.k}">${evLink(e)}</li>`).join("")}${more}</ul>` : "")
        + `<span class="cl-sun">${timeL(x.sr)} · ${timeL(x.ss)}</span></div></td>`;
      if ((first + i) % 7 === 6 && i < D.days.length - 1) cells += "</tr><tr>";
    });
    const tail = (7 - ((first + D.days.length) % 7)) % 7;
    for (let i = 0; i < tail; i++) cells += `<td class="cl-x" aria-hidden="true"></td>`;
    return `<table class="cl-grid"><caption class="cl-cap">${Lh("Each day shows the tithi at sunrise, the observances, and sunrise and sunset. Krishna paksha days are shaded. The date opens that day's full panchang.",
      "हर दिन में सूर्योदय के समय की तिथि, व्रत-पर्व, और सूर्योदय व सूर्यास्त। कृष्ण पक्ष के दिन गहरे हैं। तारीख़ पर उस दिन का पूरा पंचांग खुलता है।")}</caption>`
      + `<thead><tr>${WDS.map((w) => `<th scope="col">${Lh(w[0], w[1])}</th>`).join("")}</tr></thead><tbody><tr>${cells}</tr></tbody></table>`;
  }

  /* ---------- the month's observances as a list (grouping keys for the year list are in data-g*) ---------- */
  function listItems(D, filter) {
    let s = "";
    for (const x of D.days) for (const e of x.ev) {
      if (filter && !filter(e, x)) continue;
      const g = `data-g-purnimanta="${x.mp}" data-g-amanta="${x.ma}"` + SYS.map((y) => ` data-g-${y}="${x.r[y] ? x.r[y][0] + "|" + x.r[y][2] : ""}"`).join("");
      s += `<li class="cl-e-${e.k}" data-k="${ymd(D.y, D.m, x.d)}" ${g}><span class="cl-ld">${dateL(D.y, D.m, x.d, x.wd)}</span> ${evLink(e)}</li>`;
    }
    return s;
  }
  const monthList = (D) => `<ul class="cl-list">${listItems(D)}</ul>`;

  /* ---------- the year at a glance: twelve small months ---------- */
  function miniMonth(D, N) {
    const first = new Date(dkey(D.y, D.m, 1)).getUTCDay();
    let cells = "";
    for (let i = 0; i < first; i++) cells += `<td></td>`;
    D.days.forEach((x, i) => {
      const f = x.ev.some((e) => e.k === "f" || e.k === "a"), e = x.ev.some((q) => q.k === "e");
      const cls = ["cl-m", x.t > 15 ? "cl-k" : "", x.wd === 0 ? "cl-su" : "", isFull(x) ? "cl-full" : "", isNew(x) ? "cl-new" : "", f ? "cl-hf" : "", e ? "cl-he" : ""].filter(Boolean).join(" ");
      // compact: the numbers are CSS counters, drawn in Latin or Devanagari digits for the language and the reckoning (assets/css/calendar.css):
      // e the date, t the tithi (none on Purnima and Amavasya: cl-nt), ta/ma/be/od the day of the Tamil, Malayalam, Bengali, Odia month;
      // r1-<sys> marks day 1 of a solar month
      const AB = { tamil: "ta", malayalam: "ma", bengali: "be", odia: "od" };
      let cr = `e ${x.d}` + (x.t === 15 || x.t === 30 ? "" : ` t ${x.t <= 15 ? x.t : x.t - 15}`), r1 = x.t === 15 || x.t === 30 ? " cl-nt" : "";
      for (const s of SYS) if (x.r[s]) { cr += ` ${AB[s]} ${x.r[s][1]}`; if (x.r[s][1] === 1) r1 += " r1-" + AB[s]; }
      cells += `<td class="${cls}${r1}" style="counter-reset:${cr}"><a href="${url.month(D.y, D.m)}#d${x.d}" aria-label="${x.d} ${MON[D.m - 1][0]} ${D.y}"><b></b><i></i></a></td>`;
      if ((first + i) % 7 === 6 && i < D.days.length - 1) cells += "</tr><tr>";
    });
    const fest = [];
    for (const x of D.days) for (const e of x.ev) if ((e.k === "f" || e.k === "a") && e.sp !== "end") fest.push(`<li><b>${Lh(x.d, x.d)}</b> ${evLink(e)}</li>`);
    return `<section class="cl-mini"><h3><a href="${url.month(D.y, D.m)}">${Lh(MON[D.m - 1][0], MON[D.m - 1][1])}</a></h3><p class="cl-mini-h">${spansHead(D, N)}</p>`
      + `<table><thead><tr>${WD1.map((w) => `<th scope="col">${Lh(w[0], w[1])}</th>`).join("")}</tr></thead><tbody><tr>${cells}</tr></tbody></table>`
      + (fest.length ? `<ul class="cl-mini-f">${fest.join("")}</ul>` : "") + `</section>`;
  }

  /* ---------- the year by Hindu month: one row per paksha, one column per tithi ---------- */
  function lunarYear(Ds, N, rk) {
    // runs of (month, paksha) in date order; a tithi is listed on the civil day it holds at sunrise, a skipped tithi on the day it falls in
    const runs = [];
    for (const D of Ds) for (const x of D.days) {
      const c = rk === "amanta" ? x.ma : x.mp, p = x.t > 15 ? "K" : "S", last = runs[runs.length - 1];
      let run = last && last.c === c && last.p === p ? last : null;
      if (!run) { run = { c, p, t: {} }; runs.push(run); }
      const put = (n) => { const k = n > 15 ? n - 15 : n; (run.t[k] = run.t[k] || []).push({ y: D.y, m: D.m, d: x.d, f: x.ev.some((e) => e.k === "f" || e.k === "a"), e: x.ev.some((e) => e.k === "e") }); };
      put(x.t); if (x.sk) put(x.sk);
      run.ev = (run.ev || []).concat(x.ev.filter((e) => e.k === "f" || e.k === "a" || e.k === "e").map((e) => ({ e, y: D.y, m: D.m, d: x.d, wd: x.wd })));
    }
    // a month is its runs with the same name in a row (purnimanta: Krishna then Shukla; amanta: Shukla then Krishna)
    const months = [];
    for (const r of runs) { const last = months[months.length - 1]; if (last && last.c === r.c && !last.p[r.p]) { last.p[r.p] = r; last.ev = last.ev.concat(r.ev || []); } else months.push({ c: r.c, p: { [r.p]: r }, ev: (r.ev || []).slice() }); }
    const order = rk === "amanta" ? ["S", "K"] : ["K", "S"];
    const cell = (q) => (q ? q.map((z) => `<a class="${z.f ? "cl-hf" : z.e ? "cl-he" : ""}" href="${url.month(z.y, z.m)}#d${z.d}" aria-label="${z.d} ${MON[z.m - 1][0]} ${z.y}">${Lh(`${z.d} ${MON[z.m - 1][0].slice(0, 3)}`, `${z.d} ${MON[z.m - 1][1]}`)}</a>`).join("") : "");
    const head = `<tr><th scope="col"></th>${Array.from({ length: 15 }, (_, i) => `<th scope="col">${i === 14 ? Lh("15", "१५") : Lh(i + 1, i + 1)}</th>`).join("")}</tr>`;
    return months.filter((M) => M.c >= 0).map((M) => {
      const rows = order.filter((p) => M.p[p]).map((p) => `<tr><th scope="row">${p === "S" ? Lh("Shukla", "शुक्ल") : Lh("Krishna", "कृष्ण")}</th>${Array.from({ length: 15 }, (_, i) => `<td>${cell(M.p[p].t[i + 1])}</td>`).join("")}</tr>`).join("");
      const ev = M.ev.length ? `<ul class="cl-lunar-ev">${M.ev.map((z) => `<li class="cl-e-${z.e.k}"><span class="cl-ld">${dateL(z.y, z.m, z.d, z.wd)}</span> ${evLink(z.e)}</li>`).join("")}</ul>` : "";
      const part = !M.p.S || !M.p.K ? ` <small>${Lh("(part in this year)", "(इस वर्ष में आंशिक)")}</small>` : "";
      return `<section class="cl-lunar-m"><h3>${masaL(M.c, N)}${part}</h3><div class="cl-scroll"><table class="cl-lunar-t"><thead>${head}</thead><tbody>${rows}</tbody></table></div>${ev}</section>`;
    }).join("");
  }

  G.CalData = { month: monthData, names: namesOf, SYS, MODES };
  G.CalView = { yearFilter, monthGrid, monthList, listItems, miniMonth, lunarYear, spansHead, samvatL, masaL, tithiName, Lh, devNum, MON, WD, WDS, SYS_NAME, url, ymd };
  if (typeof document === "undefined") return;

  /* ======================================================================================================================
     The page (browser)
     ====================================================================================================================== */
  const root = document.querySelector("[data-cl]");
  if (!root) return;
  const MS = G.MS, store = MS && MS.store;
  const get = (k, d) => { try { return store ? store.get(k, d) : localStorage.getItem(k) || d; } catch (e) { return d; } };
  const set = (k, v) => { try { if (store) store.set(k, v); else localStorage.setItem(k, v); } catch (e) { /* no storage */ } };
  const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const kind = root.dataset.cl, Y = +root.dataset.y, M0 = +root.dataset.m || 0;

  /* ---------- reckoning and view ---------- */
  let mode = get("calendarMode", "purnimanta"); if (!MODES.includes(mode)) mode = "purnimanta";
  // ?mode=tamil (search entries link to a reckoning) is taken and remembered
  try { const q = new URLSearchParams(location.search).get("mode"); if (q && MODES.includes(q)) { mode = q; set("calendarMode", q); } } catch (e) { /* ignore */ }
  function names() { return G.Panchang ? CalData.names(G.Panchang) : null; }
  function regroup() {
    // the year's list, grouped by the month of the chosen reckoning
    const ul = $("[data-cl-ylist]"); if (!ul) return;
    const N = names(); if (!N) return;
    const items = $$("li[data-k]", ul).sort((a, b) => (a.dataset.k < b.dataset.k ? -1 : a.dataset.k > b.dataset.k ? 1 : 0));
    let html = "", cur = null;
    for (const li of items) {
      const g = li.getAttribute("data-g-" + mode) || "";
      if (g !== cur) {
        cur = g;
        let h = "";
        if (mode === "purnimanta" || mode === "amanta") h = g === "" || +g < 0 ? "" : masaL(+g, N);
        else if (g) { const [i, yr] = g.split("|").map(Number), era = N.solar[mode].era; h = `${solarL(mode, i, N)} <small>${Lh(esc(era[0]) + " " + yr, esc(era[1]) + " " + yr)}</small>`; }
        html += `<li class="cl-gh"><h3>${h}</h3></li>`;
      }
      html += li.outerHTML;
    }
    ul.innerHTML = html;
  }
  function applyMode() {
    root.dataset.mode = mode;
    $$("[data-cl-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.clMode === mode)));
    const cur = $("[data-cl-cur]"), on = $(`[data-cl-mode="${mode}"]`); if (cur && on) cur.innerHTML = on.innerHTML;
    regroup();
  }
  // the year page opens on January: one button to the month we are in
  { const b = $("[data-cl-now]"), t = new Date(), m = t.getMonth(), l = b && t.getFullYear() === Y && $$(".cl-monthlinks a")[m]; if (l) { b.href = l.getAttribute("href"); b.innerHTML = l.innerHTML; b.hidden = false; } }
  $$("[data-cl-mode]").forEach((b) => b.addEventListener("click", () => { mode = b.dataset.clMode; set("calendarMode", mode); applyMode(); }));
  let view = location.hash === "#hindu-months" ? "lunar" : location.hash === "#months" ? "glance" : get("calendarView", "glance");
  function applyView() {
    if (kind !== "year") return;
    root.dataset.view = view;
    $$("[data-cl-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.clView === view)));
  }
  $$("[data-cl-view]").forEach((b) => b.addEventListener("click", () => { view = b.dataset.clView; set("calendarView", view); applyView(); try { history.replaceState(null, "", view === "lunar" ? "#hindu-months" : "#months"); } catch (e) { /* ignore */ } }));
  $$("[data-cl-print]").forEach((b) => b.addEventListener("click", () => G.print()));
  applyMode(); applyView();

  /* ---------- the year by Hindu month: worked out in the browser when first shown ---------- */
  let yearDs = null, yearPl = "delhi", lunarDone = false, busy = false;
  function yearData(cb) {
    if (yearDs) { cb(yearDs); return; }
    if (busy || !G.Panchang || !G.Panchang.month) return;
    busy = true;
    const Ds = [], P0 = G.Panchang;
    let m = 1;
    const pl0 = yearPl, step = () => { if (pl0 !== yearPl) return; Ds.push(CalData.month(P0, pl0, Y, m)); if (++m <= 12) { setTimeout(step, 0); return; } busy = false; yearDs = Ds; cb(Ds); };
    step();
  }
  function ensureLunar() {
    if (kind !== "year" || view !== "lunar" || lunarDone) return;
    const lp = $("[data-cl-lunar-purnimanta]"), la = $("[data-cl-lunar-amanta]");
    if (!lp || !la || !G.Panchang) return;
    if (!yearDs) lp.innerHTML = la.innerHTML = `<p class="muted">${Lh("Working out the Hindu months…", "हिन्दू मास निकाले जा रहे हैं…")}</p>`;
    yearData((Ds) => { const N0 = CalData.names(G.Panchang); lp.innerHTML = lunarYear(Ds, N0, "purnimanta"); la.innerHTML = lunarYear(Ds, N0, "amanta"); lunarDone = true; markToday(yearPl); });
  }
  $$("[data-cl-view]").forEach((b) => b.addEventListener("click", ensureLunar));

  /* ---------- today ---------- */
  function markToday(pl) {
    $$(".cl-today").forEach((x) => x.classList.remove("cl-today"));
    let t; try { const l = G.Panchang.local(typeof pl === "string" ? G.Panchang.PLACES[pl] : pl, Date.now()); t = ymd(l.y, l.m, l.d); } catch (e) { const n = new Date(); t = ymd(n.getFullYear(), n.getMonth() + 1, n.getDate()); }
    $$(`[data-d="${t}"]`).forEach((x) => x.classList.add("cl-today"));
    // the small months of a year page: the cell whose link is that day's
    const [ty, tm, td] = t.split("-").map(Number);
    if (kind === "year" && ty === Y) { const a = $(`[data-cl-mini="${tm}"] a[href$="#d${td}"]`); if (a) a.parentElement.classList.add("cl-today"); }
  }

  /* ---------- the visitor's place ---------- */
  const P = G.Panchang;
  if (!P || !P.solarMonths || !P.savedPlace) { markToday("delhi"); ensureLunar(); return; }
  const sp = P.savedPlace(), spKey = typeof sp === "string" ? sp : "custom", note = $("[data-cl-place]");
  if (spKey === "delhi") { markToday("delhi"); ensureLunar(); return; }
  const pl = typeof sp === "string" ? Object.assign({ key: sp }, P.PLACES[sp]) : sp;
  const N = CalData.names(P), saved = new Map();
  const keep = (el) => { if (el && !saved.has(el)) saved.set(el, el.innerHTML); };
  const placeName = Lh(esc(pl.en || ""), esc(pl.hi || pl.en || ""));
  const tzNote = pl.tz === "Asia/Kolkata" ? Lh("Indian Standard Time", "भारतीय मानक समय") : Lh("local time", "स्थानीय समय");
  let showingSaved = true;
  function paintNote() {
    $$("[data-cl-where]").forEach((w) => { keep(w); w.innerHTML = showingSaved ? Lh(`Dates and sunrise for ${esc(pl.en || "")}, in `, `तिथियाँ और सूर्योदय ${esc(pl.hi || pl.en || "")} के, `) + tzNote + Lh(".", " में।") : saved.get(w); });
    if (!note) return;
    note.hidden = false;
    note.innerHTML = showingSaved
      ? `${Lh("Shown for ", "")}<b>${placeName}</b>${Lh(", the place this site uses for you, with sunrise and sunset in ", " के लिए, जो स्थान यह साइट आपके लिए मानती है; सूर्योदय और सूर्यास्त ")}${tzNote}${Lh(". The calendar as published is for New Delhi.", " में। प्रकाशित कैलेंडर नई दिल्ली का है।")} <button type="button" class="btn ghost" data-cl-delhi>${Lh("Show New Delhi", "नई दिल्ली का दिखाएँ")}</button> <a href="/panchang/">${Lh("Choose another place", "दूसरा स्थान चुनें")}</a>`
      : `${Lh("Shown for New Delhi, as published.", "नई दिल्ली के लिए, जैसा प्रकाशित है।")} <button type="button" class="btn ghost" data-cl-mine>${Lh("Show for ", "")}${placeName}${Lh("", " का दिखाएँ")}</button>`;
  }
  if (note) note.addEventListener("click", (e) => {
    if (e.target.closest("[data-cl-delhi]")) { for (const [el, html] of saved) el.innerHTML = html; showingSaved = false; yearDs = null; yearPl = "delhi"; lunarDone = false; busy = false; paintNote(); markToday("delhi"); regroup(); ensureLunar(); }
    else if (e.target.closest("[data-cl-mine]")) { showingSaved = true; repaint(); }
  });
  const later = (f) => setTimeout(f, 0);   // one month at a time, so the page can paint and respond between them
  function repaint() {
    try {
      if (kind === "month") {
        const D = CalData.month(P, pl, Y, M0);
        const g = $("[data-cl-grid]"), l = $("[data-cl-mlist]"), h = $("[data-cl-spans]");
        keep(g); keep(l); keep(h);
        if (g) g.innerHTML = monthGrid(D, N);
        if (l) l.innerHTML = monthList(D);
        if (h) h.innerHTML = spansHead(D, N);
        paintNote(); markToday(pl); return;
      }
      // a year: month by month, so the page stays responsive
      const Ds = [], list = $("[data-cl-ylist]"), lp = $("[data-cl-lunar-purnimanta]"), la = $("[data-cl-lunar-amanta]");
      [list, lp, la].forEach(keep);
      yearDs = null; yearPl = pl; lunarDone = false; busy = true;
      let m = 1;
      const step = () => {
        if (!showingSaved) return;
        const D = CalData.month(P, pl, Y, m); Ds.push(D);
        const box = $(`[data-cl-mini="${m}"]`); if (box) { keep(box); box.innerHTML = miniMonth(D, N); }
        if (++m <= 12) { later(step); return; }
        if (list) list.innerHTML = Ds.map((x) => listItems(x, yearFilter)).join("");
        busy = false; yearDs = Ds;
        if (view === "lunar") ensureLunar();
        regroup(); markToday(pl);
      };
      paintNote(); step();
    } catch (e) { if (G.console) console.error(e); }
  }
  repaint();
  document.addEventListener("langchange", () => { if (note && !note.hidden) paintNote(); });
})(typeof window !== "undefined" ? window : globalThis);
