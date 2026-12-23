/* The "Today" and "Dates ahead" parts of a kundli (/kundli/) and the dates for the calendar file. Draws what
   kundli-today.js works out; the sources are listed there and on /kundli/method/#today.
   Needs app.js, kundli.js, kundli-common.js and kundli-today.js. Exposes window.KDay.
   ctx: { r, d (birth details), now, node, unk (from KToday.uncertain, or null), shift (how far dasha dates may move, [en, hi]),
          sat (Saturn periods, or null),
          satLine (one line on Sade Sati), janma (next Hindu birthdays, null while being worked out, false if not available),
          place ([en, hi] the birthdays are for) } */
(function () {
  "use strict";
  const MS = window.MS, K = window.Kundli, C = window.KC, T = window.KToday;
  if (!MS || !K || !C || !T) return;
  const { Lh, esc, devNum } = MS;
  const { Nn, pName, sFull, nm, fDate, fTime, ordEn, ho } = C;
  const DAY = T.DAY;

  const hi = () => MS.lang() === "hi";
  // Hindi ordinals that stand alone (C.ho has the forms used before भाव में): for a place, and for a tara (feminine)
  const PLACE = ["पहला", "दूसरा", "तीसरा", "चौथा", "पाँचवाँ", "छठा", "सातवाँ", "आठवाँ", "नौवाँ", "दसवाँ", "ग्यारहवाँ", "बारहवाँ"];
  const NTH_F = ["पहली", "दूसरी", "तीसरी", "चौथी", "पाँचवीं", "छठी", "सातवीं", "आठवीं", "नौवीं"];
  // times and dates on this device's clock
  const off = (ms) => -new Date(ms).getTimezoneOffset();
  const date = (ms) => fDate(ms, off(ms));
  const time = (ms) => fTime(ms, off(ms));
  const midnight = (ms, n = 0) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d.getTime(); };
  const MON = [["Jan", "जन॰"], ["Feb", "फ़र॰"], ["Mar", "मार्च"], ["Apr", "अप्रैल"], ["May", "मई"], ["Jun", "जून"], ["Jul", "जुलाई"], ["Aug", "अग॰"], ["Sep", "सित॰"], ["Oct", "अक्टू॰"], ["Nov", "नव॰"], ["Dec", "दिस॰"]];
  const dayShort = (ms) => { const d = new Date(ms), w = K.VARAS[d.getDay()], m = MON[d.getMonth()]; return Lh(`${w[0].slice(0, 3)} ${d.getDate()} ${m[0]}`, `${w[1]} ${devNum(d.getDate())} ${m[1]}`); };
  // a later moment as seen from now: only the time on the same day, else day and time
  const at = (ms, now) => (midnight(ms) === midnight(now) ? time(ms) : `${dayShort(ms)}, ${time(ms)}`);
  const daysTo = (ms, now) => Math.round((midnight(ms) - midnight(now)) / DAY);
  function inDays(ms, now) {
    const n = daysTo(ms, now);
    if (n <= 0) return Lh("today", "आज");
    if (n === 1) return Lh("tomorrow", "कल");
    if (n < 60) return Lh(`in ${n} days`, `${devNum(n)} दिन बाद`);
    if (n < 730) return Lh(`in ${Math.round(n / 30.44)} months`, `${devNum(Math.round(n / 30.44))} महीने बाद`);
    return Lh(`in ${Math.round(n / 365.25)} years`, `${devNum(Math.round(n / 365.25))} वर्ष बाद`);
  }

  const mark = (kind, en, h) => `<span class="kx-mark kx-${kind}">${Lh(en, h)}</span>`;
  const MOON_MARK = { good: ["good", "good", "शुभ"], bright: ["good", "good", "शुभ"], reverse: ["good", "good", "शुभ"], vedha: ["mid", "obstructed", "बाधित"], bad: ["bad", "not good", "शुभ नहीं"] };
  const moonMark = (v) => mark(...MOON_MARK[v]);
  const taraMark = (t) => (t.bad ? mark("bad", "not good", "शुभ नहीं") : t.janma ? mark("mid", "birth star tara", "जन्म तारा") : mark("good", "good", "शुभ"));
  const taraName = (t) => nm(T.TARAS[t.n - 1]);
  const fromRashi = (h) => Lh(`${ordEn(h)} from your rashi`, `आपकी राशि से ${PLACE[h - 1]} स्थान`);

  function moonWhy(x) {
    const by = (l) => Lh(l.map((p) => K.PN[p][0]).join(", "), l.map((p) => K.PN[p][1]).join(", "));
    if (x.v === "vedha") return Lh(`A good place, but ${by(x.by)} in the ${ordEn(x.at)} from your rashi obstructs it (vedha, Muhurta Chintamani 4.1–2). Some, following Kashyapa, apply vedha only between the Himalaya and the Vindhya (verse 4.5).`,
      `स्थान शुभ है, पर आपकी राशि से ${ho(x.at)} स्थान में ${by(x.by)} से वेध होता है (मु.चि. ४.१–२)। कश्यप के मत से वेध केवल हिमालय और विन्ध्य के बीच माना जाता है (मु.चि. ४.५)।`);
    if (x.v === "bright") return Lh("In the bright fortnight the 2nd, 5th and 9th are also good (Muhurta Chintamani 4.4).", "शुक्ल पक्ष में दूसरा, पाँचवाँ और नौवाँ स्थान भी शुभ है (मु.चि. ४.४)।");
    if (x.v === "reverse") return Lh(`Not one of the good places by itself, but ${by(x.by)} in the ${ordEn(x.at)} turns it good (reverse vedha, Muhurta Chintamani 4.4). Some, following Kashyapa, apply vedha only between the Himalaya and the Vindhya (verse 4.5).`, `यह स्थान अपने-आप शुभ नहीं, पर ${ho(x.at)} स्थान में ${by(x.by)} होने से विपरीत वेध से शुभ (मु.चि. ४.४)। कश्यप के मत से वेध केवल हिमालय और विन्ध्य के बीच माना जाता है (मु.चि. ४.५)।`);
    return "";
  }

  // what cannot be told when the birth time is not known: which of the birth Moon's sign and star changed in those hours
  const signVaries = (ctx) => ctx.unk && ctx.unk.signs.length > 1;
  const starVaries = (ctx) => ctx.unk && ctx.unk.stars.length > 1;

  function moonCard(ctx, list) {
    const h = `<h3>${Lh("Moon today (chandra bala)", "आज का चन्द्रमा (चन्द्र बल)")}</h3>`;
    if (signVaries(ctx)) return `<article class="kx-card">${h}<p>${Lh("Cannot be told: the Moon changed sign during the hours you chose for your birth, so your rashi is not certain.", "बताया नहीं जा सकता: जन्म के चुने गए घण्टों में चन्द्रमा ने राशि बदली, इसलिए आपकी राशि निश्चित नहीं।")}</p></article>`;
    const x = list[0], next = list[1];
    return `<article class="kx-card">${h}
      <p class="kx-big">${fromRashi(x.h)} ${moonMark(x.v)}</p>
      <p>${Lh("The Moon is in ", "चन्द्रमा ")}${sFull(x.sign)}${Lh("", " में है")}${next ? Lh(` until ${at(x.to, ctx.now)}; then ${ordEn(next.h)} from your rashi `, `। ${at(x.to, ctx.now)} से ${PLACE[next.h - 1]} स्थान `) + moonMark(next.v) : Lh(".", "।")}</p>
      ${moonWhy(x) ? `<p>${moonWhy(x)}</p>` : ""}
      <p class="kx-why">${Lh("Chandra bala is the Moon’s strength for you: today’s Moon sign counted from your birth Moon sign. Muhurta Chintamani 4.1–2 counts the 1st, 3rd, 6th, 7th, 10th and 11th as good.", "चन्द्र बल आपके लिए चन्द्रमा की अनुकूलता है: आज की चन्द्र राशि, आपकी जन्म राशि से गिनी हुई। मुहूर्तचिन्तामणि ४.१–२ के अनुसार १, ३, ६, ७, १० और ११वाँ स्थान शुभ है।")}</p></article>`;
  }

  function taraCard(ctx, list) {
    const h = `<h3>${Lh("Tara today (tara bala)", "आज की तारा (तारा बल)")}</h3>`;
    if (starVaries(ctx)) return `<article class="kx-card">${h}<p>${Lh("Cannot be told: the Moon changed nakshatra during the hours you chose, so your birth star is not certain.", "बताया नहीं जा सकता: चुने गए घण्टों में चन्द्रमा ने नक्षत्र बदला, इसलिए आपका जन्म नक्षत्र निश्चित नहीं।")}</p></article>`;
    const x = list[0], next = list[1], gift = (x.bad || x.janma) && T.GIFTS[x.n];
    return `<article class="kx-card">${h}
      <p class="kx-big">${taraName(x)} <small>${Lh(`tara ${x.n} of 9`, `९ में ${NTH_F[x.n - 1]}`)}</small> ${taraMark(x)}</p>
      <p>${Lh("The Moon is in ", "चन्द्रमा ")}${nm(K.NAKS[x.nak])}${Lh("", " नक्षत्र में है")}${next ? Lh(` until ${at(x.to, ctx.now)}; then `, `। ${at(x.to, ctx.now)} से `) + `${taraName(next)} ${taraMark(next)}` : Lh(".", "।")}</p>
      ${gift ? `<p>${Lh(`Muhurta Chintamani 4.13 names a gift for this tara: ${gift[0]}.`, `मुहूर्तचिन्तामणि ४.१३ इस तारा के लिए दान बताता है: ${gift[1]}।`)}</p>` : ""}
      <p class="kx-why">${Lh("Count from your birth star to the day’s star, in rounds of nine. Vipat, Pratyari and Vadha are not good; in the second round only one quarter of each, in the third none (Muhurta Chintamani 4.11–13).", "जन्म नक्षत्र से दिन के नक्षत्र तक नौ-नौ की आवृत्ति में गिनें। विपत्, प्रत्यरि और वध शुभ नहीं; दूसरी आवृत्ति में इनका केवल एक-एक चरण, तीसरी में कोई नहीं (मु.चि. ४.११–१३)।")}</p></article>`;
  }

  function eighthCard(ctx, list) {
    const h = `<h3>${Lh("Chandrashtama", "चन्द्राष्टम")}</h3>`;
    if (signVaries(ctx) || !list.length) return "";
    const x = list[0], on = x.from <= ctx.now, after = list[1];
    return `<article class="kx-card">${h}
      <p class="kx-big">${on ? Lh("The Moon is in the 8th", "चन्द्रमा आठवीं राशि में है") + " " + mark("bad", "now", "अभी") : midnight(x.from) === midnight(ctx.now) ? Lh(`From ${time(x.from)} today`, `आज ${time(x.from)} से`) : Lh("Not today", "आज नहीं")}</p>
      <p>${on ? Lh(`Until ${at(x.to, ctx.now)}.`, `${at(x.to, ctx.now)} तक।`) + (after ? Lh(` Next from ${at(after.from, ctx.now)}.`, ` अगला ${at(after.from, ctx.now)} से।`) : "")
        : Lh(`Next: ${at(x.from, ctx.now)} to ${at(x.to, ctx.now)}.`, `अगला: ${at(x.from, ctx.now)} से ${at(x.to, ctx.now)} तक।`)}</p>
      <p class="kx-why">${Lh("The common name for the two or so days a month when the Moon is in the 8th sign from your rashi. The 8th is not one of the good places of Muhurta Chintamani 4.1–2.", "महीने के वे लगभग दो दिन जब चन्द्रमा आपकी राशि से आठवीं राशि में होता है (प्रचलित नाम)। मु.चि. ४.१–२ के शुभ स्थानों में आठवाँ नहीं है।")}</p></article>`;
  }

  function dashaCard(ctx) {
    if (starVaries(ctx)) return `<article class="kx-card"><h3>${Lh("Running period (dasha)", "चल रही दशा")}</h3><p>${Lh("Cannot be told: the dasha is counted from the birth star, which is not certain.", "बताया नहीं जा सकता: दशा जन्म नक्षत्र से गिनी जाती है, जो निश्चित नहीं।")}</p></article>`;
    const { md, ad, pd } = T.dashaAt(ctx.r.dasha, ctx.now);
    if (!md) return "";
    const row = (label, p) => `<li><span>${label}</span><b>${pName(p.lord)}</b><small>${Lh("until ", "")}${date(p.end)}${Lh("", " तक")}</small></li>`;
    return `<article class="kx-card"><h3>${Lh("Running period (dasha)", "चल रही दशा")}</h3>
      <ul class="kx-run">${row(Lh("Mahadasha", "महादशा"), md)}${ad ? row(Lh("Antardasha", "अन्तर्दशा"), ad) : ""}${pd ? row(Lh("Pratyantardasha", "प्रत्यन्तर्दशा"), pd) : ""}</ul>
      ${ctx.shift ? `<p>${Lh(`Without the exact time of birth these dates can differ by up to ${ctx.shift[0]}.`, `सही जन्म-समय के बिना ये तिथियाँ ${ctx.shift[1]} तक आगे-पीछे हो सकती हैं।`)}</p>` : ""}
      <p class="kx-why">${Lh("Vimshottari dasha divides life into periods of the nine planets (mahadasha), each into sub-periods (antardasha) and again (pratyantardasha). BPHS 46 and 51.", "विंशोत्तरी दशा जीवन को नौ ग्रहों के कालों (महादशा) में, हर काल को उप-कालों (अन्तर्दशा) और फिर प्रत्यन्तर्दशा में बाँटती है। बृ.पा.हो. ४६ और ५१।")} <a href="#kdasha">${Lh("All dates", "सारी तिथियाँ")}</a></p></article>`;
  }

  // the next seven days: the Moon's place from the birth Moon and the tara, with the times they change
  function weekList(ctx, moon, tara) {
    const rows = [];
    for (let i = 0; i < 7; i++) {
      const a = Math.max(ctx.now, midnight(ctx.now, i)), b = midnight(ctx.now, i + 1);
      const inDay = (l) => l.filter((x) => x.to > a && x.from < b);
      const parts = (l, one) => inDay(l).map((x, j) => (j ? Lh(`from ${time(x.from)} `, `${time(x.from)} से `) : "") + one(x)).join(Lh(", ", ", "));
      rows.push(`<li><b>${i === 0 ? Lh("Today", "आज") : dayShort(a)}</b>
        ${signVaries(ctx) ? "" : `<p><span>${Lh("Moon", "चन्द्र")}</span> ${parts(moon, (x) => `${Lh(ordEn(x.h), PLACE[x.h - 1])} ${x.v === "bright" ? mark("good", "good in the bright fortnight", "शुक्ल पक्ष में शुभ") : moonMark(x.v)}`)}</p>`}
        ${starVaries(ctx) ? "" : `<p><span>${Lh("Tara", "तारा")}</span> ${parts(tara, (x) => `${taraName(x)} ${taraMark(x)}`)}</p>`}</li>`);
    }
    return `<h3>${Lh("The next seven days", "अगले सात दिन")}</h3>
      <p class="kx-exp">${Lh("Moon: its place from your rashi. Tara: counted from your birth star. A time is shown where either changes during the day.", "चन्द्र: आपकी राशि से स्थान। तारा: जन्म नक्षत्र से गिनी हुई। दिन में जहाँ कोई बदलता है, वहाँ समय दिया है।")}</p>
      <ul class="kx-week">${rows.join("")}</ul>`;
  }

  // everything about the Moon for the coming week, worked out once per kundli and day
  function moonData(ctx) {
    const moon = ctx.r.planets.Mo, end = midnight(ctx.now, 7);
    return {
      moon: signVaries(ctx) ? [] : T.chandra(ctx.now, end, moon.sign, ctx.node),
      tara: starVaries(ctx) ? [] : T.taras(ctx.now, end, moon.nak),
      eighth: signVaries(ctx) ? [] : T.eighth(moon.sign, ctx.now, 2)
    };
  }

  function today(ctx) {
    const m = moonData(ctx), d = new Date(ctx.now), w = K.VARAS[d.getDay()];
    return `<section class="ksec kx-today" id="ktoday"><h2>${Lh("Today for this kundli", "इस कुण्डली के लिए आज")}</h2>
      <p class="kx-exp">${Lh("From the Moon, the running dasha and Saturn, as they stand now. Times are on this device’s clock.", "चन्द्रमा, चल रही दशा और शनि की अभी की स्थिति से। समय इस डिवाइस की घड़ी के अनुसार।")}</p>
      <p class="kx-date">${Lh(`${w[0]}, ${d.getDate()} ${MON[d.getMonth()][0]} ${d.getFullYear()}`, `${w[1]}, ${devNum(d.getDate())} ${MON[d.getMonth()][1]} ${devNum(d.getFullYear())}`)}</p>
      <div class="kx-cards">${moonCard(ctx, m.moon)}${taraCard(ctx, m.tara)}${eighthCard(ctx, m.eighth)}${dashaCard(ctx)}
        <article class="kx-card"><h3>${Lh("Saturn (Sade Sati)", "शनि (साढ़ेसाती)")}</h3><p data-kx-satline>${ctx.satLine}</p>
          <p class="kx-why">${Lh("Sade Sati is Saturn’s seven and a half years over the sign before your rashi, your rashi and the one after. It comes from later practice, not from BPHS.", "साढ़ेसाती आपकी राशि से पहले की राशि, आपकी राशि और उसके बाद की राशि पर शनि के साढ़े सात वर्ष हैं। यह बाद की परम्परा से है, बृ.पा.हो. से नहीं।")}</p></article></div>
      ${signVaries(ctx) && starVaries(ctx) ? "" : weekList(ctx, m.moon, m.tara)}
      <p class="muted small">${Lh("These are the rules of one muhurta text for choosing a day, applied to your birth Moon. They are not a forecast of what will happen. <a href=\"/kundli/method/#today\">Sources and verses</a>.", "ये एक मुहूर्त-ग्रन्थ के दिन चुनने के नियम हैं, आपके जन्म के चन्द्रमा पर लगाए हुए; क्या होगा इसकी भविष्यवाणी नहीं। <a href=\"/kundli/method/#today\">स्रोत और श्लोक</a>।")}</p></section>`;
  }

  // one strip for the overview tab
  function strip(ctx) {
    const moon = ctx.r.planets.Mo, { md, ad } = T.dashaAt(ctx.r.dasha, ctx.now);
    const bits = [];
    if (!signVaries(ctx)) { const x = T.moonState(ctx.now, moon.sign, ctx.node); bits.push(`<span>${Lh("Moon ", "चन्द्रमा ")}${fromRashi(x.h)} ${moonMark(x.v)}</span>`); }
    if (!starVaries(ctx)) { const x = T.taras(ctx.now, ctx.now + 60000, moon.nak)[0]; bits.push(`<span>${Lh("Tara ", "तारा ")}${taraName(x)} ${taraMark(x)}</span>`); }
    if (md && ad && !starVaries(ctx)) bits.push(`<span>${Lh("Dasha ", "दशा ")}${pName(md.lord)} – ${pName(ad.lord)}</span>`);
    return `<div class="kx-strip"><h3>${Lh("Today", "आज")}</h3><p>${bits.join("")}</p><button type="button" class="btn ghost noprint" data-kx-tab="today">${Lh("Today in detail", "आज विस्तार से")}</button></div>`;
  }

  /* ---------- dates ahead ---------- */
  const PHASE = { 12: ["rising phase", "पहला चरण"], 1: ["peak phase", "मध्य चरण"], 2: ["setting phase", "अन्तिम चरण"] };
  const dashaTitle = (c) => {
    const who = c.level === 1 ? c.md : c.level === 2 ? c.ad : c.pd;
    const what = c.level === 1 ? ["mahadasha", "महादशा"] : c.level === 2 ? ["antardasha", "अन्तर्दशा"] : ["pratyantardasha", "प्रत्यन्तर्दशा"];
    const inside = c.level === 1 ? ["", ""] : c.level === 2 ? [`${K.PN[c.md][0]} mahadasha`, `${K.PN[c.md][1]} महादशा`] : [`${K.PN[c.md][0]} – ${K.PN[c.ad][0]}`, `${K.PN[c.md][1]} – ${K.PN[c.ad][1]}`];
    return [`${K.PN[who][0]} ${what[0]} begins${inside[0] ? ` (in ${inside[0]})` : ""}`, `${K.PN[who][1]} ${what[1]} आरम्भ${inside[1] ? ` (${inside[1]} में)` : ""}`];
  };
  // Saturn's starts, phase changes and ends after `now`, as [{ ms, title: [en, hi] }]
  function satDates(ctx) {
    if (!ctx.sat) return [];
    const out = [], add = (ms, en, h) => { if (ms > ctx.now) out.push({ ms, title: [en, h] }); };
    ctx.sat.cycles.forEach((c) => {
      add(c.start, "Sade Sati begins", "साढ़ेसाती आरम्भ");
      c.parts.forEach((p, i) => { if (i && PHASE[p.h] && p.start - c.parts[i - 1].end < 864e5) add(p.start, `Sade Sati: ${PHASE[p.h][0]} begins`, `साढ़ेसाती: ${PHASE[p.h][1]} आरम्भ`); });
      add(c.end, "Sade Sati ends", "साढ़ेसाती समाप्त");
    });
    ctx.sat.dhaiya.forEach((x) => { add(x.start, `Saturn’s dhaiya begins (${ordEn(x.h)} from the Moon)`, `शनि की ढैय्या आरम्भ (चन्द्र से ${ho(x.h)})`); });
    return out.sort((a, b) => a.ms - b.ms);
  }
  const janmaDates = (ctx, count) => (ctx.janma || []).slice(0, count).map((x) => ({ ms: new Date(x.y, x.m - 1, x.d, 12).getTime(), title: [`Hindu birthday (janma tithi), age ${x.age}`, `जन्म-तिथि (हिन्दू जन्मदिन), आयु ${devNum(x.age)}`], day: true }));

  function upcoming(ctx) {
    const changes = (years, depth) => (starVaries(ctx) ? [] : T.dashaChanges(ctx.r.dasha, ctx.now, ctx.now + years * T.YEAR, depth));
    const ch = changes(3, 3), long = changes(40, 2);
    const picks = [...ch.slice(0, 2), long.find((x) => x.level === 2), long.find((x) => x.level === 1)].filter(Boolean);
    const list = [...new Map(picks.map((c) => [c.ms, { ms: c.ms, title: dashaTitle(c), to: "kdasha" }])).values()];
    satDates(ctx).slice(0, 2).forEach((x) => list.push({ ...x, to: "ksade" }));
    list.push(...janmaDates(ctx, 1));
    if (!signVaries(ctx)) { const e = T.eighth(ctx.r.planets.Mo.sign, ctx.now, 2).find((x) => x.from > ctx.now); if (e) list.push({ ms: e.from, title: ["Chandrashtama begins", "चन्द्राष्टम आरम्भ"] }); }
    return list.sort((a, b) => a.ms - b.ms);
  }

  function dates(ctx) {
    const rows = upcoming(ctx).map((x) => `<li><span class="kx-d">${date(x.ms)}<small>${inDays(x.ms, ctx.now)}</small></span><span>${x.to ? `<a href="#${x.to}">${Lh(esc(x.title[0]), esc(x.title[1]))}</a>` : Lh(esc(x.title[0]), esc(x.title[1]))}</span></li>`).join("");
    const noJanma = ctx.janma === false, noDasha = starVaries(ctx), noMoon = signVaries(ctx);
    // "a, b and c" from the parts that apply
    const part = (list, lang) => { const l = list.filter(Boolean).map((x) => x[lang]), last = l.pop(); return l.length ? l.join(", ") + [" and ", " और "][lang] + last : last; };
    const what = [!noDasha && ["changes of dasha", "दशा के परिवर्तन"], !noMoon && ["Saturn’s periods", "शनि की अवधियाँ"], !noJanma && ["your birthday by the Hindu calendar (same lunar month and tithi as birth, Dharmasindhu)", "हिन्दू पंचांग से आपका जन्मदिन (जन्म वाला चान्द्र मास और तिथि, धर्मसिन्धु)"], !noMoon && ["the next chandrashtama", "अगला चन्द्राष्टम"]];
    const file = [!noDasha && ["the antardasha changes of the next ten years", "अगले दस वर्षों के अन्तर्दशा-परिवर्तन"], !noMoon && ["Saturn’s periods", "शनि की अवधियाँ"], !noJanma && ["ten Hindu birthdays", "दस जन्म-तिथियाँ"]];
    const place = ctx.place && !noJanma ? Lh(` The birthday is for ${esc(ctx.place[0])}; <a href="/sanskar/janma-tithi/">change the place or see ten years</a>.`, ` जन्मदिन ${esc(ctx.place[1])} के लिए है; <a href="/sanskar/janma-tithi/">स्थान बदलें या दस वर्ष देखें</a>।`) : "";
    const any = what.some(Boolean), inFile = file.some(Boolean);
    return `<section class="ksec" id="kdates"><h2>${Lh("Dates ahead", "आनेवाली तिथियाँ")}</h2>
      ${any ? `<p class="kx-exp">${Lh(`Listed here: ${part(what, 0)}.`, `यहाँ दिए हैं: ${part(what, 1)}।`)}</p>` : `<p class="muted">${Lh("Without the birth time none of these dates can be told for this day of birth.", "जन्म के इस दिन के लिए, समय के बिना इनमें से कोई तिथि नहीं बताई जा सकती।")}</p>`}
      ${ctx.shift && !noDasha ? `<p class="kx-warn">${Lh(`The birth time is not known: dasha dates can differ by up to ${ctx.shift[0]}.`, `जन्म-समय ज्ञात नहीं: दशा की तिथियाँ ${ctx.shift[1]} तक आगे-पीछे हो सकती हैं।`)}</p>` : ""}
      ${rows ? `<ul class="kx-dates">${rows}</ul>` : ""}
      ${ctx.janma === null ? `<p class="muted small">${Lh("Working out the Hindu birthday…", "जन्म-तिथि निकाली जा रही है…")}</p>` : ""}
      ${ctx.unk && ctx.unk.tithis.length > 1 ? `<p class="muted small">${Lh("The Hindu birthday is left out: the tithi changed during the hours you chose.", "जन्म-तिथि छोड़ी गई है: चुने गए घण्टों में तिथि बदली।")}</p>` : ""}
      ${inFile ? `<p class="muted small">${Lh(`The calendar file holds ${part(file, 0)}. Open it to add them to your phone’s calendar.`, `कैलेंडर फ़ाइल में ये हैं: ${part(file, 1)}। इसे खोलकर अपने फ़ोन के कैलेंडर में जोड़ें।`)}${place}</p>
      <div class="kx-actions noprint"><button type="button" class="btn" data-kx-ics="dates">${Lh("Add these dates to calendar", "ये तिथियाँ कैलेंडर में जोड़ें")}</button>
        ${noMoon ? "" : `<button type="button" class="btn ghost" data-kx-ics="eighth">${Lh("Add chandrashtama days for a year", "साल भर के चन्द्राष्टम जोड़ें")}</button>`}</div>` : ""}</section>`;
  }

  // events for the calendar file, in the language of the moment
  function events(ctx, kind) {
    const L = hi() ? 1 : 0, who = ctx.d.name ? `: ${ctx.d.name}` : "";
    const note = [`From this kundli on Mantra Sangraha. https://mantra.amoebax.in/kundli/`, `मन्त्र संग्रह की इस कुण्डली से। https://mantra.amoebax.in/kundli/`][L];
    // a dasha date moves with the birth time, so an entry made without it says so
    const rough = ctx.shift ? [`Birth time not known: this date can differ by up to ${ctx.shift[0]}. `, `जन्म-समय ज्ञात नहीं: यह तिथि ${ctx.shift[1]} तक आगे-पीछे हो सकती है। `][L] : "";
    const ev = (k, x, extra) => ({ kind: k, ms: x.ms, title: x.title[L] + who, desc: (extra ? extra + " " : "") + (k === "dasha" ? rough : "") + note });
    if (kind === "eighth") {
      return T.eighth(ctx.r.planets.Mo.sign, ctx.now, 13).map((x) => {
        const clock = (ms) => new Date(ms).toLocaleString(hi() ? "hi-IN-u-nu-deva" : "en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
        return ev("eighth", { ms: x.from, title: ["Chandrashtama", "चन्द्राष्टम"] }, [`Moon in the 8th sign from your rashi, ${clock(x.from)} to ${clock(x.to)}.`, `चन्द्रमा आपकी राशि से आठवीं राशि में, ${clock(x.from)} से ${clock(x.to)} तक।`][L]);
      });
    }
    const clockNote = (ms) => { const d = new Date(ms); const t = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; return [`At ${t}.`, `समय ${devNum(t)}।`][L]; };
    const dasha = (starVaries(ctx) ? [] : T.dashaChanges(ctx.r.dasha, ctx.now, ctx.now + 10 * T.YEAR, 2)).map((c) => ev("dasha", { ms: c.ms, title: dashaTitle(c) }, clockNote(c.ms)));
    const sat = satDates(ctx).filter((x) => x.ms < ctx.now + 30 * T.YEAR).map((x) => ev("saturn", x, clockNote(x.ms)));
    const janma = janmaDates(ctx, 10).map((x) => ev("janma", x));
    return [...dasha, ...sat, ...janma].sort((a, b) => a.ms - b.ms);
  }

  window.KDay = { today, strip, dates, events };
})();
