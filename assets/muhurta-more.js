/* More activities for /muhurta/: the childhood samskaras (MC ch. 5), shop, buying and selling (MC 2.16-17) and setting
   out on a journey (MC 11.9-10). Loaded before assets/muhurta.js, which takes these rules, tags and "not checked" lists
   into its own tables. Muhurta Chintamani (MC), Sanskrit Wikisource numbering; "commentary" marks a reading taken from
   the Hindi anuvada. Lagna, ages and birth data are not checked. The two general rules of MC ch. 1 (B3, B5) apply to
   every activity; B1 (no Dakshinayana, MC 5.26) only where that verse names the rite (mundan, upanayana).
   Each rule is [id, verse, kind, name, test(D, ctx) -> [ok, en, hi]]; D is Panchang.day(). */
(function (G) {
  "use strict";
  const WD = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]];
  // nakshatra indexes, 0 = Ashvini
  const DHRUVA = [3, 11, 20, 25], KSHIPRA = [12, 0, 7], MRIDU = [4, 26, 13, 16], CHARA = [14, 6, 21, 22, 23];
  const RIKTA = (k) => k === 4 || k === 9 || k === 14;

  const tl = (t) => [(t.p === "S" ? "Shukla " : "Krishna ") + t.en, (t.p === "S" ? "शुक्ल " : "कृष्ण ") + t.hi];
  const sankranti = (D, ctx) => ctx.sans.some((s) => s.ms >= D.from && s.ms < D.to);
  const nakIn = (list) => (D) => { const n = D.nakshatra[0]; return [list.includes(n.i), n.en, n.hi]; };
  const wdIn = (list) => (D) => [list.includes(D.wd), WD[D.wd][0], WD[D.wd][1]];
  const tithiOk = (ok) => (D, ctx) => [ok(D.tithi[0], D, ctx), ...tl(D.tithi[0])];
  // the tithi rules that also leave out the sankranti day
  const tithiAndSankranti = (ok) => (D, ctx) => (sankranti(D, ctx) ? [false, "sankranti day", "संक्रान्ति का दिन"] : tithiOk(ok)(D, ctx));
  const masaName = (D) => [(D.masa.adhika ? "Adhika " : "") + D.masa.en, (D.masa.adhika ? "अधिक " : "") + D.masa.hi];
  const notMonth = (list) => (D) => [!list.includes(D.masa.i), ...masaName(D)];
  // Harishayana, from Ashadha Shukla 11 to Kartika Shukla 11 (months 3 to 7, purnimanta names)
  function harishayana(D) {
    const t = D.tithi[0], m = D.masa.i;
    const in_ = (m === 3 && !D.masa.adhika && t.p === "S" && t.k >= 11) || (m > 3 && m < 7) || (m === 7 && (D.masa.adhika || t.p === "K" || t.k <= 11));
    return [!in_, in_ ? "Harishayana" : "not Harishayana", in_ ? "हरिशयन" : "हरिशयन नहीं"];
  }
  // a tithi that begins and ends between two sunrises
  function kshaya(D) {
    const x = D.tithi.some((t) => t.start > D.sunrise && t.end < D.nextSunrise);
    return [!x, x ? "a tithi is lost this day" : "none", x ? "इस दिन तिथि-क्षय है" : "नहीं"];
  }
  // MC 5.54: the days without study that fall on a bright tithi, and the sankranti day
  function anadhyaya(D, ctx) {
    const t = D.tithi[0], hit = [[2, 2], [3, 10], [9, 11], [10, 12]].some(([m, k]) => D.masa.i === m && !D.masa.adhika && t.p === "S" && t.k === k);
    if (sankranti(D, ctx)) return [false, "sankranti day", "संक्रान्ति का दिन"];
    return [!hit, hit ? "a day without study" : "no", hit ? "अनध्याय तिथि" : "नहीं"];
  }

  const R = (id, src, kind, en, hi, test) => ({ id, src, kind, en, hi, test });
  const UTTARAYANA = (D) => { const u = D.ayana.en === "Uttarayana"; return [u, D.ayana.en, u ? "उत्तरायण" : "दक्षिणायन"]; };
  const PARVA = (t) => t.n === 15 || t.n === 30 || t.n === 23 || t.k === 14;

  const ACTS = {
    namakarana: {
      rules: [
        R("N1", "5.11", "text", "Tithi (no parva or rikta)", "तिथि (पर्व और रिक्ता नहीं)", tithiAndSankranti((t) => !PARVA(t) && !RIKTA(t.k))),
        R("N2", "5.11", "text", "Nakshatra", "नक्षत्र", nakIn([...DHRUVA, ...MRIDU, ...KSHIPRA, ...CHARA])),
        R("N3", "5.11", "commentary", "Weekday", "वार", wdIn([1, 3, 4, 5]))
      ],
      not: ["The text gives the eleventh or twelfth day after birth; the finder does not ask the date of birth.", "ग्रन्थ जन्म के ग्यारहवें या बारहवें दिन को कहता है; यह खोज जन्म की तारीख़ नहीं पूछती।"]
    },
    annaprashana: {
      rules: [
        R("A1", "5.17", "text", "Tithi", "तिथि", tithiOk((t) => !RIKTA(t.k) && ![1, 6, 8, 11, 12].includes(t.k) && t.n !== 30)),
        R("A2", "5.17", "text", "Weekday", "वार", wdIn([1, 3, 4, 5])),
        R("A3", "5.17", "text", "Nakshatra", "नक्षत्र", nakIn([...DHRUVA, ...MRIDU, ...KSHIPRA, ...CHARA])),
        R("A4", "5.17", "commentary", "Paksha", "पक्ष", (D) => { const s = D.tithi[0].p === "S"; return [s, s ? "Shukla" : "Krishna", s ? "शुक्ल" : "कृष्ण"]; })
      ],
      not: ["The child’s age: even months from the sixth for a boy, odd months from the fifth for a girl. The commentary also asks for the forenoon.", "बालक की आयु: पुत्र के लिए छठे से सम मास, पुत्री के लिए पाँचवें से विषम मास। टीका पूर्वाह्न भी कहती है।"]
    },
    karnavedha: {
      rules: [
        R("K1", "5.24", "text", "Month (not Chaitra or Pausha)", "मास (चैत्र, पौष नहीं)", notMonth([0, 9])),
        R("K2", "5.24", "text", "Harishayana", "हरिशयन", harishayana),
        R("K3", "5.24", "text", "Lost tithi", "तिथि-क्षय", kshaya),
        R("K4", "5.24", "text", "Rikta tithi", "रिक्ता तिथि", tithiOk((t) => !RIKTA(t.k))),
        R("K5", "5.24", "text", "Weekday", "वार", wdIn([1, 3, 4, 5])),
        R("K6", "5.24", "text", "Nakshatra", "नक्षत्र", nakIn([21, 22, 6, 4, 26, 13, 16, 12, 0, 7]))
      ],
      not: ["The month of birth, the birth star’s tara, and the child’s age: the sixth to eighth month, the twelfth or sixteenth day, or an odd year.", "जन्म-मास, जन्म-तारा और बालक की आयु: छठा से आठवाँ मास, बारहवाँ या सोलहवाँ दिन, या विषम वर्ष।"]
    },
    mundan: {
      ayana: true,
      rules: [
        R("C1", "5.29", "text", "Tithi", "तिथि", tithiAndSankranti((t) => ![1, 4, 6, 8, 9, 12, 14].includes(t.k) && t.n !== 15 && t.n !== 30)),
        R("C2", "5.29", "text", "Month (not Chaitra)", "मास (चैत्र नहीं)", notMonth([0])),
        R("C3", "5.29", "text", "Weekday", "वार", wdIn([1, 3, 4, 5])),
        R("C4", "5.29", "text", "Nakshatra", "नक्षत्र", nakIn([17, 4, 26, 13, ...CHARA, ...KSHIPRA]))
      ],
      not: ["The child’s age (from the third year, in odd years), and the cases of MC 5.31 and 5.33: the mother more than five months pregnant (not counted for a child over five), or an eldest child in the month of Jyeshtha.", "बालक की आयु (तीसरे वर्ष से, विषम वर्ष), और मु.चि. ५.३१, ५.३३ की स्थितियाँ: माता का पाँच मास से अधिक का गर्भ (पाँच वर्ष से बड़े बालक पर नहीं), या ज्येष्ठ सन्तान के लिए ज्येष्ठ मास।"]
    },
    vidyarambha: {
      rules: [
        R("L1", "5.37", "text", "Ayana", "अयन", UTTARAYANA),
        R("L2", "5.37", "text", "Tithi", "तिथि", tithiOk((t) => [2, 3, 5, 6, 10, 11, 12].includes(t.k))),
        R("L3", "5.37", "commentary", "Weekday", "वार", wdIn([1, 3, 4, 5])),
        R("L4", "5.37", "text", "Nakshatra", "नक्षत्र", nakIn([...KSHIPRA, 21, 14, 26, 6, 5, 13, 16]))
      ],
      not: ["The child’s age (the fifth year). The verse begins with the worship of Ganesha, Vishnu, Sarasvati and Lakshmi.", "बालक की आयु (पाँचवाँ वर्ष)। श्लोक पहले गणेश, विष्णु, सरस्वती और लक्ष्मी के पूजन को कहता है।"]
    },
    upanayana: {
      ayana: true,
      rules: [
        R("U1", "5.40", "text", "Tithi", "तिथि", tithiOk((t) => (t.p === "S" ? [2, 3, 5, 10, 11, 12] : [2, 3, 5]).includes(t.k))),
        R("U2", "5.40", "text", "Weekday", "वार", wdIn([0, 1, 3, 4, 5])),
        R("U3", "5.40", "text", "Nakshatra", "नक्षत्र", nakIn([...KSHIPRA, ...DHRUVA, 8, ...CHARA, 18, ...MRIDU, 10, 19, 24, 5])),
        R("U4", "5.54", "text", "Days without study", "अनध्याय", anadhyaya)
      ],
      not: ["The boy’s age (MC 5.39), the strength of Jupiter and of the Veda’s planet (MC 5.43–47), and the hour: not in the afternoon (5.40) or at pradosha (5.48).", "बालक की आयु (मु.चि. ५.३९), गुरु और शाखेश का बल (मु.चि. ५.४३–४७), और समय: अपराह्न (५.४०) या प्रदोष (५.४८) में नहीं।"]
    },
    shop: {
      rules: [
        R("S1", "2.17", "text", "Tithi (not rikta)", "तिथि (रिक्ता नहीं)", tithiOk((t) => !RIKTA(t.k))),
        R("S2", "2.17", "text", "Weekday (not Tuesday)", "वार (मंगलवार नहीं)", wdIn([0, 1, 3, 4, 5, 6])),
        R("S3", "2.17", "text", "Nakshatra", "नक्षत्र", nakIn([...MRIDU, ...DHRUVA, ...KSHIPRA]))
      ],
      not: ["The lagna: the verse bars Kumbha and asks for the Moon and Venus in it.", "लग्न: श्लोक कुम्भ लग्न को वर्जित करता है और लग्न में चन्द्र-शुक्र चाहता है।"]
    },
    buy: {
      rules: [R("Y1", "2.16", "text", "Nakshatra", "नक्षत्र", nakIn([26, 23, 0, 14, 21, 13]))],
      not: ["MC 2.16 names only the nakshatra. It also says not to sell in a buying nakshatra, nor buy in a selling one.", "मु.चि. २.१६ केवल नक्षत्र बताता है। वह यह भी कहता है कि ख़रीद के नक्षत्र में बेचें नहीं और बेचने के नक्षत्र में ख़रीदें नहीं।"]
    },
    sell: {
      rules: [R("Z1", "2.17", "text", "Nakshatra", "नक्षत्र", nakIn([10, 19, 24, 15, 2, 8, 1]))],
      not: ["The verse also asks for a good tithi, without naming it, and gives rules for the lagna.", "श्लोक शुभ तिथि भी कहता है, पर नाम नहीं देता, और लग्न के नियम बताता है।"]
    },
    yatra: {
      rules: [
        R("T1", "11.9", "text", "Tithi", "तिथि", tithiOk((t) => ![4, 6, 8, 9, 12, 14].includes(t.k) && t.n !== 1 && t.n !== 15 && t.n !== 30)),
        R("T2", "11.9", "text", "Nakshatra", "नक्षत्र", nakIn([0, 6, 16, 4, 7, 26, 12, 21, 22]))
      ],
      not: ["The traveller’s birth sign and stars, the lagna and the rest of the chapter. A journey that has to be made is not put off for a date.", "यात्री की राशि और नक्षत्र, लग्न और अध्याय के शेष नियम। जो यात्रा आवश्यक हो, उसे तिथि के लिए न टालें।"]
    }
  };

  /* MC 11.10: the direction not to set out in, by weekday and by nakshatra */
  const DIR = [["east", "पूर्व"], ["south", "दक्षिण"], ["west", "पश्चिम"], ["north", "उत्तर"]];
  const DIR_WD = { 1: 0, 6: 0, 4: 1, 0: 2, 5: 2, 2: 3, 3: 3 }, DIR_NAK = { 17: 0, 24: 1, 3: 2, 11: 3 };
  function barred(wd, nak) {
    const d = [...new Set([DIR_WD[wd], DIR_NAK[nak]].filter((x) => x !== undefined))];
    return { en: d.map((i) => DIR[i][0]).join(" and "), hi: d.map((i) => DIR[i][1]).join(" और ") };
  }

  G.MuhurtaMore = { ACTS, barred };
})(typeof window !== "undefined" ? window : globalThis);
