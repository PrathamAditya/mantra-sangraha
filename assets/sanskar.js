/* Sanskar tools (/sanskar/shraddha/, /sanskar/janma-tithi/, /sanskar/namakshar/): the annual shraddha date, the Hindu
   birthday (janma tithi) and the name syllables of the birth star. Everything is worked out in the browser; nothing is sent.
   Needs astronomy.min.js, kundli.js and panchang.js (window.Panchang); the page part also needs app.js and kundli-common.js.
   The calculation part (window.SanskarCalc) also runs in Node, for tools/sanskar_drik_check.cjs.

   Rules, each from a text read for this page (Nirnaya Sindhu = NS, Nirnaya Sagar Press 5th ed. 1949; Dharmasindhu = DS,
   Nirnaya Sagar Press ed. of K. R. Navare; page numbers are of those editions):
   - The tithi of death is the tithi at the moment of death: "पारणे मरणे नृणां तिथिस्तात्कालिकी स्मृता" (Naradiya, quoted NS 3
     uttarardha, ksayaha-shraddha, p. 333). The month is the lunar month ("आब्दिके पितृकार्ये च चान्द्रो मासः प्रशस्यते", Garga, ibid.).
   - The annual (pratyabdika) shraddha in parvana form is done on the day whose aparahna has the tithi: "पार्वणे त्वपराह्णव्यापिनी
     ग्राह्या ... दिनद्वये तद्व्याप्तौ तदस्पर्शे वा अंशतः समव्याप्तौ वा पूर्वा, विषमव्याप्तौ त्वधिका ग्राह्या" (DS 3 uttarardha,
     p. 216; NS p. 335 the same, citing Vriddha Gautama and Marichi). Aparahna is the fourth of five parts of the day, each of three
     muhurtas (DS ibid.: "दिनस्य पञ्च विभागास्त्रिमुहूर्तकाः ... चतुर्थोऽपराह्णः"). When the tithi touches neither afternoon NS
     (p. 336) takes the earlier day only if the tithi lasts three muhurtas before sunset there, else the later day; both are shown.
   - Ekoddishta form (some families): the day whose kutapa and rauhina muhurtas (8th and 9th of the day) have the tithi; equal or
     none: the earlier day (NS p. 335, "तेन कुतपादिरौहिणान्तो मुख्यः कालः ... अव्याप्तौ पूर्वैव"). Which form a family keeps is
     settled by regional custom (NS p. 333: "स च देशाचाराद्यवस्थित इति सर्वनिबन्धसिद्धान्तः").
   - Leap months (DS p. 216): the second and later annual shraddhas are done in the regular (shuddha) month ("द्वितीयाद्याब्दिकं तु
     शुद्धमास एव"); the first is done in the thirteenth month even when it is the leap month ("त्रयोदशेऽधिक एव प्रथमाब्दिकं
     कार्यम्"), i.e. in the first month of the same name after the death; for a death in a leap month, in a year when that month is
     again a leap month, the shraddha is in the leap month ("मलमासमृतानां तु यदा स एव मलमासो भवति तदाऽधिक एव सांवत्सरिकं न शुद्धे").
   - Pitru Paksha (Mahalaya): the same tithi in the dark fortnight after Bhadrapada Purnima ("या तिथिर्यस्य मासस्य मृताहे तु
     प्रवर्तते। सा तिथिः पितृपक्षे तु पूजनीया प्रयत्नतः", Katyayana, NS 2 p. 111), by the aparahna rule (DS 2, Mahalaya: "मृततिथौ
     सकृन्महालयपक्षे ... अपराह्णव्याप्त्यादिर्दर्शवत्"); not in a leap month ("महालयो मलमासे न कार्यः"); for a death on
     Chaturdashi or Purnima, on Dvadashi or Amavasya ("चतुर्दशीमृतस्य पौर्णमासीमृतस्य वा महालयो द्वादश्यमावास्यादितिथिषु कार्यः").
   - Hindu birthday (vardhapana, DS 3 purvardha, p. 217): "वर्षोत्तरं प्रत्यब्दं जन्मतिथौ कार्यः। तिथिद्वैधे यत्र जन्मर्क्षयोगः सा
     ग्राह्या। दिनद्वये जन्मनक्षत्रयोगसत्त्वासत्त्वयोरौदयिकी त्रिमुहूर्ताधिका ग्राह्या, त्रिमुहूर्तन्यूनत्वे पूर्वा। जन्ममासस्याधिमासत्वे
     शुद्धमासे प्रत्याब्दिकवर्धापनविधिर्न त्वधिके।"
   - Name syllables: the shatapada chakra of Narapati's Svarodaya (vv. 1-8 of that chakra: the groups अ व क ह ड, म ट प र त, न य भ ज
     ख, ग स द च ल, each with the five vowels, and three more letters after कु पु भु दु, four to each pada from Krittika, with
     Abhijit), as the verse "चूचेचोला पदेऽश्विभे लीलूलेलो यमस्य भे ..." quoted in the Piyushadhara on Muhurta Chintamani 5.11. */
(function (G) {
  "use strict";
  const DAY = 86400000, MIN = 60000;

  /* ---------- name syllables (shatapada chakra) ---------- */
  // In the order of the chakra, from Krittika, with Abhijit (28 stars x 4 padas). The consonants and vowels are those of Narapati's
  // rule (groups अ व क ह ड, म ट प र त, न य भ ज ख, ग स द च ल with the vowels a i u e o, and the extra letters घ ङ छ, ष ण ठ, ध फ ढ,
  // थ झ ञ after कु पु भु दु, shatapada chakra vv. 3-8), the same as the verse in the Piyushadhara on Muhurta Chintamani 5.11
  // ("चूचेचोला पदेऽश्विभे लीलूलेलो यमस्य भे ..."). Vowel length (कु/कू, ध/धा) is not settled by the prints read (the verse lengthens
  // vowels for the metre, Narapati writes them short, and the OCR of both is unsure there), so the spelling is the one the kundli
  // page already uses (kundli.js AKSHAR): the two pages show the same syllables.
  const CHAKRA = [
    ["krittika", "अ इ उ ए", "A I U E"], ["rohini", "ओ वा वी वू", "O Va Vi Vu"], ["mrigashira", "वे वो का की", "Ve Vo Ka Ki"], ["ardra", "कु घ ङ छ", "Ku Gha Nga Chha"],
    ["punarvasu", "के को हा ही", "Ke Ko Ha Hi"], ["pushya", "हु हे हो डा", "Hu He Ho Da"], ["ashlesha", "डी डू डे डो", "Di Du De Do"], ["magha", "मा मी मू मे", "Ma Mi Mu Me"],
    ["pphalguni", "मो टा टी टू", "Mo Ta Ti Tu"], ["uphalguni", "टे टो पा पी", "Te To Pa Pi"], ["hasta", "पू ष ण ठ", "Pu Sha Na Tha"], ["chitra", "पे पो रा री", "Pe Po Ra Ri"],
    ["swati", "रू रे रो ता", "Ru Re Ro Ta"], ["vishakha", "ती तू ते तो", "Ti Tu Te To"], ["anuradha", "ना नी नू ने", "Na Ni Nu Ne"], ["jyeshtha", "नो या यी यू", "No Ya Yi Yu"],
    ["mula", "ये यो भा भी", "Ye Yo Bha Bhi"], ["pashadha", "भू धा फा ढा", "Bhu Dha Pha Dha"], ["uashadha", "भे भो जा जी", "Bhe Bho Ja Ji"], ["abhijit", "जू जे जो खा", "Ju Je Jo Kha"],
    ["shravana", "खी खू खे खो", "Khi Khu Khe Kho"], ["dhanishta", "गा गी गु गे", "Ga Gi Gu Ge"], ["shatabhisha", "गो सा सी सू", "Go Sa Si Su"], ["pbhadrapada", "से सो दा दी", "Se So Da Di"],
    ["ubhadrapada", "दू थ झ ञ", "Du Tha Jha Nya"], ["revati", "दे दो चा ची", "De Do Cha Chi"], ["ashvini", "चू चे चो ला", "Chu Che Cho La"], ["bharani", "ली लू ले लो", "Li Lu Le Lo"]
  ].map(([id, d, r]) => ({ id, d: d.split(" "), r: r.split(" ") }));
  const NAK_ID = ["ashvini", "bharani", "krittika", "rohini", "mrigashira", "ardra", "punarvasu", "pushya", "ashlesha", "magha", "pphalguni", "uphalguni", "hasta", "chitra", "swati",
    "vishakha", "anuradha", "jyeshtha", "mula", "pashadha", "uashadha", "shravana", "dhanishta", "shatabhisha", "pbhadrapada", "ubhadrapada", "revati"];
  // nak 0..26 (0 = Ashvini) -> [{ d, r }] x 4
  const syllables = (nak) => { const c = CHAKRA.find((x) => x.id === NAK_ID[nak]); return c.d.map((d, i) => ({ d, r: c.r[i] })); };
  const ABHIJIT = CHAKRA.find((x) => x.id === "abhijit").d.map((d, i) => ({ d, r: CHAKRA.find((x) => x.id === "abhijit").r[i] }));
  // rashi of a pada: nine padas to a sign from Ashvini ("ज्ञेया मेषादिराशीनां नवभिर्नवभिः पदैः", the same verse)
  const rashiOf = (nak, pada) => Math.floor((nak * 4 + pada - 1) / 9);

  // month names for the naming rite, from Chaitra (Dharmasindhu 3, namakarana, quoting the verse "चैत्रादिमासनामानि वैकुण्ठोऽथ
  // जनार्दनः ..."; the same verse in the Piyushadhara on Muhurta Chintamani 5.11, from Vasishtha, has त्रिविक्रम for the sixth)
  const MASA_NAMA = [["Vaikuntha", "वैकुण्ठ"], ["Janardana", "जनार्दन"], ["Upendra", "उपेन्द्र"], ["Yajnapurusha", "यज्ञपुरुष"], ["Vasudeva", "वासुदेव"], ["Hari", "हरि"],
    ["Yogisha", "योगीश"], ["Pundarikaksha", "पुण्डरीकाक्ष"], ["Krishna", "कृष्ण"], ["Ananta", "अनन्त"], ["Achyuta", "अच्युत"], ["Chakri", "चक्री"]];
  const NAMA = { CHAKRA, NAK_ID, syllables, ABHIJIT, rashiOf, MASA_NAMA };

  /* ================= calculation ================= */
  function makeCalc(P, A, K) {
    const NAKW = 360 / 27;
    const moonSid = (ms) => K.sidereal("Mo", A.MakeTime(new Date(ms)));
    const civil = (ms) => { const x = new Date(ms); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; };
    const shift = (o, n) => civil(Date.UTC(o.y, o.m - 1, o.d) + n * DAY);
    const key = (o) => Date.UTC(o.y, o.m - 1, o.d);
    const wd = (o) => new Date(key(o)).getUTCDay();
    const sunOf = (pl, o) => P.sun(pl, o.y, o.m, o.d);
    const dayOf = (pl, ms) => { const l = P.local(pl, ms); return { y: l.y, m: l.m, d: l.d }; };
    // local civil time at a place -> UTC ms (offset from the place's time zone, or a given offset in minutes)
    function instant(pl, y, m, d, h, mi, s, offMin) {
      const g = Date.UTC(y, m - 1, d, h, mi, s || 0);
      if (offMin != null && isFinite(offMin)) return g - offMin * MIN;
      let o = P.offsetMin(pl.tz, g); o = P.offsetMin(pl.tz, g - o * MIN); return g - o * MIN;
    }
    // the Hindu day (sunrise to sunrise) that contains an instant, as the civil date of its sunrise
    function hinduDay(pl, ms) {
      const o = dayOf(pl, ms), a = sunOf(pl, o);
      return a.sr && ms < a.sr ? shift(o, -1) : o;
    }
    // span of tithi n (1..30) inside amanta month M (the Moon-Sun angle reaching (n-1)*12 and n*12 degrees after the new moon)
    const phase = (deg, from, days) => { const r = A.SearchMoonPhase(deg % 360, new Date(from), days); return r ? r.date.getTime() : null; };
    function span(M, n) {
      const start = n === 1 ? M.s : phase((n - 1) * 12, M.s + 0.5 * DAY, 32);
      const end = n === 30 ? M.e : start && phase(n * 12, start + MIN, 3);
      return start && end ? { n, start, end } : null;
    }
    // the panchang of a moment: tithi, paksha, lunar month (both reckonings), nakshatra and pada
    function moment(ms) {
      const n = P.tithiAt(ms), lm = P.lunarMonth(ms), lon = moonSid(ms), nak = Math.floor(lon / NAKW);
      const pada = Math.min(4, Math.floor((lon - nak * NAKW) / (NAKW / 4)) + 1);
      const sp = P.tithiSpan(ms);
      return { ms, tithi: n, paksha: n <= 15 ? "S" : "K", k: n <= 15 ? n : n - 15, amanta: lm.amanta, purnimanta: lm.purnimanta, monthStart: lm.s,
        nak, pada, lon, tithiStart: sp.start, tithiEnd: sp.end };
    }
    // overlap of [a, b) with [c, d)
    const ov = (a, b, c, d) => Math.max(0, Math.min(b, d) - Math.max(a, c));
    // the days whose window win(day) -> [start, end] overlaps the span; [{ day, ov, full }]
    function overlaps(pl, sp, win) {
      const out = [], s = shift(dayOf(pl, sp.start), -1), last = key(dayOf(pl, sp.end));
      for (let o = s, g = 0; key(o) <= last && g < 5; o = shift(o, 1), g++) {
        const w = win(o); if (!w) continue;
        const x = ov(sp.start, sp.end, w[0], w[1]);
        if (x > 0) out.push({ day: o, ov: x, full: x >= w[1] - w[0] - 1000 });
      }
      return out;
    }
    const aparahna = (pl) => (o) => { const a = sunOf(pl, o); if (!a.sr || !a.ss) return null; const L = a.ss - a.sr; return [a.sr + 0.6 * L, a.sr + 0.8 * L]; };
    const kutapa = (pl) => (o) => { const a = sunOf(pl, o); if (!a.sr || !a.ss) return null; const L = a.ss - a.sr; return [a.sr + (7 * L) / 15, a.sr + (9 * L) / 15]; };
    // pick by the DS/NS rule: one day -> it; two -> the larger share, the earlier when equal; none -> see `none`
    function pick(pl, sp, win, none) {
      const c = overlaps(pl, sp, win);
      if (c.length === 1) return { day: c[0].day, how: "one" };
      if (c.length >= 2) {
        const [a, b] = c;
        if (Math.abs(a.ov - b.ov) <= MIN) return { day: a.day, how: "equal" };
        return a.ov > b.ov ? { day: a.day, how: "more" } : { day: b.day, how: "more" };
      }
      return none();
    }
    // parvana (aparahna) day; for a tithi that touches no afternoon, the earlier day (DS) and NS's choice
    function parvanaDay(pl, sp) {
      return pick(pl, sp, aparahna(pl), () => {
        const x = hinduDay(pl, sp.start), a = sunOf(pl, x), L = a.sr && a.ss ? a.ss - a.sr : 0;
        const before = a.ss ? a.ss - Math.max(sp.start, a.sr) : 0;
        const ns = L && before >= (3 * L) / 15 ? x : shift(x, 1);
        return { day: x, how: "none", ns };
      });
    }
    const ekoddishtaDay = (pl, sp) => pick(pl, sp, kutapa(pl), () => ({ day: hinduDay(pl, sp.start), how: "none" }));

    /* ---------- the months of one name, year by year ---------- */
    // every amanta month with index i between two instants, grouped by year: [{ nija, adhika|null }]
    function monthsNamed(i, fromMs, toMs) {
      const list = P.months(fromMs, toMs), out = [];
      for (let j = 0; j < list.length; j++) {
        const M = list[j];
        if (M.idx !== i) continue;
        if (M.adhika) { const N = list[j + 1]; if (N && N.idx === i && !N.adhika) { out.push({ adhika: M, nija: N }); j++; } else out.push({ adhika: M, nija: null }); }
        else out.push({ adhika: null, nija: M });
      }
      return out;
    }

    /* ---------- annual shraddha ---------- */
    // death: UTC ms; pl: place for the dates; fromMs: list dates on or after this day; count: how many years
    function shraddha(deathMs, pl, fromMs, count) {
      count = count || 10;
      const m = moment(deathMs), i = m.amanta.i, diedAdhika = m.amanta.adhika, n = m.tithi;
      const groups = monthsNamed(i, deathMs - 40 * DAY, Math.max(fromMs, deathMs) + (count + 2) * 366 * DAY);
      const fromKey = key(dayOf(pl, fromMs));
      const list = [];
      let k = 0;
      for (const g of groups) {
        if ((g.adhika || g.nija).s <= m.monthStart + DAY) continue;   // the month of death itself (and its pair), or earlier
        k++;
        let M, why = "";
        if (k === 1) { M = g.adhika || g.nija; if (g.adhika) why = "first-adhika"; }
        else if (diedAdhika) { M = g.adhika || g.nija; if (g.adhika) why = "died-adhika"; }
        else { M = g.nija || g.adhika; if (g.adhika) why = "nija"; }
        const sp = span(M, n); if (!sp) continue;
        const p = parvanaDay(pl, sp), e = ekoddishtaDay(pl, sp);
        if (key(p.day) < fromKey) continue;
        list.push({ ...p.day, wd: wd(p.day), year: k, first: k === 1, why, how: p.how, ns: p.ns && key(p.ns) !== key(p.day) ? { ...p.ns, wd: wd(p.ns) } : null,
          ekoddishta: key(e.day) !== key(p.day) ? { ...e.day, wd: wd(e.day) } : null, start: sp.start, end: sp.end, adhikaYear: !!g.adhika, inAdhika: M.adhika });
        if (list.length >= count) break;
      }
      return { m, list, pitru: pitruList(m, pl, fromMs, count, deathMs) };
    }

    /* ---------- Pitru Paksha (Mahalaya) day for the tithi of death ---------- */
    // the dark fortnight of amanta Bhadrapada (index 5), never a leap month
    function pitruList(m, pl, fromMs, count, deathMs) {
      const k = m.k, groups = monthsNamed(5, fromMs - 60 * DAY, fromMs + (count + 1) * 366 * DAY), fromKey = key(dayOf(pl, fromMs)), out = [];
      // tithis to show: the tithi itself; for Chaturdashi or Purnima deaths, Dvadashi and Amavasya instead (DS)
      const special = (m.tithi === 15 || m.k === 14) ? "dvadashi-amavasya" : null;   // Purnima, or Chaturdashi of either paksha
      // (for a Purnima death, also Bhadrapada Purnima itself, the day of the Proshthapadi shraddha, DS 2: "भाद्रपदपौर्णमास्यां ... श्राद्धं कार्यम्")
      const want = special ? (m.tithi === 15 ? [15, 27, 30] : [27, 30]) : [m.tithi === 30 ? 30 : 15 + k];
      for (const g of groups) {
        const M = g.nija; if (!M) continue;
        const days = want.map((t) => { const sp = span(M, t); return sp ? { t, ...parvanaDay(pl, sp).day } : null; }).filter(Boolean);
        if (!days.length || key(days[days.length - 1]) < fromKey) continue;
        const firstYear = deathMs && M.s - deathMs < 365.25 * DAY;
        out.push({ days: days.map((d) => ({ ...d, wd: wd(d) })), special, firstYear, pp: pitruSpan(pl, M) });
        if (out.length >= count) break;
      }
      return out;
    }
    // first and last day of the Pitru Paksha (Pratipada to Amavasya of the dark fortnight), by the sunrise days
    function pitruSpan(pl, M) {
      const a = span(M, 16), b = span(M, 30);
      return a && b ? { from: parvanaDay(pl, a).day, to: parvanaDay(pl, b).day } : null;
    }

    /* ---------- Hindu birthday (janma tithi) ---------- */
    // the windows during which the Moon is in nakshatra `nak` between two instants
    function nakWindows(nak, a, b) {
      const out = [], H = 3600000, inN = (t) => Math.floor(moonSid(t) / NAKW) === nak;
      let t = a, cur = inN(t), st = cur ? a : null;
      const edge = (lo, hi) => { const v = inN(lo); for (let g = 0; g < 30; g++) { const md = (lo + hi) / 2; if (inN(md) === v) lo = md; else hi = md; } return (lo + hi) / 2; };
      while (t < b) {
        const t2 = Math.min(t + 2 * H, b), c2 = inN(t2);
        if (c2 !== cur) { const e = edge(t, t2); if (c2) st = e; else { out.push([st, e]); st = null; } cur = c2; }
        t = t2;
      }
      if (cur && st != null) out.push([st, b]);
      return out;
    }
    function birthdayDay(pl, sp, nak) {
      // the Hindu days the tithi touches
      const first = hinduDay(pl, sp.start), cands = [];
      for (let o = first, g = 0; g < 4; o = shift(o, 1), g++) {
        const a = sunOf(pl, o).sr, b = sunOf(pl, shift(o, 1)).sr;
        if (!a || !b) return { day: dayOf(pl, sp.start), how: "start" };
        if (a >= sp.end) break;
        if (b > sp.start) cands.push({ day: o, sr: a, next: b });
      }
      if (cands.length === 1) return { day: cands[0].day, how: "one" };
      const wins = nakWindows(nak, sp.start - DAY, sp.end + DAY);
      const yoga = cands.filter((c) => wins.some(([x, y]) => ov(Math.max(c.sr, sp.start), Math.min(c.next, sp.end), x, y) > 0));
      if (yoga.length === 1) return { day: yoga[0].day, how: "nakshatra" };
      // udaya: the first day the tithi holds at sunrise for more than three muhurtas, else the day before
      for (const c of cands) {
        if (c.sr < sp.start || c.sr >= sp.end) continue;
        const a = sunOf(pl, c.day), mu = a.ss ? (a.ss - a.sr) / 15 : DAY / 30;
        if (sp.end - c.sr >= 3 * mu) return { day: c.day, how: "sunrise", both: yoga.length === 2 };
        return { day: shift(c.day, -1), how: "short", both: yoga.length === 2 };
      }
      return { day: cands[0].day, how: "start" };
    }
    function janma(birthMs, pl, fromMs, count) {
      count = count || 10;
      const m = moment(birthMs), i = m.amanta.i, n = m.tithi;
      const groups = monthsNamed(i, birthMs - 40 * DAY, Math.max(fromMs, birthMs) + (count + 2) * 366 * DAY);
      const fromKey = key(dayOf(pl, fromMs)), list = [];
      let k = 0;
      for (const g of groups) {
        if ((g.adhika || g.nija).s <= m.monthStart + DAY) continue;   // the month of birth itself, or earlier
        const M = g.nija || g.adhika;
        k++;
        const sp = span(M, n); if (!sp) continue;
        const b = birthdayDay(pl, sp, m.nak);
        if (key(b.day) < fromKey) continue;
        list.push({ ...b.day, wd: wd(b.day), age: k, how: b.how, both: !!b.both, start: sp.start, end: sp.end, adhikaYear: !!g.adhika });
        if (list.length >= count) break;
      }
      return { m, list };
    }

    return { instant, moment, span, months: P.months, monthsNamed, parvanaDay, ekoddishtaDay, shraddha, janma, birthdayDay, syllables, ABHIJIT, rashiOf, hinduDay, dayOf, shift, key, wd, nakWindows, sunOf };
  }

  G.SanskarCalc = { make: makeCalc, NAMA };
  if (G.Panchang && G.Astronomy && G.Kundli) G.SanskarCalc.calc = makeCalc(G.Panchang, G.Astronomy, G.Kundli);
  /* ================= the page (browser only) ================= */
  function initPage() {
    const MS = G.MS, KC = G.KC, P = G.Panchang, C = G.SanskarCalc && G.SanskarCalc.calc, D = G.document;
    const root = D.querySelector("[data-sk-tool]");
    if (!root || !MS || !P || !C) return;
    const { Lh, esc, devNum, store } = MS;
    const hi = () => MS.lang() === "hi";
    const tool = root.dataset.skTool;                         // "shraddha" | "janma" | "nama"
    const form = root.querySelector("form[data-sk-form]"), out = root.querySelector("[data-sk-out]"), atSel = root.querySelector("[data-sk-at]");
    const bound = form && KC ? KC.bindForm(form) : null;
    const pad = (n) => String(n).padStart(2, "0");
    const MON = [["January", "जनवरी"], ["February", "फ़रवरी"], ["March", "मार्च"], ["April", "अप्रैल"], ["May", "मई"], ["June", "जून"], ["July", "जुलाई"], ["August", "अगस्त"],
      ["September", "सितम्बर"], ["October", "अक्टूबर"], ["November", "नवम्बर"], ["December", "दिसम्बर"]];
    const WD = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]];
    const N = NAMA;
    const fdate = (o) => Lh(`${WD[o.wd][0]}, ${o.d} ${MON[o.m - 1][0]} ${o.y}`, `${WD[o.wd][1]}, ${o.d} ${MON[o.m - 1][1]} ${o.y}`);
    const fdateShort = (o) => Lh(`${o.d} ${MON[o.m - 1][0].slice(0, 3)} ${o.y}`, `${o.d} ${MON[o.m - 1][1]} ${o.y}`);
    const tithiTxt = (n) => { const t = P.tithiName(n); if (t.k === 15) return [t.en, t.hi]; return t.p === "S" ? [`Shukla ${t.en}`, `शुक्ल ${t.hi}`] : [`Krishna ${t.en}`, `कृष्ण ${t.hi}`]; };
    const masaTxt = (x) => [(x.adhika ? "Adhika " : "") + P.MASA[x.i][0], (x.adhika ? "अधिक " : "") + P.MASA[x.i][1]];
    // "Krishna Shashthi of Magha" (purnimanta, the site's naming) and the amanta name when it differs
    function lunarLine(m) {
      const t = tithiTxt(m.tithi), pm = masaTxt(m.purnimanta), am = masaTxt(m.amanta);
      const same = m.purnimanta.i === m.amanta.i && m.purnimanta.adhika === m.amanta.adhika;
      return Lh(`${esc(pm[0])} ${esc(t[0])}${same ? "" : ` <small>(${esc(am[0])} in the amanta reckoning)</small>`}`, `${esc(pm[1])} ${esc(t[1])}${same ? "" : ` <small>(अमान्त गणना में ${esc(am[1])})</small>`}`);
    }
    const plainLunar = (m, lang) => { const t = tithiTxt(m.tithi), pm = masaTxt(m.purnimanta); return lang === "hi" ? `${pm[1]} ${t[1]}` : `${pm[0]} ${t[0]}`; };
    const err = (en, h) => { const e = new Error(en); e.hi = h; return e; };
    const errBox = (e) => `<p class="kerr" role="alert">${esc(hi() && e.hi ? e.hi : e.message)}</p>`;

    /* ---------- the place the dates are for ---------- */
    let AT = (() => { const s = P.savedPlace(); return typeof s === "string" ? s : "custom"; })();
    const savedCustom = () => { const s = P.savedPlace(); return typeof s === "string" ? null : s; };
    if (atSel) {
      const c = savedCustom();
      atSel.innerHTML = (tool !== "nama" ? `<option value="form" data-en="${esc(tool === "shraddha" ? "The place of death (above)" : "The place of birth (above)")}" data-hi="${esc(tool === "shraddha" ? "मृत्यु का स्थान (ऊपर)" : "जन्म का स्थान (ऊपर)")}"></option>` : "")
        + (c ? `<option value="custom" data-en="${esc(c.en)}" data-hi="${esc(c.hi || c.en)}"></option>` : "")
        + Object.keys(P.PLACES).map((k) => `<option value="${k}" data-en="${esc(P.PLACES[k].en)}" data-hi="${esc(P.PLACES[k].hi)}"></option>`).join("");
      atSel.querySelectorAll("option").forEach((o) => { o.textContent = hi() ? o.dataset.hi : o.dataset.en; });
      atSel.value = AT;
      atSel.addEventListener("change", () => { AT = atSel.value; if (P.PLACES[AT]) store.set("place", AT); if (last) run(last); });
    }
    function atPlace(input) {
      if (AT === "form" && input && input.tz) return { pl: { en: input.place || "", hi: input.place || "", lat: +input.lat, lon: +input.lon, tz: input.tz }, name: [input.place, input.place] };
      if (AT === "custom" && savedCustom()) { const c = savedCustom(); return { pl: c, name: [c.en, c.hi || c.en] }; }
      const k = P.PLACES[AT] ? AT : "delhi"; return { pl: P.PLACES[k], name: [P.PLACES[k].en, P.PLACES[k].hi] };
    }

    /* ---------- reading the form ---------- */
    function readForm() {
      const F = (n) => form.elements[n], v = (n) => (F(n) ? F(n).value.trim() : "");
      const d = { name: v("name").slice(0, 60), date: v("date"), time: v("time"), place: v("place").slice(0, 120), lat: v("lat"), lon: v("lon"), tz: v("tz"), off: v("off") };
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) throw tool === "shraddha" ? err("Enter the date of death.", "मृत्यु की तिथि भरें।") : err("Enter the date of birth.", "जन्म तिथि भरें।");
      const y = +d.date.slice(0, 4); if (y < 1800 || y > 2100) throw err("Dates from 1800 to 2100 are supported.", "१८०० से २१०० तक की तिथियाँ ही मान्य हैं।");
      if (d.time && !/^\d{2}:\d{2}(:\d{2})?$/.test(d.time)) throw err("The time should look like 14:30.", "समय १४:३० जैसा लिखें।");
      if (!d.time && tool === "nama") throw err("Enter the time of birth: the pada changes about every six hours. Or choose the nakshatra and pada below.", "जन्म समय भरें: पद लगभग हर छह घण्टे में बदलता है। या नीचे नक्षत्र और पद चुनें।");
      const lat = parseFloat(d.lat), lon = parseFloat(d.lon);
      if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 89.9 || Math.abs(lon) > 180) throw err("Choose the place from the list, or enter latitude and longitude under More options.", "सूची से स्थान चुनें, या ‘और विकल्प’ में अक्षांश-देशान्तर भरें।");
      const off = KC ? KC.parseOff(d.off) : null;
      if (Number.isNaN(off) || (off !== null && Math.abs(off) > 14 * 60)) throw err("The UTC offset should look like +05:30.", "यूटीसी अन्तर +05:30 जैसा लिखें।");
      if (off === null && !d.tz) throw err("Choose the place from the list, or enter the UTC offset under More options.", "सूची से स्थान चुनें, या ‘और विकल्प’ में यूटीसी अन्तर भरें।");
      if (d.tz) { try { new Intl.DateTimeFormat("en-US", { timeZone: d.tz }); } catch (e) { throw err("Unknown time zone.", "समय-क्षेत्र पहचाना नहीं गया।"); } }
      d.lat = Math.round(lat * 1e4) / 1e4; d.lon = Math.round(lon * 1e4) / 1e4; d.offMin = off;
      return d;
    }
    const placeOfInput = (d) => ({ lat: +d.lat, lon: +d.lon, tz: d.tz || "UTC", en: d.place, hi: d.place });
    const momentOf = (d) => {
      const [y, m, dd] = d.date.split("-").map(Number), [h, mi, s] = (d.time || "12:00").split(":").map(Number);
      return C.instant(placeOfInput(d), y, m, dd, h, mi, s || 0, d.offMin);
    };
    // the tithis that ran during the civil day (when no time is given)
    function tithisOfDay(d) {
      const [y, m, dd] = d.date.split("-").map(Number), pl = placeOfInput(d);
      const a = C.instant(pl, y, m, dd, 0, 0, 0, d.offMin), b = a + 86400000 - 1, list = [];
      for (let t = a, g = 0; t <= b && g < 4; g++) { const sp = P.tithiSpan(t); list.push({ n: sp.n, from: Math.max(a, sp.start), to: Math.min(b, sp.end) }); t = sp.end + 1000; }
      return list;
    }
    // "15 Jan 06:41" at the place of the input
    const dm = (d, ms) => {
      const x = d.tz ? P.local(placeOfInput(d), ms) : (() => { const q = new Date(ms + d.offMin * 60000); return { m: q.getUTCMonth() + 1, d: q.getUTCDate() }; })();
      return [`${x.d} ${MON[x.m - 1][0].slice(0, 3)} ${hm(d, ms)}`, `${x.d} ${MON[x.m - 1][1]} ${hm(d, ms)}`];
    };
    const hm = (d, ms) => {
      if (d.tz) { const l = P.local(placeOfInput(d), ms); return `${pad(l.h)}:${pad(l.mi)}`; }
      const x = new Date(ms + d.offMin * 60000); return `${pad(x.getUTCHours())}:${pad(x.getUTCMinutes())}`;
    };

    /* ---------- share links ---------- */
    const SKEYS = ["name", "date", "time", "place", "lat", "lon", "tz", "off"];
    function setHash(obj) {
      try { const h = "#s=" + KC.b64(JSON.stringify(obj)); if (G.history && G.history.replaceState) G.history.replaceState(null, "", h); else G.location.hash = h; } catch (e) { /* ignore */ }
    }
    function readHash() {
      const m = G.location.hash.match(/^#s=([A-Za-z0-9_-]+)$/); if (!m || !KC) return null;
      try { const o = JSON.parse(KC.unb64(m[1])); return o && typeof o === "object" ? o : null; } catch (e) { return null; }
    }

    /* ---------- calendar files (RFC 5545) ---------- */
    const icsEsc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    function fold(line) {
      // lines of at most 75 octets; continuation lines begin with a space (RFC 5545 3.1); never split a character
      const enc = new TextEncoder(), outL = []; let cur = "", n = 0, lim = 75;
      for (const ch of line) { const b = enc.encode(ch).length; if (n + b > lim) { outL.push(cur); cur = " "; n = 1; lim = 75; } cur += ch; n += b; }
      outL.push(cur); return outL.join("\r\n");
    }
    const ymd = (o) => `${o.y}${pad(o.m)}${pad(o.d)}`;
    const nextDay = (o) => { const x = new Date(Date.UTC(o.y, o.m - 1, o.d) + 86400000); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; };
    function hash(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16); }
    function ics(events, seed) {
      const now = new Date(), stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;
      const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mantra Sangraha//Sanskar//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
      for (const e of events) {
        L.push("BEGIN:VEVENT", `UID:sk-${e.kind}-${ymd(e)}-${hash(seed + e.kind)}@mantra.amoebax.in`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${ymd(e)}`, `DTEND;VALUE=DATE:${ymd(nextDay(e))}`,
          `SUMMARY:${icsEsc(e.title)}`, `DESCRIPTION:${icsEsc(e.desc)}`, "TRANSP:TRANSPARENT", "END:VEVENT");
      }
      L.push("END:VCALENDAR");
      return L.map(fold).join("\r\n") + "\r\n";
    }
    function download(name, text) {
      const blob = new Blob([text], { type: "text/calendar;charset=utf-8" }), url = URL.createObjectURL(blob), a = D.createElement("a");
      a.href = url; a.download = name; D.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
    }
    const T = (en, h) => (hi() ? h : en);

    /* ---------- results ---------- */
    let last = null, lastEvents = null, lastSeed = "";   // lastEvents: () => events, in the language of the moment
    let lastSave = null;   // saves the result to the family dates (assets/family.js)
    const actions = (withIcs) => `<div class="sk-actions noprint">${withIcs ? `<button type="button" class="btn" data-sk-ics>${Lh("Add to calendar", "कैलेंडर में जोड़ें")}</button>` : ""}${tool === "nama" ? "" : `<button type="button" class="btn" data-sk-save>${Lh("Save to family dates", "परिवार की तिथियों में सहेजें")}</button>`}<button type="button" class="btn ghost" data-sk-copy>${Lh("Copy link", "लिंक कॉपी करें")}</button><button type="button" class="btn ghost" data-sk-print>${Lh("Print", "छापें")}</button></div>`;
    const priest = tool === "nama" ? `<p class="sk-priest">${Lh("Families and regions follow different tables and customs. Please follow your family priest.", "कुलों और क्षेत्रों में भिन्न सारणियाँ और रीतियाँ हैं। कृपया अपने कुल-पुरोहित का मार्गदर्शन लें।")}</p>`
      : `<p class="sk-priest">${Lh("Customs differ between families and regions. Please confirm the day with your family priest.", "कुल और क्षेत्र के अनुसार रीतियाँ भिन्न होती हैं। कृपया दिन की पुष्टि अपने कुल-पुरोहित से कर लें।")}</p>`;
    const whoLine = (d, en, h) => d.name ? `<p class="sk-who">${Lh(`${en} <b>${esc(d.name)}</b>`, `${h} <b>${esc(d.name)}</b>`)}</p>` : "";

    function chooser(d, list, en, h) {
      return `<div class="sk-choose"><p>${Lh(en, h)}</p><div class="sk-choose-b">${list.map((x) => {
        const t = tithiTxt(x.n), when = `${hm(d, x.from)}–${hm(d, x.to)}`;
        return `<button type="button" class="btn" data-sk-time="${hm(d, (x.from + x.to) / 2)}">${Lh(`${esc(when)}: ${esc(t[0])}`, `${esc(when)}: ${esc(t[1])}`)}</button>`;
      }).join("")}</div></div>`;
    }

    function renderShraddha(d) {
      if (!d.time) {
        const list = tithisOfDay(d);
        if (list.length > 1) return chooser(d, list, "The tithi changed during that day. Choose the part of the day in which the death happened (local time at the place of death):", "उस दिन तिथि बदली थी। दिन का वह भाग चुनें जिसमें मृत्यु हुई (मृत्यु-स्थान का स्थानीय समय):");
      }
      const ms = momentOf(d), A = atPlace(d), now = Date.now();
      if (ms > now) throw err("The date of death is in the future.", "मृत्यु की तिथि भविष्य में है।");
      const r = C.shraddha(ms, A.pl, now, 10), m = r.m;
      const t1 = dm(d, m.tithiStart), t2 = dm(d, m.tithiEnd), tSpan = Lh(`${t1[0]} to ${t2[0]}`, `${t1[1]} से ${t2[1]} तक`);
      const note = (x) => {
        const bits = [];
        if (x.first) bits.push(Lh("First annual shraddha.", "पहला वार्षिक श्राद्ध।"));
        if (x.why === "first-adhika") bits.push(Lh("This year has a leap month of the same name; for the first year the Dharmasindhu takes the leap month.", "इस वर्ष इसी नाम का अधिक मास है; पहले वर्ष के लिए धर्मसिन्धु अधिक मास लेता है।"));
        if (x.why === "nija") bits.push(Lh("This year has a leap month of the same name; the shraddha is in the regular month (Dharmasindhu).", "इस वर्ष इसी नाम का अधिक मास है; श्राद्ध शुद्ध (निज) मास में होता है (धर्मसिन्धु)।"));
        if (x.why === "died-adhika") bits.push(Lh("The death was in a leap month and this year has that leap month again, so the shraddha is in the leap month (Dharmasindhu).", "मृत्यु अधिक मास में हुई थी और इस वर्ष वही अधिक मास फिर है, इसलिए श्राद्ध अधिक मास में (धर्मसिन्धु)।"));
        if (x.how === "equal") bits.push(Lh("The tithi covers the afternoon of two days equally; the earlier day is taken.", "तिथि दो दिनों के अपराह्न में बराबर है; पहला दिन लिया जाता है।"));
        if (x.how === "none") bits.push(Lh(`The tithi reaches the afternoon of neither day. The Dharmasindhu takes the earlier day (shown); the Nirnaya Sindhu would take ${fdateShort(x.ns || x)}.`, `तिथि किसी भी दिन के अपराह्न में नहीं है। धर्मसिन्धु पहला दिन लेता है (यही दिखाया है); निर्णयसिन्धु के अनुसार ${fdateShort(x.ns || x)}।`));
        if (x.ekoddishta) bits.push(Lh(`If your family keeps the annual shraddha as ekoddishta (midday rule): ${fdateShort(x.ekoddishta)}.`, `यदि आपके कुल में वार्षिक श्राद्ध एकोद्दिष्ट (मध्याह्न नियम) से होता है: ${fdateShort(x.ekoddishta)}।`));
        return bits.length ? `<small>${bits.join(" ")}</small>` : "";
      };
      const annual = r.list.map((x) => `<li><span class="sk-d">${fdate(x)}</span>${note(x)}</li>`).join("");
      const pitru = r.pitru.map((x) => {
        const lab = (t) => (t === 15 ? [`Bhadrapada Purnima (Proshthapadi shraddha)`, `भाद्रपद पूर्णिमा (प्रौष्ठपदी श्राद्ध)`] : tithiTxt(t));
        const days = x.days.map((dd) => `<span class="sk-d">${fdate(dd)}</span> <small>${Lh(esc(lab(dd.t)[0]), esc(lab(dd.t)[1]))}</small>`).join("<br>");
        return `<li>${days}${x.firstYear ? `<small>${Lh("Within a year of the death: the Dharmasindhu says the Mahalaya in the first year may be done or left (कृताकृतः).", "मृत्यु के एक वर्ष के भीतर: धर्मसिन्धु के अनुसार पहले वर्ष का महालय किया भी जा सकता है और छोड़ा भी (कृताकृतः)।")}</small>` : ""}</li>`;
      }).join("");
      const ppRange = r.pitru[0] && r.pitru[0].pp ? `<p class="small muted">${Lh(`Pitru Paksha ${r.pitru[0].days[0].y}: ${fdateShort(r.pitru[0].pp.from)} to ${fdateShort(r.pitru[0].pp.to)} (Pratipada to Amavasya).`, `पितृपक्ष ${r.pitru[0].days[0].y}: ${fdateShort(r.pitru[0].pp.from)} से ${fdateShort(r.pitru[0].pp.to)} तक (प्रतिपदा से अमावस्या)।`)}</p>` : "";
      const special = r.pitru[0] && r.pitru[0].special ? `<p class="sk-n">${Lh("For a death on Chaturdashi or Purnima the Dharmasindhu says the Mahalaya is done not on that tithi but on Dvadashi, Amavasya or a similar day; both are shown. Chaturdashi of the Pitru Paksha is kept for those who died by weapons, accidents and the like. For a Purnima death the day of Bhadrapada Purnima is also shown: the Dharmasindhu has the Proshthapadi shraddha on it, and almanacs list the Purnima shraddha there (popular practice).", "चतुर्दशी या पूर्णिमा को मृत्यु होने पर धर्मसिन्धु कहता है कि महालय उस तिथि को नहीं, द्वादशी, अमावस्या या ऐसे दिन होता है; दोनों दिखाए हैं। पितृपक्ष की चतुर्दशी शस्त्र, दुर्घटना आदि से मरे लोगों के लिए है। पूर्णिमा को मृत्यु होने पर भाद्रपद पूर्णिमा का दिन भी दिखाया है: धर्मसिन्धु उस दिन प्रौष्ठपदी श्राद्ध बताता है, और पंचांग पूर्णिमा श्राद्ध वहीं देते हैं (लोक-प्रचलित)।")}</p>` : "";
      const nm = d.name ? `: ${d.name}` : "";
      lastSave = () => G.FamilyDates.save(G.FamilyDates.fromMoment("shraddha", m, ms, d.name || T("Unnamed", "बिना नाम"), d.date));
      lastEvents = () => { const ev = [];
      for (const x of r.list) ev.push({ kind: "shraddha", y: x.y, m: x.m, d: x.d, title: T(`Annual shraddha${nm} (${plainLunar(m, "en")})`, `वार्षिक श्राद्ध${nm} (${plainLunar(m, "hi")})`), desc: T(`Tithi of death: ${plainLunar(m, "en")}. Dates for ${A.name[0]}, by the afternoon (aparahna) rule. Confirm with your family priest. https://mantra.amoebax.in/sanskar/shraddha/`, `मृत्यु-तिथि: ${plainLunar(m, "hi")}। ${A.name[1]} के लिए, अपराह्न नियम से। कुल-पुरोहित से पुष्टि कर लें। https://mantra.amoebax.in/sanskar/shraddha/`) });
      for (const x of r.pitru) for (const dd of x.days) ev.push({ kind: "pitru", y: dd.y, m: dd.m, d: dd.d, title: T(`Pitru Paksha shraddha${nm} (${tithiTxt(dd.t)[0]})`, `पितृपक्ष श्राद्ध${nm} (${tithiTxt(dd.t)[1]})`), desc: T(`Mahalaya shraddha for the tithi of death. Dates for ${A.name[0]}. https://mantra.amoebax.in/sanskar/shraddha/`, `मृत्यु-तिथि का महालय श्राद्ध। ${A.name[1]} के लिए। https://mantra.amoebax.in/sanskar/shraddha/`) });
      return ev; };
      return `${whoLine(d, "In memory of", "स्मृति में:")}
<div class="sk-leaf"><div class="sk-leaf-h"><h2>${Lh("Tithi of death", "मृत्यु-तिथि")}</h2></div>
<dl class="sk-grid"><div><dt>${Lh("Tithi", "तिथि")}</dt><dd><b>${lunarLine(m)}</b></dd></div>
<div><dt>${Lh("The tithi ran", "तिथि का समय")}</dt><dd>${tSpan}<small>${Lh("local time at the place of death", "मृत्यु-स्थान का स्थानीय समय")}</small></dd></div>
<div><dt>${Lh("Death", "मृत्यु")}</dt><dd>${(() => { const [yy, mm, dd] = d.date.split("-").map(Number), t = d.time ? " " + esc(d.time.slice(0, 5)) : ""; return Lh(`${dd} ${MON[mm - 1][0]} ${yy}${t}`, `${dd} ${MON[mm - 1][1]} ${yy}${t}`); })()}<small>${esc(d.place || "")}</small></dd></div></dl></div>
<section class="sk-block"><h2 class="sk-h">${Lh("Annual shraddha, the next ten years", "वार्षिक श्राद्ध, अगले दस वर्ष")}</h2>
<p class="small muted">${Lh(`Dates for ${esc(A.name[0])}: the day on which the tithi of death holds in the afternoon (aparahna), in the same lunar month.`, `${esc(A.name[1])} के लिए: वह दिन जिसके अपराह्न में मृत्यु-तिथि हो, उसी चान्द्र मास में।`)}</p>
<ol class="sk-dates">${annual}</ol></section>
<section class="sk-block"><h2 class="sk-h">${Lh("Pitru Paksha (Mahalaya) shraddha", "पितृपक्ष (महालय) श्राद्ध")}</h2>
<p class="small muted">${Lh("The same tithi in the dark fortnight after Bhadrapada Purnima, by the afternoon rule.", "भाद्रपद पूर्णिमा के बाद के कृष्ण पक्ष में वही तिथि, अपराह्न नियम से।")}</p>${special}${ppRange}
<ol class="sk-dates">${pitru}</ol></section>
${actions(true)}${priest}`;
    }

    function renderJanma(d) {
      if (!d.time) {
        const list = tithisOfDay(d);
        if (list.length > 1) return chooser(d, list, "The tithi changed during that day. Choose the part of the day in which the birth happened (local time at the place of birth):", "उस दिन तिथि बदली थी। दिन का वह भाग चुनें जिसमें जन्म हुआ (जन्म-स्थान का स्थानीय समय):");
      }
      const ms = momentOf(d), A = atPlace(d), now = Date.now();
      if (ms > now) throw err("The date of birth is in the future.", "जन्म की तिथि भविष्य में है।");
      const r = C.janma(ms, A.pl, now, 10), m = r.m;
      const howTxt = { nakshatra: ["On this day the tithi of birth meets the birth star.", "इस दिन जन्म-तिथि और जन्म-नक्षत्र साथ हैं।"], sunrise: ["The tithi holds at sunrise.", "सूर्योदय पर तिथि है।"],
        short: ["The tithi holds at sunrise for less than three muhurtas, so the day before is taken.", "सूर्योदय पर तिथि तीन मुहूर्त से कम है, इसलिए पहला दिन लिया गया।"], one: ["The tithi falls within this one day.", "तिथि इसी एक दिन में है।"], start: ["", ""] };
      const items = r.list.map((x) => `<li><span class="sk-d">${fdate(x)}</span>${howTxt[x.how][0] ? `<small>${Lh(howTxt[x.how][0], howTxt[x.how][1])}${x.adhikaYear ? " " + Lh("A leap month of the same name falls this year; the birthday is in the regular month.", "इस वर्ष इसी नाम का अधिक मास है; जन्मदिन शुद्ध मास में।") : ""}</small>` : ""}</li>`).join("");
      lastSave = () => G.FamilyDates.save(G.FamilyDates.fromMoment("birthday", m, ms, d.name || T("Unnamed", "बिना नाम"), d.date));
      lastEvents = () => r.list.map((x) => ({ kind: "janma", y: x.y, m: x.m, d: x.d, title: T(`Hindu birthday${d.name ? ": " + d.name : ""} (${plainLunar(m, "en")})`, `जन्म-तिथि${d.name ? ": " + d.name : ""} (${plainLunar(m, "hi")})`),
        desc: T(`Janma tithi: ${plainLunar(m, "en")}; birth star ${P.NAKSHATRA[m.nak][0]}. Dates for ${A.name[0]}. https://mantra.amoebax.in/sanskar/janma-tithi/`, `जन्म-तिथि: ${plainLunar(m, "hi")}; जन्म-नक्षत्र ${P.NAKSHATRA[m.nak][1]}। ${A.name[1]} के लिए। https://mantra.amoebax.in/sanskar/janma-tithi/`) }));
      const namaLink = `/sanskar/namakshar/#s=${KC.b64(JSON.stringify(Object.assign(pick(d), { t: "n" })))}`;
      return `${whoLine(d, "Birthday of", "जन्मदिन:")}
<div class="sk-leaf"><div class="sk-leaf-h"><h2>${Lh("At birth", "जन्म के समय")}</h2></div>
<dl class="sk-grid"><div><dt>${Lh("Janma tithi", "जन्म-तिथि")}</dt><dd><b>${lunarLine(m)}</b></dd></div>
<div><dt>${Lh("Birth star", "जन्म-नक्षत्र")}</dt><dd><b>${Lh(esc(P.NAKSHATRA[m.nak][0]), esc(P.NAKSHATRA[m.nak][1]))}</b><small>${Lh(`pada ${m.pada}`, `${m.pada} चरण`)}</small></dd></div>
<div><dt>${Lh("Moon sign", "राशि")}</dt><dd><b>${Lh(esc(P.RASHI[Math.floor(m.lon / 30)][0]), esc(P.RASHI[Math.floor(m.lon / 30)][1]))}</b></dd></div></dl></div>
<section class="sk-block"><h2 class="sk-h">${Lh("Hindu birthday, the next ten years", "जन्म-तिथि, अगले दस वर्ष")}</h2>
<p class="small muted">${Lh(`Dates for ${esc(A.name[0])}, by the rule of the Dharmasindhu.`, `${esc(A.name[1])} के लिए, धर्मसिन्धु के नियम से।`)}</p>${now - ms < 365.25 * 86400000 ? `<p class="sk-n">${Lh("In the first year the Dharmasindhu has the birthday rite done every month on the tithi of birth; the yearly dates begin after that.", "पहले वर्ष में धर्मसिन्धु के अनुसार जन्मदिन की विधि हर मास जन्म-तिथि को होती है; वार्षिक तिथियाँ उसके बाद आरम्भ होती हैं।")}</p>` : ""}
<ol class="sk-dates">${items}</ol></section>
<p class="noprint"><a class="linkbtn" href="${namaLink}">${Lh("Name syllables for this birth star", "इस जन्म-नक्षत्र के नाम-अक्षर")} →</a></p>
${actions(true)}${priest}`;
    }

    function namaCard(nak, pada, m) {
      const syl = N.syllables(nak), ra = N.rashiOf(nak, pada);
      const cells = syl.map((s, i) => `<li class="${i === pada - 1 ? "on" : ""}"><b lang="sa">${esc(s.d)}</b><span class="l-en">${esc(s.r)}</span><small>${Lh(`pada ${i + 1}`, `${i + 1} चरण`)}</small></li>`).join("");
      const mn = m ? N.MASA_NAMA[m.amanta.i] : null;
      return `<div class="sk-leaf"><div class="sk-leaf-h"><h2>${Lh("Birth star", "जन्म-नक्षत्र")}</h2></div>
<dl class="sk-grid"><div><dt>${Lh("Nakshatra", "नक्षत्र")}</dt><dd><b>${Lh(esc(P.NAKSHATRA[nak][0]), esc(P.NAKSHATRA[nak][1]))}</b><small>${Lh(`pada ${pada}`, `${pada} चरण`)}</small></dd></div>
<div><dt>${Lh("Rashi of this pada", "इस चरण की राशि")}</dt><dd><b>${Lh(esc(P.RASHI[ra][0]), esc(P.RASHI[ra][1]))}</b></dd></div>
${mn ? `<div><dt>${Lh("Month name (Dharmasindhu)", "मास-नाम (धर्मसिन्धु)")}</dt><dd><b>${Lh(esc(mn[0]), esc(mn[1]))}</b><small>${Lh(`born in ${esc(P.MASA[m.amanta.i][0])} (amanta)`, `${esc(P.MASA[m.amanta.i][1])} (अमान्त) में जन्म`)}</small></dd></div>` : ""}</dl>
<p class="sk-syl-h">${Lh("The four syllables of this nakshatra; the one for this pada is marked", "इस नक्षत्र के चार अक्षर; इस चरण का अक्षर चिह्नित है")}</p>
<ol class="sk-syl">${cells}</ol>
<p class="sk-big">${Lh(`For pada ${pada}: <b lang="sa">${esc(syl[pada - 1].d)}</b> (${esc(syl[pada - 1].r)})`, `${pada} चरण के लिए: <b lang="sa">${esc(syl[pada - 1].d)}</b>`)}</p></div>`;
    }
    function renderNama(d) {
      const ms = momentOf(d), m = C.moment(ms);
      lastEvents = null;
      return `${whoLine(d, "For", "")}${namaCard(m.nak, m.pada, m)}${actions(false)}${priest}`;
    }
    const pick = (d) => { const o = {}; for (const k of SKEYS) if (d[k]) o[k] = d[k]; return o; };

    function run(d) {
      last = d;
      try {
        const html = tool === "shraddha" ? renderShraddha(d) : tool === "janma" ? renderJanma(d) : renderNama(d);
        out.innerHTML = html; out.hidden = false;
        lastSeed = JSON.stringify(pick(d)) + AT;
        setHash(Object.assign(pick(d), { t: tool[0], at: AT }));
      } catch (e) { out.innerHTML = errBox(e); out.hidden = false; if (G.console) console.error(e); }
    }

    form && form.addEventListener("submit", (e) => {
      e.preventDefault();
      try { run(readForm()); out.scrollIntoView({ behavior: "smooth", block: "start" }); }
      catch (x) { out.innerHTML = errBox(x); out.hidden = false; }
    });
    out && out.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-sk-time")) { form.elements.time.value = b.dataset.skTime; try { run(readForm()); } catch (x) { out.innerHTML = errBox(x); } }
      else if (b.hasAttribute("data-sk-ics") && lastEvents) { const ev = lastEvents(); if (ev.length) download(tool === "shraddha" ? "shraddha.ics" : "janma-tithi.ics", ics(ev, lastSeed)); }
      else if (b.hasAttribute("data-sk-copy")) { MS.copyText(G.location.href); }
      else if (b.hasAttribute("data-sk-save") && lastSave && G.FamilyDates) {
        lastSave();
        const a = D.createElement("a"); a.className = "btn"; a.href = "/jeevan/dates/"; a.innerHTML = Lh("Saved. Open family dates", "सहेजा गया। परिवार की तिथियाँ खोलें"); b.replaceWith(a);
      }
      else if (b.hasAttribute("data-sk-print")) G.print();
    });

    // choose the nakshatra and pada directly (name syllables)
    const pf = root.querySelector("form[data-sk-pick]");
    if (pf) {
      const ns = pf.elements.nak, ps = pf.elements.pada;
      ns.innerHTML = P.NAKSHATRA.map((x, i) => `<option value="${i}" data-en="${esc(x[0])}" data-hi="${esc(x[1])}">${esc(hi() ? x[1] : x[0])}</option>`).join("");
      ps.innerHTML = [1, 2, 3, 4].map((i) => `<option value="${i}" data-en="${i}" data-hi="${devNum(i)}">${hi() ? devNum(i) : i}</option>`).join("");
      pf.addEventListener("submit", (e) => {
        e.preventDefault();
        const nak = +ns.value, pada = +ps.value; last = null; lastEvents = null;
        out.innerHTML = namaCard(nak, pada, null) + actions(false) + priest; out.hidden = false;
        setHash({ t: "n", nk: nak, pd: pada });
        out.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    // open a shared link
    const h = readHash();
    if (h) {
      if (h.at && (h.at === "form" || h.at === "custom" || P.PLACES[h.at])) { AT = h.at; if (atSel) atSel.value = AT; }
      if (pf && h.nk != null && h.nk >= 0 && h.nk < 27) { pf.elements.nak.value = h.nk; pf.elements.pada.value = Math.min(4, Math.max(1, +h.pd || 1)); pf.requestSubmit ? pf.requestSubmit() : pf.dispatchEvent(new Event("submit")); }
      else if (form && h.date) {
        const d = {}; for (const k of SKEYS) d[k] = h[k] == null ? "" : String(h[k]).slice(0, 120);
        if (bound) bound.fill(Object.assign({ node: "mean" }, d));
        try { run(readForm()); } catch (x) { out.innerHTML = errBox(x); out.hidden = false; }
      }
    }
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initPage); else initPage();
  }
})(typeof window !== "undefined" ? window : globalThis);
