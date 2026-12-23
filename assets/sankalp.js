/* /sankalp/: the words said before a puja or japa, with the time and place of this moment filled in from the panchang
   engine. The two forms follow two printed books (cited on the page, pages/sankalp.mjs); only the blanks they leave are
   filled. Name and gotra stay in this browser (localStorage "sankalp", not synced with an account). */
(function () {
  "use strict";
  const root = document.querySelector("[data-skl]");
  if (!root) return;
  const MS = window.MS, P = window.Panchang, K = window.Kundli, A = window.Astronomy;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const out = $("[data-skl-text]");
  if (!MS || !P || !K || !A) { out.textContent = "पंचांग लोड नहीं हो सका। पृष्ठ फिर से लोड करें।"; return; }
  const { T, Lh, store, esc, devNum, toast, copyText } = MS;

  /* ---------- the Sanskrit words for each blank (locative, as the books' "अमुक ..." blanks are) ---------- */
  // the sixty years of the lunisolar cycle, in the order of Sewell and Dikshit, The Indian Calendar (1896), Table I
  const YEARS = ["प्रभव", "विभव", "शुक्ल", "प्रमोद", "प्रजापति", "अङ्गिरा", "श्रीमुख", "भाव", "युव", "धातृ", "ईश्वर", "बहुधान्य", "प्रमाथि", "विक्रम", "वृष", "चित्रभानु", "सुभानु", "तारण", "पार्थिव", "व्यय",
    "सर्वजित्", "सर्वधारि", "विरोधि", "विकृति", "खर", "नन्दन", "विजय", "जय", "मन्मथ", "दुर्मुख", "हेमलम्ब", "विलम्ब", "विकारि", "शार्वरि", "प्लव", "शुभकृत्", "शोभकृत्", "क्रोधि", "विश्वावसु", "पराभव",
    "प्लवङ्ग", "कीलक", "सौम्य", "साधारण", "विरोधकृत्", "परिधावि", "प्रमादि", "आनन्द", "राक्षस", "अनल", "पिङ्गल", "कालयुक्त", "सिद्धार्थि", "रौद्र", "दुर्मति", "दुन्दुभि", "रुधिरोद्गारि", "रक्ताक्ष", "क्रोधन", "क्षय"];
  const MASA = ["चैत्र", "वैशाख", "ज्येष्ठ", "आषाढ", "श्रावण", "भाद्रपद", "आश्विन", "कार्तिक", "मार्गशीर्ष", "पौष", "माघ", "फाल्गुन"];
  const RITU = ["वसन्तऋतौ", "ग्रीष्मऋतौ", "वर्षर्तौ", "शरदृतौ", "हेमन्तऋतौ", "शिशिरऋतौ"];
  const TITHI = ["प्रतिपदायां", "द्वितीयायां", "तृतीयायां", "चतुर्थ्यां", "पञ्चम्यां", "षष्ठ्यां", "सप्तम्यां", "अष्टम्यां", "नवम्यां", "दशम्यां", "एकादश्यां", "द्वादश्यां", "त्रयोदश्यां", "चतुर्दश्यां"];
  const VARA = ["रवि", "सोम", "भौम", "बुध", "गुरु", "शुक्र", "शनि"];
  const NAK = ["अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरो", "आर्द्रा", "पुनर्वसु", "पुष्य", "आश्लेषा", "मघा", "पूर्वाफाल्गुनी", "उत्तराफाल्गुनी", "हस्त", "चित्रा", "स्वाती", "विशाखा", "अनुराधा", "ज्येष्ठा", "मूल",
    "पूर्वाषाढा", "उत्तराषाढा", "श्रवण", "धनिष्ठा", "शतभिषा", "पूर्वाभाद्रपदा", "उत्तराभाद्रपदा", "रेवती"];
  const YOGA = ["विष्कम्भ", "प्रीति", "आयुष्मान्", "सौभाग्य", "शोभन", "अतिगण्ड", "सुकर्म", "धृति", "शूल", "गण्ड", "वृद्धि", "ध्रुव", "व्याघात", "हर्षण", "वज्र", "सिद्धि", "व्यतीपात", "वरीयान्", "परिघ", "शिव", "सिद्ध", "साध्य", "शुभ", "शुक्ल", "ब्रह्म", "ऐन्द्र", "वैधृति"];
  const KARANA = ["बव", "बालव", "कौलव", "तैतिल", "गर", "वणिज", "विष्टि", "शकुनि", "चतुष्पद", "नाग", "किंस्तुघ्न"];
  const RASHI = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनू", "मकर", "कुम्भ", "मीन"];
  const PURPOSE = { puja: "पूजनम्", japa: "जपम्", path: "पाठम्", vrat: "व्रतम्" };

  /* ---------- what the reader typed ---------- */
  const saved = (() => { const o = store.json("sankalp", {}); return o && typeof o === "object" ? o : {}; })();
  const form = $("[data-skl-form]");
  const field = (n) => form.elements[n];
  const clean = (s) => String(s || "").replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, 60);
  for (const n of ["name", "gotra", "what", "purpose", "gender", "month", "year", "len"]) {
    if (saved[n] != null && field(n)) field(n).value = saved[n];
  }
  if (saved.month == null) field("month").value = store.get("calendarMode", "") === "amanta" ? "amanta" : "purnimanta";
  const place = P.placeOf(P.savedPlace());
  field("place").value = saved.place != null && saved.placeFor === place.en ? saved.place : place.hi || "";
  function remember() {
    const o = { placeFor: place.en };
    for (const n of ["name", "gotra", "what", "purpose", "gender", "month", "year", "len", "place"]) o[n] = clean(field(n).value);
    store.put("sankalp", o);
  }

  /* ---------- the moment ---------- */
  let now = Date.now();
  function moment() {
    const l = P.local(place, now);
    let D = P.day(place, l.y, l.m, l.d);
    // the Hindu day begins at sunrise: before it, the weekday is still the previous one
    if (now < D.from) { const p = new Date(Date.UTC(l.y, l.m - 1, l.d) - 86400000); D = P.day(place, p.getUTCFullYear(), p.getUTCMonth() + 1, p.getUTCDate()); }
    const at = (list) => list.find((x) => now >= x.start && now < x.end) || list[list.length - 1];
    const t = A.MakeTime(new Date(now)), sign = (g) => Math.floor(K.sidereal(g, t) / 30);
    const sun = sign("Su"), lm = P.lunarMonth(now);
    return {
      wd: D.wd, tithi: at(D.tithi), nak: at(D.nakshatra), yoga: at(D.yoga), karana: at(D.karana),
      sun, moon: sign("Mo"), guru: sign("Ju"), amanta: lm.amanta, purnimanta: lm.purnimanta,
      // lunisolar cycle: (current Shaka year + 11) divided by 60, the remainder (Sewell and Dikshit, art. 62)
      year: ((P.samvat(now).shaka + 1 + 11 - 1) % 60) + 1,
      uttara: sun >= 9 || sun < 3   // Makara to Mithuna (Dharmasindhu 1: from Makara sankranti north, from Karka south)
    };
  }

  /* ---------- the words ---------- */
  function words(m) {
    const gap = "……";
    const month = field("month").value === "amanta" ? m.amanta : m.purnimanta;
    const f = field("gender").value === "f";
    const name = clean(field("name").value) || gap, gotra = clean(field("gotra").value) || gap;
    const place_ = clean(field("place").value);
    const purpose = PURPOSE[field("purpose").value] || PURPOSE.puja, what = clean(field("what").value);
    return {
      year: `${clean(field("year").value) || YEARS[m.year - 1]}`,
      ayana: m.uttara ? "उत्तरायणे" : "दक्षिणायने",
      ritu: RITU[Math.floor(m.amanta.i / 2)],
      masa: `${month.adhika ? "अधिक" : ""}${MASA[month.i]}मासे`,
      paksha: m.tithi.p === "S" ? "शुक्लपक्षे" : "कृष्णपक्षे",
      tithi: `${m.tithi.k === 15 ? (m.tithi.p === "S" ? "पूर्णिमायां" : "अमावास्यायां") : TITHI[m.tithi.k - 1]} तिथौ`,
      vara: `${VARA[m.wd]}वासरे`,
      nak: `${NAK[m.nak.i]}नक्षत्रे`,
      yoga: `${YOGA[m.yoga.i]}योगे`,
      karana: `${KARANA[m.karana.i]}करणे`,
      moon: `${RASHI[m.moon]}राशिस्थिते चन्द्रे`,
      sun: `${RASHI[m.sun]}राशिस्थिते श्रीसूर्ये`,
      guru: `${RASHI[m.guru]}राशिस्थिते देवगुरौ`,
      place: place_ ? `${place_} क्षेत्रे` : "पुण्यक्षेत्रे",
      who: f ? `${gotra}गोत्रोत्पन्ना ${name} नाम्नी अहं` : `${gotra}गोत्रोत्पन्नः ${name} नामा अहं`,
      // पूजनम् + अहं = पूजनमहं; a bare deity name joins it as one compound (श्रीगणेशपूजनमहं), a typed phrase stays apart
      act: `${what ? what + (/\s|स्य$|याः$|[्ंः]$/.test(what) ? " " : "") : ""}${purpose.slice(0, -2)}महं करिष्ये`
    };
  }
  // the long form: Grahayajna Prayoga of Shambhunath, pp. 8–9
  const longForm = (w) => ["ॐ विष्णुर्विष्णुर्विष्णुः श्रीमद्भगवतो महापुरुषस्य विष्णोराज्ञया प्रवर्तमानस्य",
    "अद्य श्रीब्रह्मणो द्वितीये परार्द्धे विष्णुपदे श्रीश्वेतवाराहकल्पे वैवस्वतमन्वन्तरे अष्टाविंशतिमे युगे कलिप्रथमचरणे",
    `जम्बूद्वीपे भूर्लोके भारतवर्षे भरतखण्डे आर्यावर्तैकदेशे ${w.place}`,
    `विक्रमशके बौद्धावतारे ${w.year}नामसंवत्सरे श्रीसूर्ये ${w.ayana} ${w.ritu}`,
    `महामाङ्गल्यप्रदमासोत्तमे मासे ${w.masa} ${w.paksha} ${w.tithi} ${w.vara}`,
    `${w.nak} ${w.yoga} ${w.karana}`,
    `${w.moon} ${w.sun} ${w.guru} शेषेषु ग्रहेषु यथायथाराशिस्थानस्थितेषु सत्सु`,
    "एवं ग्रहगुणगणविशेषणविशिष्टायां शुभपुण्यतिथौ",
    `${w.who}`,
    "मम आत्मनः श्रुतिस्मृतिपुराणोक्तफलप्राप्त्यर्थं कायिकवाचिकमानसिकसांसर्गिकचतुर्विधपातकदुरितक्षयद्वारा धर्मार्थकाममोक्षचतुर्विधलक्ष्मीप्राप्त्यर्थं श्रीपरमेश्वरप्रीत्यर्थं",
    `${w.act} ।`].join("\n");
  // the short form: Sandhyopasana Prayoga Vidhi (1919), p. 2
  const shortForm = (w) => ["ॐ अद्यैतस्य ब्रह्मणोऽह्नि द्वितीये परार्द्धे श्रीश्वेतवाराहकल्पे",
    "जम्बूद्वीपे भरतखण्डे आर्यावर्तैकदेशान्तर्गते पुण्यक्षेत्रे कलियुगे कलिप्रथमचरणे",
    `${w.year}संवत्सरे ${w.masa} ${w.paksha} ${w.tithi} ${w.vara}`,
    `${w.who}`,
    `${w.act} ।`].join("\n");

  /* ---------- drawing ---------- */
  function render() {
    const m = moment(), w = words(m);
    const plain = (field("len").value === "short" ? shortForm : longForm)(w);
    out.innerHTML = esc(plain).replace(/\n/g, "<br>");   // script.js then shows it in the reader's chosen script
    const l = P.local(place, now), pad = (n) => String(n).padStart(2, "0");
    const MON = [["January", "जनवरी"], ["February", "फ़रवरी"], ["March", "मार्च"], ["April", "अप्रैल"], ["May", "मई"], ["June", "जून"], ["July", "जुलाई"], ["August", "अगस्त"], ["September", "सितम्बर"], ["October", "अक्टूबर"], ["November", "नवम्बर"], ["December", "दिसम्बर"]];
    $("[data-skl-when]").innerHTML = Lh(
      `For ${l.d} ${MON[l.m - 1][0]} ${l.y}, ${l.h % 12 || 12}:${pad(l.mi)} ${l.h < 12 ? "am" : "pm"}, ${esc(place.en)}`,
      `${devNum(l.d)} ${MON[l.m - 1][1]} ${devNum(l.y)}, ${devNum(pad(l.h))}:${devNum(pad(l.mi))}, ${esc(place.hi || place.en)} के लिए`);
    field("year").setAttribute("placeholder", YEARS[m.year - 1]);
    $$("[data-skl-v]").forEach((td) => { const v = w[td.dataset.sklV]; td.textContent = v; });
  }
  form.addEventListener("input", () => { remember(); render(); });
  form.addEventListener("change", () => { remember(); render(); });
  form.addEventListener("submit", (e) => e.preventDefault());
  $("[data-skl-now]").addEventListener("click", () => { now = Date.now(); render(); toast(T("Filled in for this moment", "इस समय के अनुसार भरा गया")); });
  $("[data-skl-copy]").addEventListener("click", async () => toast((await copyText(out.innerText)) ? T("Copied", "कॉपी हुआ") : T("Could not copy. Select the text and copy it.", "कॉपी नहीं हुआ। पाठ चुनकर कॉपी करें।")));
  render();
})();
