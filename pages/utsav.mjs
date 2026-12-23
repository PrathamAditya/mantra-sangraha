/* Festival guide pages, /festivals/<id>/ (content: window.UTSAV_GUIDES in src/festivals-more.js). Each page: the date and the muhurta
   for the visitor's place (assets/utsav.js, from the panchang engine by festival id), how the muhurta is reckoned with its source, a
   samagri checklist, numbered steps with the verses the texts give, what to recite, the katha where it has a source, regional ways,
   sources, and a print stylesheet (assets/css/utsav.css). Also adds search words to the festival entries of src/festivals-more.js. */
export default function (H) {
  const { page, L, Lo, Lp, esc, nl, crumbs, itemUrl, itemTitle, itemKind, TEXT, MANTRA, KINDS, GODS, GOD_PROFILES, FESTIVALS, INDEX, W, translit, fs, path, ASSETS, devNum } = H;
  const GUIDES = W.UTSAV_GUIDES || [];
  if (!GUIDES.length) return;
  const FEST = Object.fromEntries(FESTIVALS.map((f) => [f.id, f]));
  const GUIDE_OF = W.FESTIVAL_GUIDE || {};
  // the story many families tell on the night (the katha calls it popular tradition): where to read of it
  const TOLD = { holi: [["/read/prahlada-stuti/", "Prahlada Stuti", "प्रह्लाद स्तुति"], ["/gods/narasimha/", "Narasimha", "नरसिंह"]], diwali: [["/gods/rama/", "Rama", "राम"]] };
  const tale = (g) => TOLD[g.id] ? `<p class="ut-noprint">${L("From the story many families tell:", "कई घरों में कही जानेवाली कथा से:")}</p><div class="pills static ut-noprint">${TOLD[g.id].map(([h, en, hi]) => `<a class="pill" href="${h}">${L(en, hi)}</a>`).join("")}</div>` : "";
  const has = (id) => !!(id && (TEXT[id] || MANTRA[id]));
  const MALA = fs.existsSync(path.join(ASSETS, "mala.js"));
  const scripts = ["/assets/vendor/astronomy.min.js", "/assets/kundli.js", "/assets/panchang.js", "/assets/utsav.js"].concat(MALA ? ["/assets/mala.js"] : []);
  const P = (o, cls = "") => (o ? `<p${cls ? ` class="${cls}"` : ""}>${Lo(o)}</p>` : "");
  const color = (g) => (GOD_PROFILES[g.god] || GOD_PROFILES.universal).color;
  const color2 = (g) => (GOD_PROFILES[g.god] || GOD_PROFILES.universal).color2;
  const srcLink = (url, en = "Read the source", hi = "स्रोत पढ़ें") => (url ? ` <a href="${esc(url)}" rel="noopener">${L(en, hi)}</a>` : "");
  const pill = (id) => `<a class="pill" href="${itemUrl(id)}"><small>${Lo(KINDS[itemKind(id)])}</small>${Lo(itemTitle(id))}</a>`;
  const festLink = (id) => FEST[id] ? `<a class="pill" href="${GUIDE_OF[id] || "/festivals/#" + id}">${Lo(FEST[id].t)}</a>` : "";
  const godName = (g) => (g.god !== "universal" && GODS[g.god] ? `<a href="/gods/${g.god}/">${Lo(GODS[g.god])}</a>` : "");

  const saBlock = (s) => s.sa ? `<div class="ut-sa"><p class="sa" lang="sa">${nl(s.sa)}</p><p class="rom">${nl(translit(s.sa, "sa"))}</p>${s.m ? P(s.m, "ut-mean") : ""}${s.src ? `<p class="cite">${Lo(s.src)}</p>` : ""}</div>` : "";
  // the words of a short mantra or aarti, shown under the step that uses it; long texts are linked only
  const WORDS_MAX = 3500;
  const line = (x, lang) => `<p class="sa" lang="${lang}">${nl(x)}</p><p class="rom">${nl(translit(x, lang))}</p>`;
  const words = (id) => {
    if (MANTRA[id]) return line(MANTRA[id].sa, "sa");
    const t = TEXT[id];
    return !t || t.v.reduce((n, v) => n + v.x.length, 0) > WORDS_MAX ? "" : t.v.map((v) => line(v.x, v.lang || t.lang)).join("");
  };
  const stepLink = (s) => {
    if (s.page) return `<a class="linkbtn ut-noprint" href="${s.page}">${L("The daily puja, step by step", "दैनिक पूजा, क्रम से")} →</a>`;
    if (!has(s.link)) return "";
    const w = words(s.link);
    return `${w ? `<details class="ut-words ut-noprint"><summary>${L("Show the words", "पाठ देखें")}</summary><div>${w}</div></details>` : ""}<a class="linkbtn ut-noprint" href="${itemUrl(s.link)}">${Lo(itemTitle(s.link))} →</a>`;
  };
  const steps = (g) => `<ol class="ut-steps">${g.steps.map((s, i) => `<li><span class="ut-sn">${Lp(i + 1)}</span><div><h3>${Lo(s.t)}</h3>${P(s.d)}${saBlock(s)}${stepLink(s)}</div></li>`).join("")}</ol>`;
  const samagri = (g) => `<ul class="ut-list">${g.samagri.map((x, i) => `<li><label><input type="checkbox" data-ut-item="${i}"><span>${Lo(x)}</span></label></li>`).join("")}</ul>
${g.samagriNote ? P(g.samagriNote, "small muted") : ""}<p class="ut-noprint"><button type="button" class="linkbtn ut-clear" data-ut-clear>${L("Clear the ticks", "टिक हटाएँ")}</button> <span class="small muted">${L("Ticks are kept on this device only.", "टिक केवल इसी डिवाइस पर रहते हैं।")}</span></p>`;
  // a guide may take its katha from the vrat entry of the same day (src/vrat.js)
  const kathaOf = (g) => g.katha || (g.kathaFrom && ((W.VRATS || []).find((v) => v.id === g.kathaFrom) || {}).katha) || null;
  const katha = (g) => kathaOf(g)
    ? `<article class="story ut-katha"><h3>${Lo(kathaOf(g).t)}</h3>${kathaOf(g).p.map((p) => P(p)).join("")}<p class="cite">${L("Source: ", "स्रोत: ")}${Lo(kathaOf(g).src)}${srcLink(kathaOf(g).url)}</p></article>`
    : g.nokatha ? `<p class="ut-nokatha">${Lo(g.nokatha)}${g.vrat ? ` <a href="${g.vrat}">${L("The vrat page", "व्रत पृष्ठ")} →</a>` : ""}</p>` : "";
  const sources = (g) => `<ul class="ut-src">${g.sources.map((s) => `<li>${Lo(s)}${srcLink(s.url, "Link", "लिंक")}</li>`).join("")}</ul>`;
  const fact = (k, v) => (v ? `<div class="fact"><span>${Lo(k)}</span><b>${v}</b></div>` : "");
  const otherGuides = (g) => GUIDES.filter((x) => x.id !== g.id).map((x) => `<a class="pill" href="/festivals/${x.id}/">${Lo(x.nav || x.t)}</a>`).join("");

  for (const g of GUIDES) {
    const recite = (g.recite || []).filter(has);
    const japa = MALA && g.japa && MANTRA[g.japa] ? `<button type="button" class="btn ghost" data-mala-open='${JSON.stringify({ id: g.japa, target: 1 })}'><span>${L("Japa: ", "जप: ")}${Lo(MANTRA[g.japa].t)}</span></button>` : "";
    const add = has(g.sadhana) ? `<button type="button" class="btn ghost ut-add" data-sadhana-add='${JSON.stringify({ kind: TEXT[g.sadhana] ? "text" : "mantra", id: g.sadhana })}'></button>` : "";
    const fests = g.fest.filter((id) => FEST[id]).map((id) => `<a class="pill" href="/festivals/#${id}">${Lo(FEST[id].t)}</a>`).join("");
    const related = (g.related || []).map(festLink).join("");
    // this year's date city by city (pages/yearly.mjs)
    const yp = W.YEAR_PAGES, years = yp ? g.fest.filter((id) => FEST[id] && yp.list.some((x) => x[0] === id)).map((id) => { const t = (yp.list.find((x) => x[0] === id)[4] || {}).t || FEST[id].t; return `<a class="pill" href="/festivals/${id}/${yp.year}/">${L(`${esc(t.en)} ${yp.year}`, `${esc(t.hi)} ${devNum(yp.year)}`)}</a>`; }).join("") : "";
    const data ={ utsav: { id: g.id, calc: g.calc, fest: g.fest, t: g.nav || g.t, names: Object.fromEntries(g.fest.filter((id) => FEST[id]).map((id) => [id, FEST[id].t])), fallback: g.fallback || null, sandhi: !!g.sandhi } };
    page({ path: `/festivals/${g.id}/`, title: g.t, active: "/festivals/", scripts, data, theme: [color(g), color2(g)], bodyClass: "ut-page",
      desc: `${g.short.en} Dates and muhurta worked out for your place.`,
      body: `
<div class="wrap narrow ut-wrap">${crumbs([["/festivals/", { en: "Festivals", hi: "पर्व" }], [null, g.nav || g.t]])}
<header class="page-head"><h1>${Lo(g.t)}</h1><p>${Lo(g.short)}</p></header>
<div class="ut-actions ut-noprint"><button type="button" class="btn primary" data-ut-do>${L("Do the puja step by step", "पूजा करें, एक-एक चरण")}</button>${japa}<button type="button" class="btn ghost" data-ut-print>${L("Print this guide", "यह विधि छापें")}</button>${add}</div>
<nav class="ut-toc ut-noprint" aria-label="${esc("On this page")}"><a href="#when">${L("Date and time", "तिथि और समय")}</a><a href="#samagri">${L("What you need", "सामग्री")}</a><a href="#steps">${L("Steps", "विधि")}</a>${recite.length ? `<a href="#recite">${L("What to recite", "क्या पढ़ें")}</a>` : ""}<a href="#katha">${L("Katha", "कथा")}</a><a href="#regional">${L("Regional ways", "क्षेत्रीय रीतियाँ")}</a><a href="#sources">${L("Sources", "स्रोत")}</a></nav>
<section class="ut-sec" id="when"><h2 class="sec-title">${L("Date and muhurta for your place", "आपके स्थान के लिए तिथि और मुहूर्त")}</h2>
<div class="ut-bar ut-noprint"><label>${L("Place", "स्थान")} <select data-ut-place aria-label="Place"></select></label></div>
<div class="ut-when" data-ut-when aria-live="polite"><p class="small muted">${L("Working out the date for your place…", "आपके स्थान के लिए तिथि निकाली जा रही है…")}</p></div>
<noscript><p class="small muted">${L("Dates are worked out in your browser and need JavaScript.", "तिथियाँ आपके ब्राउज़र में निकाली जाती हैं, इसके लिए जावास्क्रिप्ट चाहिए।")}</p></noscript>
<div class="facts ut-facts">${fact({ en: "When", hi: "कब" }, Lo(g.when))}${fact({ en: "Deity", hi: "देवता" }, godName(g))}${fact({ en: "Festival calendar", hi: "पर्व कैलेंडर" }, fests ? `<span class="pills static">${fests}</span>` : "")}${fact({ en: "The fast", hi: "व्रत" }, g.vrat ? `<a href="${g.vrat}">${L("How the vrat is kept, and its katha", "व्रत की विधि और कथा")} →</a>` : "")}</div>
${years ? `<p class="ut-related ut-noprint">${L("Other cities, in India and abroad: ", "भारत और बाहर के अन्य नगर: ")}<span class="pills static">${years}</span></p>` : ""}
<h3 class="ut-h3">${L("How the time is reckoned", "समय कैसे निकाला जाता है")}</h3><ul class="ut-rules">${g.rules.map((r) => `<li>${Lo(r)}</li>`).join("")}</ul></section>
<section class="ut-sec" id="samagri"><h2 class="sec-title">${L("What you need", "पूजा सामग्री")}</h2>${samagri(g)}<p class="ut-noprint ut-send"><button type="button" class="btn ghost" data-ut-share>${L("Share the list", "सूची भेजें")}</button><button type="button" class="btn ghost" data-ut-copy>${L("Copy the list", "सूची कॉपी करें")}</button> <span class="small muted">${L("Ticked things are left out.", "टिक की हुई वस्तुएँ छोड़ दी जाती हैं।")}</span></p></section>
<section class="ut-sec" id="steps"><h2 class="sec-title">${L("The puja, step by step", "पूजा विधि, क्रम से")}</h2><p class="ut-noprint"><button type="button" class="btn ghost" data-ut-do>${L("Show one step at a time, in large text", "एक-एक चरण बड़े अक्षरों में देखें")}</button></p>${steps(g)}</section>
${recite.length ? `<section class="ut-sec" id="recite"><h2 class="sec-title">${L("What to recite", "क्या पढ़ें")}</h2><div class="pills ut-recite">${recite.map(pill).join("")}</div></section>` : ""}
<section class="ut-sec" id="katha"><h2 class="sec-title">${L("Katha", "कथा")}</h2>${katha(g)}${tale(g)}</section>
<section class="ut-sec" id="regional"><h2 class="sec-title">${L("Regional ways", "क्षेत्रीय रीतियाँ")}</h2><ul class="ut-notes">${g.regional.map((r) => `<li>${Lo(r)}</li>`).join("")}</ul></section>
${g.notes && g.notes.length ? `<section class="ut-sec" id="care"><h2 class="sec-title">${L("Take care", "सावधानी")}</h2><ul class="ut-notes">${g.notes.map((r) => `<li>${Lo(r)}</li>`).join("")}</ul></section>` : ""}
${related ? `<p class="ut-related ut-noprint">${L("Around this festival: ", "इस पर्व के आसपास: ")}<span class="pills static">${related}</span></p>` : ""}
<section class="ut-sec" id="sources"><h2 class="sec-title">${L("Sources", "स्रोत")}</h2>${sources(g)}</section>
<p class="note">${L("Dates can differ by a day between places and traditions, and families keep their own customs. Check with your family, your local panchang or your temple.", "स्थान और परम्परा के अनुसार तिथि एक दिन भिन्न हो सकती है, और परिवारों की अपनी रीतियाँ होती हैं। अपने परिवार, स्थानीय पंचांग या मन्दिर से पूछ लें।")}</p>
<nav class="ut-more ut-noprint" aria-label="${esc("Other festival guides")}"><h2 class="sec-title">${L("Other festival guides", "अन्य पर्व-विधियाँ")}</h2><div class="pills static">${otherGuides(g)}</div><p><a href="/festivals/">${L("All festivals, with their dates", "सभी पर्व, तिथियों सहित")} →</a></p></nav>
</div>` });
    INDEX.push({ u: `/festivals/${g.id}/`, k: "festival", g: g.god, en: g.t.en, hi: g.t.hi, x: [g.kw || "", g.short.en, g.short.hi].join(" ") });
  }

  // extra search words, region and the regional names for the festival entries of src/festivals-more.js (their rows are made by build.mjs)
  for (const f of FESTIVALS) {
    if (!f.kw && !f.region) continue;
    const row = INDEX.find((r) => r.u === `/festivals/#${f.id}`);
    if (row) row.x = [row.x, f.kw || "", f.region ? f.region.en + " " + f.region.hi : ""].join(" ");
  }
}
