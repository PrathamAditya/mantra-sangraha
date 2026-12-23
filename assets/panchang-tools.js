/* The day tools on /panchang/: what is running now and what is next, what to keep in mind, choghadiya, hora, tara and chandra
   bala, and the eclipses with their sutak. Drawn from the functions of assets/panchang-day.js; assets/panchang-page.js calls
   window.PanchangTools(ctx) for the day view and places the returned blocks. The reader's birth nakshatra and sign stay in this
   browser (localStorage "janma"); they are not sent or synced. */
(function () {
  "use strict";
  const MS = window.MS, P = window.Panchang;
  if (!MS || !P || !P.choghadiya) return;
  const { Lh, devNum, esc, store, lang } = MS;
  const DAY = 86400000;
  const MON = [["January", "जनवरी"], ["February", "फ़रवरी"], ["March", "मार्च"], ["April", "अप्रैल"], ["May", "मई"], ["June", "जून"], ["July", "जुलाई"], ["August", "अगस्त"], ["September", "सितम्बर"], ["October", "अक्टूबर"], ["November", "नवम्बर"], ["December", "दिसम्बर"]];
  const WD = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]];
  const nm = (o) => Lh(esc(o.en), esc(o.hi));
  const ordEn = (n) => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");
  const ORD_HI = ["पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नवें", "दसवें", "ग्यारहवें", "बारहवें"];
  const QUAL = { 1: ["good", "शुभ", "g"], 0: ["neutral", "सामान्य", "n"], "-1": ["avoid", "अशुभ", "b"] };
  const qual = (q) => `<span class="pn-q pn-q-${QUAL[q][2]}">${Lh(QUAL[q][0], QUAL[q][1])}</span>`;
  const src = (en, hi) => `<small class="pn-src">${Lh(en, hi)}</small>`;
  let timer = null, hashDone = false;

  window.PanchangTools = function (ctx) {
    const { pl, D, isToday, timeL, rangeL } = ctx, ref = { y: D.y, m: D.m, d: D.d };
    const t = (ms, r = ref) => timeL(ms, r);
    const till = (ms, r = ref) => `${Lh("till ", "")}${t(ms, r)}${Lh("", " तक")}`;
    const range = (a, b, r = ref) => rangeL([a, b], r);
    const dayL = (ms) => { const l = P.local(pl, ms); return Lh(`${l.d} ${MON[l.m - 1][0]} ${l.y}, ${WD[l.wd][0]}`, `${l.d} ${MON[l.m - 1][1]} ${l.y}, ${WD[l.wd][1]}`); };

    /* ---------- the periods to avoid in a Hindu day ---------- */
    function avoidOf(X) {
      const M = X.muhurta, out = [], add = (r, en, hi) => { if (r) out.push({ start: r[0], end: r[1], en, hi }); };
      add(M.rahu, "Rahu kaal", "राहुकाल");
      for (const b of P.bhadra(X)) add([b.start, b.end], "Bhadra", "भद्रा");
      for (const r of M.dur) add(r, "Dur muhurta", "दुर्मुहूर्त");
      for (const v of P.varjyam(X)) add([v.start, v.end], "Varjyam", "वर्ज्य काल");
      add(M.yamaganda, "Yamaganda", "यमगण्ड");
      add(M.gulika, "Gulika kaal", "गुलिक काल");
      return out.filter((a) => a.end > X.from && a.start < X.to);
    }

    /* ---------- a bar of the eight choghadiya, with the marker for now ---------- */
    function bar(list, now) {
      const a = list[0].start, b = list[list.length - 1].end, pct = (ms) => Math.max(0, Math.min(100, ((ms - a) / (b - a)) * 100)).toFixed(2);
      return `<div class="pn-bar" aria-hidden="true"><div class="pn-bar-in">${list.map((c) => `<span class="pn-seg pn-q-${QUAL[c.good][2]}" style="left:${pct(c.start)}%;width:${(pct(c.end) - pct(c.start)).toFixed(2)}%"><i>${lang() === "hi" ? c.hi : c.en}</i></span>`).join("")}${now > a && now < b ? `<span class="pn-mark" style="left:${pct(now)}%"></span>` : ""}</div>
<div class="pn-bar-l"><span>${t(a)}</span><span class="pn-key"><i class="pn-q-g"></i>${Lh("good", "शुभ")} <i class="pn-q-n"></i>${Lh("neutral", "सामान्य")} <i class="pn-q-b"></i>${Lh("avoid", "अशुभ")}</span><span>${t(b)}</span></div></div>`;
    }

    const line = (label, val) => `<li><span class="pn-k">${label}</span><span class="pn-v">${val}</span></li>`;

    /* ---------- now (today), or the good and avoid times (another day) ---------- */
    function nowCard() {
      const now = Date.now();
      if (!D.sunrise || !D.sunset) return "";
      if (!isToday) {
        const C = P.choghadiya(D);
        // neighbouring good choghadiya are joined into one stretch
        const good = C.day.reduce((out, c) => { if (c.good !== 1) return out; const last = out[out.length - 1]; if (last && Math.abs(last.end - c.start) < 1000) { last.end = c.end; last.names.push(c); } else out.push({ start: c.start, end: c.end, names: [c] }); return out; }, []);
        return `<h3>${Lh("Good times and times to avoid", "शुभ और अशुभ समय")}</h3><ul class="pn-lines">
${line(Lh("Good choghadiya", "शुभ चौघड़िया"), good.map((g) => `<span class="pn-row"><b>${g.names.map(nm).join(", ")}</b> ${range(g.start, g.end)}</span>`).join(""))}
${line(Lh("Avoid", "टालें"), avoidOf(D).sort((a, b) => a.start - b.start).map((a) => `<span class="pn-row"><b>${Lh(a.en, a.hi)}</b> ${range(a.start, a.end)}</span>`).join(""))}
</ul>${bar(C.day, 0)}<p class="pn-more-link"><a href="#choghadiya" data-pn-open="choghadiya">${Lh("All choghadiya and hora", "सभी चौघड़िया और होरा")}</a></p>`;
      }
      // before sunrise the Hindu day is still yesterday's
      let X = D;
      if (now < D.from) { const y = new Date(Date.UTC(D.y, D.m - 1, D.d - 1)); X = P.day(pl, y.getUTCFullYear(), y.getUTCMonth() + 1, y.getUTCDate()); }
      if (!X.sunrise || !X.sunset) return "";
      const r = P.local(pl, now), here = { y: r.y, m: r.m, d: r.d };
      const C = P.choghadiya(X), all = C.day.concat(C.night), cur = all.find((c) => now >= c.start && now < c.end) || all[all.length - 1];
      const hora = P.horas(X).find((h) => now >= h.start && now < h.end);
      const avoid = avoidOf(X), active = avoid.filter((a) => now >= a.start && now < a.end);
      const ecl = P.dayNotes(pl, X).find((x) => x.id === "eclipse" && now >= x.start && now < x.end);
      const next = avoid.filter((a) => a.start > now).sort((a, b) => a.start - b.start)[0];
      // the next stretch of a good choghadiya that no period to avoid (or eclipse sutak) touches, at least a quarter hour
      // long; tomorrow's first ones when today has none left
      const tm = new Date(Date.UTC(X.y, X.m - 1, X.d + 1)), Y = P.day(pl, tm.getUTCFullYear(), tm.getUTCMonth() + 1, tm.getUTCDate());
      const CY = P.choghadiya(Y);
      const blocks = avoid.concat(avoidOf(Y), [X, Y].flatMap((z) => P.dayNotes(pl, z).filter((n) => n.id === "eclipse")));
      let good = null;
      for (const c of all.concat(CY ? CY.day : [])) {
        if (c.good !== 1 || c.end <= now) continue;
        let free = [[c.start, c.end]];
        for (const b of blocks) free = free.flatMap(([a, z]) => (b.end <= a || b.start >= z ? [[a, z]] : [[a, b.start], [b.end, z]].filter(([i, j]) => j > i)));
        const f = free.find(([a, z]) => a > now && z - a >= 15 * 60000);
        if (f) { good = { en: c.en, hi: c.hi, start: f[0], end: f[1] }; break; }
      }
      let head, cls;
      if (ecl) { head = `<b>${ecl.e.body === "sun" ? Lh("Solar eclipse sutak", "सूर्य ग्रहण का सूतक") : Lh("Lunar eclipse sutak", "चन्द्र ग्रहण का सूतक")}</b> ${till(ecl.end, here)}`; cls = "b"; }
      else if (active.length) { head = `<b>${Lh(active[0].en, active[0].hi)}</b> ${till(active[0].end, here)}`; cls = "b"; }
      else { head = `<b>${nm(cur)} ${Lh("choghadiya", "चौघड़िया")}</b> ${till(cur.end, here)}`; cls = QUAL[cur.good][2]; }
      const rest = active.slice(ecl ? 0 : 1);
      return `<h3>${Lh("Now", "अभी")} <span class="pn-clock">${t(now, here)}</span></h3>
<p class="pn-head pn-h-${cls}">${head}${cls === "b" ? `<small>${Lh("Not a time to begin auspicious work.", "यह शुभ कार्य आरम्भ करने का समय नहीं।")}</small>` : ""}</p>
<ul class="pn-lines">
${rest.length ? line(Lh("Also running", "साथ ही"), rest.map((a) => `<span class="pn-row"><b>${Lh(a.en, a.hi)}</b> ${till(a.end, here)}</span>`).join("")) : ""}
${line(Lh("Choghadiya", "चौघड़िया"), `<b>${nm(cur)}</b> ${qual(cur.good)} ${till(cur.end, here)}`)}
${hora ? line(Lh("Hora", "होरा"), `<b>${nm(hora)}</b> ${till(hora.end, here)}`) : ""}
${good ? line(Lh("Next good", "अगला शुभ"), `<b>${nm(good)}</b> ${range(good.start, good.end, here)}`) : ""}
${next ? line(Lh("Next to avoid", "अगला अशुभ"), `<b>${Lh(next.en, next.hi)}</b> ${range(next.start, next.end, here)}`) : ""}
</ul>${bar(now < X.sunset ? C.day : C.night, now)}<p class="pn-more-link"><a href="#choghadiya" data-pn-open="choghadiya">${Lh("All choghadiya and hora", "सभी चौघड़िया और होरा")}</a></p>`;
    }

    /* ---------- what to keep in mind ---------- */
    const LOKA = [["on earth", "पृथ्वी पर"], ["in heaven", "स्वर्ग में"], ["in the netherworld", "पाताल में"]];
    const item = (title, body, source) => `<li><p class="pn-t">${title}</p>${body ? `<p class="pn-b">${body}</p>` : ""}${source || ""}</li>`;
    function mind() {
      const items = [];
      const ecl = P.dayNotes(pl, D).find((x) => x.id === "eclipse");
      if (ecl) {
        const e = ecl.e, s = e.sutak;
        items.push(item(`<b>${eclName(e)}</b> ${range(e.from, e.to)}`,
          `${s ? `${Lh("Sutak from ", "सूतक ")}${t(s.from)}${Lh("", " से")}${s.weak && s.weak > s.from ? `${Lh("; for children, the old and the sick from ", "; बच्चों, वृद्धों और रोगियों के लिए ")}${t(s.weak)}${Lh("", " से")}` : ""}${Lh(".", "।")} ` : ""}<a href="#eclipses">${Lh("What to do", "क्या करें")}</a>`,
          src("Dharmasindhu, on eclipses", "धर्मसिन्धु, ग्रहण निर्णय")));
      }
      for (const b of P.bhadra(D)) {
        if (!(b.end > D.from && b.start < D.to)) continue;
        // MC 1.44: a second-half Bhadra by day, or a first-half one by night, does no harm
        const w = b.second ? [D.sunrise, D.sunset] : [D.sunset, D.nextSunrise];
        const h0 = Math.max(b.start, w[0] || 0), h1 = Math.min(b.end, w[1] || 0);
        const where = b.dwell.map((x, i) => `${nm({ en: LOKA[x.loka][0], hi: LOKA[x.loka][1] })}${i < b.dwell.length - 1 ? ` ${till(x.end)}` : ""}`).join(", ");
        items.push(item(`<b>${Lh("Bhadra", "भद्रा")}</b> ${range(b.start, b.end)}`,
          `${Lh("Do not begin auspicious work in it.", "इसमें शुभ कार्य आरम्भ न करें।")}${b.mukha ? `<br>${Lh("Its worst part (mukha): ", "सबसे अशुभ भाग (भद्रा मुख): ")}${range(...b.mukha)}` : ""}`,
          `<details class="pn-do"><summary>${Lh("Tail, dwelling and source", "पुच्छ, वास और स्रोत")}</summary><p class="pn-b">${b.puchha ? `${Lh("Tail (puchha), counted good: ", "भद्रा पुच्छ, शुभ माना गया: ")}${range(...b.puchha)}<br>` : ""}${Lh("Bhadra dwells ", "भद्रा का वास ")}${where}${Lh(" by the Moon’s sign, and takes effect there.", " (चन्द्र राशि से), और उसका फल वहीं होता है।")}${h1 - h0 > 60000 ? `<br>${Lh(`The same verse also counts a ${b.second ? "second-half Bhadra by day" : "first-half Bhadra by night"} as harmless: here `, b.second ? "वही श्लोक तिथि के उत्तरार्ध की भद्रा को दिन में भी शुभ कहता है: यहाँ " : "वही श्लोक तिथि के पूर्वार्ध की भद्रा को रात में भी शुभ कहता है: यहाँ ")}${range(h0, h1)}${Lh(".", "।")}` : ""}</p>${src("Muhurta Chintamani 1.34, 1.43-45", "मुहूर्तचिन्तामणि १.३४, १.४३-४५")}</details>`));
      }
      const pk = P.panchak(D.from);
      if (pk.start < D.from + 4 * DAY) {
        const holds = pk.start < D.to;
        items.push(item(`<b>${Lh("Panchak", "पंचक")}</b> ${holds && pk.start <= D.from ? till(pk.end) : range(pk.start, pk.end)}`,
          Lh("While it lasts, do not travel south, make a cot or roof a house. The verse also names cremation, but a funeral is not put off: the Dharmasindhu (3, pp. 334–335) has the body cremated with five effigies of darbha grass, and a rite of peace later. Ask your priest.", "पंचक में दक्षिण-यात्रा न करें, खाट न बनाएँ, छत न डालें। श्लोक दाह भी मना करता है, पर अन्त्येष्टि टाली नहीं जाती: धर्मसिन्धु (३, पृ. ३३४–३३५) के अनुसार कुश के पाँच पुतलों के साथ दाह होता है और बाद में शान्ति। पुरोहित से पूछें।"),
          src("Muhurta Chintamani 2.48", "मुहूर्तचिन्तामणि २.४८")));
      }
      for (const v of P.varjyam(D)) items.push(item(`<b>${Lh("Varjyam", "वर्ज्य काल (विष घटी)")}</b> ${range(v.start, v.end)}`, Lh("Keep auspicious work out of it.", "इसमें शुभ कार्य न करें।"), src("Muhurta Chintamani 6.49-51", "मुहूर्तचिन्तामणि ६.४९-५१")));
      const Y = {
        sarvartha: [["Sarvartha Siddhi yoga", "सर्वार्थसिद्धि योग"], ["Good for success in every undertaking. Except Tuesday with Ashvini for entering a house, Saturday with Rohini for a journey, and Thursday with Pushya for marriage (1.22).", "सब कार्यों की सिद्धि के लिए शुभ। अपवाद: गृह प्रवेश में मंगलवार और अश्विनी, यात्रा में शनिवार और रोहिणी, विवाह में गुरुवार और पुष्य (१.२२)।"], ["Muhurta Chintamani 1.28-29", "मुहूर्तचिन्तामणि १.२८-२९"]],
        ravi: [["Ravi yoga", "रवि योग"], ["Removes a host of faults.", "दोषों के समूह का नाश करता है।"], ["Muhurta Chintamani 1.27", "मुहूर्तचिन्तामणि १.२७"]],
        gurupushya: [["Guru Pushya (Pushya on Thursday)", "गुरु पुष्य"], ["Not for marriage.", "विवाह के लिए नहीं।"], ["Muhurta Chintamani 1.22", "मुहूर्तचिन्तामणि १.२२"]],
        dvipushkar: [["Dvipushkar yoga", "द्विपुष्कर योग"], ["A gain, a loss or a death in it is said to come twofold.", "इसमें हुआ लाभ, हानि या मृत्यु दुगुना फल देता है।"], ["Muhurta Chintamani 2.50", "मुहूर्तचिन्तामणि २.५०"]],
        tripushkar: [["Tripushkar yoga", "त्रिपुष्कर योग"], ["A gain, a loss or a death in it is said to come threefold.", "इसमें हुआ लाभ, हानि या मृत्यु तिगुना फल देता है।"], ["Muhurta Chintamani 2.50", "मुहूर्तचिन्तामणि २.५०"]],
        barred: [["A barred combination of tithi, nakshatra and weekday", "तिथि, नक्षत्र और वार का वर्जित योग"], ["To be left out of all work. Verse 1.31 limits such combinations to the Huna, Bengal and Khasha lands.", "सब कार्यों में त्याज्य। श्लोक १.३१ ऐसे योगों को केवल हूण, बंग और खश देश में वर्जित कहता है।"], ["Muhurta Chintamani 1.20-21, 1.31", "मुहूर्तचिन्तामणि १.२०-२१, १.३१"]]
      };
      for (const y of P.yogas(D)) { const [n, b, s] = Y[y.id]; items.push(item(`<b>${Lh(n[0], n[1])}</b> ${y.start <= D.from + 60000 && y.end >= D.to - 60000 ? Lh("all day", "पूरे दिन") : range(y.start, y.end)}`, Lh(b[0], b[1]), src(s[0], s[1]))); }
      const an = P.anandadi(D);
      items.push(`<li><details class="pn-do"><summary>${Lh("Anandadi yoga: ", "आनन्दादि योग: ")}${an.map((a) => nm(a)).join(", ")}</summary><p class="pn-b">${an.map((a) => `${nm(a)} ${range(a.start, a.end)}${a.avoid == null ? "" : a.avoid === 0 ? Lh(" (leave out the whole of it)", " (पूरा त्याज्य)") : Lh(` (leave out its first ${a.avoid * 24} minutes)`, ` (पहले ${a.avoid * 24} मिनट त्याज्य)`)}`).join("<br>")}</p>${src("Muhurta Chintamani 1.23-26", "मुहूर्तचिन्तामणि १.२३-२६")}</details></li>`);
      return `<h3>${isToday ? Lh("Keep in mind today", "आज ध्यान रखें") : Lh("Keep in mind", "ध्यान रखें")}</h3><ul class="pn-items">${items.join("")}</ul>`;
    }

    /* ---------- choghadiya and hora, in full ---------- */
    function lists() {
      const C = P.choghadiya(D), H = P.horas(D);
      if (!C) return "";
      const now = Date.now(), cur = (x) => (now >= x.start && now < x.end ? " pn-cur" : "");
      // after midnight a line with the new date goes in once, so the rows do not repeat it
      const dated = (list, row) => {
        let day = D.d;
        return list.map((x) => {
          const l = P.local(pl, Math.round(x.start / 60000) * 60000), head = l.d === day ? "" : `<li class="pn-date">${Lh(`${l.d} ${MON[l.m - 1][0]}`, `${l.d} ${MON[l.m - 1][1]}`)}</li>`;
          day = l.d;
          return head + row(x, { y: l.y, m: l.m, d: l.d });
        }).join("");
      };
      const chog = (list) => `<ul class="pn-list">${dated(list, (c, r) => `<li class="${cur(c)}"><span><b>${nm(c)}</b> ${qual(c.good)}</span><span>${range(c.start, c.end, r)}</span></li>`)}</ul>`;
      return `<section class="pc-card pn-tables"><h3>${Lh("Choghadiya and hora", "चौघड़िया और होरा")}</h3>
<details id="choghadiya"><summary>${Lh("Choghadiya of the day and night", "दिन और रात का चौघड़िया")}</summary>
<p class="small muted">${Lh("Popular practice; no classical text is cited for it. The day and the night are each cut into eight equal parts.", "लोक-प्रचलित; इसके लिए कोई शास्त्र-ग्रन्थ उद्धृत नहीं। दिन और रात के आठ-आठ बराबर भाग होते हैं।")}</p>
<h4>${Lh("Day", "दिन")}</h4>${chog(C.day)}<h4>${Lh("Night", "रात")}</h4>${chog(C.night)}</details>
<details id="hora"><summary>${Lh("Hora, hour by hour", "होरा, घण्टे-घण्टे")}</summary>
<p class="small muted">${Lh("What is prescribed for a weekday may be done in its lord’s hora (Muhurta Chintamani 1.55-56). Hours are counted from sunrise; some panchangs divide the day and night into twelve parts each, so their times differ.", "जो कार्य जिस वार में विहित है, वह उस वार के स्वामी की होरा में किया जा सकता है (मुहूर्तचिन्तामणि १.५५-५६)। होरा सूर्योदय से घण्टे-घण्टे गिनी गई है; कुछ पंचांग दिन और रात के बारह-बारह भाग करते हैं, इसलिए उनका समय अलग होता है।")}</p>
<ul class="pn-list pn-horas">${dated(H, (h, r) => `<li class="${cur(h)}"><span><b>${nm(h)}</b></span><span>${range(h.start, h.end, r)}</span></li>`)}</ul></details>
<details id="tarabalam"><summary>${Lh("Your birth star today (tara and chandra bala)", "आज आपका तारा बल और चन्द्र बल")}</summary>${bala()}</details>
</section>`;
    }

    /* ---------- tara and chandra bala ---------- */
    const saved = () => { const j = store.json("janma", null); return j && j.n >= 0 && j.n < 27 && j.r >= 0 && j.r < 12 ? j : { n: -1, r: -1, ...(j || {}) }; };
    function bala() {
      const j = saved(), hi = lang() === "hi";
      const opts = (list, v) => `<option value="-1">${hi ? "चुनें" : "Choose"}</option>` + list.map((x, i) => `<option value="${i}"${i === v ? " selected" : ""}>${esc(hi ? x[1] : x[0])}</option>`).join("");
      return `<div class="pn-bala"><label>${Lh("Birth nakshatra", "जन्म नक्षत्र")}<select data-pn-janma="n">${opts(P.NAKSHATRA, j.n)}</select></label>
<label>${Lh("Birth sign (Moon rashi)", "जन्म राशि (चन्द्र राशि)")}<select data-pn-janma="r">${opts(P.RASHI, j.r)}</select></label></div>
<div data-pn-bala aria-live="polite">${balaResult(j)}</div>
<p class="small muted">${Lh("Kept only in this browser. To find them, ", "केवल इसी ब्राउज़र में रहता है। जानने के लिए ")}<a href="/kundli/">${Lh("make a kundli", "कुण्डली बनाएँ")}</a>${Lh(".", "।")}</p>`;
    }
    function balaResult(j) {
      const rows = [];
      if (j.n >= 0) D.nakshatra.forEach((x, i) => {
        if (x.start >= D.to || x.end <= D.from) return;
        const r = P.taraOf(j.n, x.i), part = { 3: ["first", "पहला"], 5: ["last", "अंतिम"], 7: ["third", "तीसरा"] }[r.t];
        const verdict = r.state === "good" ? Lh("good", "शुभ") : r.state === "bad" ? Lh("not good", "अशुभ") : r.state === "part" ? Lh(`its ${part && part[0]} quarter is not good`, `इसका ${part && part[1]} चरण अशुभ`) : Lh("the verse names a gift for it (leafy greens)", "इसके लिए शाक का दान कहा गया है");
        rows.push(`<li><b>${Lh("Tara", "तारा")}: ${nm(r)}</b> (${nm(x)}${i < D.nakshatra.length - 1 && x.end < D.to ? `, ${till(x.end)}` : ""}): ${verdict}</li>`);
      });
      if (j.r >= 0) D.moonSign.forEach((x, i) => {
        if (x.start >= D.to || x.end <= D.from) return;
        const r = P.moonFrom(j.r, x.i, D.paksha);
        rows.push(`<li><b>${Lh(`Moon in the ${ordEn(r.house)} from your sign`, `आपकी राशि से चन्द्रमा ${ORD_HI[r.house - 1]} स्थान पर`)}</b> (${nm(x)}${i < D.moonSign.length - 1 && x.end < D.to ? `, ${till(x.end)}` : ""}): ${r.good ? Lh("good", "शुभ") : Lh("not good", "अशुभ")}${r.house === 8 ? Lh(" (Chandrashtama)", " (चन्द्राष्टम)") : ""}</li>`);
      });
      if (!rows.length) return "";
      return `<ul class="pn-balalist">${rows.join("")}</ul>${src("Muhurta Chintamani 4.1-4 and 4.11-13; the planets that can block a place (vedha) are not checked here.", "मुहूर्तचिन्तामणि ४.१-४ और ४.११-१३; वेध (अन्य ग्रहों की रुकावट) यहाँ नहीं देखा गया।")}`;
    }

    /* ---------- eclipses ---------- */
    function eclName(e) {
      const k = { partial: ["Partial", "आंशिक"], annular: ["Annular", "वलयाकार"], total: ["Total", "पूर्ण"] }[e.kind] || ["", ""];
      return e.body === "sun" ? Lh(`${k[0]} solar eclipse`, `${k[1]} सूर्य ग्रहण`) : Lh(`${k[0]} lunar eclipse`, `${k[1]} चन्द्र ग्रहण`);
    }
    function eclipseBody() {
      const list = P.eclipses(pl, D.from, 3);
      const row = (e) => {
        const r = P.local(pl, e.from), er = { y: r.y, m: r.m, d: r.d }, s = e.sutak, lines = [];
        lines.push(`${Lh("Seen ", "दिखेगा ")}${range(e.from, e.to, er)}${Lh(".", "।")}`);
        if (e.partialOnly) lines.push(Lh("Only its partial stage is seen from here.", "यहाँ से इसका आंशिक भाग ही दिखेगा।"));
        if (e.rose) lines.push(e.body === "moon" ? Lh("The Moon rises already eclipsed.", "चन्द्रमा ग्रहण लगा हुआ उदय होगा।") : Lh("The Sun rises already eclipsed.", "सूर्य ग्रहण लगा हुआ उदय होगा।"));
        if (e.set) lines.push(Lh("It sets still eclipsed: bathe and eat after it is next seen clear.", "ग्रस्त अवस्था में ही अस्त होगा: अगली बार शुद्ध दिखने पर स्नान करके भोजन करें।"));
        if (e.cover != null && e.cover > 0.995) lines.push(`${Lh(`The whole ${e.body === "sun" ? "Sun" : "Moon"} is covered at `, `पूरा ${e.body === "sun" ? "सूर्य" : "चन्द्र"} ढकेगा, `)}${t(e.peak, er)}${Lh(".", " बजे।")}`);
        else if (e.cover != null) { const pc = Math.max(1, Math.round(e.cover * 100)); lines.push(`${Lh(`At the most about ${pc}% of the ${e.body === "sun" ? "Sun" : "Moon"} is covered, at `, `अधिकतम लगभग ${pc}% ${e.body === "sun" ? "सूर्य" : "चन्द्र"} ढकेगा, `)}${t(e.peak, er)}${Lh(".", " बजे।")}`); }
        if (s) {
          lines.push(`<b>${Lh("Sutak from ", "सूतक ")}${t(s.from, er)}${Lh("", " से")}</b>${s.weak && s.weak > s.from ? `${Lh("; for children, the old and the sick from ", "; बच्चों, वृद्धों और रोगियों के लिए ")}${t(s.weak, er)}${Lh("", " से")}` : ""}${Lh(".", "।")}`);
          if (e.body === "moon" && e.rose) lines.push(Lh("No food the whole of that day; some count three prahars (quarters of the day) when only part of the Moon is taken.", "उस पूरे दिन भोजन नहीं; कुछ लोग खण्ड ग्रहण में तीन प्रहर मानते हैं।"));
        }
        if ((e.body === "sun" && r.wd === 0) || (e.body === "moon" && r.wd === 1)) lines.push(Lh("This is a Chudamani eclipse, of special merit for japa and giving.", "यह चूड़ामणि ग्रहण है, जप और दान के लिए विशेष फलदायी।"));
        return `<li><p class="pn-t"><b>${eclName(e)}</b> ${dayL(e.from)}</p><p class="pn-b">${lines.join("<br>")}</p></li>`;
      };
      const un = P.unseen(pl, D.from, D.from + 366 * DAY);
      return `<ul class="pn-items">${list.slice(0, 1).map(row).join("")}</ul>
${list.length > 1 ? `<details class="pn-do"><summary>${Lh("The two after it", "उसके बाद के दो")}</summary><ul class="pn-items">${list.slice(1).map(row).join("")}</ul></details>` : ""}
${un.length ? `<p class="small">${Lh("In the next year, not seen from here, so no sutak: ", "अगले एक वर्ष में, यहाँ नहीं दिखेंगे, इसलिए सूतक नहीं: ")}${un.map((u) => `${dayL(u.peak)} (${eclName(u)})`).join("; ")}${Lh(".", "।")}</p>` : ""}
<details class="pn-do"><summary>${Lh("What Dharmasindhu says to do", "धर्मसिन्धु के अनुसार क्या करें")}</summary><ul>
<li>${Lh("Bathe when it begins; do japa, homa, worship and shraddha while it lasts; give in charity as it ends, and bathe again.", "ग्रहण लगने पर स्नान; बीच में जप, होम, देवपूजा और श्राद्ध; छूटते समय दान, और फिर स्नान।")}</li>
<li>${Lh("Do the japa of your own mantra and the Gayatri.", "अपने इष्ट मन्त्र और गायत्री का जप करें।")}</li>
<li>${Lh("Do not eat food cooked before it. Kanji, buttermilk, milk and food cooked in ghee or oil may be kept.", "ग्रहण से पहले पका अन्न न खाएँ। कांजी, छाछ, दूध और घी या तेल में पका भोजन रखा जा सकता है।")}</li>
<li>${Lh("Lay kusha grass in ghee, pickles and milk things.", "घी, अचार और दूध की वस्तुओं में कुश डाल दें।")}</li>
<li>${Lh("Wash clothes touched during the eclipse.", "ग्रहण के समय छुए वस्त्र धो लें।")}</li>
<li>${Lh("Clouds do not undo it: take the times from calculation. Where an eclipse cannot be seen, none of this applies.", "बादल हों तो भी गणना से समय मानें। जहाँ ग्रहण दिखता ही नहीं, वहाँ ये नियम लागू नहीं।")}</li></ul></details>
<p class="small muted">${Lh("Dharmasindhu, pariccheda 1, on eclipses. Faint (penumbral) lunar eclipses, which the eye cannot see, are left out.", "धर्मसिन्धु, प्रथम परिच्छेद, ग्रहण निर्णय। धुँधले (उपच्छाया) चन्द्र ग्रहण, जो आँख से नहीं दिखते, छोड़े गए हैं।")}</p>`;
    }

    const safe = (fn) => { try { return fn(); } catch (e) { if (window.console) console.error(e); return ""; } };
    const card = safe(nowCard), notes = safe(mind);
    const top = `<div class="pc-grid pn-top">${card ? `<section class="pc-card pn-now" id="now" aria-live="off" data-pn-now>${card}</section>` : ""}${notes ? `<section class="pc-card pn-mind" id="keep-in-mind">${notes}</section>` : ""}</div>`;
    const bottom = `<div class="pc-grid pn-bottom">${safe(lists)}<section class="pc-card pn-ecl" id="eclipses"><h3>${Lh("Eclipses seen from ", "")}${ctx.placeName()}${Lh("", " से दिखनेवाले ग्रहण")}</h3><div data-pn-ecl><p class="muted small">${Lh("Working out the eclipses…", "ग्रहण निकाले जा रहे हैं…")}</p></div></section></div>`;

    function bind(root) {
      const box = root.querySelector("[data-pn-ecl]");
      // the eclipse search looks years ahead, so it runs after the page has been drawn
      setTimeout(() => { if (box && box.isConnected) box.innerHTML = safe(eclipseBody); }, 30);
      const open = (id) => { const el = root.querySelector("#" + id); if (!el) return false; if (el.tagName === "DETAILS") el.open = true; el.scrollIntoView(); return true; };
      root.querySelectorAll("[data-pn-open]").forEach((a) => a.addEventListener("click", () => open(a.dataset.pnOpen)));
      root.querySelectorAll("[data-pn-janma]").forEach((s) => s.addEventListener("change", () => {
        const j = saved(); j[s.dataset.pnJanma] = +s.value; store.put("janma", j);
        const res = root.querySelector("[data-pn-bala]"); if (res) res.innerHTML = balaResult(j);
      }));
      if (!hashDone) { hashDone = true; const h = location.hash.slice(1); if (["now", "keep-in-mind", "choghadiya", "hora", "tarabalam", "eclipses"].includes(h)) setTimeout(() => open(h), 60); }
      clearInterval(timer);
      if (isToday) timer = setInterval(() => {
        const el = root.querySelector("[data-pn-now]");
        if (!el || !el.isConnected) { clearInterval(timer); return; }
        if (!el.contains(document.activeElement)) el.innerHTML = safe(nowCard);
      }, 60000);
    }
    return { top, bottom, bind };
  };
})();
