/* Date-and-time pages for one year, /festivals/<id>/<year>/: the date and the time the festival's rule asks for, city by city,
   in India and abroad (window.YEAR_PAGES in src/festivals-puja.js). Dates come from the panchang engine; the times come from the
   calculators of the guide pages (assets/utsav.js, run here at build time), so a page and its guide cannot disagree. Worked out
   once per change of the engine or the lists and kept in .cache/yearly/. assets/yearly.js marks the visitor's city. */
import vm from "node:vm";
import crypto from "node:crypto";

const INDIA = ["delhi", "mumbai", "kolkata", "chennai", "bengaluru", "hyderabad", "ahmedabad", "pune", "jaipur", "lucknow", "patna", "chandigarh", "amritsar", "indore", "bhopal", "nagpur", "surat", "varanasi", "guwahati", "bhubaneswar", "kochi"];
const ABROAD = ["kathmandu", "dubai", "abudhabi", "doha", "muscat", "singapore", "kualalumpur", "perth", "melbourne", "sydney", "auckland", "suva", "london", "leicester", "birmingham", "portlouis", "nairobi", "durban", "toronto", "newyork", "edison", "washington", "atlanta", "chicago", "houston", "dallas", "losangeles", "sanjose", "vancouver", "portofspain"];

export default function (H) {
  const { page, L, Lo, esc, crumbs, FESTIVALS, INDEX, W, fs, path, ASSETS, OUT, ROOT, devNum } = H;
  const CFG = W.YEAR_PAGES;
  if (!CFG) return;
  const Y = CFG.year, FEST = Object.fromEntries(FESTIVALS.map((f) => [f.id, f]));
  for (const [id, , , , own] of CFG.list) if (own) FEST[id] = { ...(FEST[id] || {}), ...own };   // a page's own name, given with the list
  const LIST = CFG.list.filter(([id]) => FEST[id]);
  const GUIDE_OF = W.FESTIVAL_GUIDE || {};
  const t0 = performance.now();

  for (const [g, f] of [["Astronomy", "vendor/astronomy.min.js"], ["Kundli", "kundli.js"], ["Panchang", "panchang.js"]])
    if (!globalThis[g]) vm.runInThisContext(fs.readFileSync(path.join(ASSETS, f), "utf8"), { filename: f });
  const P = globalThis.Panchang;
  const CITIES = [...INDIA, ...ABROAD].filter((k) => P.PLACES[k]);

  /* ---------- the table data ---------- */
  const utsavSrc = fs.readFileSync(path.join(ASSETS, "utsav.js"), "utf8");
  const hash = crypto.createHash("sha256").update(String(Y)).update(JSON.stringify([LIST, CITIES])).update(utsavSrc);
  for (const f of ["vendor/astronomy.min.js", "kundli.js", "panchang.js"]) hash.update(fs.readFileSync(path.join(ASSETS, f)));
  const cacheFile = path.join(ROOT, ".cache", "yearly", hash.digest("hex").slice(0, 12) + ".json");
  let data = null;
  try { data = JSON.parse(fs.readFileSync(cacheFile, "utf8")); } catch (e) { /* not worked out yet */ }
  const cached = !!data;
  if (!data) {
    // utsav.js with just enough of a page round it to hand back its calculators
    const hiDigits = (s) => String(s).replace(/(<[^>]*>)|(?<![A-Za-z\d])\d+/g, (m, tag) => tag || devNum(m));
    let api = null;
    // the calculators ask for the same days over and over; each day of each city is worked out once
    const days = new Map(), day = (k, y, m, d) => { const key = `${k}|${y}|${m}|${d}`; if (!days.has(key)) days.set(key, P.day(k, y, m, d)); return days.get(key); };
    const win = { Panchang: { ...P, day }, Astronomy: globalThis.Astronomy, UTSAV_CAPTURE: (a) => { api = a; },
      MS: { devNum, esc, Lh: (en, hi) => `<span class="l-en">${en}</span><span class="l-hi" lang="hi">${hiDigits(hi)}</span>`, store: { get: (k, d) => d, set() {}, json: (k, d) => d, put() {} } } };
    const stub = { "#page-data": { textContent: JSON.stringify({ utsav: { id: "year", fest: [], t: { en: "", hi: "" }, names: {} } }) }, "[data-ut-when]": {} };
    const doc = { querySelector: (s) => stub[s] || null, querySelectorAll: () => [], documentElement: { getAttribute: () => "en" } };
    new Function("window", "document", utsavSrc)(win, doc);
    if (!api) throw new Error("yearly: assets/utsav.js did not hand back its calculators");

    data = Object.fromEntries(LIST.map(([id]) => [id, { rows: {}, tithi: null }]));
    for (const k of CITIES) {
      const pl = P.PLACES[k];
      const events = P.festivals(k, Date.UTC(Y - 1, 11, 30), Date.UTC(Y + 1, 0, 2), { lean: true, only: LIST.map((x) => x[0]) });
      api.setPlace(k);
      for (const [id, calc] of LIST) {
        const found = events.find((x) => x.id === id && x.y === Y);
        if (!found) throw new Error(`yearly: no ${id} in ${Y} for ${k}`);
        const e = { ...found, end: found.endMs ?? found.end };
        const html = api.CALC[calc](e);
        const main = [...html.matchAll(/<div class="ut-row ut-main"><dt>([\s\S]*?)<\/dt><dd>([\s\S]*?)<\/dd><\/div>/g)];
        const row = { y: e.y, m: e.m, d: e.d, dahan: e.dahan ? [e.dahan.y, e.dahan.m, e.dahan.d] : null,
          // Chhath has two arghyas; the other festivals one main time (Dhanteras: the lamp, not the next morning's bath)
          time: (id === "chhath" ? main : main.slice(0, 1)).map((x) => ({ label: x[1], value: x[2] })) };
        data[id].rows[k] = row;
        if (k === "delhi") {
          const lm = (ms) => { const l = P.local(pl, ms); return { y: l.y, m: l.m, d: l.d, h: l.h, mi: l.mi }; };
          data[id].tithi = e.start && e.end ? [lm(e.start), lm(e.end)] : null;
          data[id].sankranti = !e.start && e.ms ? lm(e.ms) : null;
        }
      }
    }
    fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
    fs.writeFileSync(cacheFile, JSON.stringify(data));
  }

  /* ---------- formatting ---------- */
  const WD = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]];
  const MON = [["January", "जनवरी"], ["February", "फ़रवरी"], ["March", "मार्च"], ["April", "अप्रैल"], ["May", "मई"], ["June", "जून"], ["July", "जुलाई"], ["August", "अगस्त"], ["September", "सितम्बर"], ["October", "अक्टूबर"], ["November", "नवम्बर"], ["December", "दिसम्बर"]];
  const wd = (o) => WD[new Date(Date.UTC(o.y, o.m - 1, o.d)).getUTCDay()];
  const dm = (o) => [`${o.d} ${MON[o.m - 1][0]}`, `${devNum(o.d)} ${MON[o.m - 1][1]}`];
  const full = (o) => [`${wd(o)[0]}, ${dm(o)[0]} ${o.y}`, `${wd(o)[1]}, ${dm(o)[1]} ${devNum(o.y)}`];
  const clock = (o) => [`${o.h % 12 || 12}:${String(o.mi).padStart(2, "0")} ${o.h < 12 ? "am" : "pm"}`, `${devNum(String(o.h).padStart(2, "0"))}:${devNum(String(o.mi).padStart(2, "0"))}`];
  const at = (o) => [`${dm(o)[0]}, ${clock(o)[0]}`, `${dm(o)[1]}, ${clock(o)[1]}`];
  const both = ([en, hi]) => L(en, hi);
  const lang = (html, l) => html.replace(l === "en" ? /<span class="l-hi" lang="hi">[\s\S]*?<\/span>/g : /<span class="l-en">[\s\S]*?<\/span>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const HOME = P.PLACES.delhi;

  const others = (cur) => LIST.filter(([id]) => id !== cur).map(([id]) => `<a class="pill" href="/festivals/${id}/${Y}/">${Lo(FEST[id].t)}</a>`).join("");
  let n = 0;
  for (const [id, , labEn, labHi] of LIST) {
    const f = FEST[id], d = data[id], home = d.rows.delhi, guide = GUIDE_OF[id];
    const holi = id === "holi";
    const cell = (r) => {
      const t = r.time.map((x) => (id === "chhath" ? `<span class="yr-part">${x.value}</span>` : x.value)).join("");
      const dahan = holi && r.dahan ? `<span class="yr-part">${both(dm({ y: r.dahan[0], m: r.dahan[1], d: r.dahan[2] }))}</span>` : "";
      return dahan + (t || L("see the guide", "विधि-पृष्ठ देखें"));
    };
    const table = (keys, capEn, capHi) => `<h3 class="ut-h3">${L(capEn, capHi)}</h3>
<div class="yr-scroll"><table class="yr-table"><thead><tr><th scope="col">${L("City", "नगर")}</th><th scope="col">${L("Date", "तारीख़")}</th><th scope="col">${L(labEn, labHi)}</th></tr></thead><tbody>${keys.map((k) => {
      const r = d.rows[k], p = P.PLACES[k], differs = r.d !== home.d || r.m !== home.m;
      return `<tr data-yr-place="${k}" data-yr-tz="${p.tz}" data-yr-date="${r.y}${String(r.m).padStart(2, "0")}${String(r.d).padStart(2, "0")}"${differs ? ' class="yr-differs"' : ""}><th scope="row">${L(esc(p.en), esc(p.hi))}</th><td>${both([`${wd(r)[0].slice(0, 3)} ${r.d} ${MON[r.m - 1][0].slice(0, 3)}`, `${wd(r)[1]}, ${dm(r)[1]}`])}</td><td>${cell(r)}</td></tr>`;
    }).join("")}</tbody></table></div>`;

    const dates = [...new Set(CITIES.map((k) => `${d.rows[k].m}/${d.rows[k].d}`))];
    // the description takes the time alone, without the note that qualifies it on the page
    const mainText = home.time.length ? lang(home.time[0].value.replace(/<small>[\s\S]*?<\/small>/g, ""), "en") : "";
    const title = { en: `${f.t.en} ${Y}: date and time`, hi: `${f.t.hi} ${devNum(Y)}: तिथि और समय` };
    const lead = [`In New Delhi, ${f.t.en} ${Y} is on ${full(home)[0]}.`, `नई दिल्ली में ${f.t.hi} ${devNum(Y)} ${full(home)[1]} को है।`];
    if (holi && home.dahan) {
      const dh = { y: home.dahan[0], m: home.dahan[1], d: home.dahan[2] };
      lead[0] = `In New Delhi, Holika Dahan ${Y} is on ${full(dh)[0]} and Holi on ${full(home)[0]}.`;
      lead[1] = `नई दिल्ली में होलिका दहन ${full(dh)[1]} को और होली ${full(home)[1]} को है।`;
    }
    const desc = `${f.t.en} ${Y}: ${wd(home)[0]} ${dm(home)[0]} in New Delhi. ${labEn}${mainText ? " " + mainText : ""}. Times for ${CITIES.length} cities in India and abroad.`;
    const facts = [];
    if (d.tithi) facts.push([["Tithi begins (India)", "तिथि आरम्भ (भारत)"], at(d.tithi[0])], [["Tithi ends (India)", "तिथि समाप्त (भारत)"], at(d.tithi[1])]);
    if (d.sankranti) facts.push([["The Sun enters Makara (India)", "मकर में सूर्य का प्रवेश (भारत)"], at(d.sankranti)]);

    page({ path: `/festivals/${id}/${Y}/`, title, desc, active: "/festivals/", bodyClass: "ut-page yr-page", scripts: ["/assets/yearly.js"],
      data: { year: { id, y: Y, t: f.t, label: { en: labEn, hi: labHi } } },
      body: `
<div class="wrap narrow ut-wrap">${crumbs([["/festivals/", { en: "Festivals", hi: "पर्व" }], [guide || `/festivals/#${f.anchor || id}`, f.t], [null, { en: String(Y), hi: devNum(Y) }]])}
<header class="page-head"><h1>${Lo(title)}</h1><p>${L(esc(lead[0]), esc(lead[1]))}</p></header>
<div class="yr-mine" data-yr-mine hidden></div>
${facts.length ? `<div class="facts ut-facts">${facts.map(([k, v]) => `<div class="fact"><span>${both(k)}</span><b>${both(v)}</b></div>`).join("")}</div>` : ""}
<p class="ut-actions">${guide ? `<a class="btn primary" href="${guide}">${L("Puja guide: what you need, steps, words", "पूजा विधि: सामग्री, क्रम, पाठ")}</a>` : ""}<a class="btn ghost" href="/reminders/">${L("All festivals in your phone’s calendar", "सभी पर्व अपने फ़ोन के कैलेंडर में")}</a></p>
<section class="ut-sec" id="cities"><h2 class="sec-title">${L("City by city", "शहर के अनुसार")}</h2>
<p class="small muted">${L("Each time is the local time of that city.", "हर समय उस शहर का स्थानीय समय है।")}${dates.length > 1 ? " " + L("Marked rows fall on a different date from New Delhi.", "चिह्नित पंक्तियों की तारीख़ नई दिल्ली से भिन्न है।") : ""}</p>
${table(INDIA.filter((k) => d.rows[k]), "India", "भारत")}
${table(ABROAD.filter((k) => d.rows[k]), "Outside India", "भारत के बाहर")}</section>
<section class="ut-sec"><h2 class="sec-title">${L("About these dates", "इन तिथियों के बारे में")}</h2>
<p>${L(esc(f.d.en), esc(f.d.hi))}</p>
<p class="small muted">${L(`Dates and times are worked out by this site’s panchang for each city. The New Delhi date was checked against Drik Panchang. A date can differ between traditions; check with your family, temple or local panchang.`, `तिथियाँ और समय इस साइट का पंचांग हर शहर के लिए निकालता है। नई दिल्ली की तारीख़ दृक् पंचांग से मिलाई गई है। परम्पराओं में तारीख़ भिन्न हो सकती है; अपने परिवार, मन्दिर या स्थानीय पंचांग से पूछ लें।`)} <a href="/festivals/#${f.anchor || id}">${L("Sources and the rule", "स्रोत और नियम")}</a></p></section>
<nav class="ut-more" aria-label="Other festivals"><h2 class="sec-title">${L(`Other festivals in ${Y}`, `${devNum(Y)} के अन्य पर्व`)}</h2><div class="pills static">${others(id)}</div></nav>
</div>` });
    INDEX.push({ u: `/festivals/${id}/${Y}/`, k: "festival", g: f.god, en: `${f.t.en} ${Y} date`, hi: `${f.t.hi} ${devNum(Y)} तिथि`, x: `${f.kw || ""} ${f.t.en} ${Y} date time muhurat ${f.t.hi} ${devNum(Y)} कब है` });
    n++;
  }
  console.log(`yearly: ${n} pages for ${Y}, ${CITIES.length} cities, ${cached ? "from .cache" : "worked out"} in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
}
