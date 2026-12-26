// Mantra Sangraha, static site generator (no dependencies).  Usage: node build.mjs
// Reads src/*.js content, writes every page into public/ (plus assets and a search index).
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { translit } from "./build/translit.mjs";
import { breadcrumbs, creativeWork } from "./build/jsonld.mjs";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const SRC = path.join(ROOT, "src"), OUT = path.join(ROOT, "public"), ASSETS = path.join(ROOT, "assets");
const W = {};
const ctx = vm.createContext({ window: W });
for (const f of ["data.js", "texts.js", "gita.js", "veda.js", "gods.js", "library.js"])
  vm.runInContext(fs.readFileSync(path.join(SRC, f), "utf8"), ctx, { filename: f });
if (fs.existsSync(path.join(SRC, "veda-more.js"))) vm.runInContext(fs.readFileSync(path.join(SRC, "veda-more.js"), "utf8"), ctx, { filename: "veda-more.js" });
if (fs.existsSync(path.join(SRC, "videos.js"))) vm.runInContext(fs.readFileSync(path.join(SRC, "videos.js"), "utf8"), ctx, { filename: "videos.js" });
// optional: the Hindi and English meaning of every Gita verse (src/gita-hi.js, src/gita-en.js) and the spoken Gita (audio/gita/<chapter>.mp3 + .json)
for (const f of ["gita-hi.js", "gita-en.js"]) if (fs.existsSync(path.join(SRC, f))) vm.runInContext(fs.readFileSync(path.join(SRC, f), "utf8"), ctx, { filename: f });
const GITA_HI = W.GITA_HI || null, GITA_HI_SRC = W.GITA_HI_SRC || null;
const GITA_EN = W.GITA_EN || null, GITA_EN_SRC = W.GITA_EN_SRC || null;   // English meaning of every verse (src/gita-en.js)
// optional: public-domain paintings of each deity (src/god-images.js, files in assets/gods/, made by tools/god_images.py)
if (fs.existsSync(path.join(SRC, "god-images.js"))) vm.runInContext(fs.readFileSync(path.join(SRC, "god-images.js"), "utf8"), ctx, { filename: "god-images.js" });
const GOD_IMG = W.GOD_IMG || {};
// extra content files (src/*.js not loaded above) are loaded in name order; they may add to window.TEXTS, window.BOOKS etc.
{ const KNOWN = new Set(["data.js", "texts.js", "gita.js", "veda.js", "gods.js", "library.js", "veda-more.js", "videos.js", "gita-hi.js", "gita-en.js", "god-images.js"]);
  for (const f of fs.readdirSync(SRC).filter((f) => f.endsWith(".js") && !KNOWN.has(f)).sort()) vm.runInContext(fs.readFileSync(path.join(SRC, f), "utf8"), ctx, { filename: f }); }
const AUDIO = path.join(ROOT, "audio");
const ANY_AUDIO_FN = () => GITA_TEXT.some((ch) => hasAudio(ch.n));
const hasAudio = (ch) => fs.existsSync(path.join(AUDIO, "gita", `${ch}.mp3`)) && fs.existsSync(path.join(AUDIO, "gita", `${ch}.json`));
const VID = W.VIDEOS || {};
const { GODS, TAGS, TYPES, MANTRAS, TEXTS, VIDHI, WEEK, GITA_TEXT, VEDA_TEXTS, GOD_PROFILES, GITA_META, GITA_FAMOUS, GITA_TOPICS, BOOKS, FESTIVALS, MONTHLY, BHAJANS, TAG_KW } = W;
const VERSION = "v4-" + new Date().toISOString().slice(0, 16).replace(/[-:]/g, "");

/* ---------------- data model ---------------- */
const ALL = [...TEXTS, ...VEDA_TEXTS, ...BHAJANS];
const TEXT = Object.fromEntries(ALL.map((t) => [t.id, t]));
// credits written separately for texts that predate the credit field (src/credits-existing.js -> window.CREDITS)
for (const t of ALL) if (!t.credit && W.CREDITS && W.CREDITS[t.id]) t.credit = W.CREDITS[t.id];
const MANTRA = Object.fromEntries(MANTRAS.map((m) => [m.id, m]));
const KINDS = {
  mantra:  { en: "Mantra", hi: "मन्त्र", pl: { en: "Mantras", hi: "मन्त्र" }, intro: { en: "Beej mantras, name mantras, Gayatris and single shlokas, with meaning and traditional use.", hi: "बीज मन्त्र, नाम मन्त्र, गायत्री और एक श्लोक वाले मन्त्र, अर्थ और पारम्परिक उपयोग सहित।" } },
  chalisa: { en: "Chalisa", hi: "चालीसा", pl: { en: "Chalisas", hi: "चालीसा" }, intro: { en: "Forty-verse hymns in Awadhi and Hindi, read daily in many north Indian homes.", hi: "अवधी और हिन्दी में चालीस चौपाइयों की स्तुतियाँ, जो उत्तर भारत के अनेक घरों में प्रतिदिन पढ़ी जाती हैं।" } },
  aarti:   { en: "Aarti", hi: "आरती", pl: { en: "Aartis", hi: "आरतियाँ" }, intro: { en: "Sung while the lamp is waved before the deity, morning and evening.", hi: "देवता के सामने दीप घुमाते हुए, प्रातः और सायं गाई जाती हैं।" } },
  stotra:  { en: "Stotra", hi: "स्तोत्र", pl: { en: "Stotras", hi: "स्तोत्र" }, intro: { en: "Sanskrit hymns, many by Adi Shankaracharya, checked against old printed editions.", hi: "संस्कृत स्तोत्र, अधिकतर आदि शंकराचार्य के, पुराने मुद्रित संस्करणों से मिलाकर जाँचे हुए।" } },
  stuti:   { en: "Stuti", hi: "स्तुति", pl: { en: "Stutis", hi: "स्तुतियाँ" }, intro: { en: "Prayers of praise from Tulsidas, the Devi Mahatmya and Shankaracharya.", hi: "तुलसीदास, देवी माहात्म्य और शंकराचार्य की स्तुतियाँ।" } },
  paath:   { en: "Paath", hi: "पाठ", pl: { en: "Paath", hi: "पाठ" }, intro: { en: "Longer recitations such as the Vishnu Sahasranama, Shri Suktam and Aditya Hridayam.", hi: "लम्बे पाठ, जैसे विष्णु सहस्रनाम, श्री सूक्त और आदित्यहृदय।" } },
  veda:    { en: "Veda & Upanishad", hi: "वेद व उपनिषद्", pl: { en: "Vedas & Upanishads", hi: "वेद व उपनिषद्" }, intro: { en: "Hymns from the Rigveda, Yajurveda, Samaveda and Atharvaveda, and eight of the principal Upanishads: Isha, Kena, Katha, Prashna, Mundaka, Mandukya, Aitareya and Shvetashvatara.", hi: "ऋग्वेद, यजुर्वेद, सामवेद और अथर्ववेद के सूक्त, और आठ प्रमुख उपनिषद्: ईश, केन, कठ, प्रश्न, मुण्डक, माण्डूक्य, ऐतरेय और श्वेताश्वतर।" } },
  bhajan:  { en: "Bhajan", hi: "भजन", pl: { en: "Bhajans of the saints", hi: "सन्तों के भजन" }, intro: { en: "Songs of Mirabai, Surdas, Tulsidas, Narsinh Mehta and Tukaram.", hi: "मीराबाई, सूरदास, तुलसीदास, नरसी मेहता और तुकाराम के पद।" } }
};
const TEXT_KINDS = ["chalisa", "aarti", "stotra", "stuti", "paath", "veda", "bhajan"];
const VK = {
  doha: { en: "Doha", hi: "दोहा" }, chaupai: { en: "Chaupai", hi: "चौपाई" }, shloka: { en: "Verse", hi: "श्लोक" },
  refrain: { en: "Refrain", hi: "टेक" }, stanza: { en: "", hi: "" }, phala: { en: "Phala-shruti", hi: "फलश्रुति" },
  dhyana: { en: "Dhyana / Shanti", hi: "ध्यान / शान्ति" }, purva: { en: "Purva bhaga", hi: "पूर्व भाग" },
  chhand: { en: "Chhand", hi: "छन्द" }, sortha: { en: "Soratha", hi: "सोरठा" }
};
const NUMBERED = { chaupai: 1, shloka: 1, chhand: 1 };
// which book each text/mantra comes from
const BOOK_OF = {};
for (const b of BOOKS) for (const id of b.texts || []) if (!BOOK_OF[id]) BOOK_OF[id] = b;
const LIVING = BOOKS.find((b) => b.id === "living-tradition");
for (const t of ALL) if (!BOOK_OF[t.id] && (t.kind === "aarti" || t.kind === "chalisa") && (!t.src || t.src === "trad")) BOOK_OF[t.id] = LIVING; // texts taken from a named source are not "living tradition"

/* ---------------- helpers ---------------- */
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// a danda and a verse number stay on the line of the word before them (a no-break space; copyText in app.js makes it a plain one)
const nl = (s) => esc(s).replace(/ ([।॥])/g, "\u00a0$1").replace(/॥ ?([०-९0-9.]+) ?॥/g, "॥\u00a0$1\u00a0॥").replace(/\n/g, "<br>");
// Hindi text never shows 1 2 3: digits outside HTML tags become Devanagari
const hiDigits = (s) => String(s).replace(/(<[^>]*>)|(?<![A-Za-z\d])\d+/g, (m, tag) => tag || m.replace(/\d/g, (d) => "०१२३४५६७८९"[d]));
const L = (en, hi, tag = "span") => `<${tag} class="l-en">${en}</${tag}><${tag} class="l-hi" lang="hi">${hiDigits(hi)}</${tag}>`;
const Lo = (o, tag) => L(esc(o.en), esc(o.hi), tag);
const devNum = (n) => String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[d]);
const Ln = (n) => L(String(n), devNum(n));
const Lp = (n) => L(String(n), `(${devNum(n)})`); // list numbers: 1 in English, (१) in Hindi
// a deity page's door to the same figure in the epics (/who/), and Krishna's to the Gita
const godEpic = (id) => { const pid = id === "guru" ? "brihaspati" : id, p = W.PEOPLE && W.PEOPLE.find((x) => x.id === pid);
  const ep = p && ({ ramayana: ["the Ramayana", "रामायण"], mahabharata: ["the Mahabharata", "महाभारत"] }[p.epic] || ["the Ramayana and Mahabharata", "रामायण और महाभारत"]);
  const links = [p ? `<a class="btn" href="/who/${pid}/">${L(`${p.en} in ${ep[0]}`, `${ep[1]} में ${p.hi}`)}</a>` : "", id === "krishna" ? `<a class="btn" href="/gita/">${L("Bhagavad Gita", "भगवद्गीता")}</a>` : ""].filter(Boolean);
  return links.length ? `<p class="god-epic">${links.join(" ")}</p>` : ""; };
// the Gita's four speakers, linked to their pages in /who/ when those exist
const SPEAKER_WHO = (sp) => { const m = /^(धृतराष्ट्र|सञ्जय|संजय|अर्जुन|श्रीभगवान)/.exec(sp || ""); const id = m && { "धृतराष्ट्र": "dhritarashtra", "सञ्जय": "sanjaya", "संजय": "sanjaya", "अर्जुन": "arjuna", "श्रीभगवान": "krishna" }[m[1]];
  return id && W.PEOPLE && W.PEOPLE.some((p) => p.id === id) ? id : null; };
const url = { text: (id) => `/read/${id}/`, god: (id) => `/gods/${id}/`, gita: (n) => `/gita/${n}/`, kind: (k) => `/${k}/`, mantra: (id) => `/mantra/#${id}` };
// Gita 12 and 15 are also in the library as texts; links go to /gita/<n>/, which has the Hindi meaning and the audio
const itemUrl = (id) => { const g = /^gita-chapter-(\d+)$/.exec(id); return g ? url.gita(+g[1]) : TEXT[id] ? url.text(id) : MANTRA[id] ? url.mantra(id) : "#"; };
// vrat and festival anchors that have a guide page of their own (static links here, window.guideHref in the browser)
const GUIDES = Object.fromEntries([...(W.VRATS || []).filter((v) => v.page).map((v) => [`/vrat/#${v.id}`, `/vrat/${v.id}/`]), ...Object.entries(W.FESTIVAL_GUIDE || {}).map(([id, u]) => [`/festivals/#${id}`, u])]);
const guideHref = (h) => GUIDES[h] || h;
const itemTitle = (id) => (TEXT[id] || MANTRA[id]).t;
const itemKind = (id) => (TEXT[id] ? TEXT[id].kind : "mantra");

// transliteration helpers (translit) live in build/translit.mjs
const minutes = (vs, lang) => Math.max(1, Math.round(vs.reduce((n, v) => n + v.x.length, 0) / (lang === "sa" ? 300 : 340)));


/* ---------------- page shell ---------------- */
// the seven sections in the header, ordered by the practitioner's day; everything else is in the Menu panel
const NAV = [
  ["/", { en: "Today", hi: "आज" }], ["/prayers/", { en: "Prayers", hi: "पाठ" }], ["/gita/", { en: "Gita", hi: "गीता" }],
  ["/puja/", { en: "Worship", hi: "पूजा" }], ["/panchang/", { en: "Panchang", hi: "पंचांग" }], ["/kundli/", { en: "Kundli", hi: "कुण्डली" }], ["/sadhana/", { en: "My Sadhana", hi: "साधना" }]
];
// which header item lights up for pages that are not in NAV
const NAV_OF = { "/mantra/": "/prayers/", "/chalisa/": "/prayers/", "/aarti/": "/prayers/", "/stotra/": "/prayers/", "/stuti/": "/prayers/", "/paath/": "/prayers/", "/veda/": "/prayers/", "/bhajan/": "/prayers/", "/listen/": "/prayers/", "/beej/": "/prayers/", "/calendar/": "/panchang/", "/akash/": "/panchang/", "/dhyana/": "/sadhana/",
  "/granth/": "/gita/", "/gods/": "/puja/", "/puja-vidhi/": "/puja/", "/festivals/": "/puja/", "/vrat/": "/puja/", "/tirtha/": "/puja/", "/sanskar/": "/puja/", "/muhurta/": "/puja/", "/jeevan/": "/puja/", "/japa/": "/sadhana/", "/reminders/": "/sadhana/" };
const kindCount = (k) => (k === "mantra" ? MANTRAS.length : ALL.filter((t) => t.kind === k).length);
// Every place on the site, in families. One list feeds the menu, the footer and the row of tabs at the top of each of these
// pages (famTabs), so the neighbours of any page are one tap away. [address, name, the shorter name used on the tab]. The
// first six families have tabs; put what is wanted most first, a phone shows about four tabs before the row scrolls.
const GROUPS = [
  { id: "pray", t: { en: "Prayers", hi: "पाठ" }, items: [
    ["/prayers/", { en: "All prayers", hi: "सभी पाठ" }, { en: "All", hi: "सभी" }],
    ["/chalisa/", { en: "Chalisa", hi: "चालीसा" }], ["/aarti/", { en: "Aarti", hi: "आरती" }], ["/mantra/", { en: "Mantra", hi: "मन्त्र" }],
    ["/listen/", { en: "Listen", hi: "सुनें" }],
    ["/stotra/", { en: "Stotra", hi: "स्तोत्र" }], ["/stuti/", { en: "Stuti", hi: "स्तुति" }], ["/paath/", { en: "Long paath", hi: "लम्बे पाठ" }, { en: "Paath", hi: "लम्बे पाठ" }],
    ["/bhajan/", { en: "Bhajan", hi: "भजन" }], ["/beej/", { en: "Beej mantras", hi: "बीज मन्त्र" }, { en: "Beej", hi: "बीज" }]] },
  { id: "days", t: { en: "Panchang and festivals", hi: "पंचांग और पर्व" }, items: [
    ["/panchang/", { en: "Panchang", hi: "पंचांग" }], ["/festivals/", { en: "Festivals", hi: "पर्व" }], ["/vrat/", { en: "Vrat", hi: "व्रत" }],
    ["/muhurta/", { en: "Muhurta", hi: "मुहूर्त" }], ["/calendar/", { en: "Hindu calendar", hi: "हिन्दू कैलेंडर" }, { en: "Calendar", hi: "कैलेंडर" }],
    ["/reminders/", { en: "Reminders", hi: "सूचना" }], ["/akash/", { en: "The sky now", hi: "आकाश" }, { en: "Sky", hi: "आकाश" }]] },
  { id: "worship", t: { en: "Puja and family", hi: "पूजा और परिवार" }, items: [
    ["/puja-vidhi/", { en: "Daily puja", hi: "दैनिक पूजा" }], ["/sankalp/", { en: "Sankalp", hi: "संकल्प" }], ["/gods/", { en: "Deities", hi: "देवी-देवता" }],
    ["/jeevan/", { en: "Life events", hi: "जीवन के पड़ाव" }], ["/sanskar/", { en: "Sanskar", hi: "संस्कार" }],
    ["/sanskar/shraddha/", { en: "Shraddha date", hi: "श्राद्ध-तिथि" }], ["/tirtha/", { en: "Tirtha", hi: "तीर्थ" }], ["/puja/", { en: "Worship guide", hi: "पूजा परिचय" }]] },
  { id: "practice", t: { en: "Daily practice", hi: "नित्य साधना" }, items: [
    ["/japa/", { en: "Japa", hi: "जप" }], ["/dhyana/", { en: "Meditation", hi: "ध्यान" }], ["/sadhana/", { en: "My sadhana", hi: "मेरी साधना" }],
    ["/learn/by-heart/", { en: "Learn by heart", hi: "कण्ठस्थ करें" }, { en: "By heart", hi: "कण्ठस्थ" }], ["/saved/", { en: "Saved", hi: "सहेजे गए" }]] },
  { id: "books", t: { en: "Scriptures", hi: "ग्रन्थ" }, items: [
    ["/gita/", { en: "Bhagavad Gita", hi: "भगवद्गीता" }, { en: "Gita", hi: "गीता" }], ["/veda/", { en: "Vedas & Upanishads", hi: "वेद व उपनिषद्" }],
    ["/who/", { en: "Who is who", hi: "कौन कौन है" }], ["/granth/", { en: "Library", hi: "ग्रन्थालय" }]] },
  { id: "jyotish", t: { en: "Jyotish", hi: "ज्योतिष" }, items: [
    ["/kundli/", { en: "Make a kundli", hi: "कुण्डली बनाएँ" }, { en: "Kundli", hi: "कुण्डली" }], ["/kundli/match/", { en: "Kundli matching", hi: "कुण्डली मिलान" }, { en: "Matching", hi: "मिलान" }],
    ["/kundli/method/", { en: "How it is calculated", hi: "गणना कैसे होती है" }, { en: "Method", hi: "गणना" }]] },
  { id: "help", t: { en: "Help and about", hi: "सहायता और परिचय" }, items: [
    ["/learn/", { en: "Read Devanagari", hi: "देवनागरी पढ़ना" }], ["/app/", { en: "Put on your phone", hi: "फ़ोन पर रखें" }], ["/account/", { en: "Account", hi: "खाता" }],
    ["/support/", { en: "Support", hi: "सहयोग" }], ["/about/", { en: "About", hi: "परिचय" }], ["/sources/", { en: "Sources online", hi: "ऑनलाइन स्रोत" }],
    ["/credits/", { en: "Credits", hi: "श्रेय" }]] }
];
// the tabs of a page's own family, in the band where a section page would otherwise only say "Home > Panchang"
const famTabs = (p) => { const g = GROUPS.find((x) => x.id !== "help" && x.items.some(([h]) => h === p)); if (!g) return "";
  return `<nav class="fam" aria-label="${esc(g.t.en)}">${g.items.map(([h, o, s]) => `<a href="${h}"${h === p ? ' aria-current="page"' : ""}>${Lo(s || o)}</a>`).join("")}</nav>`; };
const ICON = {
  back: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M15 5l-7 7 7 7"/></svg>`,
  search: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4.2-4.2"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" d="M4 7h16M4 12h16M4 17h11"/></svg>`,
  theme: `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.75"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>`,
  star: `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/></svg>`,
  paath: `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" d="M4 5.5h16v13H4zM8 9.5h8M8 12.5h8M8 15.5h5"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" d="M5 15H4a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v1"/></svg>`,
  share: `<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="M12 3v12m0-12L8 7m4-4 4 4M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>`,
  image: `<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" d="M4 5h16v14H4zM4 16l4.5-4.5 3.5 3.5 3-3 5 5"/></svg>`,
  print: `<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" d="M7 9V4h10v5M6 17H4v-6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6h-2M7 14h10v6H7z"/></svg>`,
  offline: `<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="M12 4v11m0 0-4-4m4 4 4-4M5 19h14"/></svg>`,
  play: `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l10.5-6.5z"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g></svg>`,
  book: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M3.5 5.5c3-1 6-1 8.5 1v13c-2.5-2-5.5-2-8.5-1zM20.5 5.5c-3-1-6-1-8.5 1v13c2.5-2 5.5-2 8.5-1z"/></svg>`,
  cal: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></g><circle cx="15.5" cy="15" r="1.6" fill="currentColor"/></svg>`,
  // the activities on Today: a lit lamp, a kalash, a palm-leaf book, a flag on a temple spire, the north Indian chart
  lamp: `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2c2 2.6 2.4 5 0 7.6-2.4-2.6-2-5 0-7.6z"/><path d="M3.5 13.5h17c-.8 4-4 6-8.5 6s-7.7-2-8.5-6zM9 22h6"/></g></svg>`,
  kalash: `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 11.5c-2.5 1.3-3.5 3-3.5 5 0 3 3 5 7.5 5s7.5-2 7.5-5c0-2-1-3.7-3.5-5zM7.5 11.5h9M12 8.5c-1.8-1.8-1.8-4 0-6 1.8 2 1.8 4.2 0 6zM11 8.5c-2.5 0-4.5-1.2-5.5-3.5 2.5-.3 4.5.8 5.5 3.5zM13 8.5c2.5 0 4.5-1.2 5.5-3.5-2.5-.3-4.5.8-5.5 3.5z"/></g></svg>`,
  leaves: `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.5h19v4h-19zM2.5 13.5h19v4h-19zM8 4.5v15M16 4.5v15"/></g></svg>`,
  flag: `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M11 10V2.5l7 2.7-7 2.8M11 10c-1.5 3-4.5 5-5 11.5h10c-.5-6.5-3.5-8.5-5-11.5zM3.5 21.5h15M11 21.5v-4"/></g></svg>`,
  chart: `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3.5 3.5h17v17h-17zM3.5 3.5l17 17M20.5 3.5l-17 17M12 3.5 20.5 12 12 20.5 3.5 12z"/></g></svg>`,
  // a mala: beads on a loop, with the sumeru bead at the bottom
  mala: `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><g fill="currentColor"><circle cx="12" cy="3.6" r="1.6"/><circle cx="17.4" cy="5.8" r="1.6"/><circle cx="19.6" cy="11.2" r="1.6"/><circle cx="17.4" cy="16.4" r="1.6"/><circle cx="6.6" cy="16.4" r="1.6"/><circle cx="4.4" cy="11.2" r="1.6"/><circle cx="6.6" cy="5.8" r="1.6"/><circle cx="12" cy="19.6" r="2.4"/></g></svg>`
};
// a sculpted sacred lotus emblem, drawn in brass between sections
const LOTUS = `<svg viewBox="0 0 56 28" width="44" height="22" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"><path d="M28 2.5c4.2 5.2 4.2 13.4 0 19.2c-4.2-5.8-4.2-14 0-19.2z"/><path d="M28 21.7c-1.8-6.4-6.4-11.2-12.5-12c.9 6.6 5.6 11.2 12.5 12z"/><path d="M28 21.7c1.8-6.4 6.4-11.2 12.5-12c-.9 6.6-5.6 11.2-12.5 12z"/><path d="M28 21.7c-5.2-3-11.8-3.8-18-1.4c4.8 3.6 11.4 3.8 18 1.4z"/><path d="M28 21.7c5.2-3 11.8-3.8 18-1.4c-4.8 3.6-11.4 3.8-18 1.4z"/><circle cx="28" cy="24.8" r="1.2" fill="currentColor" stroke="none"/><path d="M16 24.8h9.2M30.8 24.8H40" stroke-linecap="round"/></g></svg>`;
// a sculpted antique brass & terracotta diya (oil lamp); breathing aura + gentle flame flicker (off with reduced motion)
const DIYA = `<svg class="diya" viewBox="0 0 148 100" width="118" height="80" aria-hidden="true" focusable="false">
<g class="diya-aura">
<circle cx="74" cy="35" r="34" fill="#f3b659" opacity=".12"/>
<circle cx="74" cy="35" r="22" fill="#f6c76e" opacity=".19"/>
<circle cx="74" cy="37" r="13" fill="#ffe49e" opacity=".24"/>
</g>
<g class="diya-flame">
<path d="M74 9C82.4 23.5 83.6 36.2 74 50.5C64.4 36.2 65.6 23.5 74 9Z" fill="#db6c1a"/>
<path d="M74 17.5C79.4 27.5 80.2 37 74 47.6C67.8 37 68.6 27.5 74 17.5Z" fill="#f5b03e"/>
<path d="M74 28C76.8 33.4 77 39.2 74 45.6C71 39.2 71.2 33.4 74 28Z" fill="#fff2c2"/>
</g>
<path d="M74 48.5v7" stroke="#2d1a0a" stroke-width="2.2" stroke-linecap="round"/>
<ellipse cx="74" cy="55.5" rx="46" ry="5.8" fill="#6b3b12"/>
<ellipse cx="74" cy="55.5" rx="35" ry="3.2" fill="#cc8d34" opacity=".56"/>
<path d="M24 55.5C38 61.2 110 61.2 124 55.5C116 76.5 98 86 74 86C50 86 32 76.5 24 55.5Z" fill="#9a5920"/>
<path d="M38 59.4C52 62.6 96 62.6 110 59.4C105 72.5 91 80 74 80C57 80 43 72.5 38 59.4Z" fill="#b7712d" opacity=".55"/>
<path d="M24 55.5C46 62.2 102 62.2 124 55.5" fill="none" stroke="#f0c774" stroke-width="2"/>
<path d="M36 66.5c13 4.4 63 4.4 76 0" fill="none" stroke="#e4b15d" stroke-width="1.2" opacity=".82"/>
<path d="M51 74.8c8.5 2.5 37.5 2.5 46 0" fill="none" stroke="#d89d47" stroke-width="1" opacity=".68"/>
<path d="M61 86h26l4 4.5H57l4-4.5Z" fill="#703d14"/></svg>`;
const orn = `<div class="orn" aria-hidden="true">${LOTUS}</div>`;
const csec = (en, hi, sa) => `<div class="csec">${orn}${sa ? `<p class="sa-kick" lang="sa">॥ ${sa} ॥</p>` : ""}<h2 class="sec-title c">${L(en, hi)}</h2></div>`;
const groupLinks = (g) => g.items.map(([h, o]) => `<a href="${h}"><b>${Lo(o)}</b></a>`).join("");
const MENU = `<dialog id="menu" class="menu" aria-label="Menu"><div class="menu-in">
  <div class="menu-top"><b>${L("Menu", "मेनू")}</b><button type="button" class="x" data-menu-close aria-label="Close">×</button></div>
  <form class="search" action="/search/" role="search"><button type="submit" class="sgo" aria-label="Search">${ICON.search}</button><input name="q" type="search" autocomplete="off" aria-label="Search" data-ph-en="Name of a prayer, god, vrat…" data-ph-hi="पाठ, देवता या व्रत का नाम…" placeholder="Name of a prayer, god, vrat…"></form>
  <div class="menu-mine"><a class="btn" href="/">${ICON.sun}${L("Today", "आज")}</a><a class="btn" href="/saved/">${ICON.star}${L("Saved", "सहेजे गए")}</a><a class="btn" href="/account/" data-acct>${L("Sign in", "साइन इन")}</a></div>
  <div class="menu-groups" data-menu-groups></div>
  <div class="menu-foot"><button type="button" class="btn ghost" data-textsize>${L("Text size", "अक्षर का आकार")}</button><button type="button" class="btn ghost" data-theme-btn>${ICON.theme} ${L("Light / dark", "हल्का / गहरा")}</button><button type="button" class="btn ghost" data-menu-logout hidden>${L("Sign out", "साइन आउट")}</button></div>
</div></dialog>`;
/* ---------- 14 KB first-RTT helpers: zero-dependency minifiers, critical CSS & per-module CSS ---------- */
function minCSS(src) {
  const saved = [];
  const hold = (m) => (m.startsWith("/*") ? "" : `\0${saved.push(m) - 1}\0`);
  let out = src.replace(/\/\*[\s\S]*?\*\/|url\(\s*(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^)]*)\s*\)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, hold);
  out = out
    .replace(/\s+/g, " ")
    .replace(/\s*([{};,>~])\s*/g, "$1")
    .replace(/:\s+/g, ":")   // only after a colon: ".a :focus" and ".a:focus" are different selectors
    .replace(/;}/g, "}")
    .replace(/\s*!\s*important/g, "!important")
    .replace(/(@(?:media|supports)[^{]+)\band\(/g, "$1and (")
    .replace(/(@(?:media|supports)[^{]+)\bor\(/g, "$1or (")
    .replace(/(@(?:media|supports)[^{]+)\snot\(/g, "$1 not (")
    .trim();
  return out.replace(/\0(\d+)\0/g, (_, i) => saved[+i]);
}
function minHTML(html) {
  const saved = [];
  const hold = (m) => `\0${saved.push(m) - 1}\0`;
  let out = html.replace(/<(pre|script|style|textarea)\b[^>]*>[\s\S]*?<\/\1>/gi, hold);
  out = out
    .replace(/<!--(?!\[)[\s\S]*?-->/g, "")
    .replace(/\r?\n[ \t]*/g, "\n")
    .replace(/>[ \t]*\n+[ \t]*</g, "><")
    .replace(/\n+/g, " ")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
  return out.replace(/\0(\d+)\0/g, (_, i) => saved[+i]);
}
const RAW_CORE_CSS = fs.readFileSync(path.join(ASSETS, "style.css"), "utf8");
const CORE_SECTIONS = {};
{
  const marks = [...RAW_CORE_CSS.matchAll(/^\/\* ---------- ([^-\n]+?)(?:[:\s].*)? ----------/gm)];
  marks.forEach((m, i) => {
    const start = m.index, end = i + 1 < marks.length ? marks[i + 1].index : RAW_CORE_CSS.length;
    CORE_SECTIONS[m[1].trim().toLowerCase()] = RAW_CORE_CSS.slice(start, end);
  });
}
// Brace-balanced CSS rule extractor so multi-line rules (like .leaf or @media blocks) are never split mid-block
function cssRules(css, selRe) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out = [];
  let i = 0;
  while (i < clean.length) {
    while (i < clean.length && /\s/.test(clean[i])) i++;
    if (i >= clean.length) break;
    const start = i;
    while (i < clean.length && clean[i] !== "{") i++;
    if (i >= clean.length) break;
    const sel = clean.slice(start, i).trim();
    let depth = 1; i++;
    const bodyStart = i;
    while (i < clean.length && depth > 0) {
      if (clean[i] === '"' || clean[i] === "'") {
        const q = clean[i++];
        while (i < clean.length && clean[i] !== q) { if (clean[i] === "\\") i++; i++; }
        i++;
      } else {
        if (clean[i] === "{") depth++;
        else if (clean[i] === "}") depth--;
        i++;
      }
    }
    const block = clean.slice(start, i);
    if (sel.startsWith("@media") || sel.startsWith("@supports")) {
      const inner = cssRules(clean.slice(bodyStart, i - 1), selRe);
      if (inner) out.push(`${sel}{${inner}}`);
    } else if (selRe.test(sel)) {
      out.push(block);
    }
  }
  return out.join("\n");
}
const stripCritHeavy = (css) => minCSS(css)
  .replace(/--sky-stars:url\("[^"]*"\)/g, "--sky-stars:none")
  .replace(/--grain:url\("[^"]*"\)/g, "--grain:none")
  .replace(/--stars-foot:url\("[^"]*"\)/g, "--stars-foot:none")
  .replace(/--stars-dim:url\("[^"]*"\)/g, "--stars-dim:none")
  .replace(/--paper-tex:url\("[^"]*"\)/g, "--paper-tex:none")
  .replace(/--crest:url\("[^"]*"\)/g, "--crest:none")
  .replace(/--eyes-[a-z-]+:[^;]+;/g, "")
  .replace(/--svg-fs-[a-z]+:[^;]+;/g, "");
const BASE_CRIT = stripCritHeavy([
  RAW_CORE_CSS.slice(0, RAW_CORE_CSS.indexOf("/* ---------- menu panel")),
  CORE_SECTIONS["band"] || "",
  // the phones' bottom bar (and hiding it on wide screens): without it the bar draws at the top until style.css arrives
  cssRules(CORE_SECTIONS["phones"] || "", /(?:^|,)\s*(?:\.tabbar\b(?! \[aria)|body\b|\.top \.menubtn|\[data-lang="hi"\] \.tabbar)/)
].join("\n"));
const CRIT_HOME = stripCritHeavy(
  // only what the first screen shows (the band, the search box, the day's paath, the activities); the panchang and the rest come below.
  // the home page has no breadcrumbs, page title band, hanging sub-titles or section diagram: leaving those rules out keeps it small
  cssRules(BASE_CRIT, /^(?!\.sky \.(?:crumbs|page-head|read-head)|\.hangs\b|\.mandala\b|\[data-sec=|\.sky:focus-visible|(?:\.sky )?\.hang-t\b|\[data-lang="hi"\] \.sky h1|\.sky h1)/) + "\n" +
  cssRules(CORE_SECTIONS["home"] || "", /(?:^|,)\s*(?:\.sky-home|\.hero|\.hang-|\[data-lang="hi"\] \.sky|\.sky \.(?:invocation|tday-)|\.home-wrap|\.tday-|\.sky \.hang-|\[data-lang="en"\] \.sky \.(?:hang|tday)-|\[data-lang="hi"\] \.hang-)/) +
  "\n" + cssRules(RAW_CORE_CSS, /^(?:\.search\b|\.btn(?:\.primary)?(?:$|,| svg)|\.vh\b|\.gimg(?:$|,| img)|\.sec-(?:title|row|links)\b)/) + "\n" +
  cssRules(CORE_SECTIONS["ways"] || "", /(?:^|,)\s*(?:\.sky-home|\.hero|\.sky \.hero|\.sky \.tday-ev|\.sunline|\.placepick|\.home-wrap|\.start|\.mine|\.begin|\.do\b|\.has-niyam|\.hgods|\.home \.sec-row|\[data-lang="(?:en|hi)"\] \.(?:hero|begin|do|hgods-g|sunline)\b)/) +
  // the chakra art is drawn by script: kept out of sight until style.css arrives, or it draws unstyled and jumps
  "\n.chakra{display:none}"
);
const CRIT_READ = stripCritHeavy(
  BASE_CRIT + "\n" +
  cssRules(RAW_CORE_CSS, /(?:^|,)\s*(?:\.crumbs|\.page-head|\.read-wrap|\.read-head|\.r-about|\.rtools\b|\.rtools-|\.rt-grp|\.tbtn\b|\.rtoggle|\.verses\b|\.reader \.verses|\.verse\b|\.vk\b|\.vx\b|\.vr\b|\.vref\b|\.speaker\b|\.vacts|\.vmark\b|\.vnote-t|\.pm-open|\[data-lang="hi"\] \.verse)/) + "\n" +
  cssRules(fs.readFileSync(path.join(ASSETS, "css", "script.css"), "utf8"), /(?:^|,)\s*(?:\.rtools )?\.sc-pick/)
);
const CRIT_OTHER = stripCritHeavy(
  BASE_CRIT + "\n" +
  cssRules(RAW_CORE_CSS, /(?:^|,)\s*(?:\.crumbs|\.page-head|\.eyebrow|\.sec-title|\.wrap\b|\.doors\b|\.door\b|\.gtiles\b|\.gtile\b|\.gimg\b|\.filters\b|\.row\b|\.chip\b|\.chips\b|\.search\b|\.lbl\b|\.bar\b|\.pills\b|\.btn\b|\.gita-intro\b|\.gplans\b|\[data-sky\] \.japa-page|\.sky \.fam|\.fam\b|\.lede-btn|p:not\(\.open\)|\[data-lang="hi"\] \.sky \.fam|\.plist|\.prow|\.hgods|\[data-lang="hi"\] \.hgods|\.prayers|\.darshan|\.god-pic|\.god-art|\.dg-jump|\.sec-links|\.sec-row|\.guide-go|\.chapters)/)
);
// The tools and lists draw their first screen with rules that otherwise arrive late (a module stylesheet, or parts of style.css
// that CRIT_OTHER leaves out), and the page jumps when they do. For these the rules are picked by the page itself: every rule
// whose classes, ids and data attributes all occur in the beginning of the page, or in the parts its script draws there first.
const FIRST_DRAWN = {   // written by the browser at once, so not in the built page
  "/panchang/": "pc-day pc-print-h pc-leaf pc-leaf-date pc-leaf-sun pc-kicker pc-hindu pc-where pc-where-day pc-coords pc-sv pc-ev pc-grid pc-card pn-top pn-now pn-head pn-clock pn-mind sh-row pc-print2",
  "/festivals/": "fgroup fdate is-soon", "/sadhana/": "sd sd-new sd-first sd-quick sd-else", "/muhurta/": "mh-sum mh-count mh-days mh-day mh-dhead mh-sub",
  "/listen/": "today-play playall", "/calendar/": "cl-page", "/saved/": "sv"
};
const FIRST_PAGES = /^\/(?:panchang|festivals|sadhana|saved|muhurta|who|calendar|listen|reminders|tirtha|puja-vidhi|akash|dhyana|kundli|vrat)\/$/;
const noPrint = (css) => { let out = css.replace(/\/\*[\s\S]*?\*\//g, ""), i; while ((i = out.search(/@media print\b|@page\b|@keyframes\b/)) >= 0) { let k = out.indexOf("{", i), d = 1; while (d && ++k < out.length) d += out[k] === "{" ? 1 : out[k] === "}" ? -1 : 0; out = out.slice(0, i) + out.slice(k + 1); } return out; };
const FIRST_SRC = {};
const firstSrc = (f) => FIRST_SRC[f] || (FIRST_SRC[f] = noPrint(fs.readFileSync(path.join(ASSETS, f), "utf8")));
function firstCSS(p, body, bodyClass, files) {
  if (!FIRST_PAGES.test(p)) return "";
  const main = body.replace(/<nav class="crumbs[\s\S]*?<\/nav>/, "").replace(/<svg[\s\S]*?<\/svg>/g, "").slice(0, 9000), has = new Set(["l-en", "l-hi", "wrap", ...bodyClass.split(/\s+/), ...(FIRST_DRAWN[p] || "").split(" ")]);
  for (const m of main.matchAll(/\s(class|id|data-[\w-]+)(?:="([^"]*)")?/g)) if (m[1] === "class" || m[1] === "id") (m[2] || "").split(/\s+/).forEach((c) => has.add(c)); else has.add(m[1]);
  if (has.has("data-mh-from") || has.has("data-pc-date") || /type="date"/.test(main)) ["dt-f", "dt-n", "data-dt"].forEach((c) => has.add(c));
  const known = { test: (sel) => sel.split(/,(?![^(]*\))/).some((x) => {
    if (/:(?:hover|focus|active|target|checked|disabled)|::(?:-webkit|details)/.test(x)) return false;
    const t = x.replace(/\[data-(?:lang|theme|sky)[^\]]*\]/g, "").replace(/:(?:not|has)\([^)]*\)/g, ""), names = [...t.matchAll(/[.#]([\w-]+)|\[(data-[\w-]+)/g)].map((m) => m[1] || m[2]);
    return names.length > 0 && names.every((n) => has.has(n));
  }) };
  return stripCritHeavy(["style.css", ...files].map((f) => cssRules(firstSrc(f), known)).join("\n"));
}
// the installed-app layer that must be there at first paint (view transition, header of the installed app)
const APP_SHELL_CSS = minCSS(fs.readFileSync(path.join(ASSETS, "app-shell.css"), "utf8"));
const MOD_CSS_RULES = [
  ["app.css", () => true],
  ["akash.css", (p) => p === "/akash/"],
  ["dhyana.css", (p) => p === "/dhyana/"],
  ["heart.css", (p, b, bc) => /\breader\b/.test(bc) || p === "/learn/by-heart/"],
  ["beej.css", (p, b) => p.startsWith("/beej") || /class="[^"]*\bbj-/.test(b)],
  ["calendar.css", (p, b) => p.startsWith("/calendar") || /class="[^"]*\bcl-/.test(b)],
  ["granth.css", (p, b) => p.startsWith("/granth") || /class="[^"]*\bgr-/.test(b)],
  ["kundli-life.css", (p) => p === "/kundli/"],
  ["kundli.css", (p) => p.startsWith("/kundli")],
  ["jeevan.css", (p, b) => p.startsWith("/jeevan") || /class="[^"]*\bjv-/.test(b)],
  ["muhurta.css", (p, b) => p.startsWith("/muhurta") || /class="[^"]*\bmh-/.test(b)],
  ["panchang.css", (p, b) => p.startsWith("/panchang") || /class="[^"]*\bpc-/.test(b)],
  ["reader.css", (p, b, bc) => /\breader\b/.test(bc)],
  ["reminders.css", (p, b) => p.startsWith("/reminders") || /class="[^"]*\brm-/.test(b)],
  ["sankalp.css", (p) => p.startsWith("/sankalp")],
  ["share.css", (p, b) => SHARE_RE.test(b)],
  ["sanskar.css", (p, b) => p.startsWith("/sanskar") || /class="[^"]*\bsk-/.test(b)],
  ["sources.css", (p, b) => p.startsWith("/sources") || /class="[^"]*\bsrc-/.test(b)],
  ["tirtha.css", (p, b) => p.startsWith("/tirtha") || /class="[^"]*\btr-/.test(b)],
  ["utsav.css", (p, b, bc) => bc.includes("utsav") || /^\/festivals\/[^/]+/.test(p) || /class="[^"]*\but-/.test(b)],
  ["vrat.css", (p, b) => p.startsWith("/vrat") || /class="[^"]*\bvr-/.test(b)]
];
const SPEC_RULES = `{"prefetch":[{"source":"document","where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":["/api/*","/stats*","/cal/*"]}}]},"eagerness":"moderate"}]}`;
const asyncCSS = (href) => `<link rel="preload" as="style" href="${href}" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="${href}"></noscript>`;
/* Inline, before first paint: language, theme, and the phase of the sky (dawn, day, dusk, night) for the title bands.
   The phase comes from the sunrise and sunset cached on the last visit (app.js writes them where the panchang engine runs),
   shifted to today; with nothing cached, from the clock. ?sky=dawn|day|dusk|night forces a phase (for checking the design).
   app.js uses the same thresholds (SKY in app.js): dawn = 96 min before sunrise to 20 min after; dusk = 30 min before sunset to 45 min after. */
const INIT = `(function(){var d=document.documentElement,s=localStorage;try{if((window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true)d.classList.add('app');var l=s.getItem('lang');if(!l)l=/^hi/i.test(navigator.language||'')?'hi':'en';d.setAttribute('data-lang',l);d.lang=l;var t=s.getItem('theme');if(t)d.setAttribute('data-theme',t);var z=s.getItem('textsize');if(z==='l'||z==='xl')d.setAttribute('data-text',z);if(s.getItem('roman')==='0')d.classList.add('noroman');var sc=s.getItem('script');if(sc&&sc!=='iast'){d.setAttribute('data-script-pending','');setTimeout(function(){d.removeAttribute('data-script-pending')},3000)}
var k=(location.search.match(/[?&]sky=(dawn|day|dusk|night)\\b/)||[])[1];if(!k){var n=Date.now(),c=JSON.parse(s.getItem('sun')||'null'),r,e,D=864e5,M=6e4;
if(c&&c.sr&&c.ss&&(!c.t||n-c.t<2*D)){var j=Math.round((n-(c.sr+c.ss)/2)/D);r=c.sr+j*D;e=c.ss+j*D}else{var z=new Date();r=z.setHours(6,30,0,0);e=z.setHours(18,0,0,0)}
k=n<r-96*M?'night':n<r+20*M?'dawn':n<e-30*M?'day':n<e+45*M?'dusk':'night'}d.setAttribute('data-sky',k)}catch(x){d.setAttribute('data-sky','day')}})();`;
// The title band: the breadcrumbs (when they come straight before it) and the first .page-head / .read-head of a page
// are wrapped in <div class="sky">, whose background shows the sky of the moment (see INIT and .sky in style.css).
const SKY_BG = `<div class="sky-bg" aria-hidden="true"></div>`;
// On a phone the first sentence of an introduction stays and the rest waits behind "More" (app.js), so the thing the page is
// for starts higher up. The whole text is in the page, and is shown in full on wider screens and without scripts.
const LEDE_END = /[.।?](?=\s+(?:[A-Z“"\u0900-\u097f]|<a))/g;
function shortLede(p) {
  let cut = false;
  const out = p.replace(/(<span class="l-(?:en|hi)"(?: lang="hi")?>)([\s\S]*?)(<\/span>)/g, (m, o, x, c) => {
    if (/<span/.test(x) || x.replace(/<[^>]*>/g, "").length < 95) return m;
    LEDE_END.lastIndex = 0;
    for (let e; (e = LEDE_END.exec(x));) { const head = x.slice(0, e.index + 1), rest = x.slice(e.index + 1); if (head.replace(/<[^>]*>/g, "").length < 24 || (head.match(/<a\b/g) || []).length !== (head.match(/<\/a>/g) || []).length || !rest.trim()) continue; cut = true; return `${o}${head}<span class="lede-more">${rest}</span>${c}`; }
    return m;
  });
  return cut ? out.replace(/<\/p>$/, ` <button type="button" class="lede-btn" data-lede>${L("More", "और")}</button></p>`) : p;
}
function skyWrap(body, title, path) {
  const re = /(<nav class="crumbs"[^>]*>(?:(?!<\/nav>)[\s\S])*<\/nav>\s*)?(<header class="(?:page-head|read-head)\b[^"]*"[^>]*>[\s\S]*?<\/header>)/;
  // the hanging title is the page's Hindi name; a page whose title is a sentence gives a short one in <h1 data-hang="…">
  const short = (String(body).match(/<h1 data-hang="([^"]+)"/) || [])[1];
  const hang = title && title.hi ? `<div class="hang-t l-en" lang="hi" aria-hidden="true">${hiDigits(short || esc(title.hi))}</div>` : "";
  const tabs = famTabs(path);
  return body.includes('class="sky') ? body : body.replace(re, (m, c, h) => {
    if (h.startsWith('<header class="page-head')) h = h.replace(/<p>(?:(?!<\/p>)[\s\S])*<\/p>/, shortLede);
    return `<div class="sky">${SKY_BG}${tabs || c || ""}${hang ? h.replace(/^(<header\b[^>]*>)/, `$1${hang}`) : h}</div>`; });
}
function page({ path: p, title, desc, body, bodyClass = "", active = "", theme, data, scripts = [] }) {
  const t = title ? `${title.en} · ${title.hi} | Mantra Sangraha` : "Mantra Sangraha · मन्त्र संग्रह | Today’s panchang, prayers, Gita";
  const clampDesc = (s) => { s = String(s).replace(/\s+/g, " ").trim(); if (s.length <= 160) return s; return s.slice(0, 157).replace(/[\s,;:·–-]+\S*$/, "") + "…"; };
  const on = NAV_OF[active] || active;
  const needShare = SHARE_RE.test(body);   // verses, mantra cards, the panchang: assets/share.js
  const card = shareCard(p);
  // the sadhana core binds [data-sadhana-*] elements and the sadhana widget: pages without them do not need it
  const needSadhana = SADHANA_JS && (/data-sadhana/.test(body) || scripts.includes("/assets/sadhana.js"));
  // the mala opens from a [data-mala-open] or [data-act="japa"] button, is mounted on /japa/, and the home page adds its
  // button at run time; on other pages (sadhana's japa links fall back to a plain link) it is dead weight
  const needMala = !scripts.includes("/assets/mala.js") || p === "/" || p === "/japa/" || /data-mala-open|data-act="japa"/.test(body);
  const nav = NAV.map(([h, o]) => `<a href="${h}"${on === h ? ' aria-current="page"' : ""}>${Lo(o)}</a>`).join("");
  // the diagram behind the title band (assets/orn/, drawn by tools/ornaments/pothi.mjs): the chart of twelve houses for the
  // kundli, the mala for japa and sadhana, the dial of nakshatras and rashis for the panchang, calendar, muhurta and
  // reminders, the open lotus for prayers; every other page keeps the yantra
  const sec = p.startsWith("/kundli") ? "kundli" : /^\/(?:japa|sadhana|dhyana)\//.test(p) ? "mala" : /^\/(?:panchang|calendar|muhurta|reminders|akash)\//.test(p) ? "kaal" : on === "/prayers/" ? "kamala" : "";
  // Module CSS links: split out of style.css so each page loads only the styles it uses
  const modLinks = [];
  for (const [file, test] of MOD_CSS_RULES) {
    if (test(p, body, bodyClass) && fs.existsSync(path.join(ASSETS, "css", file))) {
      modLinks.push(asyncCSS(`/assets/css/${file}?${VERSION}`));
    }
  }
  if (needSadhana && fs.existsSync(path.join(ASSETS, "css", "sadhana.css"))) modLinks.push(asyncCSS(`/assets/css/sadhana.css?${VERSION}`));
  if (needMala && fs.existsSync(path.join(ASSETS, "css", "mala.css"))) modLinks.push(asyncCSS(`/assets/css/mala.css?${VERSION}`));
  if (fs.existsSync(path.join(ASSETS, "css", "script.css"))) modLinks.push(asyncCSS(`/assets/css/script.css?${VERSION}`));
  // last, so it can bring the newer parts into one look (DESIGN.md, Components and Motion)
  if (fs.existsSync(path.join(ASSETS, "css", "ui.css"))) modLinks.push(asyncCSS(`/assets/css/ui.css?${VERSION}`));
  const critCSS = (p === "/" ? CRIT_HOME : bodyClass.includes("reader") ? CRIT_READ : CRIT_OTHER) + firstCSS(p, body, bodyClass, [...MOD_CSS_RULES.filter(([f, test]) => f !== "app.css" && test(p, body, bodyClass)).map(([f]) => "css/" + f), ...(needSadhana ? ["css/sadhana.css"] : []), "css/ui.css"].filter((f) => fs.existsSync(path.join(ASSETS, f)))) + APP_SHELL_CSS;
  // Externalize Home's heavy #page-data JSON so public/index.html stays comfortably under the 14 KB first-RTT budget
  if (p === "/" && data) {
    fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });
    fs.writeFileSync(path.join(OUT, "assets", "home-data.json"), JSON.stringify(data));
    data = null;
  }
  const html = minHTML(`<!doctype html>
<html lang="en" data-lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(t)}</title>
<meta name="description" content="${esc(clampDesc(desc || "Today’s panchang, mantras, chalisas, aartis, stotras, the complete Bhagavad Gita, Upanishads and bhajans, in Sanskrit and Hindi with English. No ads, no cookies."))}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Mantra Sangraha">
<meta property="og:title" content="${esc(title ? title.en : "Mantra Sangraha")}">
<meta property="og:description" content="${esc(clampDesc(desc || "Hindu prayers, the Gita, vrat and festival dates, in English and Hindi. No ads."))}">
<meta property="og:url" content="${SITE}${p}">
<meta property="og:image" content="${card || `${SITE}/icons/icon-512.png`}">${card ? `
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">` : ""}
<meta property="og:image:alt" content="${esc(title ? title.en : "Mantra Sangraha")}">
<meta property="og:locale" content="en_IN">
<meta property="og:locale:alternate" content="hi_IN">
<meta name="twitter:card" content="${card ? "summary_large_image" : "summary"}">
${p.startsWith("/404") ? "" : `<link rel="canonical" href="${SITE}${p}">
${breadcrumbs(p, body, SITE)}${creativeWork(p, { SITE, TEXT, MANTRA, KINDS, GITA_META, image: card })}`}<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#faf8f3" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0e1022" media="(prefers-color-scheme: dark)">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='22' fill='%23a9301a'/%3E%3Ctext x='50' y='72' font-size='64' text-anchor='middle' fill='%23fff8f0'%3E%E0%A5%90%3C/text%3E%3C/svg%3E">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="Mantra Sangraha">
<link rel="preload" href="/assets/fonts/eczar-deva-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/eczar-latin-600.woff2" as="font" type="font/woff2" crossorigin>
${p === "/" ? "" : `<link rel="preload" href="/assets/fonts/tiro-deva.woff2" as="font" type="font/woff2" crossorigin>
`}
<style>${critCSS}</style>
${asyncCSS(`/assets/style.css?${VERSION}`)}${modLinks.join("")}
<script>${INIT}</script>
<script type="speculationrules">${SPEC_RULES}</script>
</head>
<body class="${bodyClass}"${sec ? ` data-sec="${sec}"` : ""}${theme ? ` style="--god:${theme[0]};--god2:${theme[1]}"` : ""}>
<a class="skip" href="#main">${L("Skip to content", "मुख्य सामग्री पर जाएँ")}</a>
<header class="top">
  <div class="top-in">${p === "/" ? "" : `
    <button type="button" class="icon ap-back" data-back>${ICON.back}<span class="vh">${L("Back", "पीछे")}</span></button>`}
    <a class="brand" href="/" aria-label="Mantra Sangraha, मन्त्र संग्रह"><span class="brand-dev" lang="hi">मन्त्र संग्रह</span><span class="brand-en l-en">Mantra Sangraha</span></a>
    <nav class="mainnav" aria-label="Main sections">${nav}</nav>
    <div class="tools">
      <a class="icon" href="/search/" aria-label="Search">${ICON.search}</a>
      <a class="icon xwide-only" href="/saved/" aria-label="Saved">${ICON.star}</a>
      <a class="acct xwide-only" href="/account/" data-acct>${L("Sign in", "साइन इन")}</a>
      <button type="button" class="icon tsize" data-textsize aria-label="Text size"><span class="tsize-g" aria-hidden="true"></span></button>
      <div class="seg" role="group" aria-label="Language"><button type="button" data-setlang="en">EN</button><button type="button" data-setlang="hi" lang="hi">हिं</button></div>
      <button id="theme" class="icon xwide-only" type="button" aria-label="Light or dark">${ICON.theme}</button>
      <button type="button" class="menubtn" data-menu aria-haspopup="dialog" aria-label="Menu / मेनू">${ICON.menu}<span>${L("Menu", "मेनू")}</span></button>
      <a class="givebtn" href="/support/">${L("Support", "सहयोग")}</a>
    </div>
  </div>
</header>
<nav class="tabbar" aria-label="Quick links">
  <a href="/"${on === "/" ? ' aria-current="page"' : ""}>${ICON.sun}<span>${L("Today", "आज")}</span></a>
  <a href="/prayers/"${on === "/prayers/" ? ' aria-current="page"' : ""}>${ICON.book}<span>${L("Prayers", "पाठ")}</span></a>
  <a href="/japa/"${p === "/japa/" ? ' aria-current="page"' : ""}>${ICON.mala.replace(/width="16" height="16"/, 'width="22" height="22"')}<span>${L("Japa", "जप")}</span></a>
  <a href="/panchang/"${on === "/panchang/" ? ' aria-current="page"' : ""}>${ICON.cal}<span>${L("Panchang", "पंचांग")}</span></a>
  <button type="button" data-menu aria-haspopup="dialog">${ICON.menu.replace(/width="18" height="18"/, 'width="22" height="22"')}<span>${L("Menu", "मेनू")}</span></button>
</nav>
<main id="main">
${skyWrap(body, title, p)}
</main>
<footer class="foot">
  <div class="wrap">
    <div class="shanti"><div class="foot-diya" aria-hidden="true">${DIYA}</div><p class="sa" lang="sa">सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः ।<br>सर्वे भद्राणि पश्यन्तु मा कश्चिद्दुःखभाग्भवेत् ॥</p><p class="rom">Sarve bhavantu sukhinah sarve santu niramayah, sarve bhadrani pashyantu ma kashchid duhkhabhag bhavet</p><p class="shanti-m">${L("May all be happy, may all be free from illness. May all see what is good, and may no one suffer.", "सब सुखी हों, सब निरोग हों। सब मंगल देखें, कोई भी दुःख का भागी न हो।")}</p></div>
    <nav class="foot-groups" aria-label="All sections">${GROUPS.map((g) => `<section><h2>${Lo(g.t)}</h2>${groupLinks(g)}</section>`).join("")}</nav>
    <div class="foot-base"><p class="foot-brand" lang="hi">मन्त्र संग्रह</p>
      <p><a href="/about/#feedback">${L("Feedback", "सुझाव")}</a> <a href="/support/">${L("Support this site", "इस साइट को सहयोग दें")}</a></p>
      <p>${L("Free to use. No ads. No cookies unless you sign in. Visits are counted anonymously; see <a href=\"/about/\">About</a>.", "निःशुल्क। कोई विज्ञापन नहीं। साइन इन न करें तो कोई कुकी नहीं। विज़िट गुमनाम रूप से गिनी जाती हैं; <a href=\"/about/\">परिचय</a> देखें।")}</p></div>
    <div class="foot-cite"><p>${L("Using this site in your work, a book, a class or a video? Please credit it: <b>Mantra Sangraha, mantra.amoebax.in</b>, and the source each text names in its credits.", "क्या आप इस साइट को अपने काम, पुस्तक, कक्षा या वीडियो में संदर्भ के रूप में ले रहे हैं? कृपया श्रेय दें: <b>मन्त्र संग्रह, <span translate=\"no\">mantra.amoebax.in</span></b>, और हर पाठ के श्रेय में दिया उसका स्रोत भी।")}</p>
      <p class="foot-cite-a"><button type="button" class="btn" data-cite>${L("Cite this page", "इस पृष्ठ का संदर्भ कॉपी करें")}</button> <a href="/about/#cite">${L("How to cite", "संदर्भ कैसे दें")}</a></p></div>
  </div>
</footer>
<div id="toast" role="status" aria-live="polite"></div>
${MENU}
${body.includes("data-yt") ? YT_DIALOG : ""}
${data ? `<script type="application/json" id="page-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>` : ""}
${scripts.includes("/assets/search-key.js") ? `<script src="/assets/search-key.js?${VERSION}" defer></script>\n` : ""}${scripts.includes("/assets/search-synonyms.js") ? `<script src="/assets/search-synonyms.js?${VERSION}" defer></script>\n` : ""}<script src="/assets/app.js?${VERSION}" defer></script>\n<script src="/assets/pwa.js?${VERSION}" defer></script>${fs.existsSync(path.join(ASSETS, "script.js")) ? `\n<script src="/assets/script.js?${VERSION}" defer></script>` : ""}${needSadhana ? `\n<script src="/assets/sadhana.js?${VERSION}" defer></script>` : ""}${scripts.filter((s) => s !== "/assets/sadhana.js" && s !== "/assets/search-key.js" && s !== "/assets/search-synonyms.js" && (s !== "/assets/mala.js" || needMala)).map((s) => `\n<script src="${s}?${VERSION}" defer></script>`).join("")}${needShare ? `\n<script src="/assets/share.js?${VERSION}" defer></script>` : ""}
</body>
</html>`);
  const file = path.join(OUT, p, p.endsWith(".html") ? "" : "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html.replace(/[ \t]+$/gm, ""));
  PAGES.push(p);
}
const PAGES = [];
// the link preview pictures drawn by tools/share/cards.mjs; a page without one takes its section's, then the home page's
const CARDS = fs.existsSync(path.join(ASSETS, "share", "index.json")) ? JSON.parse(fs.readFileSync(path.join(ASSETS, "share", "index.json"), "utf8")) : {};
function shareCard(p) {
  const parts = p.split("/").filter(Boolean);
  for (;;) {
    const c = CARDS[parts.length ? `/${parts.join("/")}/` : "/"];
    if (c) return `${SITE}/assets/share/${c.f}?${c.h}`;
    if (!parts.length) return "";
    parts.pop();
  }
}
const SHARE_RE = /class="[^"]*\b(?:mcard|read-wrap)\b|class="verses|id="votd"|data-pc[ >]/;
// the sadhana core (assets/sadhana.js, from the sadhana work): loaded on every page right after app.js when present
const SADHANA_JS = fs.existsSync(path.join(ASSETS, "sadhana.js"));
// the mala (japa) component, when the mala work is merged: loaded on home, mantra listing, deity and reader pages
const MALA_JS = fs.existsSync(path.join(ASSETS, "mala.js")) ? ["/assets/mala.js"] : [];
// reader pages: position in a long text, reopening, the "More" panel (assets/reader.js)
const READER_JS = ["/assets/reader.js", "/assets/heart.js"];
const gpic = (id, sizes = "(max-width: 560px) 30vw, 130px") => GOD_IMG[id] ? `<span class="gimg"><img src="/assets/gods/${id}-s.webp" srcset="/assets/gods/${id}-s.webp 240w, /assets/gods/${id}-m.webp 480w" sizes="${sizes}" width="240" height="300" alt="" loading="lazy" decoding="async"></span>`
  : `<span class="gimg gseal"><span lang="hi">${GOD_PROFILES[id].glyph}</span></span>`;
const gcredit = (g) => L(`<i>${esc(g.t.en)}</i>. ${esc(g.by.en)}, ${esc(g.date.en)}. ${esc(g.lic.en)}. <a href="${g.url}" rel="noopener">Wikimedia Commons</a>`, `<i>${esc(g.t.hi)}</i>। ${esc(g.by.hi)}, ${esc(g.date.hi)}। ${esc(g.lic.hi).replace(/CC0/g, "सीसी-शून्य")}। <a href="${g.url}" rel="noopener">विकिमीडिया कॉमन्स</a>`);
const SITE = "https://mantra.amoebax.in";   // canonical address; the workers.dev copy points search engines here
const crumbs = (items) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">${L("Home", "मुख्य पृष्ठ")}</a>${items.map(([h, o]) => ` <span aria-hidden="true">›</span> ${h ? `<a href="${h}">${Lo(o)}</a>` : `<span>${Lo(o)}</span>`}`).join("")}</nav>`;
/* YouTube: nothing loads from YouTube until the visitor presses play (privacy). */
const ytSearch = (q) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
const ytWatch = (v) => "https://www.youtube.com/watch?v=" + v;
// a video's own title is often in English; Hindi mode shows the text's Hindi name instead (no roman letters in Hindi mode)
function ytTitle(id, v) {
  if (!/[A-Za-z]/.test(v.t)) return esc(v.t);
  const hi = TEXT[id] ? TEXT[id].t.hi : MANTRA[id] ? MANTRA[id].t.hi : id.startsWith("gita-") ? `श्रीमद्भगवद्गीता, अध्याय ${devNum(id.slice(5))}` : "";
  return hi ? L(esc(v.t), `${esc(hi)}: यूट्यूब पर गायन`) : `<span class="l-en">${esc(v.t)}</span>`;
}
function ytBlock(id, q) {
  const v = VID[id];
  if (!v) return `<p class="yt-links solo"><a href="${ytSearch(q)}" target="_blank" rel="noopener">${L("Search for a recording on YouTube", "यूट्यूब पर रिकॉर्डिंग खोजें")}</a></p>`;
  return `<section class="yt" aria-label="Listen"${/^(?:gita-\d+)$/.test(id) || TEXT[id] ? " hidden" : ""}>
  <div class="yt-frame" data-yt-slot><button type="button" class="yt-play" data-yt-play="${v.v}"><span class="yt-btn" aria-hidden="true">▶</span><span class="yt-info"><b>${ytTitle(id, v)}</b><small><span class="l-en">${esc(v.c)}${v.d ? " · " : ""}</span>${v.d ? L(esc(v.d), devNum(v.d)) : ""}</small></span></button></div>
  <p class="yt-links"><a href="${ytWatch(v.v)}" target="_blank" rel="noopener">${L("Open on YouTube", "यूट्यूब पर खोलें")}</a> · <a href="${ytSearch(q)}" target="_blank" rel="noopener">${L("Other recordings", "अन्य रिकॉर्डिंग")}</a></p>
</section>`;
}
const YT_DIALOG = `<dialog id="ytdlg" class="ytdlg" aria-labelledby="ytd-title"><div class="ytd-in"><button type="button" class="x close" data-yt-close aria-label="Close">×</button><b id="ytd-title" data-yt-title>${L("Video", "वीडियो")}</b><div class="yt-frame" data-yt-dslot></div><p class="yt-links"><a data-yt-open>${L("Open on YouTube", "यूट्यूब पर खोलें")}</a></p></div></dialog>`;
const playAllBtn = (ids, label) => { const vs = ids.map((id) => VID[id]).filter(Boolean).map((v) => v.v).slice(0, 50);
  return vs.length ? `<button type="button" class="playall" data-yt-list="${vs.join(",")}" data-yt-label="${esc(label.en)}" data-yt-label-hi="${esc(label.hi)}">${Lo(label)} <small>${L(`${vs.length} videos`, `${devNum(vs.length)} वीडियो`)}</small></button>` : ""; };
const godChip = (id) => `<a class="god-tag" href="${url.god(id)}" style="--god:${GOD_PROFILES[id].color}">${Lo(GODS[id])}</a>`;

const GPLAYER = `<div id="gplayer" class="gplayer" hidden role="region" aria-label="Audio player">
  <div class="gp-in">
    <button type="button" class="gp-b" data-gp-prev aria-label="Previous verse">‹</button>
    <button type="button" class="gp-play" data-gp-play aria-pressed="false"></button>
    <button type="button" class="gp-b" data-gp-next aria-label="Next verse">›</button>
    <span class="gp-now" data-gp-now aria-live="polite"></span>
    <button type="button" class="gp-opt" data-gp-mode title="What to play"></button>
    <button type="button" class="gp-opt" data-gp-rate title="Speed"></button>
    <button type="button" class="gp-opt" data-gp-rep></button>
    <button type="button" class="gp-opt" data-gp-echo aria-pressed="false"></button>
    <label class="gp-cont"><input type="checkbox" data-gp-cont> ${L("Next chapter", "अगला अध्याय")}</label>
    <button type="button" class="x gp-x" data-gp-close aria-label="Close player">×</button>
  </div>
</div>`;
/* ---------------- shared renderers ---------------- */
function mantraCard(m) {
  const s = [m.t.en, m.t.hi, m.sa, m.rom, m.m.en, m.m.hi, GODS[m.god].en, GODS[m.god].hi, GODS[m.god].alias, ...m.tags.map((x) => TAGS[x].en + " " + TAGS[x].hi + " " + (TAG_KW[x] || "")), TYPES[m.type].en].join(" ");
  const from = (W.MANTRA_SRC || {})[m.id];   // the named source, printed on the shared picture (src/mantra-src.js)
  return `<article class="card mcard" id="${m.id}" data-id="${m.id}" data-god="${m.god}" data-tags="${[...m.tags, ...(m.type === "beej" ? ["beej"] : [])].join(" ")}" data-s="${esc(s)}"${from ? ` data-src-en="${esc(from.en)}" data-src-hi="${esc(from.hi)}"` : ""}>
  <div class="card-head">${godChip(m.god)}<span class="type">${Lo(TYPES[m.type])}</span></div>
  <h3><a href="/mantra/${m.id}/">${Lo(m.t)}</a></h3>
  <p class="sa" lang="sa">${nl(m.sa)}</p>
  <p class="rom">${nl(m.rom)}</p>
  <p class="meaning"><b>${L("Meaning", "अर्थ")}:</b> ${Lo(m.m)}</p>
  <p class="use"><b>${L("Traditional use", "पारम्परिक उपयोग")}:</b> ${Lo(m.u)}</p>
  ${m.type === "beej" ? `<p class="use"><a href="/beej/">${L("About beej mantras", "बीज मन्त्रों के विषय में")} →</a></p>` : ""}
  <div class="tagrow">${m.tags.map((x) => `<span>${Lo(TAGS[x])}</span>`).join("")}</div>
  <div class="actions">
    <button type="button" class="act act-japa" data-act="japa">${ICON.mala}${L("Japa", "जप")}</button>
    ${VID[m.id] ? `<button type="button" class="act" data-act="listen" data-yt="${VID[m.id].v}" data-yt-label="${esc(m.t.en)}" data-yt-label-hi="${esc(m.t.hi)}">${ICON.play}${L("Listen", "सुनें")}</button>` : ""}
    <button type="button" class="act" data-act="copy">${ICON.copy}${L("Copy", "कॉपी")}</button>
    <button type="button" class="act" data-act="fav" data-fav="${m.id}">${ICON.star}${L("Save", "सहेजें")}</button>
    <button type="button" class="act" data-act="share">${ICON.share}${L("Share", "भेजें")}</button>
    <button type="button" class="act" data-share-img>${ICON.image}${L("Share image", "चित्र भेजें")}</button>
    <button type="button" class="act" data-sadhana-add='{"kind":"mantra","id":"${m.id}"}'></button>
  </div>
</article>`;
}
/* ---- credits: who wrote a text, which free sources it was taken from, what was checked ---- */
const licHi = (lic) => { const o = []; if (/CC BY-SA/i.test(lic)) o.push("साझा-अनुमति लाइसेंस (सीसी बाय-एसए)"); if (/CC0/i.test(lic)) o.push("सीसी०, सार्वजनिक"); if (/public domain|^PD\b/i.test(lic)) o.push("सार्वजनिक (कॉपीराइट समाप्त)"); if (/CC BY(?!-)/i.test(lic)) o.push("सीसी बाय"); return o.join("; "); };
const crSrc = (e, withLic) => {
  const name = e.url ? `<a href="${esc(e.url)}" rel="noopener" target="_blank">${Lo(e)}</a>` : Lo(e);
  const lic = withLic && e.lic ? ` <span class="lic">(${e.lic === "unknown" ? L("source and licence not recorded", "स्रोत और लाइसेंस दर्ज नहीं") : L(esc(e.lic), esc(licHi(e.lic) || ""))})</span>` : "";
  return name + lic;
};
const crCheck = (t) => { const c = t.credit; if (!c) return null; return c.checked && c.checked.length ? { en: "compared with another source", hi: "दूसरे स्रोत से मिलाया गया" } : { en: "single source", hi: "एक ही स्रोत" }; };
function creditBlock(t) {
  const c = t.credit; if (!c) return "";
  const row = (lab, html) => html ? `<dt>${lab}</dt><dd>${html}</dd>` : "";
  const list = (xs, withLic) => xs && xs.length ? `<ul>${xs.map((e) => `<li>${crSrc(e, withLic)}</li>`).join("")}</ul>` : "";
  return `<div class="r-credit" id="credits"><h2>${L("Credits", "श्रेय")}</h2><dl>
    ${row(L("Composer", "रचयिता"), c.author ? Lo(c.author) : L("anonymous, traditional", "अज्ञात, परम्परागत"))}
    ${row(L("Text taken from", "पाठ यहाँ से लिया"), list(c.text, true))}
    ${row(L("Also read to check", "जाँच के लिए भी पढ़ा"), list(c.checked, false))}
    ${row(L("Edition", "संस्करण"), c.edition ? Lo(c.edition) : "")}
    ${row(L("What was done", "क्या किया गया"), c.how ? Lo(c.how) : "")}
  </dl></div>`;
}
const itemMin = (id) => (TEXT[id] ? minutes(TEXT[id].v, TEXT[id].lang) : 1);
const prow = (id, o = {}) => `<a class="prow" href="${itemUrl(id)}"><b>${Lo(itemTitle(id))}</b><small>${o.god && GODS[(TEXT[id] || MANTRA[id]).god] ? `${Lo(GODS[(TEXT[id] || MANTRA[id]).god])} · ` : ""}${Lo(KINDS[itemKind(id)])} · ${L(`${itemMin(id)} min`, `${devNum(itemMin(id))} मिनट`)}</small></a>`;
const plist = (ids, o) => `<div class="plist">${ids.map((id) => prow(id, o)).join("")}</div>`;
// what is recited most, in every home; listings and deity pages put these first
const KNOWN = ["hanuman-chalisa", "om-jai-jagdish-hare", "shiv-chalisa", "durga-chalisa", "gayatri-mantra", "jai-ganesh-deva", "shiva-mahamrityunjaya", "ram-raksha-stotram", "om-jai-shiv-omkara", "aarti-kunj-bihari", "aarti-hanuman-lala", "om-jai-lakshmi-mata", "shri-ram-stuti", "shiva-om-namah-shivaya", "shri-suktam", "vishnu-sahasranama", "rudrashtakam", "shiv-tandav-stotram", "sankatmochan-hanumanashtak", "saraswati-vandana", "aditya-hridayam", "ganesh-chalisa", "ya-devi-stuti", "achyutashtakam", "kanakadhara-stotram"].filter((id) => TEXT[id] || MANTRA[id]);
const knownFirst = (xs) => { const at = (x) => { const i = KNOWN.indexOf(x.id); return i < 0 ? 999 : i; }; return xs.map((x, i) => [x, i]).sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]).map(([x]) => x); };
function textCard(t, opts = {}) {
  const first = (t.v.find((v) => v.k !== "dhyana" && v.k !== "purva") || t.v[0]).x.split("\n").slice(0, 2).join("\n");
  const g = GOD_PROFILES[t.god];
  const s = [t.t.en, t.t.hi, GODS[t.god].en, GODS[t.god].hi, GODS[t.god].alias, t.form ? t.form.en + " " + t.form.hi : "", t.about.en, t.about.hi, first, t.poet ? t.poet.en + " " + t.poet.hi : "", t.credit && t.credit.author ? t.credit.author.en + " " + t.credit.author.hi : ""].join(" ");
  return `<a class="card tcard kind-${t.kind}" href="${itemUrl(t.id)}" data-id="${t.id}" data-god="${t.god}" data-tags="${(t.tags || []).join(" ")}" data-s="${esc(s)}" style="--god:${g.color};--god2:${g.color2}">
  <div class="card-head"><span class="god-tag">${Lo(GODS[t.god])}${t.form ? ` · ${Lo(t.form)}` : ""}</span><span class="type">${Lo(KINDS[t.kind])}</span></div>
  <h3>${Lo(t.t)}</h3>
  ${t.poet ? `<p class="poet">${Lo(t.poet)}</p>` : ""}
  <p class="sa preview" lang="${t.lang}">${nl(first)}</p>
  ${opts.noAbout ? "" : `<p class="use">${Lo(t.about)}</p>`}
  <p class="meta">${L(`${t.v.length} verses`, `${devNum(t.v.length)} पद`)} · ${L(`~${minutes(t.v, t.lang)} min`, `~${devNum(minutes(t.v, t.lang))} मिनट`)}<span class="done-n" data-count="${t.id}"></span>${VID[t.id] ? ` · ${L("recording", "रिकॉर्डिंग")}` : ""}</p>
</a>`;
}
// the English under a Gita verse. The translation prints some verses together: the text stands under the first of them, with
// their numbers, and the others point to it.
function gitaEn(c, i) {
  const row = GITA_EN && GITA_EN[c - 1]; if (!row) return "";
  if (typeof row[i] !== "string") return `<p class="vmeaning l-en gv-with"><a href="#v${row[i].with}">Meaning with verse ${c}.${row[i].with}</a></p>`;
  let last = i; while (row[last + 1] && typeof row[last + 1] !== "string") last++;
  return `<p class="vmeaning l-en">${last > i ? `<small>Verses ${i + 1} to ${last + 1}</small> ` : ""}${esc(row[i])}</p>`;
}
function versesHTML(vs, lang, { refrain, kind, gita } = {}) {
  const counters = {};
  return vs.map((v, i) => {
    const k = v.k || "shloka";
    let lab = VK[k] || VK.shloka, labEn = lab.en, labHi = lab.hi, text = v.x;
    let num = gita ? i + 1 : null;
    if (!gita && NUMBERED[k]) { counters[k] = (counters[k] || 0) + 1; num = counters[k]; }
    if (!gita && v.n != null) num = String(v.n);   // explicit number, e.g. "12.3" = doha group 12, chaupai 3 (Ramcharitmanas)
    if (num) { if (!/॥\s*[०-९0-9]+\s*॥$/.test(text)) text = text.replace(/ ॥$/, ` ॥ ${devNum(String(num).split(".").pop())} ॥`); labEn = `${labEn} ${num}`; labHi = `${labHi} ${devNum(num)}`; }
    if (gita) { labEn = `${gita}.${num}`; labHi = `${devNum(gita)}.${devNum(num)}`; }
    const famous = gita ? GITA_FAMOUS.find(([c, n]) => c === gita && n === num) : null;
    const ref = refrain && (k === "stanza") ? `<p class="vref" lang="hi">॥ ${esc(refrain)} ॥</p>` : "";
    return `${v.h ? `<li class="gr-sec" id="s${i + 1}"><h2>${Lo(v.h)}</h2></li>` : ""}<li class="verse k-${k}${famous ? " famous" : ""}" id="v${i + 1}">
  ${labEn ? `<span class="vk">${L(esc(labEn), esc(labHi))}${famous ? ` <span class="star">${L("well-known verse", "प्रसिद्ध श्लोक")}</span>` : ""}</span>` : ""}
  ${v.sp ? `<p class="speaker" lang="sa">${gita && SPEAKER_WHO(v.sp) ? `<a href="/who/${SPEAKER_WHO(v.sp)}/">${esc(v.sp)}</a>` : esc(v.sp)}</p>` : ""}
  <p class="vx" lang="${v.lang || lang}">${nl(text)}</p>
  <p class="rom vr">${nl(translit(text, v.lang || lang))}</p>
  ${gita && GITA_HI && GITA_HI[gita - 1] && GITA_HI[gita - 1][i] ? `${gitaEn(gita, i)}${famous ? `<p class="vmeaning l-en gv-plain">In plain words: ${esc(famous[2].en)}</p>` : ""}<p class="vhi gv-hi" lang="hi">${esc(GITA_HI[gita - 1][i])}</p>` : famous ? `<p class="vmeaning">${Lo(famous[2])}</p>` : ""}${v.m ? `${v.m.en ? `<p class="vmeaning l-en">${esc(v.m.en)}</p>` : ""}${v.m.hi ? `<p class="vhi" lang="hi">${esc(v.m.hi)}</p>` : ""}` : ""}${ref}
  <div class="vacts">
    <button type="button" class="vmark" data-mark="${i}"><span class="vh">${L("Bookmark this verse", "इस श्लोक को चिह्नित करें")}</span></button>
    <button type="button" class="vnote-t" data-note="${i}" aria-expanded="false" aria-controls="vn-${i + 1}"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 4h16v12H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span class="vn-t">${L("Note", "टिप्पणी")}</span></button>
  </div>
  <div class="vnote" id="vn-${i + 1}" hidden>
    <label class="vh" for="vnx-${i + 1}">${L(`Note on verse ${i + 1}`, `पद ${devNum(i + 1)} पर टिप्पणी`)}</label>
    <textarea id="vnx-${i + 1}" rows="2" maxlength="500" data-ph-en="A private note on this verse…" data-ph-hi="इस पद पर निजी टिप्पणी…"></textarea>
    <div class="vnote-row"><span class="vnote-state" role="status"></span><button type="button" class="vnote-rm" disabled>${L("Remove", "हटाएँ")}</button></div>
  </div>
</li>`;
  }).join("\n");
}
// the reading bar; Paath mode (one stanza at a time, full screen) is built by app.js. The first group is what is used
// every day; .rt-more sits behind the "More" button (assets/reader.js).
// o: n = number of verses, sa = the text has Sanskrit verses (recitation marks, assets/recite.js), extra = more controls
function readerTools(id, isAarti, o = {}) {
  return `<div class="rtools" id="rtools">
  <div class="rt-grp">
    ${o.listen ? `<button type="button" class="tbtn rd-listen" data-r="listen" aria-expanded="false">${ICON.play}${L("Listen", "सुनें")}</button>` : ""}
    ${o.n >= 10 ? `<button type="button" class="tbtn rd-pos" data-rd-pos aria-expanded="false">${L(`1 of ${o.n}`, `${devNum(1)}/${devNum(o.n)}`)}</button>` : ""}
    <button type="button" class="tbtn pm-open" data-r="paath" aria-haspopup="dialog">${ICON.paath}<span>${L('Paath<span class="rd-mode"> mode</span>', 'पाठ<span class="rd-mode"> मोड</span>')}</span></button>
    <button type="button" class="tbtn" data-r="smaller">${L("A−", "अ−")}<span class="vh">${L("smaller text", "छोटा अक्षर")}</span></button>
    <button type="button" class="tbtn" data-r="bigger">${L("A+", "अ+")}<span class="vh">${L("larger text", "बड़ा अक्षर")}</span></button>
    <button type="button" class="tbtn rd-auto" data-r="auto">${L('<span class="rd-lg">Auto-scroll</span><span class="rd-sm">Scroll</span>', '<span class="rd-lg">स्वतः स्क्रॉल</span><span class="rd-sm">स्क्रॉल</span>')}</button>
    <button type="button" class="tbtn rd-more" data-rd-more aria-expanded="false">${L("More", "और")}</button>
  </div>
  <div class="rt-more">
    <button type="button" class="tbtn rd-ph" data-rd-do="smaller">${L("Smaller letters", "छोटे अक्षर")}</button><button type="button" class="tbtn rd-ph" data-rd-do="bigger">${L("Larger letters", "बड़े अक्षर")}</button><button type="button" class="tbtn rd-ph" data-rd-do="auto">${L("Auto-scroll", "स्वतः स्क्रॉल")}</button>
    <button type="button" class="tbtn" data-heart aria-haspopup="dialog">${L("By heart", "कण्ठस्थ")}<span data-heart-n></span></button>
    <button type="button" class="tbtn" data-r="straight" aria-pressed="false">${L("Text only", "केवल पाठ")}</button>
    <span class="sep" aria-hidden="true"></span>
    <div class="rt-grp">
      <button type="button" class="tbtn rt-ico" data-r="copy">${ICON.copy}<span class="vh">${L("Copy", "कॉपी")}</span></button>
      <button type="button" class="tbtn rt-ico" data-r="share">${ICON.share}<span class="vh">${L("Share", "भेजें")}</span></button>
      <button type="button" class="tbtn rt-ico" data-r="print">${ICON.print}<span class="vh">${L("Print", "छापें")}</span></button>
      <button type="button" class="tbtn rt-ico" data-keep aria-pressed="false">${ICON.offline}<span class="vh">${L("Keep offline", "ऑफ़लाइन रखें")}</span></button>
      <button type="button" class="tbtn" data-fav="${id}">${L("Save", "सहेजें")}</button>
      <button type="button" class="tbtn" data-sadhana-add='{"kind":"text","id":"${id}"}'></button>
    </div>
    ${o.sa ? `<label class="rtoggle rd-aid"><input type="checkbox" data-aid="sounds"> ${L("Sounds to watch", "उच्चारण पर ध्यान")}</label>
    <label class="rtoggle rd-aid"><input type="checkbox" data-aid="guru"> ${L("Heavy syllables", "गुरु अक्षर")}</label>` : ""}
    <label class="rtoggle l-en"><input type="checkbox" data-roman> Roman</label>
    ${o.extra || ""}
  </div>
</div>`;
}
// one next step under a reading. On a weekday whose paath this text belongs to, app.js puts the rest of that paath here;
// otherwise it is the aarti of the same deity, as an aarti closes a puja. The week's list goes along only where it is needed.
const nextCard = (href, title, week) => `<div class="nextup" data-nextup${week ? ` data-week="${esc(JSON.stringify(week))}"` : ""}>${href ? `<p>${L("Next", "आगे")}</p><a class="btn primary" href="${href}" data-next-read>${Lo(title)}</a>` : ""}</div>`;
let WEEK_SEQ = null;
function nextUp(t) {
  const seq = WEEK_SEQ || (WEEK_SEQ = WEEK.map((w) => dayPaath(w).map((id) => [id, TEXT[id].t.en, TEXT[id].t.hi])));
  const inWeek = seq.some((d) => d.some((x) => x[0] === t.id)), week = inWeek ? seq.map((d) => (d.some((x) => x[0] === t.id) ? d : [])) : null;
  const aarti = t.kind === "aarti" ? null : knownFirst(ALL.filter((x) => x.god === t.god && x.kind === "aarti"))[0];
  if (!aarti && !week) return "";
  return aarti ? nextCard(url.text(aarti.id), aarti.t, week) : nextCard("", null, week);
}
// the first text listed for the deity of the weekday (src/texts.js, WEEK) that takes twelve minutes or less, then the aarti
function dayPaath(w) {
  const read = w.texts.find((id) => TEXT[id] && TEXT[id].kind !== "aarti" && itemMin(id) <= 12), aarti = w.texts.find((id) => TEXT[id] && TEXT[id].kind === "aarti"), more = w.texts.filter((id) => TEXT[id] && id !== read && itemMin(id) <= 12);
  return [read, aarti || more[0]].filter(Boolean);
}
function readerEnd(id, path, title, next = "") {
  const subject = encodeURIComponent("Mantra Sangraha: correction in " + title.en);
  const body = encodeURIComponent(`Page: ${SITE}${path}\nText: ${title.en} / ${title.hi} (${id})\n\nWhat is wrong (verse number if you know it):\n\nWhat should it be:\n`);
  // tag suggestions use the same vocabulary as the "For" chips on /aarti/ and /stotra/
  const WD = [["mon", "Monday", "सोमवार"], ["tue", "Tuesday", "मंगलवार"], ["wed", "Wednesday", "बुधवार"], ["thu", "Thursday", "गुरुवार"], ["fri", "Friday", "शुक्रवार"], ["sat", "Saturday", "शनिवार"], ["sun", "Sunday", "रविवार"]];
  const OCC = [["morning", "Morning", "प्रातः"], ["evening", "Evening", "सायं"], ["daily", "Daily", "नित्य"], ["ekadashi", "Ekadashi", "एकादशी"], ["aarti-end", "After aarti", "आरती के बाद"]];
  const FEST_IDS = ["maha-shivratri", "janmashtami", "ganesh-chaturthi", "sharad-navratri", "diwali", "hanuman-jayanti"];
  const tagOpt = (v, en, hi) => `<option value="${v}" data-en="${esc(en)}" data-hi="${esc(hi)}">${esc(en)}</option>`;
  const tagOpts = WD.map(([v, en, hi]) => tagOpt("weekday:" + v, "Weekday: " + en, "वार: " + hi)).join("")
    + OCC.map(([v, en, hi]) => tagOpt("occasion:" + v, "Occasion: " + en, "अवसर: " + hi)).join("")
    + FEST_IDS.map((fid) => { const f = FESTIVALS.find((x) => x.id === fid); return f ? tagOpt("festival:" + fid, "Festival: " + f.t.en, "पर्व: " + f.t.hi) : ""; }).join("");
  return `<div class="r-end" data-paath="${id}">
  <button type="button" class="done-btn" data-r="done">${L("Mark as read", "पाठ पूरा हुआ")}</button>
  <p class="meta" data-r-count></p>
  ${next}
  <div class="sankalp"><label>${L("Sankalp (goal)", "संकल्प (लक्ष्य)")}
    <select data-r-goal><option value="0">—</option><option value="11" data-en="11" data-hi="११">11</option><option value="21" data-en="21" data-hi="२१">21</option><option value="40" data-en="40" data-hi="४०">40</option><option value="108" data-en="108" data-hi="१०८">108</option></select></label>
    <svg class="ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" class="ring-bg"/><circle cx="22" cy="22" r="18" class="ring-fg" data-r-ring/></svg>
    <span class="meta" data-r-goaltext></span></div>
  <details class="r-fix">
    <summary>${L("A word wrong, a verse missing? Tell me", "कोई शब्द गलत, कोई श्लोक छूटा? मुझे बताइए")}</summary>
    <div class="r-fixform" data-fix data-page="${esc(SITE + path)}" data-text="${esc(id)}" data-title-en="${esc(title.en)}" data-title-hi="${esc(title.hi)}">
      <label class="kf"><span>${L("What is wrong? (the verse number helps)", "क्या गलत है? (श्लोक का नम्बर हो तो और अच्छा)")}</span><textarea rows="3" data-fix-wrong></textarea></label>
      <label class="kf"><span>${L("What should it be?", "क्या होना चाहिए?")}</span><textarea rows="2" data-fix-right></textarea></label>
      <label class="kf"><span>${L("Source or link (optional)", "स्रोत या कड़ी (वैकल्पिक)")}</span><input type="text" data-fix-src></label>
      <label class="kf"><span>${L("Suggest a tag (optional)", "टैग सुझाएँ (वैकल्पिक)")}</span>
        <select data-fix-tag>
          <option value="" data-en="No tag suggestion" data-hi="कोई टैग सुझाव नहीं">No tag suggestion</option>
          ${tagOpts}
          <option value="other" data-en="Something else" data-hi="कुछ और">Something else</option>
        </select></label>
      <label class="kf" data-fix-tag-wrap hidden><span>${L("Something else (write the tag)", "कुछ और (टैग लिखें)")}</span><input type="text" data-fix-tag-other></label>
      <a class="btn" data-fix-send href="mailto:prathamadityasalhotra@gmail.com?subject=${subject}&amp;body=${body}">${L("Open the mail draft", "ईमेल का मसौदा खोलें")}</a>
      <p class="small muted">${L("Nothing is sent from this page: your mail app opens with the draft, and you send it. A tag is added by the owner after review, so two readers’ suggestions can be weighed.", "इस पृष्ठ से कुछ नहीं भेजा जाता: आपका ईमेल ऐप मसौदे के साथ खुलता है, भेजना आपके हाथ में है। टैग स्वामी समीक्षा के बाद जोड़ते हैं, ताकि दो पाठकों के सुझाव तुल सकें।")}</p>
    </div>
  </details>
</div>`;
}

/* ---------------- search index ---------------- */
const INDEX = [];
for (const m of MANTRAS) INDEX.push({ u: url.mantra(m.id), k: "mantra", g: m.god, en: m.t.en, hi: m.t.hi,
  x: [m.sa, m.rom, m.m.en, m.m.hi, m.u.en, m.u.hi, ...m.tags.map((x) => TAGS[x].en + " " + TAGS[x].hi + " " + (TAG_KW[x] || ""))].join(" ") });
for (const t of ALL) { const body = t.v.map((v) => v.x).join(" ");
  INDEX.push({ u: url.text(t.id), k: t.kind, g: t.god, en: t.t.en, hi: t.t.hi, x: [body, translit(body, t.lang), t.about.en, t.about.hi, t.poet ? t.poet.en : ""].join(" ") }); }
GITA_TEXT.forEach((c, i) => { const body = c.v.map((v) => v.x).join(" ");
  INDEX.push({ u: url.gita(c.n), k: "gita", g: "krishna", en: `Gita ch. ${c.n}: ${GITA_META[i].en}`, hi: `गीता अध्याय ${devNum(c.n)}: ${GITA_META[i].hi}`, x: [c.name, body, translit(body, "sa"), GITA_META[i].s.en, GITA_META[i].s.hi].join(" ") }); });
for (const id of Object.keys(GOD_PROFILES)) { const p = GOD_PROFILES[id];
  INDEX.push({ u: url.god(id), k: "god", g: id, en: GODS[id].en, hi: GODS[id].hi, x: [GODS[id].alias, p.about.en, p.about.hi, ...p.stories.map((s) => s.t.en + " " + s.t.hi + " " + s.d.en), ...(p.avatarStories || []).map((s) => s.t.en + " " + s.t.hi + " " + s.d.en)].join(" ") }); }
for (const f of FESTIVALS) INDEX.push({ u: `/festivals/#${f.id}`, k: "festival", g: f.god, en: f.t.en, hi: f.t.hi, x: [f.when.en, f.when.hi, f.d.en, f.d.hi].join(" ") });
// pages that are otherwise only reachable from the menu, and the Gita's verse lists by mood
for (const [u, en, hi, x] of [
  ["/", "Today: panchang, prayers, the Gita verse of the day", "आज: पंचांग, पाठ, आज का गीता श्लोक", "home today panchang prayer gita verse deity weekday sun moon आज पंचांग पाठ गीता देवता वार सूर्य चन्द्र"],
  ["/about/", "About: sources, privacy and how to reach me", "परिचय: स्रोत, निजता और मुझ तक कैसे पहुँचें", "about source licence privacy contact email feedback write to me cite citation reference credit how to cite परिचय स्रोत लाइसेंस निजता सम्पर्क ईमेल सुझाव संदर्भ श्रेय"],
  ["/puja-vidhi/", "Puja vidhi: a simple daily puja at home, and shlokas through the day", "पूजा विधि: घर पर सरल दैनिक पूजा, और दिन भर के श्लोक", "puja at home daily puja how to do puja how to start beginner first time steps morning prayer shloka before meal before sleep before study पूजा कैसे करें घर पर पूजा दैनिक पूजा शुरुआत भोजन से पहले सोने से पहले"],
  ["/learn/", "Reading Devanagari aloud", "देवनागरी पढ़ना", "devanagari alphabet letters vowels consonants learn pronunciation read hindi sanskrit देवनागरी अक्षर स्वर व्यंजन उच्चारण सीखें"],
  ["/credits/", "Credits for every text: author, source, licence", "हर पाठ का श्रेय: रचयिता, स्रोत, लाइसेंस", "credits author composer source licence wikisource श्रेय रचयिता स्रोत लाइसेंस"]
]) INDEX.push({ u, k: "page", g: "", en, hi, x: en + " " + hi + " " + x });
for (const tp of GITA_TOPICS) INDEX.push({ u: `/gita/#topic-${tp.id}`, k: "gita", g: "krishna", en: `Gita verses: ${tp.t.en}`, hi: `गीता श्लोक: ${tp.t.hi}`, x: `${tp.t.en} ${tp.t.hi} ${tp.id} gita verses by mood ${tp.v.map(([c, n]) => c + "." + n).join(" ")}` });

/* ================= PAGES ================= */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });

// the towns of the panchang engine for the place list on Today: [key, English, Hindi, 1 when outside India]
function homePlaces() {
  const lit = (fs.readFileSync(path.join(ASSETS, "panchang.js"), "utf8").match(/const PLACES = (\{[\s\S]*?\n  \});/) || [])[1];
  if (!lit) throw new Error("build: the list of towns was not found in assets/panchang.js");
  return Object.entries(new Function("return " + lit)()).map(([k, p]) => [k, p.en, p.hi, ...(p.tz === "Asia/Kolkata" ? [] : [1])]);
}
/* ---- home: Today (आज), a leaf of the panchang for the visitor's day ---- */
/* The kaal-chakra behind the home masthead (decorative, aria-hidden): the 27 nakshatras by name on the outer ring (the names
   are the panchang engine's own list), Asato ma sad gamaya (Brihadaranyaka Upanishad 1.3.28, the text of the site's own mantra
   entry) on the middle ring, the yantra (assets/yantra.svg) at the centre, Ashvini at the top, clockwise. Written to
   /assets/chakra.svg and inserted by app.js after first paint, so the home page stays inside its first-round-trip budget. */
function chakraSVG() {
  const src = fs.readFileSync(path.join(ASSETS, "panchang.js"), "utf8");
  const lit = (src.match(/const NAKSHATRA = (\[[\s\S]*?\]\]);/) || [])[1];
  const NAKS = lit ? new Function("return " + lit)() : [];
  const asato = MANTRAS.find((m) => /^ॐ असतो मा/.test(m.sa));
  const ring = asato ? asato.sa.replace(/\n/g, " ").replace(/\s+/g, " ").trim() : "";
  const yfile = path.join(ASSETS, "yantra.svg"), y = fs.existsSync(yfile) ? fs.readFileSync(yfile, "utf8") : "";
  const yInner = (y.match(/<svg[^>]*>([\s\S]*)<\/svg>/) || [])[1] || "";
  const circ = (r) => `M0 ${-r}A${r} ${r} 0 1 1 -0.01 ${-r}Z`;
  const ticks = NAKS.map((_, i) => { const a = (i * 2 * Math.PI) / NAKS.length, s = Math.sin(a), c = -Math.cos(a); return `<line x1="${(s * 336).toFixed(1)}" y1="${(c * 336).toFixed(1)}" x2="${(s * 392).toFixed(1)}" y2="${(c * 392).toFixed(1)}"/>`; }).join("");
  const names = NAKS.map(([, hi], i) => `<text><textPath href="#ck-n" startOffset="${(((i + 0.5) / NAKS.length) * 100).toFixed(3)}%" text-anchor="middle">${esc(hi)}</textPath></text>`).join("");
  // three stacked layers (see .chakra in style.css): the nakshatra ring turns slowly one way, the mantra ring the other, and
  // the yantra stays upright with its gates to the four directions. Each ring is its own <svg>, so the browser turns it as one
  // layer and does not redraw the lettering on every frame.
  const layer = (cls, defs, inner) => `<svg class="chakra ${cls}" viewBox="-440 -440 880 880" focusable="false" aria-hidden="true"><defs>${defs}</defs>${inner}</svg>`;
  return [
    layer("ck-l-naks", `<path id="ck-n" d="${circ(356)}"/>`, `<g class="ck-rings" fill="none" stroke="currentColor"><circle r="392" stroke-width="1.6"/><circle r="386" stroke-width=".8"/><circle r="336" stroke-width="1.2"/><circle r="330" stroke-width=".7"/><circle r="296" stroke-width="1"/><g stroke-width="1">${ticks}</g></g>
<g class="ck-names" fill="currentColor">${names}</g>`),
    ring ? layer("ck-l-mantra", `<path id="ck-m" d="${circ(312)}"/>`, `<g class="ck-mantra" fill="currentColor"><text textLength="${(2 * Math.PI * 312 - 8).toFixed(0)}" lengthAdjust="spacing"><textPath href="#ck-m">${esc(ring)} ${esc(ring)}</textPath></text></g>`) : "",
    layer("ck-l-yantra", "", `<g class="ck-yantra" transform="scale(1.38) translate(-200 -200)" style="color:inherit">${yInner.replace(/stroke="#000"/g, 'stroke="currentColor"').replace(/fill="#000"/g, 'fill="currentColor"')}</g>`)
  ].join("\n");
}
{
  const day = VIDHI.day.map((s) => { const sa = s.sa || (s.link && MANTRA[s.link.id] ? MANTRA[s.link.id].sa : "");
    // the shloka's own text or mantra id, when the puja vidhi links one; the Now card marks it in My Sadhana
    return { id: s.id, from: s.from, en: s.t.en, hi: s.t.hi, dEn: s.d.en, dHi: s.d.hi, sa, rom: translit(sa, "sa"), link: s.link && s.link.id ? { type: s.link.type, id: s.link.id } : null }; });
  const votd = GITA_FAMOUS.map(([c, n, m]) => { const v = GITA_TEXT[c - 1].v[n - 1]; return { c, n, sa: v.x, rom: translit(v.x, "sa"), en: m.en, hi: m.hi }; });
  // r: the festival's own paath, from its reading list (src/library.js), which takes the weekday's place on the day itself
  const fest = FESTIVALS.map((f) => { const r = dayPaath({ texts: f.read || [] }).map((id) => [id, TEXT[id].t.en, TEXT[id].t.hi, itemMin(id)]); return { id: f.id, en: f.t.en, hi: f.t.hi, color: GOD_PROFILES[f.god].color, god: f.god, ...(r.length ? { r } : {}) }; });
  // the monthly vratas, by the ids the vrat page uses as anchors
  const vrata = Object.fromEntries(MONTHLY.map((x, i) => [["ekadashi", "pradosh", "sankashti", "purnima", "amavasya"][i], { en: x.t.en, hi: x.t.hi }]));
  // the day's paath, a card for each weekday (dayPaath below); the inline script shows today's before the first paint
  const begin = WEEK.map((w, i) => { const ids = dayPaath(w), min = ids.reduce((n, id) => n + itemMin(id), 0), g = GODS[w.god];
    return `<div class="begin" data-wday="${i}" data-seq="${ids.join(",")}" hidden><a class="begin-pic" href="${url.god(w.god)}" aria-hidden="true" tabindex="-1">${gpic(w.god, "76px")}</a><div class="begin-t"><h2>${L(`${w.en}: ${esc(g.en)}’s day`, `${w.hi}: ${esc(g.hi)} का दिन`)}</h2>
<ul>${ids.map((id) => `<li data-seq-i="${id}"><a href="${itemUrl(id)}">${Lo(itemTitle(id))}</a></li>`).join("")}</ul></div><a class="btn primary begin-go" href="${itemUrl(ids[0])}" data-begin>${L(`Begin <small>${min} min</small>`, `आरम्भ करें <small>${devNum(min)} मिनट</small>`)}</a></div>`; }).join("");
  const DO = [["/prayers/", ICON.book, "Prayers", "पाठ"], ["/aarti/", ICON.lamp, "Aarti", "आरती"], ["/puja-vidhi/", ICON.kalash, "Puja", "पूजा"], ["/japa/", ICON.mala, "Japa", "जप"],
    ["/gita/", ICON.leaves, "Gita", "गीता"], ["/panchang/", ICON.cal, "Panchang", "पंचांग"], ["/festivals/", ICON.flag, "Festivals", "व्रत-पर्व"], ["/kundli/", ICON.chart, "Kundli", "कुण्डली"]]
    .map(([h, ic, en, hi]) => `<a href="${h}">${ic.replace(/width="\d+" height="\d+"/, 'width="28" height="28"')}<b>${L(en, hi)}</b></a>`).join("");
  const HOME_GODS = ["ganesha", "shiva", "hanuman", "krishna", "rama", "durga", "lakshmi", "saraswati", "vishnu", "shani"].filter((id) => GOD_IMG[id]);
  const godRow = HOME_GODS.map((id) => `<a href="${url.god(id)}">${gpic(id, "(max-width: 760px) 18vw, 100px")}<b>${Lo(GODS[id])}</b></a>`).join("");
  const MORE = [["/learn/by-heart/", "Learn a prayer by heart", "कोई पाठ कण्ठस्थ करें"], ["/dhyana/", "Sit in meditation", "ध्यान में बैठें"], ["/listen/", "Listen to recitations", "पाठ सुनें"], ["/who/", "Who is who in the epics", "महाकाव्यों में कौन कौन है"],
    ["/muhurta/", "Find a good day for a rite", "शुभ कार्य का दिन निकालें"], ["/kundli/match/", "Match two kundlis", "कुण्डली मिलाएँ"], ["/jeevan/", "Birth to shraddha: what to do", "जन्म से श्राद्ध तक: क्या करें"], ["/akash/", "See the sky now", "अभी का आकाश देखें"]]
    .map(([h, en, hi]) => `<li><a href="${h}">${L(en, hi)}</a></li>`).join("");
  const dash = `<span class="dash" aria-hidden="true">…</span>`;
  const placePick = `<label class="placepick"><span class="vh">${L("Place", "स्थान")}</span><span data-place-name></span><select data-placepick aria-label="Place" hidden></select></label><a href="/panchang/#place" data-place-link>${L("Change place", "स्थान बदलें")}</a>`;
  const cell = (en, hi, key) => `<div class="leaf-c"><dt>${L(en, hi)}</dt><dd data-l="${key}">${dash}</dd></div>`;
  // the weekday and date are written by a tiny inline script before first paint, so the masthead does not flash;
  // it also sizes a long weekday to the screen, as fitHang() in assets/panchang-ui.js does again once fonts are in
  const WDN = JSON.stringify([["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]]);
  const MON = JSON.stringify([["January", "जनवरी"], ["February", "फ़रवरी"], ["March", "मार्च"], ["April", "अप्रैल"], ["May", "मई"], ["June", "जून"], ["July", "जुलाई"], ["August", "अगस्त"], ["September", "सितम्बर"], ["October", "अक्टूबर"], ["November", "नवम्बर"], ["December", "दिसम्बर"]]);
  const FILL = `(function(){var W=${WDN},M=${MON},d=new Date(),v=function(n){return String(n).replace(/\\d/g,function(x){return"०१२३४५६७८९"[x]})},L=function(e,h){return'<span class="l-en">'+e+'</span><span class="l-hi" lang="hi">'+h+'</span>'},q=function(s){return document.querySelector(s)};
window.homeFill=1;q('[data-wd]').innerHTML=L(W[d.getDay()][0],W[d.getDay()][1]);q('[data-hang-w]').innerHTML=L(W[d.getDay()][0],W[d.getDay()][1]);q('[data-gdate]').innerHTML=L(d.getDate()+' '+M[d.getMonth()][0]+' '+d.getFullYear(),v(d.getDate())+' '+M[d.getMonth()][1]+' '+v(d.getFullYear()));var g=d.getDay(),h=q('[data-hang-w]'),r=h.parentNode;r.style.cssText='--hr-en:'+[4.37,4.68,4.95,6.72,5.85,3.97,5.75][g]+';--hr-hi:'+[2.97,3.32,3.67,2.88,2.96,3.19,3.29][g];if(r.querySelector('.hero-sub').offsetTop>h.offsetTop+8)r.classList.add('stacked');var bc=document.querySelectorAll('[data-wday]')[g];if(bc)bc.hidden=false;
try{var J=function(k){var x=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(x)?x:[]},E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})},seen={},o=[];J('resume').slice(0,1).concat(J('recent')).forEach(function(x){if(x&&/^\\/[^\\/]/.test(x.u||'')&&!seen[x.u]&&o.length<3){seen[x.u]=1;o.push(x)}});if(o.length){var m=q('[data-mine]');m.hidden=false;m.innerHTML='<b>'+L('Again','फिर से')+'</b>'+o.map(function(x){return'<a href="'+E(x.u)+'">'+L(E(x.en),E(x.hi))+(x.n&&x.of?' <small>'+L(x.n+'/'+x.of,v(x.n)+'/'+v(x.of))+'</small>':'')+'</a>'}).join('')}}catch(e){}})();`;
  page({ path: "/", bodyClass: "home", active: "/", body: `
<section class="sky sky-home" aria-labelledby="home-h"><div class="sky-bg" aria-hidden="true" data-chakra></div>
  <div class="hero">
    <div class="hero-top"><p class="invocation" lang="sa">॥ श्री गणेशाय नमः ॥</p><p class="hero-place">${placePick}</p></div>
    <h1 id="home-h" class="vh">${L("Mantra Sangraha: today’s panchang, prayers and scriptures", "मन्त्र संग्रह: आज का पंचांग, पाठ और ग्रन्थ")}</h1>
    <div class="hang-row">
      <p class="hang-w" data-hang-w><span class="l-en">Today</span><span class="l-hi" lang="hi">आज</span></p>
      <div class="hero-sub">
        <p class="tday-wd" data-wd>${L("Today", "आज")}</p>
        <p class="tday-date" data-gdate></p>
        <p class="tday-lunar"><span class="tday-moon" data-moon aria-hidden="true"></span><span data-lunar>${dash}</span></p>
        <p class="tday-ev" data-today-event>${dash}</p>
      </div>
    </div>
    <dl class="sunline" data-sunline><div><dt>${L("Sunrise", "सूर्योदय")}</dt><dd>${dash}</dd></div><div><dt>${L("Sunset", "सूर्यास्त")}</dt><dd>${dash}</dd></div><div><dt>${L("Rahu kaal", "राहुकाल")}</dt><dd>${dash}</dd></div></dl>
  </div>
</section>
<div class="wrap home-wrap">
  <div class="start">
    <form class="search big find" action="/search/" role="search"><button type="submit" class="sgo" aria-label="Search">${ICON.search}</button><input name="q" type="search" autocomplete="off" aria-label="Search" data-ph-en="Name of a prayer, god, vrat…" data-ph-hi="पाठ, देवता या व्रत का नाम…" placeholder="Name of a prayer, god, vrat…"></form>
    <p class="mine" data-mine hidden></p>
    <section data-sadhana-today data-quiet hidden></section>
    <section class="begin-box" aria-label="Today’s paath">${begin}</section>
    <nav class="do" aria-label="What would you like to do?">${DO}</nav>
  </div>
  <script>${FILL}</script>
  <section class="hgods" aria-labelledby="hg-h"><div class="sec-row"><h2 class="sec-title" id="hg-h">${L("Choose your deity", "अपने देवता चुनें")}</h2><p class="sec-links"><a href="/gods/">${L(`All ${Object.keys(GOD_PROFILES).length}`, `सभी ${devNum(Object.keys(GOD_PROFILES).length)}`)}</a></p></div>
    <nav class="hgods-g" aria-labelledby="hg-h">${godRow}</nav></section>
  <section class="coming" aria-labelledby="coming-h">
    <div class="sec-row"><h2 class="sec-title" id="coming-h">${L("Vrats and festivals ahead", "आनेवाले व्रत और पर्व")}</h2><p class="sec-links"><a href="/festivals/">${L("All festivals", "सभी पर्व")}</a> <a href="/vrat/">${L("All vrats", "सभी व्रत")}</a> <a href="/reminders/">${L("Remind me", "मुझे याद दिलाएँ")}</a></p></div>
    <ol class="coming-list" data-coming></ol>
  </section>
  <section class="leaf" data-panchang="home" aria-labelledby="leaf-h">
    <header class="leaf-h"><h2 id="leaf-h">${L("Today’s panchang", "आज का पंचांग")}</h2><p class="leaf-place"><span data-place-name></span><span data-samvat></span></p></header>
    <div class="leaf-obs" data-l="obs"><b>${L("Today", "आज")}</b> ${dash}</div>
    <dl class="leaf-grid">${cell("Tithi", "तिथि", "tithi")}${cell("Nakshatra", "नक्षत्र", "nak")}${cell("Yoga", "योग", "yoga")}${cell("Karana", "करण", "kar")}</dl>
    <div class="dayline" data-dayline></div>
    <p class="leaf-more"><a href="/panchang/">${L("Full panchang for today", "आज का पूरा पंचांग")}</a> <button type="button" class="btn ghost" data-share-today hidden>${ICON.share}${L("Share today’s panchang", "आज का पंचांग भेजें")}</button><noscript> ${L("The panchang is worked out in your browser, so JavaScript must be on.", "पंचांग आपके ब्राउज़र में बनता है, इसलिए जावास्क्रिप्ट चालू होनी चाहिए।")}</noscript></p>
  </section>
  <div class="home-two">
    <section class="now" id="now" aria-label="Now"></section>
    <section class="votd" id="votd" aria-label="Verse of the day"></section>
  </div>
  <section class="hmore" aria-labelledby="hm-h"><h2 class="sec-title" id="hm-h">${L("Also here", "यहाँ यह भी है")}</h2><ul>${MORE}</ul></section>
</div>`, data: { day, votd, fest, vrata, places: homePlaces() } });
}

/* ---- section listing pages ---- */
function listing(kind, items, cardFn) {
  items = knownFirst(items);
  const gods = [...new Set(items.map((x) => x.god))];
  const chips = `<button type="button" class="chip" aria-pressed="true" data-fgod="all">${L("All", "सभी")}</button>` +
    Object.keys(GODS).filter((g) => gods.includes(g)).map((g) => `<button type="button" class="chip" aria-pressed="false" data-fgod="${g}">${Lo(GODS[g])}</button>`).join("");
  const WD = { mon: ["Monday", "सोमवार"], tue: ["Tuesday", "मंगलवार"], wed: ["Wednesday", "बुधवार"], thu: ["Thursday", "गुरुवार"], fri: ["Friday", "शुक्रवार"], sat: ["Saturday", "शनिवार"], sun: ["Sunday", "रविवार"] };
  const OCC = { morning: ["Morning", "प्रातः"], evening: ["Evening", "सायं"], daily: ["Daily", "नित्य"], ekadashi: ["Ekadashi", "एकादशी"], "aarti-end": ["After aarti", "आरती के बाद"] };
  const tagLabel = (t) => { const [g, v] = t.split(":"); if (g === "weekday" && WD[v]) return { en: WD[v][0], hi: WD[v][1] }; if (g === "occasion" && OCC[v]) return { en: OCC[v][0], hi: OCC[v][1] }; if (g === "festival") { const f = FESTIVALS.find((x) => x.id === v); if (f) return f.t; } return null; };
  const tagCount = {}; for (const x of items) for (const t of x.tags || []) tagCount[t] = (tagCount[t] || 0) + 1;
  const tagKey = (t) => (t.startsWith("weekday") ? "0" : t.startsWith("occasion") ? "1" : "2") + t;
  const useTags = Object.keys(tagCount).filter((t) => tagCount[t] >= 2 && tagLabel(t)).sort((a, b) => tagKey(a).localeCompare(tagKey(b)));
  const textTags = useTags.length ? `<div class="row"><span class="lbl">${L("For", "किसलिए")}</span><div class="chips"><button type="button" class="chip" aria-pressed="true" data-ftag="all">${L("All", "सभी")}</button>${useTags.map((t) => `<button type="button" class="chip" aria-pressed="false" data-ftag="${t}">${Lo(tagLabel(t))}</button>`).join("")}</div></div>` : "";
  const tags = kind === "mantra" ? `<div class="row"><span class="lbl">${L("Purpose", "उद्देश्य")}</span><div class="chips"><button type="button" class="chip" aria-pressed="true" data-ftag="all">${L("All", "सभी")}</button>${Object.keys(TAGS).map((t) => `<button type="button" class="chip" aria-pressed="false" data-ftag="${t}">${Lo(TAGS[t])}</button>`).join("")}<button type="button" class="chip" aria-pressed="false" data-ftag="beej">${L("Beej mantras", "बीज मन्त्र")}</button></div></div>` : textTags;
  page({ path: url.kind(kind), title: KINDS[kind].pl, active: url.kind(kind), desc: KINDS[kind].intro.en, bodyClass: "listing", scripts: kind === "mantra" ? MALA_JS : [], body: `
<div class="wrap">
  ${crumbs([[null, KINDS[kind].pl]])}
  <header class="page-head"><h1>${Lo(KINDS[kind].pl)}</h1><p>${Lo(KINDS[kind].intro)}</p></header>
  <div class="filters${items.length < 9 ? " few" : ""}">
    <label class="search"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4.2-4.2"/></svg><input type="search" data-filter autocomplete="off" data-ph-en="Filter ${esc(KINDS[kind].pl.en.toLowerCase())}…" data-ph-hi="${esc(KINDS[kind].pl.hi)} में खोजें…" placeholder="Filter…"></label>
    <div class="row row-god"><span class="lbl">${L("God", "देवता")}</span><div class="chips">${chips}</div></div>${tags}
    ${tags ? `<button type="button" class="linkbtn filters-more" data-filters-more>${L("More filters", "और छाँटें")}</button>` : ""}
  </div>
  <div class="bar${items.length < 9 ? " few" : ""}"><span data-count-shown></span>${kind === "mantra" ? `<label class="toggle l-en"><input type="checkbox" data-roman> Show roman letters</label><a class="small" href="/learn/">${L("How to read Devanagari aloud", "देवनागरी कैसे पढ़ें")}</a>` : ""}</div>
  <h2 class="vh">${L(esc("All " + KINDS[kind].pl.en.toLowerCase()), "सभी " + KINDS[kind].pl.hi)}</h2>
  <div class="grid" data-list>${items.map(cardFn).join("\n")}</div>
  <p class="empty" data-empty hidden>${L("Nothing matches. Try another spelling, or search the whole site.", "कुछ नहीं मिला। दूसरी वर्तनी आज़माएँ, या पूरी साइट में खोजें।")} <a href="/search/">${L("Search →", "खोजें →")}</a> · <a href="mailto:prathamadityasalhotra@gmail.com?subject=Mantra%20Sangraha%3A%20a%20text%20I%20could%20not%20find">${L("Tell me what you were looking for", "क्या ढूँढ रहे थे, बताइए")}</a></p>
</div>
`, data: kind === "mantra" ? { mantras: Object.fromEntries(MANTRAS.map((m) => [m.id, { en: m.t.en, hi: m.t.hi, sa: m.sa }])) } : null });
}
listing("mantra", MANTRAS, mantraCard);
for (const k of TEXT_KINDS) listing(k, ALL.filter((t) => t.kind === k), (t) => textCard(t));

/* ---- prayers hub: what each kind of text is, with a few to start from ---- */
{
  const START = { mantra: ["gayatri-mantra", "shiva-om-namah-shivaya", "shiva-mahamrityunjaya", "ganesha-vakratunda"], chalisa: ["hanuman-chalisa", "shiv-chalisa", "durga-chalisa", "ganesh-chalisa"],
    aarti: ["om-jai-jagdish-hare", "jai-ganesh-deva", "om-jai-shiv-omkara", "aarti-kunj-bihari"], stotra: ["shiv-tandav-stotram", "rudrashtakam", "achyutashtakam", "ram-raksha-stotram"],
    stuti: ["shri-ram-stuti", "ya-devi-stuti", "saraswati-vandana"], paath: ["vishnu-sahasranama", "shri-suktam", "aditya-hridayam"], veda: ["purusha-suktam", "isha-upanishad", "nasadiya-sukta"],
    bhajan: ["bhajan-vaishnav-jan", "bhajan-payoji-maine", "bhajan-raghupati-raghav"] };
  const TIME = { mantra: { en: "1 minute", hi: "१ मिनट" }, chalisa: { en: "7–10 minutes", hi: "७–१० मिनट" }, aarti: { en: "3–5 minutes", hi: "३–५ मिनट" }, stotra: { en: "5–15 minutes", hi: "५–१५ मिनट" },
    stuti: { en: "3–10 minutes", hi: "३–१० मिनट" }, paath: { en: "15–40 minutes", hi: "१५–४० मिनट" }, veda: { en: "5–20 minutes", hi: "५–२० मिनट" }, bhajan: { en: "3–5 minutes", hi: "३–५ मिनट" } };
  const kinds = ["mantra", "chalisa", "aarti", "stotra", "stuti", "paath", "veda", "bhajan"];
  const block = (k) => { const ids = (START[k] || []).filter((id) => TEXT[id] || MANTRA[id]);
    return `<section class="kindblock" id="${k}"><div class="kb-head"><h2><a href="${url.kind(k)}">${Lo(KINDS[k].pl)}</a></h2><span class="kb-meta">${L(`${kindCount(k)} texts · about ${TIME[k].en} each`, `${devNum(kindCount(k))} पाठ · हर एक लगभग ${TIME[k].hi}`)}</span></div>
      <p>${Lo(KINDS[k].intro)}</p>
      <div class="kb-start">${ids.map((id) => `<a class="pill" href="${itemUrl(id)}">${Lo(itemTitle(id))}</a>`).join("")}<a class="kb-all" href="${url.kind(k)}">${L(esc(`All ${KINDS[k].pl.en.toLowerCase()}`), `सभी ${KINDS[k].pl.hi}`)} →</a></div></section>`; };
  page({ path: "/prayers/", title: { en: "Prayers", hi: "पाठ और प्रार्थना" }, active: "/prayers/", bodyClass: "prayers", desc: "Mantras, chalisas, aartis, stotras, stutis, paath, Vedic hymns and bhajans: what each one is, how long it takes, and where to start.", body: `
<div class="wrap narrow">${crumbs([[null, { en: "Prayers", hi: "पाठ" }]])}
<header class="page-head"><h1>${L("Prayers", "पाठ और प्रार्थना")}</h1>
<p>${L("Eight kinds of text, from a one-line mantra to an hour-long paath. Each opens with its meaning, a recording where there is one, and a button to mark it as read.", "आठ प्रकार के पाठ, एक पंक्ति के मन्त्र से लेकर घण्टे भर के पाठ तक। हर पाठ के साथ उसका परिचय, जहाँ हो वहाँ रिकॉर्डिंग, और पाठ पूरा होने पर चिह्नित करने का बटन है।")}</p></header>
<form class="search big find" action="/search/" role="search"><button type="submit" class="sgo" aria-label="Search">${ICON.search}</button><input name="q" type="search" autocomplete="off" aria-label="Search" data-ph-en="Name of a prayer or a god…" data-ph-hi="पाठ या देवता का नाम…" placeholder="Name of a prayer or a god…"></form>
<section aria-labelledby="pk-h"><h2 class="vh" id="pk-h">${L("Often recited", "अधिक पढ़े जाने वाले")}</h2>${plist(KNOWN.slice(0, 8))}</section>
<section class="hgods" aria-labelledby="pg-h"><div class="sec-row"><h2 class="sec-title" id="pg-h">${L("By deity", "देवता के अनुसार")}</h2></div><nav class="hgods-g" aria-labelledby="pg-h">${Object.keys(GOD_PROFILES).map((id) => `<a href="${url.god(id)}">${gpic(id, "(max-width: 760px) 18vw, 100px")}<b>${Lo(GODS[id])}</b></a>`).join("")}</nav></section>
<div class="sec-row"><h2 class="sec-title">${L("By kind", "प्रकार के अनुसार")}</h2></div>
${kinds.map(block).join("")}
<aside class="tipbox"><b>${L("Not sure where to begin?", "समझ न आए कहाँ से शुरू करें?")}</b>
<ul><li>${L("A few minutes: a mantra, repeated 11 or 108 times on the <a href=\"/japa/\">japa counter</a>.", "कुछ मिनट हों तो: कोई मन्त्र, <a href=\"/japa/\">जप माला</a> पर ११ या १०८ बार।")}</li>
<li>${L("Every day: the chalisa of your deity, then an aarti at the end of puja.", "प्रतिदिन: अपने इष्टदेव की चालीसा, और पूजा के अन्त में आरती।")}</li>
<li>${L("To go deeper: a stotra or a chapter of the <a href=\"/gita/\">Gita</a>, read slowly with its meaning.", "गहराई के लिए: कोई स्तोत्र या <a href=\"/gita/\">गीता</a> का एक अध्याय, अर्थ के साथ धीरे-धीरे।")}</li></ul></aside>
<nav class="jv-want" aria-labelledby="jv-want-h"><h2 id="jv-want-h">${L("I want to…", "मुझे यह करना है…")}</h2><ul>${[
  ["/learn/", "learn to read Devanagari", "देवनागरी पढ़ना सीखना"], ["/learn/by-heart/", "learn a prayer by heart", "कोई पाठ कण्ठस्थ करना"], ["/dhyana/", "sit in meditation", "ध्यान में बैठना"], ["/puja-vidhi/", "do a puja at home", "घर पर पूजा करना"],
  ["/puja-vidhi/#day", "say a shloka at a time of day", "समय के अनुसार श्लोक बोलना"], ["/japa/", "count a mantra on a mala", "माला पर मन्त्र-जप गिनना"],
  ["/sadhana/", "keep a daily practice", "रोज़ का नियम रखना"], ["/listen/", "listen to a recitation", "पाठ सुनना"],
  ["/vrat/", "know the next vrat", "अगला व्रत जानना"], ["/festivals/", "see festival dates", "पर्वों की तिथियाँ देखना"],
  ["/panchang/", "see today’s tithi", "आज की तिथि देखना"], ["/muhurta/", "find a day for a rite", "किसी शुभ कार्य का दिन निकालना"],
  ["/jeevan/dates/", "remember family dates", "परिवार की तिथियाँ याद रखना"], ["/sanskar/shraddha/", "find a shraddha date", "श्राद्ध का दिन निकालना"],
  ["/jeevan/ill/", "recite for someone who is ill", "रोगी के लिए पाठ करना"], ["/jeevan/death/", "know what to do after a death", "देहान्त के बाद के काम जानना"]
].map(([h, en, hi]) => `<li><a href="${h}">${L(en, hi)}</a></li>`).join("")}</ul></nav>
</div>` });
}

/* ---- text reader pages ---- */
// the vrats and festivals on this site that list a text for reading (recite in src/vrat.js, read in FESTIVALS)
const listedFor = (id) => {
  const at = new Map(), put = (x, href) => { if (!at.has(x.id)) at.set(x.id, [guideHref(href), x.t]); };
  for (const v of W.VRATS || []) if ((v.recite || []).includes(id)) put(v, `/vrat/#${v.id}`);
  for (const f of FESTIVALS) if ((f.read || []).includes(id)) put(f, `/festivals/#${f.id}`);
  if (id === "dwadasha-jyotirlinga-stotram") at.set("tirtha", ["/tirtha/jyotirlinga/", { en: "The twelve Jyotirlingas", hi: "द्वादश ज्योतिर्लिंग" }]);
  return at.size ? `<p class="gita-topics"><span class="eyebrow">${L("Listed for", "इन अवसरों के पाठ में")}</span> ${[...at.values()].slice(0, 8).map(([h, t]) => `<a class="pill" href="${h}">${Lo(t)}</a>`).join("")}</p>` : "";
};
for (const t of ALL) {
  const g = GOD_PROFILES[t.god], book = BOOK_OF[t.id];
  const sameKind = ALL.filter((x) => x.kind === t.kind), i = sameKind.indexOf(t);
  const prev = sameKind[i - 1], next = sameKind[i + 1];
  const more = ALL.filter((x) => x.god === t.god && x.id !== t.id).slice(0, 6);
  page({ path: url.text(t.id), title: t.t, desc: t.about.en, active: url.kind(t.kind), bodyClass: `reader kind-${t.kind}`, theme: [g.color, g.color2], scripts: [...MALA_JS, ...READER_JS, ...(t.v.some((v) => (v.lang || t.lang) === "sa") ? ["/assets/recite.js"] : [])], body: `
<div class="rprogress"><i></i></div>
<article class="wrap read-wrap" data-text="${t.id}" data-title-en="${esc(t.t.en)}" data-title-hi="${esc(t.t.hi)}">
  ${crumbs([[url.kind(t.kind), KINDS[t.kind].pl], [null, t.t]])}
  <header class="read-head">
    <h1>${Lo(t.t)}</h1>
    ${t.poet ? `<p class="poet">${Lo(t.poet)}</p>` : ""}
    <p class="meta">${Lo(KINDS[t.kind])} · <a href="${url.god(t.god)}">${Lo(GODS[t.god])}</a>${t.form ? ` (${Lo(t.form)})` : ""} · ${L(`${t.v.length} verses`, `${devNum(t.v.length)} पद`)} · ${L(`~${minutes(t.v, t.lang)} min`, `~${devNum(minutes(t.v, t.lang))} मिनट`)}${book ? ` · ${L("from", "स्रोत:")} <a href="/granth/#${book.id}">${Lo(book.t)}</a>` : ""}</p>
  </header>
  ${readerTools(t.id, t.kind === "aarti", { n: t.v.length, sa: t.v.some((v) => (v.lang || t.lang) === "sa"), listen: !!VID[t.id] })}
  ${VID[t.id] ? ytBlock(t.id, t.t.en) : ""}
  ${t.v.some((v) => v.h) ? `<nav class="gr-toc" aria-label="Sections"><h2>${L("Sections", "प्रसंग")}</h2><ol>${t.v.map((v, i) => v.h ? `<li><a href="#s${i + 1}">${Lo(v.h)}</a></li>` : "").join("")}</ol></nav>` : ""}
  <ol class="verses">${versesHTML(t.v, t.lang, { refrain: t.refrain, kind: t.kind })}</ol>
  ${readerEnd(t.id, url.text(t.id), t.t, nextUp(t))}
  <details class="r-about"><summary>${L("About this text", "इस पाठ के बारे में")}${t.credit ? ` <span class="r-ab-sep">·</span> <span class="r-ab-cr">${L("Credits below", "नीचे श्रेय")}</span>` : ""}</summary><p>${Lo(t.about)}</p>
    ${t.credit ? `<p class="r-src"><a href="#credits">${L("See full credits and sources →", "पूरा श्रेय और स्रोत देखें →")}</a></p>` : `<p class="r-src">${t.srcNote ? Lo(t.srcNote) : t.src === "wikisource-raw" ? L("Text: Sanskrit Wikisource (CC BY-SA), verse count checked; not yet proof-read word by word against a printed edition.", "पाठ: संस्कृत विकिस्रोत (साझा-अनुमति लाइसेंस के अधीन), मन्त्र-संख्या जाँची गई; छपे संस्करण से शब्द-शब्द मिलान अभी नहीं हुआ।") : t.src === "wikisource" ? L("Text: Sanskrit Wikisource (public domain), proof-read against the standard version.", "पाठ: संस्कृत विकिस्रोत (सार्वजनिक), मानक पाठ से मिलाकर जाँचा गया।") : L("Text: the popular traditional version; wording varies by region.", "पाठ: प्रचलित पारम्परिक रूप; क्षेत्र के अनुसार शब्दों में भेद मिलता है।")}</p>`}</details>
  ${VID[t.id] ? "" : ytBlock(t.id, t.t.en + (t.kind === "aarti" && !/aarti/i.test(t.t.en) ? " aarti" : ""))}
  ${listedFor(t.id)}<p class="small"><a href="/learn/">${L("How to read Devanagari aloud", "देवनागरी कैसे पढ़ें")}</a> · <a href="/learn/by-heart/">${L("Learn it by heart", "कण्ठस्थ करें")}</a></p>
  ${creditBlock(t)}
  <nav class="prevnext" aria-label="Previous and next">${prev ? `<a href="${url.text(prev.id)}"><small>${L("← Previous", "← पिछला")}</small>${Lo(prev.t)}</a>` : "<span></span>"}${next ? `<a class="next" href="${url.text(next.id)}"><small>${L("Next →", "अगला →")}</small>${Lo(next.t)}</a>` : ""}</nav>
  ${more.length ? `<section><h2 class="sec-title">${L("More for", "और पाठ:")} ${Lo(GODS[t.god])}</h2><div class="grid small">${more.map((x) => textCard(x, { noAbout: true })).join("")}</div></section>` : ""}
</article>
` });
}

/* ---- gods ---- */
// links to the chapter a deity story cites, when the site has it
const citeLinks = (src) => {
  const dm = /^Devi Mahatmya.*ch\. (\d+)(?:–(\d+))?/.exec(src), gita = /^Bhagavad Gita (\d+)\./.exec(src);
  const list = dm ? Array.from({ length: (+(dm[2] || dm[1])) - dm[1] + 1 }, (_, i) => +dm[1] + i).filter((n) => TEXT[`devi-mahatmya-${n}`]).map((n) => [url.text(`devi-mahatmya-${n}`), n])
    : gita ? [[url.gita(+gita[1]), +gita[1]]] : [];
  return list.map(([h, n]) => ` · <a href="${h}">${L(`Read chapter ${n}`, `अध्याय ${devNum(n)} पढ़ें`)}</a>`).join("");
};
{
  const ids = Object.keys(GOD_PROFILES);
  page({ path: "/gods/", title: { en: "Gods & Goddesses", hi: "देवी-देवता" }, active: "/gods/", desc: "Twenty Hindu deities: forms, festivals, offerings and sourced stories, with the mantras and prayers for each.", body: `
<div class="wrap">${crumbs([[null, { en: "Gods", hi: "देवता" }]])}
<header class="page-head"><h1>${L("Gods &amp; Goddesses", "देवी-देवता")}</h1><p>${L("Iconography, festivals, offerings and stories for each deity, with the source of each story.", "हर देवता का स्वरूप, पर्व, भोग और कथाएँ, हर कथा के स्रोत सहित।")}</p></header>
<div class="gtiles big">${ids.map((id) => { const p = GOD_PROFILES[id];
  const n = MANTRAS.filter((m) => m.god === id).length + ALL.filter((t) => t.god === id).length;
  return `<a class="gtile" href="${url.god(id)}" style="--god:${p.color};--god2:${p.color2}">${gpic(id, "(max-width: 560px) 45vw, 210px")}<b>${Lo(GODS[id])}</b><small>${Lo(GODS[id].tag)}</small><span class="gtile-n">${L(`${n} texts`, `${devNum(n)} पाठ`)}</span></a>`; }).join("")}</div></div>` });
  for (const id of ids) {
    const p = GOD_PROFILES[id], gm = MANTRAS.filter((m) => m.god === id), gt = ALL.filter((t) => t.god === id);
    const fests = FESTIVALS.filter((f) => f.god === id || (f.read || []).some((r) => (TEXT[r] || MANTRA[r] || {}).god === id));
    const list = (o) => o ? `<div class="pills static">${o.en.map((x, i) => `<span class="pill">${L(esc(x), esc(o.hi[i]))}</span>`).join("")}</div>` : "";
    const top = knownFirst([...["chalisa", "aarti", "stotra", "stuti", "paath", "bhajan", "veda"].flatMap((k) => gt.filter((t) => t.kind === k)), ...gm]).map((x) => x.id);
    const byKind = TEXT_KINDS.map((k) => { const xs = gt.filter((t) => t.kind === k); return xs.length ? `<h3 class="kind-h">${Lo(KINDS[k].pl)}</h3><div class="grid small">${xs.map((x) => textCard(x, { noAbout: true })).join("")}</div>` : ""; }).join("");
    page({ path: url.god(id), title: GODS[id], desc: p.about.en, active: "/gods/", theme: [p.color, p.color2], bodyClass: "god-page", scripts: MALA_JS, body: `
<div class="wrap">${crumbs([["/gods/", { en: "Gods", hi: "देवता" }], [null, GODS[id]]])}
<header class="page-head"><h1>${Lo(GODS[id])}</h1><p class="tagline">${Lo(GODS[id].tag)}</p></header>
  <section class="darshan">
  ${GOD_IMG[id] ? `<figure class="god-pic"><span class="gimg"><img src="/assets/gods/${id}.webp" width="720" height="900" alt="${esc(GOD_IMG[id].alt)}" decoding="async"></span><figcaption>${gcredit(GOD_IMG[id])}</figcaption></figure>`
    : `<div class="god-art" aria-hidden="true"><span class="glyph" lang="hi">${p.glyph}</span></div>`}
  <div class="darshan-t">${plist(top.slice(0, 6))}
  <p class="sec-links dg-jump">${top.length > 6 ? `<a href="#all">${L(`All ${top.length} prayers`, `सभी ${devNum(top.length)} पाठ`)}</a>` : ""}<a href="#stories">${L("Stories", "कथाएँ")}</a>${fests.length ? `<a href="#festivals">${L("Festivals", "पर्व")}</a>` : ""}</p></div>
  </section>
  <section class="darshan-about"><p class="lead">${Lo(p.about)}</p>
  <div class="facts">
    ${p.look.map((f) => `<div class="fact"><span>${Lo(f.k)}</span><b>${Lo(f.v)}</b></div>`).join("")}
    ${p.day.en !== "—" ? `<div class="fact"><span>${L("Day", "वार")}</span><b>${Lo(p.day)}</b></div>` : ""}
    <div class="fact"><span>${L("Offerings", "भोग व अर्पण")}</span><b>${Lo(p.offerings)}</b></div>
    ${p.festivals.length ? `<div class="fact"><span>${L("Festivals", "पर्व")}</span><b>${p.festivals.map((f) => Lo(f)).join(" · ")}</b></div>` : ""}
    ${(W.TIRTHA_SETS || []).filter((s) => s.god === id).length ? `<div class="fact"><span>${L("Tirtha", "तीर्थ")}</span><b>${(W.TIRTHA_SETS || []).filter((s) => s.god === id).map((s) => `<a href="/tirtha/${s.id}/">${Lo(s.t)}</a>`).join(" · ")}</b></div>` : ""}
  </div>
  ${playAllBtn([...TEXT_KINDS.flatMap((k) => gt.filter((t) => t.kind === k).map((t) => t.id)), ...gm.map((m) => m.id)], { en: `Play all for ${GODS[id].en}`, hi: `${GODS[id].hi}, सब चलाएँ` })}
  </section>
  ${p.avatars ? `<section><h2 class="sec-title">${L("The ten avatars (Dashavatara)", "दशावतार")}</h2><p class="muted">${L("Bhagavata Purana 1.3 lists the Lord's avatars and says they are innumerable (1.3.26). The ten names here are the familiar Dashavatara list; below is a short story for each, with its source.", "भागवत पुराण १.३ भगवान के अवतारों की सूची देता है और कहता है कि वे अगणित हैं (१.३.२६)। यहाँ दिए दस नाम परिचित दशावतार सूची के हैं; नीचे हर एक की छोटी कथा उसके स्रोत के साथ है।")}</p>${list(p.avatars)}<div class="stories">${(p.avatarStories || []).map((s) => `<article class="story"><h3>${Lo(s.t)}</h3><p>${Lo(s.d)}</p><p class="cite">${L("Source", "स्रोत")}: ${Lo(s.src)}</p>${s.href ? `<p><a class="linkbtn" href="${s.href}">${L("Read more", "और पढ़ें")} →</a></p>` : ""}</article>`).join("")}</div></section>` : ""}
  ${p.forms ? `<section><h2 class="sec-title">${id === "durga" ? L("Nine forms (Navadurga)", "नवदुर्गा") : L("Eight forms (Ashta-Lakshmi)", "अष्टलक्ष्मी")}</h2>${list(p.forms)}</section>` : ""}
  <section id="stories"><h2 class="sec-title">${L("Stories from the scriptures", "शास्त्रों की कथाएँ")}</h2>
  <div class="stories">${p.stories.map((s) => `<article class="story"><h3>${Lo(s.t)}</h3><p>${Lo(s.d)}</p><p class="cite">${L("Source", "स्रोत")}: ${Lo(s.src)}${citeLinks(s.src.en)}</p></article>`).join("")}</div>
  ${godEpic(id)}</section>
  <div id="all"></div>
  ${byKind}
  ${gm.length ? `<h3 class="kind-h">${Lo(KINDS.mantra.pl)}</h3>${gm.some((m) => m.type === "beej") ? `<p class="small"><a href="/beej/${id === "navagraha" ? "#navagraha" : ""}">${L("About beej mantras", "बीज मन्त्रों के विषय में")} →</a></p>` : ""}<div class="grid">${gm.map(mantraCard).join("")}</div>` : ""}
  ${((vr) => vr.length ? `<section><h2 class="sec-title">${L("Fasts", "व्रत")}</h2><div class="fest-list">${vr.map((v) => `<a class="fest-row" href="/vrat/${v.id}/"><b>${Lo(v.t)}</b><span>${Lo(v.short)}</span></a>`).join("")}</div></section>` : "")((W.VRATS || []).filter((v) => v.page && v.god === id && !fests.some((f) => f.id === v.id)))}
  ${fests.length ? `<section id="festivals"><h2 class="sec-title">${L("Festivals", "पर्व")}</h2><div class="fest-list">${fests.map((f) => `<a class="fest-row" href="${guideHref(`/festivals/#${f.id}`)}"><b>${Lo(f.t)}</b><span>${Lo(f.when)}</span></a>`).join("")}</div></section>` : ""}
</div>
`, data: gm.length ? { mantras: Object.fromEntries(gm.map((m) => [m.id, { en: m.t.en, hi: m.t.hi, sa: m.sa }])) } : null });
  }
}

/* ---- Gita ---- */
const gitaTopicIndex = () => `<section class="gtopics-sec"><h2 class="sec-title">${L("By what you feel", "मन की स्थिति से")}</h2>
<p class="muted">${L("Short lists of verses for a mood or a moment, from across the eighteen chapters. Each verse opens its chapter at that verse, with its meaning beside it.", "मन की किसी स्थिति या अवसर के लिए अठारह अध्यायों से चुने श्लोक। हर श्लोक अपने अध्याय में उसी श्लोक पर खुलता है, साथ में हिन्दी अर्थ।")}</p>
<div class="gtopics">${GITA_TOPICS.map((tp) => `<details class="gtopic" id="topic-${tp.id}"><summary><b>${Lo(tp.t)}</b><span class="gtn">${Ln(tp.v.length)}</span></summary><ul>${tp.v.map(([c, n]) => { const v = GITA_TEXT[c - 1].v[n - 1]; const line = v.x.split("\n")[0]; const cut = line.length > 56 ? line.slice(0, 56).replace(/\s+\S*$/, "") + " …" : line; return `<li><a href="${url.gita(c)}#v${n}"><span class="fvn">${L(`${c}.${n}`, `${devNum(c)}.${devNum(n)}`)}</span> <span class="sa small" lang="sa">${nl(cut)}</span></a></li>`; }).join("")}</ul></details>`).join("")}</div></section>`;
{
  page({ path: "/gita/", title: { en: "Shrimad Bhagavad Gita", hi: "श्रीमद्भगवद्गीता" }, active: "/gita/", desc: "The whole Bhagavad Gita: 700 verses in Sanskrit with English and Hindi meaning, chapter guides, famous verses, and verses by mood.", theme: ["#1e3a8a", "#f59e0b"], body: `
<div class="wrap">${crumbs([[null, { en: "Gita", hi: "गीता" }]])}
<header class="page-head"><h1>${L("Shrimad Bhagavad Gita", "श्रीमद्भगवद्गीता")}</h1><p>${L("700 verses · 18 chapters · Mahabharata, Bhishma Parva 25–42", "७०० श्लोक · १८ अध्याय · महाभारत, भीष्म पर्व २५–४२")}</p></header>
<ol class="chapters">${GITA_TEXT.map((c, i) => `<li><a href="${url.gita(c.n)}"><span class="chn">${Lp(c.n)}</span><div><b>${Lo(GITA_META[i])}</b><small lang="sa">${esc(c.name)} · ${L(`${c.v.length} verses`, `${devNum(c.v.length)} श्लोक`)}</small><p>${Lo(GITA_META[i].s)}</p></div></a></li>`).join("")}</ol>
<p class="gita-intro">${L("On the battlefield of Kurukshetra, Krishna answers Arjuna’s despair with the whole of yoga: action, knowledge, meditation and devotion. Every verse is given in Sanskrit with its meaning in English (Swami Swarupananda, 1909) and in Hindi (Lokmanya Tilak’s Gita Rahasya, translated by Madhavrao Sapre, 1917)." + (ANY_AUDIO_FN() ? " Each chapter can also be heard verse by verse." : ""), "कुरुक्षेत्र की रणभूमि में श्रीकृष्ण अर्जुन के विषाद का उत्तर सम्पूर्ण योग से देते हैं: कर्म, ज्ञान, ध्यान और भक्ति। हर श्लोक संस्कृत में है, साथ में लोकमान्य तिलक के गीतारहस्य से हिन्दी अर्थ (हिन्दी अनुवाद माधवराव सप्रे, १९१७)।" + (ANY_AUDIO_FN() ? " हर अध्याय श्लोक-दर-श्लोक सुना भी जा सकता है।" : ""))}</p>
<div class="gplans" data-sadhana-plans><p class="eyebrow">${L("Read the Gita as a daily practice", "गीता का नित्य पाठ")}</p><div class="pills">${[["plan-18", "18 days · 1 chapter/day", "१८ दिन · १ अध्याय/दिन"], ["plan-30", "30 days · balanced pace", "३० दिन · सन्तुलित क्रम"], ["plan-700", "700 days · 1 verse/day", "७०० दिन · १ श्लोक/दिन"]].map(([x, en, hi]) => `<button type="button" class="btn gplan-btn" data-sd-label="own" data-sadhana-add='{"kind":"gita","id":"${x}"}'>${L(en, hi)}</button>`).join("")}</div></div>
<section><h2 class="sec-title">${L("Famous verses", "प्रसिद्ध श्लोक")}</h2><div class="famous-list">${GITA_FAMOUS.map(([c, n, m]) => `<a class="fv" href="${url.gita(c)}#v${n}"><span class="fvn">${L(`${c}.${n}`, `${devNum(c)}.${devNum(n)}`)}</span><span class="sa small" lang="sa">${nl(GITA_TEXT[c - 1].v[n - 1].x)}</span><span class="fvm">${Lo(m)}</span></a>`).join("")}</div></section>${gitaTopicIndex()}</div>` });
  GITA_TEXT.forEach((c, i) => {
    const prev = GITA_TEXT[i - 1], next = GITA_TEXT[i + 1];
    page({ path: url.gita(c.n), title: { en: `Gita Chapter ${c.n}: ${GITA_META[i].en}`, hi: `गीता अध्याय ${devNum(c.n)}: ${GITA_META[i].hi}` }, desc: GITA_META[i].s.en, active: "/gita/", bodyClass: "reader", theme: ["#1e3a8a", "#f59e0b"], scripts: [...(hasAudio(c.n) ? ["/assets/gita-audio.js"] : []), ...MALA_JS, ...READER_JS, "/assets/recite.js"], body: `
<div class="rprogress"><i></i></div>
<article class="wrap read-wrap" data-text="gita-${c.n}" data-title-en="Bhagavad Gita ${c.n}" data-title-hi="गीता अध्याय ${devNum(c.n)}">
  ${crumbs([["/gita/", { en: "Gita", hi: "गीता" }], [null, { en: `Chapter ${c.n}`, hi: `अध्याय ${devNum(c.n)}` }]])}
  <header class="read-head">
    <h1>${Lo(GITA_META[i])}</h1><p class="poet sa-name" lang="sa">${esc(c.name)}</p>
    <p class="meta">${L(`Bhagavad Gita, chapter ${c.n}`, `श्रीमद्भगवद्गीता, अध्याय ${devNum(c.n)}`)} · ${L(`${c.v.length} verses`, `${devNum(c.v.length)} श्लोक`)} · ${L(`~${minutes(c.v, "sa")} min`, `~${devNum(minutes(c.v, "sa"))} मिनट`)}</p></header>
  ${readerTools("gita-" + c.n, false, { n: c.v.length, sa: true, listen: hasAudio(c.n) || !!VID["gita-" + c.n], extra: GITA_HI ? `<label class="rtoggle ghi-toggle"><input type="checkbox" data-ghi> ${L("Hindi meaning", "हिन्दी अर्थ")}</label>` : "" })}
  ${hasAudio(c.n) ? `<div class="glisten" hidden data-gaudio="${c.n}"${next ? ` data-next="${url.gita(next.n)}"` : ""}><button type="button" class="glisten-btn" data-gaudio-open><span class="yt-btn" aria-hidden="true">▶</span><span><b>${L("Listen, verse by verse", "सुनें, श्लोक-दर-श्लोक")}</b><small>${L("Audio only: each verse in Sanskrit, then its meaning in Hindi. Keeps playing with the screen locked.", "केवल ऑडियो: हर श्लोक संस्कृत में, फिर उसका हिन्दी अर्थ। स्क्रीन बन्द होने पर भी चलता रहता है।")}</small></span></button></div>` : ""}
  ${VID["gita-" + c.n] ? ytBlock("gita-" + c.n, "") : ""}
  <ol class="verses">${versesHTML(c.v, "sa", { gita: c.n })}</ol>
  ${readerEnd("gita-" + c.n, url.gita(c.n), { en: `Bhagavad Gita, chapter ${c.n}`, hi: `श्रीमद्भगवद्गीता, अध्याय ${devNum(c.n)}` }, next ? nextCard(url.gita(next.n), { en: `Chapter ${next.n}: ${GITA_META[i + 1].en}`, hi: `अध्याय ${devNum(next.n)}: ${GITA_META[i + 1].hi}` }) : "")}
  <details class="r-about"><summary>${L("What happens in this chapter", "इस अध्याय में")}</summary><p>${Lo(GITA_META[i].s)}</p><p class="r-src">${L("Sanskrit: Sanskrit Wikisource (public domain).", "संस्कृत पाठ: संस्कृत विकिस्रोत (सार्वजनिक)।")}${GITA_HI_SRC ? ` ${L(esc(GITA_HI_SRC.en), esc(GITA_HI_SRC.hi))} <a href="${GITA_HI_SRC.url}" rel="noopener">${L("Source", "स्रोत")}</a>.` : ""}${GITA_EN_SRC ? ` ${L(esc(GITA_EN_SRC.en), esc(GITA_EN_SRC.hi))} <a href="${GITA_EN_SRC.url}" rel="noopener">${L("Source", "स्रोत")}</a>.` : ""}${hasAudio(c.n) ? ` ${L("Audio: a computer voice made with AI4Bharat’s Indic Parler-TTS (Apache 2.0), not a recorded recitation.", "ऑडियो: एआई४भारत के इंडिक पार्लर-टीटीएस (अपाचे २.०) से बनी कंप्यूटर आवाज़, किसी का गाया पाठ नहीं।")}` : ""}</p></details>
  ${VID["gita-" + c.n] ? "" : ytBlock("gita-" + c.n, `Bhagavad Gita chapter ${c.n} sanskrit chanting`)}
  ${listedFor("gita-chapter-" + c.n)}
  ${(() => { const here = GITA_TOPICS.filter((tp) => tp.v.some(([cc]) => cc === c.n)); return here.length ? `<p class="gita-topics"><span class="eyebrow">${L("Also listed for", "इन सूचियों में भी")}</span> ${here.map((tp) => `<a class="pill" href="/gita/#topic-${tp.id}">${Lo(tp.t)}</a>`).join(" ")}</p>` : ""; })()}
  ${hasAudio(c.n) ? GPLAYER : ""}
  <nav class="prevnext" aria-label="Previous and next">${prev ? `<a href="${url.gita(prev.n)}"><small>${L("← Chapter", "← अध्याय")} ${Ln(prev.n)}</small>${Lo(GITA_META[i - 1])}</a>` : "<span></span>"}${next ? `<a class="next" href="${url.gita(next.n)}"><small>${L("Chapter", "अध्याय")} ${Ln(next.n)} ${L("→", "→")}</small>${Lo(GITA_META[i + 1])}</a>` : ""}</nav>
</article>` });
  });
}

/* ---- library (granth) ---- */
page({ path: "/granth/", title: { en: "The Granth Library", hi: "ग्रन्थालय" }, active: "/granth/", desc: "The books behind every text on Mantra Sangraha: Vedas, Puranas, Ramayana, Mahabharata, tantras and the works of the saints.", body: `
<div class="wrap">${crumbs([[null, { en: "Library", hi: "ग्रन्थ" }]])}
<header class="page-head"><h1>${L("The Granth Library", "ग्रन्थालय")}</h1><p>${L("The books and traditions the texts on this site come from, with links to those texts.", "वे ग्रन्थ और परम्पराएँ जिनसे इस साइट के पाठ लिए गए हैं, उन पाठों के लिंक सहित।")}</p></header>
<div class="timeline-books">${BOOKS.map((b) => {
  const links = (b.texts || []).filter((id) => TEXT[id] || MANTRA[id]).map((id) => `<a class="pill" href="${itemUrl(id)}">${Lo(itemTitle(id))}</a>`).join("")
    + (b.gita ? `<a class="pill" href="/gita/">${L("Bhagavad Gita (all 18 chapters)", "भगवद्गीता (सभी १८ अध्याय)")}</a>` : "")
    + (b.gods || []).map((g) => `<a class="pill" href="${url.god(g)}"><span>${L("Stories of", "कथाएँ:")} ${Lo(GODS[g])}</span></a>`).join("")
    + (b.kinds || []).map((k) => `<a class="pill" href="${url.kind(k)}">${L("All", "सभी")} ${Lo(KINDS[k].pl)}</a>`).join("");
  return `<article class="book" id="${b.id}"><div class="book-spine" aria-hidden="true"></div><div class="book-body"><p class="era">${Lo(b.era)}</p><h2>${Lo(b.t)}</h2><p>${Lo(b.about)}</p><div class="pills static">${links}</div></div></article>`; }).join("")}</div>
<p class="note">${L("Dates are scholarly estimates; traditional reckonings are often much older.", "तिथियाँ विद्वानों के अनुमान हैं; पारम्परिक गणना प्रायः कहीं अधिक प्राचीन मानती है।")}</p></div>` });

/* ---- festivals ---- */
// festivals that have a guide on /vrat/ (ids from src/vrat.js and the Ekadashi table)
const VRAT_GUIDE = {"maha-shivratri": "/vrat/maha-shivratri/", "sharad-navratri": "/vrat/navratri/", "chaitra-navratri": "/vrat/navratri/", "janmashtami": "/vrat/janmashtami/", "dev-uthani": "/vrat/ekadashi/#ek-prabodhini", "gita-jayanti": "/vrat/ekadashi/#ek-mokshada", "vaikuntha-ekadashi": "/vrat/ekadashi/#ek-mokshada", "shravan": "/vrat/#somvar", "chhath": "/vrat/#chhath", "guru-purnima": "/vrat/purnima/", "sharad-purnima": "/vrat/purnima/", "karva-chauth": "/vrat/karva-chauth/", "ahoi-ashtami": "/vrat/#ahoi-ashtami", "hartalika-teej": "/vrat/#hartalika-teej", "vat-savitri": "/vrat/vat-savitri/", "vat-purnima": "/vrat/vat-savitri/", "rishi-panchami": "/vrat/#rishi-panchami"};
const FEST_GUIDE = W.FESTIVAL_GUIDE || {};   // festivals with a home-puja guide page (src/festivals-more.js, pages/utsav.mjs)
{
  const MONTHS = [["January", "जनवरी"], ["February", "फ़रवरी"], ["March", "मार्च"], ["April", "अप्रैल"], ["May", "मई"], ["June", "जून"], ["July", "जुलाई"], ["August", "अगस्त"], ["September", "सितम्बर"], ["October", "अक्टूबर"], ["November", "नवम्बर"], ["December", "दिसम्बर"]];
  const byMonth = MONTHS.map(([en, hi], i) => ({ en, hi, m: i + 1, fs: FESTIVALS.filter((f) => f.m[0] === i + 1) })).filter((x) => x.fs.length);
  page({ path: "/festivals/", title: { en: "Festival Calendar", hi: "पर्व कैलेंडर" }, active: "/festivals/", desc: "Hindu festival dates for your city, worked out from the Moon and Sun, with what to read and puja guides for each.", body: `
<div class="wrap">${crumbs([[null, { en: "Festivals", hi: "पर्व" }]])}
<header class="page-head"><h1>${L("Festival Calendar", "पर्व कैलेंडर")}</h1><p>${L("The festivals ahead, dated for your place. Open one for its story and what to read. Most Hindu festivals follow the lunar calendar, and the regional new years and harvest festivals the solar one, so their dates move every year. The dates below are worked out in your browser from the positions of the Sun and Moon, for the place you choose.", "आनेवाले पर्व, आपके स्थान की तिथियों के साथ। किसी पर्व को खोलें तो उसकी जानकारी और पाठ मिलेंगे। अधिकतर हिन्दू पर्व चान्द्र पंचांग से, और क्षेत्रीय नववर्ष व फ़सल-पर्व सौर पंचांग से चलते हैं, इसलिए उनकी तिथियाँ हर वर्ष बदलती हैं। नीचे की तिथियाँ आपके ब्राउज़र में सूर्य और चन्द्रमा की स्थिति से, आपके चुने स्थान के लिए निकाली गई हैं।")}</p></header>
<div class="ftools" data-panchang="festivals"><label>${L("Dates for", "स्थान")} <select data-place aria-label="Place"></select></label> <a class="btn ghost" href="/reminders/">${L("Remind me", "याद दिलाएँ")}</a></div>
<div class="ftimeline"></div>
<p class="small"><a href="/calendar/">${L("The whole year as a Hindu calendar, with Tamil, Malayalam, Bengali and Odia months", "पूरा वर्ष हिन्दू कैलेंडर के रूप में, तमिल, मलयालम, बांग्ला और ओड़िया महीनों सहित")} →</a></p>
<div class="months">${byMonth.map((mo) => `<section class="month" data-month="${mo.m}"><h2>${L(mo.en, mo.hi)}</h2>${mo.fs.map((f) => { const g = GOD_PROFILES[f.god];
  return `<details class="fest" id="${f.id}" style="--god:${g.color};--god2:${g.color2}" data-months="${f.m.join(" ")}"><summary><span class="fest-dot"></span><h3>${Lo(f.t)}<span class="soon" hidden>${L("coming up", "आनेवाला")}</span><span class="when">${Lo(f.when)}</span></h3></summary><div class="fest-in">${f.region ? `<p class="fregion small muted">${Lo(f.region)}</p>` : ""}<p>${Lo(f.d)}</p>
  <div class="pills static">${godChip(f.god)}${f.id === "pitru-paksha" ? `<a class="pill" href="/sanskar/shraddha/">${L("Find your shraddha day", "अपना श्राद्ध-दिन निकालें")}</a>` : ""}${FEST_GUIDE[f.id] ? `<a class="pill" href="${FEST_GUIDE[f.id]}">${L("Puja guide", "पूजा विधि")}</a>` : ""}${(W.YEAR_PAGES?.list || []).some(([id]) => id === f.id) ? `<a class="pill" href="/festivals/${f.id}/${W.YEAR_PAGES.year}/">${L(`${W.YEAR_PAGES.year}: city by city`, `${W.YEAR_PAGES.year}: शहर के अनुसार`)}</a>` : ""}${VRAT_GUIDE[f.id] ? `<a class="pill" href="${VRAT_GUIDE[f.id]}">${L("Vrat guide", "व्रत विधि")}</a>` : ""}${(f.read || []).filter((id) => TEXT[id] || MANTRA[id]).map((id) => `<a class="pill" href="${itemUrl(id)}">${Lo(itemTitle(id))}</a>`).join("")}${f.gita ? `<a class="pill" href="/gita/">${L("Bhagavad Gita", "भगवद्गीता")}</a>` : ""}</div>${f.src && f.src.length ? `<p class="fsrc small muted">${L("Sources: ", "स्रोत: ")}${f.src.map((x) => x.url ? `<a href="${esc(x.url)}" rel="noopener">${Lo(x)}</a>` : Lo(x)).join("; ")}</p>` : ""}</div></details>`; }).join("")}</section>`).join("")}</div>
<section><h2 class="sec-title">${L("Every month", "हर महीने")}</h2><div class="fest-list">${MONTHLY.map((x, i) => `<a class="fest-row" data-vrata="${["ekadashi", "pradosh", "sankashti", "purnima", "amavasya"][i]}" href="/vrat/#${["ekadashi", "pradosh", "sankashti", "purnima", "amavasya"][i]}"><b>${Lo(x.t)}</b><span>${Lo(x.d)}</span></a>`).join("")}</div></section>
<details class="fmethod"><summary>${L("How these dates are worked out", "ये तिथियाँ कैसे निकाली जाती हैं")}</summary>
<ul>
<li>${L("A tithi is each 12° the Moon gains on the Sun. The moments are found from the Sun’s and Moon’s positions (Astronomy Engine, the same one used for the kundli).", "तिथि चन्द्रमा का सूर्य से हर १२° आगे बढ़ना है। क्षण सूर्य और चन्द्र की स्थिति से निकाले जाते हैं (वही खगोल-गणना जो कुण्डली में प्रयुक्त है)।")}</li>
<li>${L("Lunar months run from new moon to new moon and are named by the sign the Sun is in at the new moon (Meena is Chaitra, Mesha is Vaishakha, and so on). A month in which the Sun enters no new sign is the leap (adhika) month; festivals are kept in the regular month, except Ganga Dussehra, which Drik Panchang places in the leap month.", "चान्द्र मास अमावस्या से अमावस्या तक चलते हैं और अमावस्या पर सूर्य जिस राशि में हो उससे नाम पाते हैं (मीन में चैत्र, मेष में वैशाख, आदि)। जिस मास में सूर्य किसी नई राशि में प्रवेश न करे, वह अधिक मास है; पर्व सामान्य मास में मनाए जाते हैं, केवल गंगा दशहरा को दृक् पंचांग अधिक मास में रखता है।")}</li>
<li>${L("Each festival takes the first day on which its tithi holds at the moment its rule asks for: sunrise, forenoon, midday, afternoon, dusk (pradosh) or midnight (nishita). These are the usual rules of the Dharmasindhu and Nirnaya Sindhu tradition as followed by Drik Panchang, in simplified form.", "हर पर्व उस पहले दिन पड़ता है जिस दिन उसकी तिथि उस क्षण रहती है जो उसका नियम माँगता है: सूर्योदय, पूर्वाह्न, मध्याह्न, अपराह्न, प्रदोष या निशीथ। ये धर्मसिन्धु और निर्णयसिन्धु परम्परा के सामान्य नियम हैं, जिन्हें दृक् पंचांग अपनाता है, सरल रूप में।")}</li>
<li>${L("Checked against Drik Panchang’s published dates for New Delhi, 2026 and 2027: every festival listed here agrees. The one difference is Holi 2026. When Bhadra lasts past midnight, panchangs differ on the day of Holika Dahan, so both readings are shown.", "दृक् पंचांग की नई दिल्ली के लिए २०२६ और २०२७ की प्रकाशित तिथियों से मिलान किया गया: यहाँ के सभी पर्व मेल खाते हैं। एकमात्र अन्तर होली २०२६ का है। भद्रा के मध्यरात्रि के बाद तक रहने पर होलिका दहन के दिन पर पंचांग भिन्न हैं, इसलिए दोनों रूप दिए गए हैं।")}</li>
<li>${L("Sunrise and sunset are for the place chosen. The times of a tithi are given in that place’s local time.", "सूर्योदय और सूर्यास्त चुने हुए स्थान के हैं। तिथि के समय उसी स्थान के स्थानीय समय में दिए गए हैं।")}</li>
</ul></details>
<p class="note">${L("Months follow the purnimanta (north Indian) reckoning where the two systems differ. Dates can differ by a day between places and traditions, so check your local panchang or temple for the exact day.", "जहाँ दोनों पद्धतियों में अन्तर है, वहाँ महीने पूर्णिमान्त (उत्तर भारतीय) पद्धति से दिए गए हैं। स्थान और परम्परा के अनुसार तिथि एक दिन भिन्न हो सकती है, इसलिए सही दिन के लिए स्थानीय पंचांग या मन्दिर से पूछें।")}</p></div>` });
}

/* ---- puja vidhi ---- */
{
  const saBlock = (s) => s ? `<p class="sa" lang="sa">${nl(s)}</p><p class="rom">${nl(translit(s, "sa"))}</p>` : "";
  const link = (l) => !l ? "" : l.type === "mantra" ? `<a class="linkbtn" href="${url.mantra(l.id)}">${Lo(MANTRA[l.id].t)} →</a>` : `<a class="linkbtn" href="/aarti/">${L("Choose an aarti →", "आरती चुनें →")}</a>`;
  page({ path: "/puja-vidhi/", title: { en: "Puja Vidhi", hi: "पूजा विधि" }, active: "/puja-vidhi/", desc: "A simple daily puja, step by step with the verses: preparing the space, lamp, offerings, japa, aarti and prasad.", scripts: ["/assets/guide.js"], body: `
<div class="wrap">${crumbs([[null, { en: "Puja Vidhi", hi: "पूजा विधि" }]])}
<header class="page-head"><h1>${L("Daily home puja", "दैनिक गृह पूजा")}</h1><p>${L("A simple panchopachara puja anyone can do, step by step. Tick the steps as you go; ticks reset each day.", "सरल पंचोपचार पूजा, क्रम से, जिसे कोई भी कर सकता है। हर चरण पूरा होने पर टिक करें; टिक हर दिन नए सिरे से शुरू होते हैं।")}</p></header>
<p class="guide-go"><button type="button" class="btn primary" data-guide>${L("Begin the puja", "पूजा आरम्भ करें")}</button> <span class="muted">${L("One step on the screen at a time, in large letters.", "एक बार में एक चरण, बड़े अक्षरों में।")}</span></p>
<section class="vidhi-block"><div class="v-prog"><i></i></div><p class="meta" data-steps-done></p>
<ol class="steps">${VIDHI.steps.map((s, i) => `<li class="step"><label class="tick"><input type="checkbox" data-step="${i}"><span class="num">${Lp(i + 1)}</span></label><div class="step-body"><h2>${Lo(s.t)}</h2><p>${Lo(s.d)}</p>${s.t.en.startsWith("Sankalp") ? `\n  <p><a href="/sankalp/">${L("The sankalp with today’s date filled in", "आज की तिथि के साथ संकल्प")} →</a></p>` : ""}
  ${s.items ? `<p class="lbl2">${L("Keep ready", "तैयार रखें")}</p><div class="pills static">${s.items.en.map((x, j) => `<span class="pill">${L(esc(x), esc(s.items.hi[j]))}</span>`).join("")}</div>` : ""}
  ${s.list ? `<ul class="offer">${s.list.en.map((x, j) => `<li>${L(esc(x), esc(s.list.hi[j]))}</li>`).join("")}</ul>` : ""}${saBlock(s.sa)}${link(s.link)}</div></li>`).join("")}</ol>
<button type="button" class="btn" data-vidhi-reset>${L("Start again", "फिर से शुरू करें")}</button></section>
<section class="vidhi-block" id="day"><h2>${L("Shlokas through the day", "दिन भर के श्लोक")}</h2><p class="muted">${L("Short shlokas traditionally said at different times of day. The current one is highlighted. Where a verse comes from a known text, the text is named under it; the ones marked “Popular custom” are said in many homes and printed in collections of daily prayers, with no single source text.", "दिन के अलग-अलग समय बोले जानेवाले छोटे श्लोक। अभी के समय वाला चिह्नित है। जो श्लोक किसी ज्ञात ग्रन्थ से है, उसके नीचे ग्रन्थ का नाम दिया है; “प्रचलित परम्परा” वाले श्लोक बहुत से घरों में बोले जाते हैं और दैनिक प्रार्थनाओं के संग्रहों में छपते हैं, पर उनका कोई एक मूल ग्रन्थ नहीं है।")}</p>
<ol class="timeline">${VIDHI.day.map((s) => `<li class="slot" data-slot="${s.id}" data-from="${s.from}"><div class="slot-dot"></div><div class="slot-body"><h3>${Lo(s.t)} <span class="nowtag" hidden>${L("Now", "अभी")}</span></h3><p>${Lo(s.d)}</p>${saBlock(s.sa)}${s.src ? `<p class="slot-src">${s.src.url ? `<a href="${s.src.url}">${Lo(s.src)}</a>` : Lo(s.src)}</p>` : ""}${link(s.link)}</div></li>`).join("")}</ol></section></div>` });
}

/* ---- worship hub (/puja/): worship at home and beyond, one short page ---- */
{
  const doors = [
    ["/puja-vidhi/", "पूजा विधि", { en: "Puja at home", hi: "घर पर पूजा" }, { en: `A simple daily puja in ${VIDHI.steps.length} steps, with what to offer and what to say.`, hi: `${devNum(VIDHI.steps.length)} चरणों की सरल दैनिक पूजा, क्या अर्पित करें और क्या बोलें।` }],
    ["/vrat/", "व्रत", { en: "Vrat", hi: "व्रत" }, { en: "Ekadashi, Pradosh, Sankashti, Purnima and the other fasting days, with their dates.", hi: "एकादशी, प्रदोष, संकष्टी, पूर्णिमा और अन्य व्रत, तिथियों सहित।" }],
    ["/festivals/", "पर्व", { en: "Festivals", hi: "पर्व-त्योहार" }, { en: "The year’s festivals, dated for your place, with what to read on each.", hi: "वर्ष भर के पर्व, आपके स्थान की तिथियों के साथ, और हर पर्व पर क्या पढ़ें।" }],
    ["/tirtha/", "तीर्थ", { en: "Tirtha", hi: "तीर्थ" }, { en: "Holy places and pilgrimages.", hi: "तीर्थ स्थान और यात्राएँ।" }],
    ["/sanskar/", "संस्कार", { en: "Sanskar", hi: "संस्कार" }, { en: "The sixteen samskaras, and the dates a family needs: shraddha, Hindu birthday, name syllables.", hi: "सोलह संस्कार, और परिवार की आवश्यक तिथियाँ: श्राद्ध, जन्म-तिथि, नामाक्षर।" }],
    ["/japa/", "जप", { en: "Japa", hi: "जप" }, { en: "Count a mantra 108 times on a mala and keep a daily record.", hi: "माला पर मन्त्र का १०८ बार जप गिनें और रोज़ का हिसाब रखें।" }]
  ].map(([h, sa, t, d]) => `<a class="door" href="${h}"><span class="door-arch" aria-hidden="true"></span><span class="door-sa l-en" lang="hi" aria-hidden="true">${sa}</span><b>${Lo(t)}</b><small>${Lo(d)}</small></a>`).join("");
  const godsPreview = ["ganesha", "shiva", "vishnu", "krishna", "durga"].filter((id) => GOD_IMG[id]).map((id) => `<span class="gimg"><img src="/assets/gods/${id}-s.webp" width="96" height="120" alt="" loading="lazy" decoding="async"></span>`).join("");
  const godsBanner = `<a class="door door-gods" href="/gods/"><span class="door-gods-t"><span class="door-sa l-en" lang="hi" aria-hidden="true">देवता</span><b>${L("Gods &amp; Goddesses", "देवी-देवता")}</b><small>${L("Twenty deities: iconography, festivals, offerings and sourced stories.", "बीस देवता: स्वरूप, पर्व, भोग और स्रोत सहित कथाएँ।")}</small><span class="door-cta">${L("See all twenty →", "सभी बीस देखें →")}</span></span><span class="door-gods-row" aria-hidden="true">${godsPreview}</span></a>`;
  const part = (h) => (h < 6 ? { en: "Waking", hi: "जागरण" } : h < 12 ? { en: "Morning", hi: "प्रातः" } : h < 17 ? { en: "Midday", hi: "मध्याह्न" } : h < 21 ? { en: "Evening", hi: "सन्ध्या" } : { en: "Night", hi: "रात्रि" });
  const rhythm = VIDHI.day.map((x) => `<li><span class="rt">${Lo(part(x.from))}</span><span><b>${Lo(x.t)}</b><small>${Lo(x.d)}</small></span></li>`).join("");
  const WDE = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const week = WEEK.map((w, i) => `<li><span class="rt">${L(WDE[i], esc(w.hi))}</span><span><b><a href="${url.god(w.god)}">${Lo(GODS[w.god])}</a></b><small>${[...w.texts, ...w.mantras].slice(0, 2).map((id) => `<a href="${itemUrl(id)}">${Lo(itemTitle(id))}</a>`).join(", ")}</small></span></li>`).join("");
  page({ path: "/puja/", title: { en: "Worship", hi: "पूजा" }, active: "/puja/", desc: "Worship at home and beyond: daily puja, fasting days, festivals with their dates, holy places, japa and the deities.", body: `
<div class="wrap">${crumbs([[null, { en: "Worship", hi: "पूजा" }]])}
<header class="page-head"><h1>${L("Worship", "पूजा")}</h1><p>${L("Puja at home, the fasting days, the festivals of the year and the holy places. Begin with what you need today.", "घर पर पूजा, व्रत के दिन, वर्ष भर के पर्व और तीर्थ। जो आज चाहिए, वहीं से आरम्भ करें।")}</p></header>
<nav class="ways doors" aria-label="Worship">${doors}</nav>
<p><a class="linkbtn" href="/jeevan/">${L("Life events: birth, marriage, illness, death, and your family’s dates", "जीवन के पड़ाव: जन्म, विवाह, बीमारी, देहान्त और परिवार की तिथियाँ")} →</a></p>
${godsBanner}
<div class="home-two">
<section><h2 class="sec-title">${L("Through the day", "दिन भर")}</h2><ul class="rhythm one">${rhythm}</ul><a class="linkbtn" href="/puja-vidhi/#day">${L("The shlokas for each of these", "इनमें से हर एक का श्लोक")}</a></section>
<section><h2 class="sec-title">${L("Through the week", "सप्ताह भर")}</h2><p class="small muted">${L("The deity often worshipped on each weekday, with prayers to read. This follows popular practice; families and regions differ.", "हर वार को प्रायः जिन देवता की पूजा होती है, पढ़ने के पाठों सहित। यह प्रचलित परम्परा है; परिवार और क्षेत्र के अनुसार भेद मिलता है।")}</p><ul class="rhythm one">${week}</ul></section>
</div>
</div>` });
  INDEX.push({ u: "/puja/", k: "tool", g: "", en: "Worship: puja, vrat, festivals, tirtha", hi: "पूजा: पूजा विधि, व्रत, पर्व, तीर्थ", x: "worship puja pooja vrat fast festival tirtha pilgrimage japa पूजा व्रत उपवास पर्व त्योहार तीर्थ जप" });
}

/* ---- learn Devanagari ---- */
{
  const vowels = "अ आ इ ई उ ऊ ऋ ए ऐ ओ औ".split(" ");
  const vargas = [["क ख ग घ ङ", { en: "Throat (velar)", hi: "कण्ठ्य" }], ["च छ ज झ ञ", { en: "Palate (palatal)", hi: "तालव्य" }], ["ट ठ ड ढ ण", { en: "Roof of mouth (retroflex)", hi: "मूर्धन्य" }], ["त थ द ध न", { en: "Teeth (dental)", hi: "दन्त्य" }], ["प फ ब भ म", { en: "Lips (labial)", hi: "ओष्ठ्य" }], ["य र ल व", { en: "Semi-vowels", hi: "अन्तःस्थ" }], ["श ष स ह", { en: "Sibilants & h", hi: "ऊष्म" }]];
  // IAST, so that the four nasals (ṅ ñ ṇ n), the three sibilants (ś ṣ s), the retroflex row and ṛ stay distinct; the simple roman used in verses merges them
  const IAST = { "अ": "a", "आ": "ā", "इ": "i", "ई": "ī", "उ": "u", "ऊ": "ū", "ऋ": "ṛ", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au",
    "क": "ka", "ख": "kha", "ग": "ga", "घ": "gha", "ङ": "ṅa", "च": "ca", "छ": "cha", "ज": "ja", "झ": "jha", "ञ": "ña", "ट": "ṭa", "ठ": "ṭha", "ड": "ḍa", "ढ": "ḍha", "ण": "ṇa",
    "त": "ta", "थ": "tha", "द": "da", "ध": "dha", "न": "na", "प": "pa", "फ": "pha", "ब": "ba", "भ": "bha", "म": "ma", "य": "ya", "र": "ra", "ल": "la", "व": "va", "श": "śa", "ष": "ṣa", "स": "sa", "ह": "ha" };
  const cell = (c) => `<span class="lc"><b lang="sa">${c}</b><small class="l-en">${esc(IAST[c] || translit(c, "sa"))}</small></span>`;
  page({ path: "/learn/", title: { en: "Reading Devanagari Aloud", hi: "देवनागरी पढ़ना" }, desc: "How to read Devanagari aloud: the letters, vowels, conjuncts and the sounds of Sanskrit, Hindi and Marathi.", body: `
<div class="wrap narrow">${crumbs([[null, { en: "Read Devanagari", hi: "देवनागरी पढ़ना" }]])}
<header class="page-head"><h1>${L("Reading Devanagari aloud", "देवनागरी उच्चारण")}</h1><p>${L("Sanskrit is written exactly as it is spoken. Learn these few dozen sounds and you can read any shloka on this site.", "संस्कृत जैसे बोली जाती है वैसे ही लिखी जाती है। ये कुछ दर्जन ध्वनियाँ सीख लें, तो इस साइट का कोई भी श्लोक पढ़ सकेंगे।")}</p></header>
<section class="learn"><h2>${L("Vowels (svara)", "स्वर")}</h2><div class="lgrid">${vowels.map(cell).join("")}</div>
<p class="muted">${L("Long vowels (आ ई ऊ) are held for twice as long as short ones (अ इ उ). After a consonant, vowels are written as signs: का कि की कु कू के कै को कौ.", "दीर्घ स्वर (आ ई ऊ) ह्रस्व (अ इ उ) से दुगुने समय तक बोले जाते हैं। व्यंजन के बाद स्वर मात्रा के रूप में लिखे जाते हैं: का कि की कु कू के कै को कौ।")}</p>
<h2>${L("Consonants (vyanjana), grouped by where they are spoken", "व्यंजन, उच्चारण-स्थान के अनुसार")}</h2>
${vargas.map(([row, lab]) => `<div class="lrow"><span class="lbl">${Lo(lab)}</span><div class="lgrid">${row.split(" ").map(cell).join("")}</div></div>`).join("")}
<p class="muted">${L("In each row the 2nd and 4th letters are aspirated, said with a puff of breath (kh, gh). Retroflex sounds (ट ठ ड ढ ण) are made with the tongue curled back; dental ones (त थ द ध न) with the tongue on the teeth. The letters under each sign here are in IAST, which marks the difference (ṭ for ट, t for त; ṅ ñ ṇ n for the four nasals; ś ṣ s for the three sibilants). The simpler roman line under verses does not, so choose “Roman (IAST)” in the script menu beside any verse to read it this way, and listen to a teacher where you can.", "हर पंक्ति के दूसरे और चौथे अक्षर महाप्राण हैं, साँस के झोंके के साथ (ख, घ)। मूर्धन्य (ट ठ ड ढ ण) जीभ पीछे मोड़कर, दन्त्य (त थ द ध न) जीभ दाँतों पर रखकर बोले जाते हैं। इस साइट की रोमन लिपि यह भेद नहीं दिखाती, इसलिए हो सके तो गुरु से सुनें।")}</p>
<h2>${L("Special signs", "विशेष चिह्न")}</h2>
<div class="signs">
  <div><b lang="sa">ं</b> ${L("Anusvara: a nasal hum, as in शं (sham)", "अनुस्वार: नासिक्य ध्वनि, जैसे शं")}</div>
  <div><b lang="sa">ः</b> ${L("Visarga: a soft echo of breath, as in नमः (namah)", "विसर्ग: हल्की श्वास-प्रतिध्वनि, जैसे नमः")}</div>
  <div><b lang="sa">्</b> ${L("Halant: removes the built-in ‘a’, so क् is k", "हलन्त: अन्तर्निहित ‘अ’ हटाता है, जैसे क्")}</div>
  <div><b lang="sa">ऽ</b> ${L("Avagraha: marks an ‘a’ dropped when words join, as in शिवोऽहम्", "अवग्रह: सन्धि में लुप्त ‘अ’ का चिह्न, जैसे शिवोऽहम्")}</div>
  <div><b lang="sa">।</b> ${L("Danda: pause at the half-verse", "दण्ड: अर्ध-श्लोक पर विराम")}</div>
  <div><b lang="sa">॥</b> ${L("Double danda: end of the verse", "दो दण्ड: श्लोक का अन्त")}</div>
  <div><b lang="sa">ॐ</b> ${L("Om: A-U-M, letting the M hum", "ॐ: अ-उ-म, ‘म’ को गूँजने दें")}</div>
  <div><b lang="sa">क्ष ज्ञ त्र श्र</b> ${L("Common conjuncts: ksha, gya (jña), tra, shra", "सामान्य संयुक्ताक्षर: क्ष, ज्ञ, त्र, श्र")}</div>
</div>
<h2>${L("How to recite a shloka", "श्लोक कैसे पढ़ें")}</h2>
<ol class="tips"><li>${L("Read it slowly once, syllable by syllable, before reciting at speed.", "तेज़ पढ़ने से पहले एक बार धीरे-धीरे, अक्षर-अक्षर पढ़ें।")}</li><li>${L("Breathe at the danda (।), not in the middle of a word.", "साँस दण्ड (।) पर लें, शब्द के बीच में नहीं।")}</li><li>${L("Long compounds are one word: keep the flow and don’t stop between parts.", "लम्बे समास एक ही शब्द हैं, प्रवाह बनाए रखें, बीच में न रुकें।")}</li><li>${L("Use the A+ button in the reader to enlarge the text, “Scroll” to move at a steady pace, and “Paath mode” to read one stanza at a time in large type.", "रीडर में ‘अ+’ बटन से अक्षर बड़े करें, ‘स्क्रॉल’ बटन से पाठ एक-सी गति से आगे बढ़ाएँ, और ‘पाठ मोड’ में एक बार में एक पद बड़े अक्षरों में पढ़ें।")}</li></ol></section></div>` });
}

/* ---- listen ---- */
{
  const ids = Object.keys(GOD_PROFILES);
  const track = (id) => { const v = VID[id]; if (!v) return ""; const t = TEXT[id] || MANTRA[id] || null;
    const title = t ? t.t : id.startsWith("gita-") ? { en: `Gita chapter ${id.slice(5)}`, hi: `गीता अध्याय ${devNum(id.slice(5))}` } : { en: id, hi: id };
    const kind = t ? KINDS[TEXT[id] ? TEXT[id].kind : "mantra"] : { en: "Gita", hi: "गीता" };
    return `<li><button type="button" class="track" data-act="listen" data-yt="${v.v}" data-yt-label="${esc(title.en)}" data-yt-label-hi="${esc(title.hi)}"><span class="yt-btn sm">▶</span><span><b>${Lo(title)}</b><small>${Lo(kind)}<span class="l-en"> · ${esc(v.c)}</span>${v.d ? " · " + L(esc(v.d), devNum(v.d)) : ""}</small></span></button></li>`; };
  const groups = ids.map((g) => { const p = GOD_PROFILES[g];
    const list = [...TEXT_KINDS.flatMap((k) => ALL.filter((t) => t.god === g && t.kind === k).map((t) => t.id)), ...MANTRAS.filter((m) => m.god === g).map((m) => m.id)].filter((id) => VID[id]);
    if (!list.length) return "";
    return `<details class="listen-god" id="${g}" style="--god:${p.color};--god2:${p.color2}"><summary><h2>${Lo(GODS[g])}</h2><small>${L(`${list.length} recording${list.length === 1 ? "" : "s"}`, `${devNum(list.length)} रिकॉर्डिंग`)}</small></summary><p class="listen-acts">${playAllBtn(list, { en: "Play all", hi: "सब चलाएँ" })}<a class="linkbtn" href="${url.god(g)}">${L("Prayers and stories", "पाठ और कथाएँ")}</a></p><ol class="tracks">${list.map(track).join("")}</ol></details>`; }).join("");
  const gitaIds = GITA_TEXT.map((c) => "gita-" + c.n).filter((id) => VID[id]);
  page({ path: "/listen/", title: { en: "Listen", hi: "सुनें" }, active: "/listen/", desc: "Recitations and playlists for each deity, from YouTube, played only when you press play.", body: `
<div class="wrap">${crumbs([[null, { en: "Listen", hi: "सुनें" }]])}
<header class="page-head"><h1>${L("Listen", "सुनें")}</h1><p>${L("One YouTube recording for most texts on this site. The player loads only when you press play. Recordings may differ slightly from the printed text.", "इस साइट के अधिकांश पाठों की एक यूट्यूब रिकॉर्डिंग। प्लेयर तभी लोड होता है जब आप प्ले दबाते हैं। रिकॉर्डिंग के शब्द छपे पाठ से थोड़े भिन्न हो सकते हैं।")}</p></header>
<div id="listen-today"></div>
${gitaIds.length ? `<details class="listen-god" id="gita" style="--god:#1e3a8a;--god2:#f59e0b"><summary><h2>${L("Bhagavad Gita", "श्रीमद्भगवद्गीता")}</h2><small>${L(`${gitaIds.length} chapters`, `${devNum(gitaIds.length)} अध्याय`)}</small></summary><p class="listen-acts">${playAllBtn(gitaIds, { en: "All 18 chapters", hi: "सभी १८ अध्याय" })}<a class="linkbtn" href="/gita/">${L("Read the Gita", "गीता पढ़ें")}</a></p><ol class="tracks">${gitaIds.map(track).join("")}</ol></details>` : ""}
${groups}
<p class="note">${L("All videos belong to their creators and are played from YouTube. If a video disappears, use “Other recordings” on the text’s page.", "सभी वीडियो उनके निर्माताओं के हैं और यूट्यूब से चलते हैं। कोई वीडियो हट जाए तो पाठ के पृष्ठ पर “अन्य रिकॉर्डिंग” देखें।")}</p></div>`,
    data: { weekLists: WEEK.map((w) => ({ en: w.en, hi: w.hi, gEn: GODS[w.god].en, gHi: GODS[w.god].hi, color: GOD_PROFILES[w.god].color,
      vids: [...w.texts, ...w.mantras, ...ALL.filter((t) => t.god === w.god).map((t) => t.id)].filter((id, i, a) => VID[id] && a.indexOf(id) === i).map((id) => VID[id].v).slice(0, 25) })) } });
}

/* ---- kundli, account ---- */
KUNDLI_PAGES();

/* ---- search, saved, about, 404 ---- */
page({ path: "/search/", title: { en: "Search", hi: "खोज" }, desc: "Search every mantra, stotra, aarti, story and Gita line on Mantra Sangraha, in English or Hindi.", bodyClass: "search-page", scripts: ["/assets/search-key.js", "/assets/search-synonyms.js"], body: `
<div class="wrap narrow">${crumbs([[null, { en: "Search", hi: "खोज" }]])}
<header class="page-head"><h1>${L("Search", "खोज")}</h1><p>${L("Any god, title or line, in Devanagari or in roman letters.", "कोई भी देवता, पाठ का नाम या पंक्ति, देवनागरी या रोमन अक्षरों में।")}</p></header>
<form class="search big" role="search" data-search-form><button type="submit" class="sgo" aria-label="Search"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4.2-4.2"/></svg></button><input name="q" type="search" autocomplete="off" autofocus aria-label="Search" data-ph-en="Search everything, gods, mantras, chalisa lines, Gita verses…" data-ph-hi="सब कुछ खोजें, देवता, मन्त्र, चालीसा की पंक्ति, गीता…" placeholder="Search everything…"></form>
<p class="meta" data-search-status role="status" aria-live="polite"></p><div class="chips skind" data-skind role="group" aria-label="Filter results by kind" hidden></div><div class="results" data-results data-gita-meta="${esc(JSON.stringify(GITA_META.map((m) => [m.en, m.hi])))}"></div>
<div class="s-start"><p class="lbl">${L("Start with", "यहाँ से शुरू करें")}</p><div class="pills static">${["hanuman-chalisa", "om-jai-jagdish-hare", "gayatri-mantra", "shiva-mahamrityunjaya", "shiv-chalisa", "durga-chalisa", "ram-raksha-stotram", "vishnu-sahasranama"].filter((id) => TEXT[id] || MANTRA[id]).map((id) => `<a class="pill" href="${itemUrl(id)}">${Lo(itemTitle(id))}</a>`).join("")}${[["/gita/", "Bhagavad Gita", "भगवद्गीता"], ["/japa/", "Japa mala", "जप माला"], ["/panchang/", "Panchang", "पंचांग"], ["/vrat/", "Vrat", "व्रत"]].map(([h, en, hi]) => `<a class="pill" href="${h}">${L(en, hi)}</a>`).join("")}</div></div></div>` });
page({ path: "/saved/", title: { en: "Saved & progress", hi: "सहेजे गए व प्रगति" }, desc: "Your saved texts, bookmarks, private verse notes and paath count, kept in your browser or synced to your account.", body: `
<div class="wrap narrow">${crumbs([[null, { en: "Saved", hi: "सहेजे गए" }]])}
<header class="page-head"><h1>${L("Saved &amp; your progress", "सहेजे गए पाठ व प्रगति")}</h1><p>${L("Everything here lives only in this browser. Sign in to sync it to your account and your other devices; <a href=\"/account/\">the account page</a> explains what that adds.", "यह सब केवल इसी ब्राउज़र में रहता है। खाते और दूसरे डिवाइस से सिंक करने के लिए साइन इन करें; <a href=\"/account/\">खाता पृष्ठ</a> बताता है कि उससे क्या जुड़ता है।")}</p></header>
<div class="sv" data-sv-all><section class="sv-none" data-sv-none hidden><p>${L("Nothing is kept here yet. Press Save on a prayer, or the bookmark under a verse, and you will find it here.", "अभी यहाँ कुछ नहीं है। किसी पाठ पर “सहेजें” या पद के नीचे का चिह्न दबाएँ, वह यहाँ मिलेगा।")}</p>
<h2 class="sec-title">${L("Often read", "अधिक पढ़े जानेवाले")}</h2><div class="results">${["hanuman-chalisa", "gayatri-mantra", "om-jai-jagdish-hare", "vishnu-sahasranama"].filter((id) => TEXT[id] || MANTRA[id]).map((id) => `<a class="result" href="${itemUrl(id)}"><span class="rk">${Lo(KINDS[TEXT[id] ? TEXT[id].kind : "mantra"])}</span><b>${Lo(itemTitle(id))}</b></a>`).join("")}</div></section>
<section data-sv hidden><h2 class="sec-title">${L("Saved", "सहेजे गए")}</h2><div class="results" data-saved></div></section>
<section data-sv hidden><h2 class="sec-title">${L("Bookmarks", "पुस्तक-चिह्न")}</h2><div class="results" data-marklist></div></section>
<section data-notes-sec data-sv hidden><h2 class="sec-title">${L("Your notes", "आपकी टिप्पणियाँ")}</h2><div class="results" data-notelist></div></section>
<section data-sv hidden><h2 class="sec-title">${L("Kept offline", "ऑफ़लाइन रखे")}</h2><div class="results" data-offlinelist></div></section>
<section data-pothi-sec data-sv hidden>
<h2 class="sec-title">${L("My pothi", "मेरी पोथी")}</h2>
<p class="small muted">${L("Gather every bookmarked verse onto one leaf, to read again or to print.", "सभी चिह्नित पद एक ही पत्ते पर जमा करें, दोबारा पढ़ने या छापने के लिए।")}</p>
<p class="pothi-acts"><button type="button" class="btn" data-pothi-make>${L("Gather my verses", "मेरे पद जमा करें")}</button> <button type="button" class="btn ghost" data-pothi-print disabled>${L("Print", "छापें")}</button></p>
<article class="pothi" data-pothi></article>
</section>
<section data-sv hidden><h2 class="sec-title">${L("Paath completed", "पूर्ण पाठ")}</h2><div class="results" data-paathlist></div></section>
<section data-sv hidden><h2 class="sec-title">${L("Recently read", "हाल में पढ़े")}</h2><div class="results" data-recentlist></div></section>
<p class="small muted sv-foot">${L("Your daily niyam and sankalps are on <a href=\"/sadhana/\">My Sadhana</a>. Prayers can also be <a href=\"/app/#offline\">kept on this device</a> to read without a connection.", "आपका नित्य नियम और संकल्प <a href=\"/sadhana/\">मेरी साधना</a> में हैं। पाठ बिना इंटरनेट पढ़ने के लिए <a href=\"/app/#offline\">इस डिवाइस पर रखे</a> भी जा सकते हैं।")}</p></div></div>` });
page({ path: "/about/", title: { en: "Sources & About", hi: "स्रोत व परिचय" }, desc: "Where every text comes from, the sources and licences, how your data is treated, and how to reach me.", body: `
<div class="wrap narrow">${crumbs([[null, { en: "About", hi: "परिचय" }]])}
<header class="page-head"><h1>${L("About Mantra Sangraha", "मन्त्र संग्रह के बारे में")}</h1></header>
<div class="prose">
<p>${L("Mantra Sangraha is a free, ad-free library of Hindu prayers. It has no ads and no third-party trackers. Unless you sign in, there are no cookies, and saved items, paath counts, japa logs and kundlis are stored only in your own browser.", "मन्त्र संग्रह हिन्दू प्रार्थनाओं का निःशुल्क, विज्ञापन-रहित पुस्तकालय है। इसमें कोई विज्ञापन या बाहरी ट्रैकर नहीं है। साइन इन न करें तो कोई कुकी नहीं, और सहेजे पाठ, पाठ-गिनती, जप-लॉग व कुण्डलियाँ केवल आपके ब्राउज़र में रहती हैं।")}</p>
<h2>${L("Accounts", "खाते")}</h2>
<p>${L("An account is optional. It stores your email, an optional name, your password as a salted PBKDF2 hash, the birth details of kundlis you save, and your saved prayers, paath counts, japa counts, bookmarks, private verse notes and My Sadhana (niyam, sankalps and the record of days), so they appear on every device. Signing in sets one cookie that keeps you signed in for 30 days. Nothing is shared with anyone. You can delete the account and all of this from the Account page at any time.", "खाता वैकल्पिक है। उसमें आपका ईमेल, वैकल्पिक नाम, पासवर्ड (नमक-मिश्रित पीबीकेडीएफ़२ हैश के रूप में), आपकी सहेजी कुण्डलियों का जन्म-विवरण, और सहेजे पाठ, पाठ-गिनती, जप-गिनती, बुकमार्क, निजी टिप्पणियाँ और ‘मेरी साधना’ (नियम, संकल्प और दिनों का लेखा) रखे जाते हैं, ताकि वे हर डिवाइस पर दिखें। साइन इन करने पर एक कुकी लगती है जो ३० दिन तक साइन इन रखती है। किसी से कुछ साझा नहीं किया जाता। खाता और यह सब कभी भी ‘खाता’ पृष्ठ से हटाया जा सकता है।")}</p>
<h2>${L("Reminders", "व्रत-पर्व सूचना")}</h2>
<p>${L("A calendar link on the <a href=\"/reminders/\">Reminders</a> page holds only a city, a language and the kinds of days you picked. The server builds that calendar from dates worked out in advance for each city and keeps a copy for 12 hours; nothing about you is stored.", "<a href=\"/reminders/\">व्रत-पर्व सूचना</a> पृष्ठ के कैलेंडर लिंक में केवल शहर, भाषा और आपके चुने दिनों के प्रकार होते हैं। सर्वर हर शहर के लिए पहले से निकाली गई तिथियों से वह कैलेंडर बनाता है और उसकी प्रति १२ घण्टे रखता है; आपके बारे में कुछ नहीं रखा जाता।")}</p>
<p>${L("If you turn on notifications, we store the push address your browser gives (issued by Google, Mozilla, Apple or Microsoft, depending on the browser), your time zone and language, the daily reminder time if you chose one, and the notices for the next twelve months: when each is due and its words (for example, ‘Tomorrow: Ekadashi’). Your browser works these out from your place and choices; the place itself is not sent. No email, no IP address, no account. A push carries no text; when one arrives, your browser fetches the words from this site. Turning notifications off deletes all of it at once, and it is also deleted when the push service says the address no longer works. To stop misuse, sign-ups are counted per network for one day using a hashed IP address, which is deleted after a day.", "सूचनाएँ चालू करने पर हम आपके ब्राउज़र का दिया पुश-पता (ब्राउज़र के अनुसार गूगल, मोज़िला, एप्पल या माइक्रोसॉफ़्ट का), आपका समय-क्षेत्र और भाषा, दैनिक याद का समय (यदि चुना हो), और अगले बारह महीनों की सूचनाएँ रखते हैं: हर सूचना कब जानी है और उसके शब्द (जैसे ‘कल: एकादशी’)। इन्हें आपका ब्राउज़र आपके स्थान और पसंद से निकालता है; स्थान स्वयं नहीं भेजा जाता। न ईमेल, न आईपी पता, न खाता। पुश अपने साथ कोई शब्द नहीं लाता; उसके आने पर ब्राउज़र शब्द इसी साइट से लेता है। सूचनाएँ बन्द करते ही यह सब तुरन्त मिट जाता है; पुश सेवा बताए कि पता अब काम नहीं करता, तब भी मिट जाता है। दुरुपयोग रोकने के लिए एक दिन तक हर नेटवर्क से हुए पंजीकरण आईपी पते के हैश रूप से गिने जाते हैं, जो एक दिन बाद मिट जाता है।")}</p>
<h2>${L("Kundli", "कुण्डली")}</h2>
<p>${L("The kundli is calculated in your browser; birth details are not sent anywhere unless you save them to an account. The place search goes through our server to the Open-Meteo geocoder and is not logged. Kundli matching works the same way: both charts are calculated in your browser. See <a href=\"/kundli/method/\">how the kundli is calculated</a>.", "कुण्डली आपके ब्राउज़र में बनती है; जन्म-विवरण कहीं नहीं भेजा जाता, जब तक आप उसे खाते में न सहेजें। स्थान-खोज हमारे सर्वर से होकर ओपन-मीटियो जियोकोडर तक जाती है और दर्ज नहीं की जाती। कुण्डली मिलान भी इसी प्रकार होता है: दोनों कुण्डलियाँ आपके ब्राउज़र में बनती हैं। देखें <a href=\"/kundli/method/\">कुण्डली की गणना कैसे होती है</a>।")}</p>
<h2>${L("Visitor count", "विज़िटर गिनती")}</h2>
<p>${L("To know how many people the site helps, our server counts page views and daily unique visitors. Nothing is stored on your device for this. When your browser had fetched a page ahead of time and you then open it, a few lines on the page tell our server the page’s address, and nothing else. Your IP address is never saved: it is mixed with a secret that changes every day into a one-way code, used only to avoid counting you twice on the same day, and deleted after two days. Only the daily totals, page names and country totals are kept.", "साइट कितने लोगों के काम आ रही है, यह जानने के लिए हमारा सर्वर पृष्ठ-दर्शन और दैनिक अद्वितीय विज़िटर गिनता है। इसके लिए आपके डिवाइस पर कुछ नहीं रखा जाता। जब ब्राउज़र ने कोई पृष्ठ पहले से मँगा रखा हो और आप उसे खोलें, तो पृष्ठ की कुछ पंक्तियाँ हमारे सर्वर को केवल उस पृष्ठ का पता बताती हैं। आपका आईपी पता कभी सहेजा नहीं जाता: उसे हर दिन बदलनेवाले एक गुप्त कोड के साथ मिलाकर एकतरफ़ा कोड बनाया जाता है, जो केवल उसी दिन आपको दोबारा गिनने से बचाता है और दो दिन बाद मिटा दिया जाता है। केवल दैनिक योग, पृष्ठों के नाम और देशवार योग रखे जाते हैं।")}</p>
<h2>${L("Videos", "वीडियो")}</h2>
<p>${L("Recitations are YouTube videos by their creators, chosen automatically from popular recordings and checked to be available. The player loads from youtube-nocookie.com only after you press play; until then no request is made to YouTube or Google.", "गायन यूट्यूब पर उनके निर्माताओं के वीडियो हैं, जो लोकप्रिय रिकॉर्डिंग में से स्वतः चुने गए और उपलब्धता के लिए जाँचे गए। प्लेयर यूट्यूब के बिना-कुकी वाले पते (नोकुकी) से तभी लोड होता है जब आप प्ले दबाते हैं; उससे पहले यूट्यूब या गूगल को कोई अनुरोध नहीं जाता।")}</p>
<h2>${L("Where the texts come from", "पाठ कहाँ से आए")}</h2>
<ul>
<li>${L("<b>Sanskrit texts</b>, the Bhagavad Gita (all 700 verses), Upanishads, Vedic suktas, Vishnu Sahasranama and most stotras, were taken from <a href=\"https://sa.wikisource.org\">Sanskrit Wikisource</a>, whose texts are in the public domain, many transcribed from old printed editions (the 1910 Vani Vilas Press edition of Shankaracharya’s stotras, a 1953 Brihat Stotra Ratnakar). OCR and typing errors were corrected against the standard versions.", "<b>संस्कृत पाठ</b>, भगवद्गीता (सभी ७०० श्लोक), उपनिषद्, वैदिक सूक्त, विष्णु सहस्रनाम और अधिकांश स्तोत्र, <a href=\"https://sa.wikisource.org\">संस्कृत विकिस्रोत</a> से लिए गए हैं, जिसके पाठ सार्वजनिक हैं और कई पुराने मुद्रित संस्करणों (शंकराचार्य स्तोत्रों का १९१० का वाणी विलास प्रेस संस्करण, १९५३ का बृहत्स्तोत्ररत्नाकर) से लिखे गए हैं। स्कैन से पढ़े पाठ (ओसीआर) और टंकण की त्रुटियाँ मानक पाठ से मिलाकर सुधारी गई हैं।")}</li>
<li>${L("<b>English meaning of the Gita</b>: Swami Swarupananda, <i>Srimad-Bhagavad-Gita</i> (Mayavati, 1909), all 700 verses, from the <a href=\"https://archive.sacred-texts.com/hin/sbg/index.htm\">Internet Sacred Text Archive</a>. The translator died in 1906, so it is in the public domain. That transcription follows a later, revised printing, so every verse was compared with scans of the first edition (1909) and the fourth (1926), and their wording was put back in about 130 verses. Where he translates several verses together, the meaning stands under the first.", "<b>गीता का अंग्रेज़ी अर्थ</b>: स्वामी स्वरूपानन्द, <i>श्रीमद्भगवद्गीता</i> (मायावती, १९०९), सभी ७०० श्लोक, <a href=\"https://archive.sacred-texts.com/hin/sbg/index.htm\">इंटरनेट सेक्रेड टेक्स्ट आर्काइव</a> से। अनुवादक का देहान्त १९०६ में हुआ, इसलिए यह सार्वजनिक है। वह पाठ बाद के एक संशोधित मुद्रण का है, इसलिए हर श्लोक पहले (१९०९) और चौथे (१९२६) संस्करण के स्कैन से मिलाया गया और लगभग १३० श्लोकों में उन्हीं के शब्द फिर रखे गए। जहाँ कई श्लोकों का अनुवाद एक साथ है, वहाँ अर्थ पहले श्लोक के नीचे है।")}</li>
<li>${L("<b>Hindi meaning of the Gita</b>: Lokmanya Bal Gangadhar Tilak’s <i>Gita Rahasya</i>, in Madhavrao Sapre’s Hindi translation (first Hindi edition 1917; text of the 7th printing, 1933, from the <a href=\"https://archive.org/details/tilak-gita-rahasya-hindi_202010\">hindikosh digital edition</a>). Both died in the 1920s, so it is in the public domain. Tilak’s own glosses are kept in round brackets; his commentary is left out. One slip in the digital edition (18.73) was corrected from the 1917 edition.", "<b>गीता का हिन्दी अर्थ</b>: लोकमान्य बाल गंगाधर तिलक का <i>गीतारहस्य</i>, माधवराव सप्रे का हिन्दी अनुवाद (प्रथम हिन्दी संस्करण १९१७; पाठ सप्तम मुद्रण, १९३३, <a href=\"https://archive.org/details/tilak-gita-rahasya-hindi_202010\">हिन्दीकोश डिजिटल संस्करण</a> से)। दोनों का देहान्त १९२० के दशक में हुआ, इसलिए यह सार्वजनिक है। तिलक की अपनी व्याख्या कोष्ठकों में रखी गई है; विस्तृत टीका छोड़ दी गई है। डिजिटल संस्करण की एक भूल (१८.७३) १९१७ के संस्करण से सुधारी गई।")}</li>
${Object.keys(GOD_IMG).length ? `<li>${L("<b>Paintings of the deities</b>: from Wikimedia Commons, every one in the public domain or released as CC0. Most are by Raja Ravi Varma (died 1906) and the prints of his press; the others are 19th-century Kalighat, South Indian and Nepali paintings held by museums that released them freely. Each deity page names the painting and links to its file.", "<b>देवताओं के चित्र</b>: विकिमीडिया कॉमन्स से, सभी सार्वजनिक (पब्लिक डोमेन) या सीसी-शून्य (मुक्त) लाइसेंस के अधीन। अधिकांश राजा रवि वर्मा (देहान्त १९०६) और उनके प्रेस के छापे हैं; बाकी उन्नीसवीं सदी के कालीघाट, दक्षिण भारतीय और नेपाली चित्र हैं जिन्हें संग्रहालयों ने मुक्त किया है। हर देवता के पृष्ठ पर चित्र का विवरण और उसकी फ़ाइल की कड़ी दी गई है।")}</li>` : ""}
<li>${L("<b>Hindi chalisas, aartis and bhajans</b> follow the popular versions sung today. They live in oral tradition, so wording differs between regions and families.", "<b>हिन्दी चालीसा, आरती और भजन</b> आज गाए जानेवाले प्रचलित पाठ के अनुसार हैं। ये मौखिक परम्परा में जीवित हैं, इसलिए क्षेत्र और परिवार के अनुसार शब्दों में भेद मिलता है।")}</li>
<li>${L("<b>Stories</b> on the deity pages are short retellings, each with the book where the full account is found. <b>Meanings</b> and introductions are our own plain-language summaries.", "<b>देवताओं के पृष्ठों की कथाएँ</b> संक्षिप्त पुनर्कथन हैं, और हर कथा के साथ वह ग्रन्थ दिया है जहाँ पूरा वर्णन मिलता है। <b>अर्थ</b> और परिचय हमारे अपने सरल सार हैं।")}</li>
</ul>
<h2 id="feedback">${L("Feedback", "सुझाव और सुधार")}</h2>
<p class="me">${L("This address reaches me, Pratham Aditya Salhotra. I build this site and I read what comes here. There is no support desk behind it.", "यह पता सीधे मुझ तक, प्रथम आदित्य सल्होत्रा तक, पहुँचता है। यह साइट मैं बनाता हूँ और यहाँ जो आता है, मैं पढ़ता हूँ। इसके पीछे कोई सहायता-केंद्र नहीं है।")}</p>
<p>${L("Found a wrong word, a missing verse or a mistake in a date or a kundli rule? Have a text you would like added? Please write.", "कोई गलत शब्द, छूटा हुआ श्लोक, या तिथि या कुण्डली के नियम में भूल मिली? कोई पाठ जुड़वाना चाहते हैं? कृपया लिखें।")}</p>
<p>${L("A note that helps:", "ऐसा संदेश जो काम आता है:")}</p>
<ul class="tips">
<li>${L("the page you were on (the address is enough);", "आप किस पृष्ठ पर थे (पता ही काफ़ी है);")}</li>
<li>${L("what you saw, and what you expected instead;", "आपने क्या देखा, और क्या होना चाहिए था;")}</li>
<li>${L("the verse or line, copied as it is;", "श्लोक या पंक्ति, जैसी है वैसी ही कॉपी की हुई;")}</li>
<li>${L("your phone or browser, if something looked broken.", "यदि कुछ टूटा दिखा तो अपना फ़ोन या ब्राउज़र भी लिखें।")}</li>
</ul>
<p class="addr-row"><a class="btn" href="mailto:prathamadityasalhotra@gmail.com?subject=Mantra%20Sangraha%20feedback">${L("Write to me", "मुझे लिखें")}</a> <span class="addr" translate="no">prathamadityasalhotra@gmail.com</span> <button type="button" class="btn ghost" data-copy="prathamadityasalhotra@gmail.com">${L("Copy address", "पता कॉपी करें")}</button></p>
<p class="small muted">${L("What people asked for has shaped this site: the Hindi meaning of every Gita verse, “जी” after deity names, the Who is who page, and the slow flicker of the diya. A note about something that troubled you is just as welcome.", "लोगों के सुझावों से यह साइट बनी है: गीता के हर श्लोक का हिन्दी अर्थ, देवताओं के नाम के साथ ‘जी’, ‘कौन कौन है’ पृष्ठ, और दीये की धीमी लौ। किसी ऐसी बात पर भी लिखें जो आपको ठीक न लगी हो।")}</p>
<h2 id="contribute">${L("Support", "सहयोग")}</h2>
<p>${L("The site is free and has no ads, and it will stay that way. Ways to help, by UPI or with your time, are on <a href=\"/support/\">Support this work</a>.", "यह साइट निःशुल्क है, इसमें विज्ञापन नहीं हैं और आगे भी नहीं होंगे। यूपीआई से या समय देकर सहयोग के तरीके <a href=\"/support/\">इस कार्य में सहयोग</a> पृष्ठ पर हैं।")}</p>
<h2 id="cite">${L("How to cite this site", "इस साइट का संदर्भ कैसे दें")}</h2>
<p>${L("If you use Mantra Sangraha in your work, a book, a class, a presentation or a video, please credit it. A plain form that works anywhere:", "यदि आप मन्त्र संग्रह का उपयोग अपने काम, पुस्तक, कक्षा, प्रस्तुति या वीडियो में करते हैं, तो कृपया श्रेय दें। एक सरल रूप जो हर जगह चलता है:")}</p>
<p class="cite-ex">${L("Mantra Sangraha, “Shri Hanuman Chalisa”, https://mantra.amoebax.in/read/hanuman-chalisa/ (accessed 22 December 2026).", "मन्त्र संग्रह, “श्री हनुमान चालीसा”, <span translate=\"no\">https://mantra.amoebax.in/read/hanuman-chalisa/</span> (देखा गया: २२ दिसम्बर २०२६)।")}</p>
<p>${L("The “Cite this page” button at the foot of every page copies this for the page you are on, with today’s date. Each text also names where its words were taken from (its Credits block): please credit that source too. Texts taken from Wikisource are under the CC BY-SA licence, which asks for that credit; the deity paintings and the pictures of the people of the epics are public domain or CC0, with their artist and collection given under each picture.", "हर पृष्ठ के नीचे “इस पृष्ठ का संदर्भ कॉपी करें” बटन उसी पृष्ठ का संदर्भ आज की तिथि के साथ कॉपी कर देता है। हर पाठ यह भी बताता है कि उसके शब्द कहाँ से लिए गए (उसका श्रेय भाग): कृपया उस स्रोत को भी श्रेय दें। विकिस्रोत से लिए गए पाठ सीसी बाय-एसए लाइसेंस के अधीन हैं, जो वह श्रेय माँगता है; देवताओं के चित्र और महाकाव्यों के पात्रों के चित्र सार्वजनिक या सीसी-शून्य हैं, और हर चित्र के नीचे उसके चित्रकार और संग्रह का नाम दिया है।")}</p>
<h2>${L("A request", "एक निवेदन")}</h2>
<p>${L("Please confirm with your family tradition or guru before formal use, especially for beej mantras and diksha mantras. If you find a mistake, it is our mistake, not the tradition’s.", "विधिवत उपयोग से पहले, विशेषकर बीज मन्त्रों और दीक्षा मन्त्रों के लिए, कृपया अपनी कुल-परम्परा या गुरु से पुष्टि कर लें। कोई त्रुटि मिले तो वह हमारी है, परम्परा की नहीं।")}</p>
<p>${L("Roman letters are a reading aid only; they do not mark long vowels or retroflex sounds. See <a href=\"/learn/\">Reading Devanagari aloud</a>.", "रोमन लिपि केवल पढ़ने में सहायता के लिए है; उसमें दीर्घ स्वर या मूर्धन्य ध्वनियाँ नहीं दिखतीं। देखें <a href=\"/learn/\">देवनागरी उच्चारण</a>।")}</p>
<p>${L("All fonts are served from this site itself, never from a font service, and any verse can be read in nine Indian scripts or in IAST from the script menu beside the text.", "सभी फ़ॉन्ट इसी साइट से आते हैं, किसी फ़ॉन्ट-सेवा से नहीं, और हर श्लोक को पाठ के पास की लिपि-सूची से नौ भारतीय लिपियों में या रोमन में पढ़ा जा सकता है।")}</p>
</div></div>` });
/* ---- support: UPI (amount links, a QR made at build time by tools/support/make_qr.py, the IDs), and seva of time.
   Nothing here is fetched from another site; a tap on a UPI button only opens the visitor's own UPI app. ---- */
{
  const UPI = "prathamadityasalhotra-1@oksbi", UPI2 = "prathamadityasalhotra-1@okicici", note = "Mantra%20Sangraha";
  const upi = (am) => `upi://pay?pa=${UPI}&amp;pn=${note}${am ? `&amp;am=${am}.00` : ""}&amp;cu=INR&amp;tn=${note}`;
  const qrFile = path.join(ASSETS, "support", "upi-qr.svg");
  const qr = fs.existsSync(qrFile) ? fs.readFileSync(qrFile, "utf8").replace(/ width="(\d+)" height="(\d+)"/, ' viewBox="0 0 $1 $2" role="img" aria-label="UPI QR code"').replace(/ class="segno"/, "") : "";
  const amt = [51, 101, 251, 501].map((a) => `<a class="btn amount" href="${upi(a)}" data-upi>${L(`₹${a}`, `₹${devNum(a)}`)}</a>`).join("");
  page({ path: "/support/", title: { en: "Support this work", hi: "इस कार्य में सहयोग" }, desc: "Mantra Sangraha is free and has no ads. Support it by UPI, or with your time: proof-reading texts, recordings, sharing.", body: `
<div class="wrap narrow">${crumbs([[null, { en: "Support", hi: "सहयोग" }]])}
<header class="page-head"><h1>${L("Support this work", "इस कार्य में सहयोग")}</h1>
<p>${L("Mantra Sangraha is free, has no ads and no paywall, and will stay that way. It is run by one person. Most of what goes into it is time: checking each text against printed editions, working out and testing the panchang, and answering corrections. If it has helped your practice, you can share that work.", "मन्त्र संग्रह निःशुल्क है, इसमें न विज्ञापन है न कोई शुल्क, और आगे भी नहीं होगा। इसे एक व्यक्ति चलाते हैं। इसमें सबसे अधिक समय लगता है: हर पाठ को छपे संस्करणों से मिलाना, पंचांग की गणना बनाना और जाँचना, और सुधारों का उत्तर देना। यदि इससे आपकी साधना में सहायता मिली है, तो आप इस कार्य में हाथ बँटा सकते हैं।")}</p></header>
<section class="sp-sec" aria-labelledby="sp-upi">
<h2 class="sec-title" id="sp-upi">${L("Give by UPI", "यूपीआई से सहयोग")}</h2>
<div class="sp-upi">
  <div class="sp-pay">
    <p class="sp-k">${L("On a phone, tap an amount: your UPI app opens with it filled in.", "फ़ोन पर कोई राशि चुनें: आपका यूपीआई ऐप वह राशि भरकर खुलेगा।")}</p>
    <div class="amounts">${amt}<a class="btn amount any" href="${upi(0)}" data-upi>${L("Any amount", "कोई भी राशि")}</a></div>
    <p class="sp-k">${L("On an iPhone or a computer, scan the code with any UPI app, or copy the ID.", "आईफ़ोन या कम्प्यूटर पर, किसी भी यूपीआई ऐप से कोड स्कैन करें, या आईडी कॉपी करें।")}</p>
    <p class="addr-row"><span class="addr" translate="no">${UPI}</span> <button type="button" class="btn ghost" data-copy="${UPI}">${L("Copy UPI ID", "यूपीआई आईडी कॉपी करें")}</button></p>
    <p class="addr-row"><span class="addr" translate="no">${UPI2}</span> <button type="button" class="btn ghost" data-copy="${UPI2}">${L("Copy UPI ID", "यूपीआई आईडी कॉपी करें")}</button></p>
    <p class="small muted">${L("Either ID works. Your UPI app will show the account holder’s name, Pratham Aditya Salhotra: check it before you pay. Nothing on the site changes for those who give; every page stays the same for everyone.", "दोनों में से कोई भी आईडी चलेगी। आपका यूपीआई ऐप खाताधारक का नाम दिखाएगा, प्रथम आदित्य सलहोत्रा: भुगतान से पहले जाँच लें। सहयोग देने से साइट पर कुछ नहीं बदलता; हर पृष्ठ सबके लिए एक जैसा रहता है।")}</p>
  </div>
  ${qr ? `<figure class="sp-qr"><div class="qr">${qr}</div><figcaption>${L("Scan with any UPI app", "किसी भी यूपीआई ऐप से स्कैन करें")}<br><a href="/assets/support/upi-qr.png" download="mantra-sangraha-upi.png">${L("Save the code as a picture", "कोड को चित्र के रूप में सहेजें")}</a></figcaption></figure>` : ""}
</div>
<p class="sp-thanks" data-upi-thanks hidden role="status">${L("Thank you. If you write to me, I will reply myself: <a href=\"mailto:prathamadityasalhotra@gmail.com?subject=Mantra%20Sangraha\">prathamadityasalhotra@gmail.com</a>.", "धन्यवाद। आप मुझे लिखें तो मैं स्वयं उत्तर दूँगा: <a href=\"mailto:prathamadityasalhotra@gmail.com?subject=Mantra%20Sangraha\">prathamadityasalhotra@gmail.com</a>।")}</p>
</section>
<section class="sp-sec" aria-labelledby="sp-seva">
<h2 class="sec-title" id="sp-seva">${L("Give your time", "समय देकर सेवा")}</h2>
<p>${L("Checking a text is seva: every corrected verse helps everyone who reads it after you.", "किसी पाठ की जाँच सेवा है: हर सुधरा हुआ श्लोक आपके बाद पढ़ने वाले हर व्यक्ति के काम आता है।")}</p>
<ul class="sp-list">
  <li><b>${L("Check a text", "पाठ जाँचें")}</b> ${L("against a printed edition you trust, and send what differs. Every text page ends with “A word wrong, a verse missing? Tell me”, which opens a mail with the page filled in.", "किसी विश्वसनीय छपे संस्करण से मिलाकर, जो अलग हो वह भेजें। हर पाठ के अन्त में “कोई शब्द गलत, कोई श्लोक छूटा? मुझे बताइए” है, जो पृष्ठ के विवरण के साथ ईमेल खोलता है।")}</li>
  <li><b>${L("Record a recitation", "पाठ रिकॉर्ड करें")}</b> ${L("of a text that has no recording yet, if you are free to share it.", "ऐसे पाठ का जिसकी अभी कोई रिकॉर्डिंग नहीं है, यदि आप उसे साझा कर सकते हैं।")}</li>
  <li><b>${L("Suggest a text", "पाठ सुझाएँ")}</b> ${L("that has a free source: Wikisource, or a printed edition old enough to be out of copyright.", "जिसका मुक्त स्रोत हो: विकिस्रोत, या कोई इतना पुराना छपा संस्करण जो कॉपीराइट से बाहर हो।")}</li>
  <li><b>${L("Share a page", "कोई पृष्ठ भेजें")}</b> ${L("with someone who prays every day.", "किसी ऐसे व्यक्ति को जो रोज़ पाठ करते हैं।")}</li>
</ul>
<p><a class="btn" href="mailto:prathamadityasalhotra@gmail.com?subject=Mantra%20Sangraha%3A%20seva">${L("Write to me", "मुझे लिखें")}</a></p>
</section>
<section class="sp-sec" aria-labelledby="sp-abroad">
<h2 class="sec-title" id="sp-abroad">${L("From outside India", "भारत के बाहर से")}</h2>
<p>${L("If your Indian bank account gives you UPI abroad (many NRE and NRO accounts do), the code above works from anywhere. There is no card or PayPal option yet; if you would like one, write to me.", "यदि आपके भारतीय बैंक खाते से विदेश में भी यूपीआई चलता है (कई एनआरई और एनआरओ खातों में चलता है), तो ऊपर का कोड कहीं से भी काम करेगा। कार्ड या पेपाल से देने का विकल्प अभी नहीं है; चाहिए तो मुझे लिखें।")}</p>
</section>
</div>` });
}
page({ path: "/404.html", title: { en: "Page not found", hi: "पृष्ठ नहीं मिला" }, body: `<div class="wrap narrow">${crumbs([[null, { en: "Page not found", hi: "पृष्ठ नहीं मिला" }]])}
<header class="page-head"><h1>${L("Page not found", "पृष्ठ नहीं मिला")}</h1><p>${L("This address has no page. It may have moved.", "इस पते पर कोई पृष्ठ नहीं है। हो सकता है वह कहीं और चला गया हो।")}</p></header>
<p class="center"><a class="btn" href="/">${L("Today", "आज")}</a> <a class="btn" href="/prayers/">${L("Prayers", "पाठ")}</a> <a class="btn" href="/search/">${L("Search", "खोजें")}</a></p>
<p class="center small muted">${L("If a link on this site brought you here, tell me where it was and I will fix it.", "यदि इस साइट की किसी कड़ी से आप यहाँ पहुँचे हैं तो बताइए वह कहाँ थी, मैं उसे ठीक करूँगा।")} <a href="mailto:prathamadityasalhotra@gmail.com?subject=Broken%20link%20on%20Mantra%20Sangraha">${L("Write to me", "मुझे लिखें")}</a></p></div>` });

/* ---------------- page modules ----------------
   Each pages/*.mjs exports default function (H) { ... } and makes its pages with H.page(...). H holds the shared helpers and data.
   Modules own their own CSS (assets/css/<name>.css, appended to style.css) and scripts (assets/<name>.js, copied automatically). */
// the sources directory (pages/sources.mjs): read at build time, never copied into public/
const SOURCES = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "sources_catalog.json"), "utf8"));
const H = { crSrc, crCheck, creditBlock, page, L, Lo, Ln, Lp, devNum, hiDigits, esc, nl, crumbs, csec, orn, url, itemUrl, guideHref, itemTitle, itemKind, SITE, ICON, LOTUS, VERSION, SOURCES,
  GODS, GOD_PROFILES, GOD_IMG, gpic, gcredit, godChip, TEXT, MANTRA, ALL, MANTRAS, TEXTS, KINDS, TEXT_KINDS, FESTIVALS, MONTHLY, BOOKS, WEEK, VIDHI,
  GITA_TEXT, GITA_META, INDEX, PAGES, W, translit, textCard, mantraCard, versesHTML, readerTools, readerEnd, ytBlock, ROOT, OUT, ASSETS, fs, path };
if (fs.existsSync(path.join(ROOT, "pages")))
  for (const f of fs.readdirSync(path.join(ROOT, "pages")).filter((f) => f.endsWith(".mjs")).sort()) await (await import(path.join(ROOT, "pages", f))).default(H);

/* ---------------- assets ---------------- */
{ const CSS = path.join(ASSETS, "css"), extra = fs.existsSync(CSS) ? fs.readdirSync(CSS).filter((f) => f.endsWith(".css")).sort() : [];
  fs.writeFileSync(path.join(OUT, "assets", "style.css"), minCSS(fs.readFileSync(path.join(ASSETS, "style.css"), "utf8")));
  fs.mkdirSync(path.join(OUT, "assets", "css"), { recursive: true });
  for (const f of extra) fs.writeFileSync(path.join(OUT, "assets", "css", f), minCSS(fs.readFileSync(path.join(CSS, f), "utf8")));
  fs.writeFileSync(path.join(OUT, "assets", "menu.json"), JSON.stringify(GROUPS.map((g) => ({ t: g.t, items: g.items.map(([h, o]) => [h, o]) })))); }
for (const f of fs.readdirSync(ASSETS).filter((f) => f.endsWith(".js") && f !== "sw.js")) fs.copyFileSync(path.join(ASSETS, f), path.join(OUT, "assets", f));
fs.copyFileSync(path.join(ASSETS, "app.js"), path.join(OUT, "assets", "app.js"));
{ const p = path.join(OUT, "assets", "app.js"); fs.writeFileSync(p, `window.GUIDES=${JSON.stringify(GUIDES)};\n` + fs.readFileSync(p, "utf8")); }
for (const f of ["panchang.js", "panchang-ui.js", "kundli.js", "kundli-common.js", "kundli-text.js", "kundli-ui.js", "kundli-match.js", "account.js"]) fs.copyFileSync(path.join(ASSETS, f), path.join(OUT, "assets", f));
fs.mkdirSync(path.join(OUT, "assets", "vendor"), { recursive: true });
fs.cpSync(path.join(ASSETS, "fonts"), path.join(OUT, "assets", "fonts"), { recursive: true });
if (fs.existsSync(path.join(ASSETS, "gods"))) fs.cpSync(path.join(ASSETS, "gods"), path.join(OUT, "assets", "gods"), { recursive: true });
// the kaal-chakra behind the home masthead, fetched by app.js after first paint
fs.writeFileSync(path.join(OUT, "assets", "chakra.svg"), chakraSVG());
// the line yantra behind the title bands and the Shanti mantra (tools/ornaments/yantra.mjs)
if (fs.existsSync(path.join(ASSETS, "yantra.svg"))) fs.copyFileSync(path.join(ASSETS, "yantra.svg"), path.join(OUT, "assets", "yantra.svg"));
if (fs.existsSync(path.join(ASSETS, "orn"))) fs.cpSync(path.join(ASSETS, "orn"), path.join(OUT, "assets", "orn"), { recursive: true });
// pictures of the people of the two epics (tools/people/images.py)
if (fs.existsSync(path.join(ASSETS, "people"))) fs.cpSync(path.join(ASSETS, "people"), path.join(OUT, "assets", "people"), { recursive: true });
if (fs.existsSync(path.join(ASSETS, "support"))) fs.cpSync(path.join(ASSETS, "support"), path.join(OUT, "assets", "support"), { recursive: true });
if (fs.existsSync(path.join(ASSETS, "share"))) fs.cpSync(path.join(ASSETS, "share"), path.join(OUT, "assets", "share"), { recursive: true, filter: (f) => !f.endsWith(".json") });
// Cloudflare static-asset headers: fonts, deity pictures and icons are cached by the browser for 30 days, so a repeat visit
// on a slow connection does not ask for them again (CSS and JS carry ?VERSION and stay revalidated)
fs.writeFileSync(path.join(OUT, "_headers"), ["/assets/fonts/*", "/assets/gods/*", "/assets/people/*", "/assets/share/*", "/icons/*"].map((x) => `${x}\n  Cache-Control: public, max-age=2592000\n`).join("") + "/assets/support/*\n  Cache-Control: public, max-age=86400\n/assets/orn/*\n  Cache-Control: public, max-age=86400\n");
if (fs.existsSync(AUDIO)) fs.cpSync(AUDIO, path.join(OUT, "audio"), { recursive: true });
fs.copyFileSync(path.join(ASSETS, "gita-audio.js"), path.join(OUT, "assets", "gita-audio.js"));
fs.copyFileSync(path.join(ASSETS, "vendor", "astronomy.min.js"), path.join(OUT, "assets", "vendor", "astronomy.min.js"));
// the search index is split: search.json has the metadata (loaded on the first keystroke, also by /saved/),
// search-text.json has the heavy full text (x), fetched in the background by /search/ only
fs.writeFileSync(path.join(OUT, "assets", "search.json"), JSON.stringify(INDEX.map((r) => { const p = KNOWN.findIndex((id) => itemUrl(id) === r.u); return { u: r.u, k: r.k, g: r.g, en: r.en, hi: r.hi, ...(p >= 0 ? { p: p + 1 } : {}) }; })));   // p: how widely recited (KNOWN), for the suggestions
fs.writeFileSync(path.join(OUT, "assets", "search-text.json"), JSON.stringify(INDEX.map((r) => r.x || "")));
// every Gita verse, for line-level search, with what a citation needs: verse key, chapter and verse
// numbers, the source URL (/gita/<chapter>/#v<verse>) and the English meaning (src/gita-en.js).
// The text id, the parva and the licences are the same for all 700, so they sit once in meta:
// "Mahabharata, Bhishma Parva" is the site's own line on /gita/, and the Sanskrit is Sanskrit
// Wikisource (public domain) as the chapter pages say; the Hindi meaning (shown on those pages) is
// Tilak's Gita Rahasya, Hindi tr. Madhavrao Sapre, public domain (src/gita-hi.js).
fs.writeFileSync(path.join(OUT, "assets", "gita-verses.json"), JSON.stringify({
  meta: {
    id: "gita",
    part: { en: "Mahabharata, Bhishma Parva", hi: "महाभारत, भीष्म पर्व" },
    sa: { name: "Sanskrit Wikisource", lic: { en: "public domain", hi: "सार्वजनिक" } },
    ...(GITA_HI_SRC ? { hi: { name: { en: "Tilak, Gita Rahasya (Hindi tr. Madhavrao Sapre)", hi: "तिलक, गीतारहस्य (हिन्दी अनुवाद माधवराव सप्रे)" }, lic: { en: "public domain", hi: "सार्वजनिक" }, url: GITA_HI_SRC.url } } : {}),
    ...(GITA_EN_SRC ? { en: { name: { en: "Swami Swarupananda, 1909", hi: "स्वामी स्वरूपानन्द, १९०९" }, lic: { en: "public domain", hi: "सार्वजनिक" }, url: GITA_EN_SRC.url } } : {})
  },
  v: GITA_TEXT.flatMap((c) => c.v.map((v, i) => {
    const n = i + 1, sa = v.x.replace(/॥\s*[०-९0-9.\-–]*\s*॥?/g, "").replace(/\s+/g, " ").trim();
    const famous = GITA_FAMOUS.find(([fc, fn]) => fc === c.n && fn === n), en = GITA_EN && typeof GITA_EN[c.n - 1][i] === "string" ? GITA_EN[c.n - 1][i] : "";
    // m: the English meaning, f: the plain-language line of a famous verse; both are searched
    return { k: `${c.n}.${n}`, c: c.n, n, u: `/gita/${c.n}/#v${n}`, sa, rom: translit(sa, "sa"), ...(en ? { m: en } : {}), ...(famous ? { f: famous[2].en } : {}) };
  }))
}));
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nDisallow: /api/\nDisallow: /stats\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.filter((x) => !x.startsWith("/404") && !x.startsWith("/account") && !x.startsWith("/offline")).map((x) => `<url><loc>${SITE}${x}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, "sw.js"), fs.readFileSync(path.join(ASSETS, "sw.js"), "utf8").replace("__VERSION__", VERSION));
console.log(`built ${PAGES.length} pages, ${INDEX.length} index entries, version ${VERSION}`);

/* ---------------- kundli and account pages ---------------- */
function KUNDLI_PAGES() {
  const KW = {}; vm.runInContext(fs.readFileSync(path.join(ASSETS, "kundli.js"), "utf8"), vm.createContext({ window: KW, Intl }), { filename: "kundli.js" });
  const K = KW.Kundli;
  const KYONI = JSON.parse(fs.readFileSync(path.join(ASSETS, "kundli.js"), "utf8").match(/const YONI = (\[[^\]]+\])/)[1]);
  const opt = (v, en, hi, sel) => `<option value="${v}" data-en="${esc(en)}" data-hi="${esc(hi)}"${sel ? " selected" : ""}>${esc(en)}</option>`;
  const field = (labEn, labHi, input, cls = "") => `<label class="kf ${cls}"><span>${L(labEn, labHi)}</span>${input}</label>`;
  const ph = (en, hi) => `data-ph-en="${esc(en)}" data-ph-hi="${esc(hi)}" placeholder="${esc(en)}"`;
  const KBASE = ["/assets/vendor/astronomy.min.js", "/assets/kundli.js", "/assets/kundli-common.js"];
  const KSCRIPTS = KBASE.concat("/assets/kundli-text.js", "/assets/kundli-today.js", "/assets/kundli-day.js", "/assets/kundli-life.js", "/assets/kundli-ui.js");
  // the birth-details fields, shared by the kundli and matching forms
  const birthFields = (afterTime = "") => `
  ${field("Name", "नाम", `<input type="text" name="name" maxlength="60" ${ph("Optional", "वैकल्पिक")}>`)}
  <div class="krow">${field("Date of birth", "जन्म तिथि", `<input name="date" type="date" min="1800-01-01" max="2100-12-31" required>`)}${field("Time of birth", "जन्म समय", `<input name="time" type="time" required>`)}</div>${afterTime}
  ${field("Place of birth", "जन्म स्थान", `<input type="text" name="place" maxlength="120" ${ph("Type a city, town or village", "नगर, कस्बा या गाँव लिखें")}>`, "kplace")}<div class="kplaces" data-kplaces hidden></div>
  <p class="kgeo" data-kgeo></p>
  <details class="kmore"><summary>${L("More options", "और विकल्प")}</summary>
    <div class="krow">${field("Latitude", "अक्षांश", `<input type="text" name="lat" inputmode="decimal" ${ph("31.6340 (north +)", "३१.६३४० (उत्तर +)")}>`)}${field("Longitude", "देशान्तर", `<input type="text" name="lon" inputmode="decimal" ${ph("74.8723 (east +)", "७४.८७२३ (पूर्व +)")}>`)}</div>
    <div class="krow">${field("Time zone", "समय-क्षेत्र", `<input type="text" name="tz" ${ph("Asia/Kolkata", "एशिया/कोलकाता")}>`)}${field("UTC offset", "यूटीसी अन्तर", `<input type="text" name="off" ${ph("Automatic", "स्वतः")}>`)}</div>
    <p class="small muted">${L("Leave the offset empty to take it from the time zone. This includes India’s older clock times: local times before 1906 (Madras time +05:21) and war time +06:30 in 1942–45. Type it in, for example +05:30, only if you know the birth time was noted differently.", "अन्तर खाली छोड़ें तो वह समय-क्षेत्र से लिया जाएगा, भारत के पुराने समय सहित: १९०६ से पहले के स्थानीय समय (मद्रास समय +०५:२१) और १९४२–४५ का युद्ध-समय +०६:३०। केवल तभी लिखें (जैसे +05:30) जब पता हो कि जन्म-समय किसी और घड़ी से लिखा गया था।")}</p>
    ${field("Rahu and Ketu", "राहु-केतु", `<select name="node">${opt("mean", "Mean node", "मध्यम पात", true)}${opt("true", "True node", "स्पष्ट पात")}</select>`)}
  </details>`;

  page({ path: "/kundli/", title: { en: "Kundli", hi: "कुण्डली" }, active: "/kundli/", scripts: KSCRIPTS, bodyClass: "kundli-page",
    desc: "Make a Vedic birth chart (kundli): Lagna, Navamsa and all sixteen divisional charts, planets, houses, Vimshottari dasha and yogas, calculated by the rules of Brihat Parashara Hora Shastra.",
    body: `
<div class="wrap">${crumbs([[null, { en: "Kundli", hi: "कुण्डली" }]])}
<header class="page-head noprint"><h1>${L("Kundli", "जन्म कुण्डली")}</h1>
<p>${L("Enter the date, time and place of birth. The chart is worked out in your browser with the sidereal zodiac (Lahiri ayanamsa), following the rules of Brihat Parashara Hora Shastra. <a href=\"/kundli/method/\">How it is calculated</a>. To compare two kundlis for marriage, use <a href=\"/kundli/match/\">kundli matching</a>. For where the grahas are today, see <a href=\"/akash/\">the sky now</a>.", "जन्म की तिथि, समय और स्थान भरें। कुण्डली आपके ब्राउज़र में निरयण राशिचक्र (लाहिड़ी अयनांश) से, बृहत्पाराशरहोराशास्त्र के नियमों के अनुसार बनती है। <a href=\"/kundli/method/\">गणना कैसे होती है</a>। विवाह के लिए दो कुण्डलियाँ मिलाने के लिए <a href=\"/kundli/match/\">कुण्डली मिलान</a> देखें। आज ग्रह कहाँ हैं, इसके लिए <a href=\"/akash/\">आकाश</a> देखें।")}</p></header>
<div class="kgrid noprint" data-kundli>
<form id="kform" class="kform" autocomplete="off" novalidate>${birthFields(field("If the exact time is not known", "सही समय पता न हो तो", `<select name="tu">${[["", "I know the time", "समय पता है", true], ["day", "Not known at all", "बिलकुल पता नहीं"], ["n", "Night, 12 am to 4 am", "रात, १२ से ४ बजे"], ["e", "Early morning, 4 to 8 am", "भोर, ४ से ८ बजे"], ["m", "Morning, 8 am to 12 noon", "सुबह, ८ से १२ बजे"], ["a", "Afternoon, 12 to 4 pm", "दोपहर, १२ से ४ बजे"], ["v", "Evening, 4 to 8 pm", "शाम, ४ से ८ बजे"], ["r", "Night, 8 pm to 12 am", "रात, ८ से १२ बजे"]].map((o) => opt(...o)).join("")}</select>`))}
  <div class="kbtns"><button type="submit" class="btn primary">${L("Make kundli", "कुण्डली बनाएँ")}</button><button type="reset" class="btn ghost">${L("Clear", "साफ़ करें")}</button></div>
</form>
<div class="kside"><div class="ksavedwrap" data-ksaved></div>
<aside class="khow"><h2>${L("How it works", "कैसे बनती है")}</h2>
<ol><li>${L("Type the date and time of birth as exactly as you know them. A few minutes can change the Lagna.", "जन्म की तिथि और समय जितना ठीक पता हो, भरें। कुछ मिनट से भी लग्न बदल सकता है।")}</li>
<li>${L("Start typing the place and pick it from the list. Latitude, longitude and time zone fill in by themselves.", "स्थान लिखना शुरू करें और सूची से चुनें। अक्षांश, देशान्तर और समय-क्षेत्र अपने-आप भर जाते हैं।")}</li>
<li>${L("If the time is not known, say so under “If the exact time is not known”. The page then shows only what still holds, and says what it left out.", "समय पता न हो तो ‘सही समय पता न हो तो’ में चुनें। तब पृष्ठ वही दिखाता है जो फिर भी ठीक रहता है, और बताता है कि क्या छोड़ा गया।")}</li>
<li>${L("Press Make kundli. The chart is worked out in your browser. Birth details are kept only if you press Save: in this browser, or in your account if you are signed in.", "‘कुण्डली बनाएँ’ दबाएँ। गणना आपके ब्राउज़र में होती है। जन्म विवरण तभी रखे जाते हैं जब आप ‘सहेजें’ दबाएँ: इसी ब्राउज़र में, या साइन इन हों तो आपके खाते में।")}</li></ol>
<p class="khow-get"><b>${L("You get, in four parts:", "आपको मिलेगा, चार भागों में:")}</b> ${L("an overview in plain words; today’s Moon, tara and dasha for this kundli, with dates ahead for your calendar; the dasha periods and Sade Sati; and the full chart with every table.", "सरल शब्दों में सार; इस कुण्डली के लिए आज का चन्द्रमा, तारा और दशा, और कैलेंडर के लिए आगे की तिथियाँ; दशा के काल और साढ़ेसाती; और सारी तालिकाओं सहित पूरी कुण्डली।")}</p></aside></div>
</div>
<div id="kout" class="kout" hidden></div>
<noscript><p>${L("The kundli is calculated in the browser, so JavaScript must be on.", "कुण्डली ब्राउज़र में बनती है, इसलिए जावास्क्रिप्ट चालू होनी चाहिए।")}</p></noscript>
</div>` });

  // ---- matching page ----
  const side = (s, en, hi, sub) => `<form id="mform-${s}" class="kform mform" autocomplete="off" novalidate onsubmit="return false">
  <h2>${L(en, hi)} <small>${L(sub[0], sub[1])}</small></h2>
  <label class="kf"><span>${L("From saved kundlis", "सहेजी कुण्डलियों से")}</span><select data-mpick="${s}"><option value="">…</option></select></label>
  ${birthFields()}</form>`;
  page({ path: "/kundli/match/", title: { en: "Kundli matching", hi: "कुण्डली मिलान" }, active: "/kundli/", scripts: KBASE.concat("/assets/kundli-match.js"), bodyClass: "kundli-page",
    desc: "Kundli matching for marriage: Ashtakoota guna milan out of 36 with all eight kootas explained, Nadi and Bhakoot dosha with their exceptions, and Mangal dosha for both.",
    body: `
<div class="wrap">${crumbs([["/kundli/", { en: "Kundli", hi: "कुण्डली" }], [null, { en: "Matching", hi: "मिलान" }]])}
<header class="page-head noprint"><h1>${L("Kundli matching", "कुण्डली मिलान")}</h1>
<p>${L("Ashtakoota guna milan: eight comparisons of the two birth stars and Moon signs, worth 36 points (gunas) together. Enter both sets of birth details or choose saved kundlis. Everything is calculated in your browser. <a href=\"/kundli/method/#matching\">How matching works</a>.", "अष्टकूट गुण मिलान: दोनों जन्म-नक्षत्रों और राशियों की आठ तुलनाएँ, कुल ३६ गुण। दोनों के जन्म विवरण भरें या सहेजी कुण्डलियाँ चुनें। सारी गणना आपके ब्राउज़र में होती है। <a href=\"/kundli/method/#matching\">मिलान कैसे होता है</a>।")}</p></header>
<div class="noprint" data-match>
<div class="mgrid">${side("a", "Groom", "वर", ["(boy)", "(लड़का)"])}${side("b", "Bride", "कन्या", ["(girl)", "(लड़की)"])}</div>
<div class="kbtns mbtns"><button type="button" id="mgo" class="btn primary">${L("Match", "मिलान करें")}</button><button type="button" id="mswap" class="btn ghost">${L("Swap", "अदला-बदली")}</button><button type="button" id="mclear" class="btn ghost">${L("Clear", "साफ़ करें")}</button></div>
</div>
<div id="mout" class="kout" hidden></div>
<noscript><p>${L("Matching is calculated in the browser, so JavaScript must be on.", "मिलान ब्राउज़र में होता है, इसलिए जावास्क्रिप्ट चालू होनी चाहिए।")}</p></noscript>
</div>` });

  // ---- method page ----
  const now = new Date(); const T = (Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) / 864e5 + 2440587.5 - 2451545) / 36525;
  const ay = K.ayanamsa(T), ayD = Math.floor(ay), ayM = Math.floor((ay - ayD) * 60);
  const ayTxt = { en: `${ayD}°${String(ayM).padStart(2, "0")}′ in ${now.getUTCFullYear()}`, hi: `${devNum(now.getUTCFullYear())} में ${devNum(ayD)}°${devNum(String(ayM).padStart(2, "0"))}′` };
  const pn = (p) => L(K.PN[p][0], K.PN[p][1]);
  const sg = (s) => L(K.SIGNS[s][0], K.SIGNS[s][2]);
  const SEVEN = ["Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa"];
  const friendRows = SEVEN.map((p) => { const r = K.NAISARGIKA[p], g = (v) => SEVEN.filter((q) => r[q] === v).map(pn).join(", ") || "–";
    return `<tr><th scope="row">${pn(p)}</th><td>${g(1)}</td><td>${g(0)}</td><td>${g(-1)}</td></tr>`; }).join("");
  const EX = { Su: [0, 10], Mo: [1, 3], Ma: [9, 28], Me: [5, 15], Ju: [3, 5], Ve: [11, 27], Sa: [6, 20] };
  const MT = { Su: [4, 0, 20], Mo: [1, 3, 30], Ma: [0, 0, 12], Me: [5, 15, 20], Ju: [8, 0, 10], Ve: [6, 0, 15], Sa: [10, 0, 20] };
  const exRows = SEVEN.map((p) => `<tr><th scope="row">${pn(p)}</th><td>${sg(EX[p][0])} ${Ln(EX[p][1])}°</td><td>${sg((EX[p][0] + 6) % 12)} ${Ln(EX[p][1])}°</td><td>${sg(MT[p][0])} ${Ln(MT[p][1])}–${Ln(MT[p][2])}°</td></tr>`).join("");
  const VR = {
    1: ["The sign itself.", "स्वयं राशि।", "6.5"], 2: ["Odd signs: first half Sun (Leo), second half Moon (Cancer). Even signs the reverse.", "विषम राशि: पहला आधा सूर्य (सिंह), दूसरा चन्द्र (कर्क)। सम राशि में उलटा।", "6.5–6"],
    3: ["Thirds: the sign, the 5th from it, the 9th from it.", "तीन भाग: वही राशि, उससे पाँचवीं, नौवीं।", "6.7–8"], 4: ["Quarters: the sign and its kendras (4th, 7th, 10th).", "चार भाग: वही राशि और उसके केन्द्र (४, ७, १०)।", "6.9"],
    7: ["Odd signs counted from the sign, even signs from the 7th.", "विषम राशि उसी से, सम राशि सातवीं से।", "6.10"], 9: ["Movable signs from the sign itself, fixed from the 9th, dual from the 5th.", "चर राशि उसी से, स्थिर नौवीं से, द्विस्वभाव पाँचवीं से।", "6.12"],
    10: ["Odd signs from the sign, even from the 9th.", "विषम उसी से, सम नौवीं से।", "6.13"], 12: ["From the sign itself.", "उसी राशि से।", "6.15"],
    16: ["Movable from Aries, fixed from Leo, dual from Sagittarius.", "चर मेष से, स्थिर सिंह से, द्विस्वभाव धनु से।", "6.16"], 20: ["Movable from Aries, fixed from Sagittarius, dual from Leo.", "चर मेष से, स्थिर धनु से, द्विस्वभाव सिंह से।", "6.17"],
    24: ["Odd signs from Leo, even from Cancer.", "विषम सिंह से, सम कर्क से।", "6.22"], 27: ["From Aries, Cancer, Libra or Capricorn, by the element of the sign.", "राशि के तत्त्व के अनुसार मेष, कर्क, तुला या मकर से।", "6.26"],
    30: ["Unequal parts. Odd signs: Mars 5°, Saturn 5°, Jupiter 8°, Mercury 7°, Venus 5°. Even signs the reverse.", "असमान भाग। विषम: मंगल ५°, शनि ५°, गुरु ८°, बुध ७°, शुक्र ५°। सम में उलटा।", "6.27"],
    40: ["Odd signs from Aries, even from Libra.", "विषम मेष से, सम तुला से।", "6.29"], 45: ["Movable from Aries, fixed from Leo, dual from Sagittarius.", "चर मेष से, स्थिर सिंह से, द्विस्वभाव धनु से।", "6.31"],
    60: ["Twice the degrees in the sign, counted from the sign itself.", "राशि के अंशों का दुगना, उसी राशि से गिनें।", "6.33"] };
  const vRows = K.VARGAS.map((D) => `<tr><th scope="row">${L("D" + D, "डी" + devNum(D))}</th><td>${L(K.VARGA_NAMES[D][0], K.VARGA_NAMES[D][1])}</td><td>${L(VR[D][0], VR[D][1])}</td><td class="kn">${Ln(VR[D][2])}</td></tr>`).join("");
  const dRows = K.DASHA.map((p) => `<tr><th scope="row">${pn(p)}</th><td class="kn">${Ln(K.DASHA_YEARS[p])}</td><td>${[0, 1, 2].map((i) => L(K.NAKS[K.DASHA.indexOf(p) + 9 * i][0], K.NAKS[K.DASHA.indexOf(p) + 9 * i][1])).join(", ")}</td></tr>`).join("");
  const AVN = { Su: "Sun", Mo: "Moon", Ma: "Mars", Me: "Mercury", Ju: "Jupiter", Ve: "Venus", Sa: "Saturn" };
  const avRows = SEVEN.map((p) => `<tr><th scope="row">${pn(p)} <small class="kn">${Ln(K.AV[p].reduce((a, l) => a + l.length, 0))}</small></th>${K.AV_FROM.map((c, i) => `<td>${Ln(K.AV[p][i].join(", "))}</td>`).join("")}</tr>`).join("");
  const avHead = K.AV_FROM.map((c) => `<th scope="col">${c === "La" ? L("Lagna", "लग्न") : pn(c)}</th>`).join("");
  const YO = K.YONI_ORDER, yN = (y) => L(y[0].toUpperCase() + y.slice(1), K.YONI_HI[y]);
  const yoniHead = YO.map((y) => `<th scope="col">${yN(y)}</th>`).join("");
  const yoniRows = YO.map((y, i) => `<tr><th scope="row">${yN(y)}</th>${K.YONI_PTS[i].map((v) => `<td class="kn">${Ln(v)}</td>`).join("")}</tr>`).join("");
  const yoniStars = YO.map((y) => `<tr><th scope="row">${yN(y)}</th><td>${K.NAKS.map((n, i) => i).filter((i) => KYONI[i] === y).map((i) => L(K.NAKS[i][0], K.NAKS[i][1])).join(", ")}</td></tr>`).join("");
  const VSN = { quad: ["Chatushpada", "चतुष्पद"], human: ["Manava", "मानव"], water: ["Jalachara", "जलचर"], wild: ["Vanachara", "वनचर"], insect: ["Keeta", "कीट"] };
  const half = (v) => (v === 0.5 ? "½" : String(v));
  const grid = (order, names, pts) => `<div class="tscroll" tabindex="0"><table class="ktable"><thead><tr><th scope="col">${L("Groom ↓ Bride →", "वर ↓ कन्या →")}</th>${order.map((x) => `<th scope="col">${L(names[x][0], names[x][1])}</th>`).join("")}</tr></thead><tbody>${order.map((x, i) => `<tr><th scope="row">${L(names[x][0], names[x][1])}</th>${pts[i].map((v) => `<td class="kn">${Ln(half(v))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const GNN = { deva: ["Deva", "देव"], manushya: ["Manushya", "मनुष्य"], rakshasa: ["Rakshasa", "राक्षस"] };
  const maitriRows = SEVEN.map((p) => `<tr><th scope="row">${pn(p)}</th>${SEVEN.map((q) => { const v = p === q ? 5 : K.MAITRI[[K.NAISARGIKA[p][q], K.NAISARGIKA[q][p]].sort((x, y) => x - y).join(",")]; return `<td class="kn">${Ln(half(v))}</td>`; }).join("")}</tr>`).join("");
  const verse = (sa, refEn, refHi) => `<blockquote class="kverse"><p lang="sa">${sa}</p><cite>${L(refEn, refHi)}</cite></blockquote>`;
  page({ path: "/kundli/method/", title: { en: "How the kundli is calculated", hi: "कुण्डली की गणना" }, active: "/kundli/",
    desc: "The astronomy, ayanamsa and Brihat Parashara Hora Shastra rules behind the kundli on Mantra Sangraha, with the verses they come from.",
    body: `
<div class="wrap narrow">${crumbs([["/kundli/", { en: "Kundli", hi: "कुण्डली" }], [null, { en: "Method", hi: "गणना-विधि" }]])}
<header class="page-head"><h1>${L("How the kundli is calculated", "कुण्डली की गणना कैसे होती है")}</h1>
<p>${L("Two parts: the astronomy that places the planets, and the rules of Brihat Parashara Hora Shastra (BPHS) that turn those positions into a kundli. References are to chapter and verse of the Sanskrit text on Wikisource.", "दो भाग: ग्रहों की स्थिति निकालनेवाला गणित, और बृहत्पाराशरहोराशास्त्र के नियम जो उन स्थितियों से कुण्डली बनाते हैं। सन्दर्भ विकिस्रोत पर उपलब्ध संस्कृत पाठ के अध्याय और श्लोक के हैं।")}</p></header>
<div class="prose kmethod">
<h2>${L("1. Where the planets are", "१. ग्रह कहाँ हैं")}</h2>
<p>${L("Positions come from <a href=\"https://github.com/cosinekitty/astronomy\">Astronomy Engine</a> by Don Cross: the VSOP87 theory for the Sun and planets, the Moon from the Improved Lunar Ephemeris based on E. W. Brown’s theory, and IAU 2000B nutation. Positions are apparent (corrected for light-time and aberration), seen from the centre of the Earth.", "स्थितियाँ डॉन क्रॉस के <a href=\"https://github.com/cosinekitty/astronomy\">एस्ट्रोनॉमी इंजन</a> से आती हैं: सूर्य और ग्रहों के लिए VSOP87 सिद्धान्त, चन्द्र के लिए ई. डब्ल्यू. ब्राउन के सिद्धान्त पर आधारित इम्प्रूव्ड लूनर एफ़ेमेरिस, और आई.ए.यू. २०००बी अयन-चलन। स्थितियाँ दृश्य हैं (प्रकाश-काल और विपथन संशोधित), पृथ्वी के केन्द्र से देखी हुई।").replace("लिए VSOP87 सिद्धान्त", "लिए वीएसओपी-८७ सिद्धान्त").replace("और आई.ए.यू. २०००बी अयन-चलन", "और आईएयू २००० बी न्यूटेशन")}</p>
<p>${L("Before publishing, the results were compared with the Swiss Ephemeris, which most astrology software uses, on 120 random charts between 1850 and 2090. The largest differences: planets 12 arcseconds, Moon 47 arcseconds, Lagna 2 arcseconds, Rahu under 1 arcsecond (mean node) or 32 arcseconds (true node). A degree has 3,600 arcseconds, so none of these can move a planet into another sign or nakshatra except within a few seconds of a boundary.", "प्रकाशन से पहले परिणाम स्विस एफ़ेमेरिस (जिसे अधिकतर ज्योतिष सॉफ़्टवेयर प्रयोग करते हैं) से १८५० से २०९० के बीच की १२० यादृच्छिक कुण्डलियों पर मिलाए गए। सबसे बड़ा अन्तर: ग्रह १२ विकला, चन्द्र ४७ विकला, लग्न २ विकला, राहु १ विकला से कम (मध्यम) या ३२ विकला (स्पष्ट)। एक अंश में ३,६०० विकला होती हैं, इसलिए सीमा के बिलकुल पास की स्थिति को छोड़कर कोई ग्रह दूसरी राशि या नक्षत्र में नहीं जा सकता।")}</p>
<p>${L("Rahu is the Moon’s ascending node. The mean node uses the formula in Jean Meeus, <i>Astronomical Algorithms</i> (2nd ed., 1998), eq. 47.7. The true node is worked out from the Moon’s orbit at the moment of birth. Ketu is always opposite Rahu.", "राहु चन्द्र का आरोही पात है। मध्यम पात ज्याँ मीयस की <i>एस्ट्रोनॉमिकल एल्गोरिद्म्स</i> (द्वितीय संस्करण, १९९८) के सूत्र ४७.७ से है। स्पष्ट पात जन्म के क्षण की चन्द्र-कक्षा से निकाला जाता है। केतु सदा राहु के सामने रहता है।")}</p>
<h2>${L("2. The sidereal zodiac", "२. निरयण राशिचक्र")}</h2>
<p>${L(`BPHS 3.4–5 divides the circle into 27 nakshatras from Ashwini and 12 signs from Aries, fixed to the stars. Western astronomy measures from the equinox, which drifts back by about 50 arcseconds a year, so the difference (the ayanamsa) is subtracted. This page uses the Lahiri (Chitrapaksha) ayanamsa adopted by the Government of India’s Calendar Reform Committee in 1955: 23°15′00.66″ on 21 March 1956, carried forward by the general precession. It is about ${ayTxt.en}.`, `बृ.पा.हो. ३.४–५ में वृत्त को अश्विनी से २७ नक्षत्रों और मेष से १२ राशियों में बाँटा गया है, जो तारों से बँधी हैं। पाश्चात्य गणना वसन्त-सम्पात से होती है, जो हर वर्ष लगभग ५० विकला पीछे खिसकता है, इसलिए यह अन्तर (अयनांश) घटाया जाता है। यहाँ भारत सरकार की पंचांग सुधार समिति (१९५५) द्वारा अपनाया गया लाहिड़ी (चित्रापक्ष) अयनांश लिया गया है: २१ मार्च १९५६ को २३°१५′००.६६″, आगे अयन-गति से। यह ${ayTxt.hi} के आसपास है।`)}</p>
${verse("भचक्रस्य नगाश्व्यंशा अश्विन्यादिसमाह्वयाः॥<br>तद्द्वादशविभागास्तु तुल्या मेषादिसंज्ञकाः।", "BPHS 3.4–5", "बृ.पा.हो. ३.४–५")}
<h2>${L("3. Lagna and houses", "३. लग्न और भाव")}</h2>
<p>${L("The Lagna is the point of the zodiac rising on the eastern horizon at the place of birth, found from the local sidereal time, the latitude and the tilt of the Earth’s axis. Houses are whole signs: the Lagna’s sign is the 1st house, the next sign the 2nd, and so on, as BPHS reads the chart.", "लग्न जन्म-स्थान पर पूर्वी क्षितिज पर उदित होता राशिचक्र का बिन्दु है, जो स्थानीय नाक्षत्र समय, अक्षांश और पृथ्वी के अक्ष के झुकाव से निकलता है। भाव पूरी राशियाँ हैं: लग्न की राशि पहला भाव, अगली राशि दूसरा, इसी क्रम में, जैसे बृ.पा.हो. कुण्डली पढ़ता है।")}</p>
${verse("राशीनामुदयो लग्नं तद्वशादेव जन्मिनाम्।", "BPHS 3.6", "बृ.पा.हो. ३.६")}
<p>${L("The birth time is converted to universal time with the time-zone database, which knows India’s past clock changes. A birth time that is a few minutes off can change the Lagna if it is near the edge of a sign (the Lagna moves one degree in about four minutes), and changes the divisional charts much sooner.", "जन्म-समय को समय-क्षेत्र डेटाबेस से सार्वभौम समय में बदला जाता है, जिसमें भारत की घड़ी के पुराने परिवर्तन दर्ज हैं। लग्न राशि की सीमा के पास हो तो कुछ मिनट की चूक भी लग्न बदल सकती है (लग्न लगभग चार मिनट में एक अंश चलता है), और वर्ग कुण्डलियाँ इससे भी जल्दी बदलती हैं।")}</p>
<h2>${L("4. The sixteen divisional charts", "४. षोडश वर्ग")}</h2>
<p>${L("BPHS chapter 6 names sixteen vargas and how each sign is divided for them:", "बृ.पा.हो. अध्याय ६ में सोलह वर्ग और उनके लिए राशि-विभाजन बताया गया है:")}</p>
${verse("क्षेत्रं होरा च द्रेष्काणस्तुर्यांशः सप्तमांशकः।<br>नवांशो दशमांशश्च सूर्यांशः षोडशांशकः॥<br>विंशांशो वेदबाह्वंशो भांशस्त्रिंशांशकस्ततः।<br>खवेदांशोऽक्षवेदांशः षष्ट्यंशश्च ततः परम्॥", "BPHS 6.3–4", "बृ.पा.हो. ६.३–४")}
<div class="tscroll" tabindex="0"><table class="ktable"><thead><tr><th scope="col"><span class="vh">${L("Varga", "वर्ग")}</span></th><th scope="col">${L("Name", "नाम")}</th><th scope="col">${L("Rule", "नियम")}</th><th scope="col">${L("Verse", "श्लोक")}</th></tr></thead><tbody>${vRows}</tbody></table></div>
${verse("नवांशेशाश्चरे तस्मात्स्थिरे तन्नवमादितः।<br>उभये तत्पंचमादेरिति चिन्त्यं विचक्षणैः॥", "BPHS 6.12, the Navamsha", "बृ.पा.हो. ६.१२, नवांश")}
<p>${L("Each rule was coded as written and then checked against an independent formula where one exists (Navamsha, Dvadashamsha, Shashtyamsha) at every thousandth of a degree around the zodiac.", "हर नियम जैसा लिखा है वैसा कोड किया गया, और जहाँ स्वतन्त्र सूत्र उपलब्ध है (नवांश, द्वादशांश, षष्ट्यंश) वहाँ पूरे राशिचक्र में हर हज़ारवें अंश पर मिलाया गया।")}</p>
<h2>${L("5. Dignity and friendship", "५. उच्च-नीच और मैत्री")}</h2>
${verse("मेषो वृषो मृगः कन्या कर्को मीनस्तथा तुला।<br>सूर्यादीनां क्रमादेते कथिता उच्चराशयः॥", "BPHS 3.49", "बृ.पा.हो. ३.४९")}
<div class="tscroll" tabindex="0"><table class="ktable"><thead><tr><th scope="col"><span class="vh">${L("Graha", "ग्रह")}</span></th><th scope="col">${L("Exaltation", "उच्च")}</th><th scope="col">${L("Debilitation", "नीच")}</th><th scope="col">${L("Moolatrikona", "मूलत्रिकोण")}</th></tr></thead><tbody>${exRows}</tbody></table></div>
<p>${L("BPHS 3.55 gives a rule for natural friendship rather than a list: the lords of the 2nd, 4th, 5th, 8th, 9th and 12th from a planet’s moolatrikona sign, and the lord of its exaltation sign, are its friends; lords of the other signs are enemies; a planet that falls in both groups is neutral. The table below is computed from that rule, and matches the table found in almanacs.", "बृ.पा.हो. ३.५५ नैसर्गिक मैत्री की सूची नहीं, नियम देता है: ग्रह की मूलत्रिकोण राशि से दूसरे, चौथे, पाँचवें, आठवें, नौवें और बारहवें के स्वामी, और उच्च राशि का स्वामी, उसके मित्र; शेष राशियों के स्वामी शत्रु; जो दोनों में आए वह सम। नीचे की सारणी उसी नियम से गणना की गई है और पंचांगों की सारणी से मेल खाती है।")}</p>
${verse("त्रिकोणात्स्वात्सुखस्वान्त्यधीधर्मायुःस्वतुङ्गपाः।<br>सुहृदो रिपवश्चान्ये समाश्चोभयलक्षणाः॥", "BPHS 3.55", "बृ.पा.हो. ३.५५")}
<div class="tscroll" tabindex="0"><table class="ktable"><thead><tr><th scope="col"><span class="vh">${L("Graha", "ग्रह")}</span></th><th scope="col">${L("Friends", "मित्र")}</th><th scope="col">${L("Neutral", "सम")}</th><th scope="col">${L("Enemies", "शत्रु")}</th></tr></thead><tbody>${friendRows}</tbody></table></div>
<p>${L("Verses 3.56–57 add temporary friendship (planets in the 2nd, 3rd, 4th, 10th, 11th or 12th from each other) and combine the two into great friend, friend, neutral, enemy or great enemy. That combined relationship with the sign’s lord is what the Dignity column shows when a planet is not exalted, debilitated, in moolatrikona or in its own sign. Combustion uses the distances from the Sun found in most almanacs: Moon 12°, Mars 17°, Mercury 14° (12° when retrograde), Jupiter 11°, Venus 10° (8°), Saturn 15°.", "श्लोक ३.५६–५७ तात्कालिक मैत्री (एक-दूसरे से २, ३, ४, १०, ११ या १२वें भाव में स्थित ग्रह) जोड़ते हैं और दोनों को मिलाकर अधिमित्र, मित्र, सम, शत्रु या अधिशत्रु बनाते हैं। ग्रह उच्च, नीच, मूलत्रिकोण या स्वराशि में न हो तो ‘अवस्था’ स्तम्भ राशि-स्वामी से यही पंचधा मैत्री दिखाता है। अस्त होने के लिए सूर्य से वे दूरियाँ ली गई हैं जो अधिकतर पंचांगों में मिलती हैं: चन्द्र १२°, मंगल १७°, बुध १४° (वक्री १२°), गुरु ११°, शुक्र १०° (८°), शनि १५°।")}</p>
<h2>${L("6. Vimshottari dasha", "६. विंशोत्तरी दशा")}</h2>
${verse("कृत्तिकातः समारभ्य त्रिरावृत्य दशाधिपाः।<br>आचंकुरागुशबुकेशुपूर्वा विहगाः क्रमात्॥<br>…<br>दशासमाः क्रमादेषां षड् दशाऽश्वा गजेन्दवः।<br>नृपाला नवचन्द्राश्च नवचन्द्रा नगा नखाः॥", "BPHS 46.12, 46.15", "बृ.पा.हो. ४६.१२, ४६.१५")}
<p>${L("The nine lords rule the nakshatras in turn, three rounds from Krittika (or, counted from Ashwini, starting with Ketu). The first dasha is that of the lord of the Moon’s nakshatra; the part already passed at birth is in proportion to how far the Moon has gone through that nakshatra (46.16). Each dasha is divided into nine antardashas in the same order, starting with its own lord, each lasting dasha years × antardasha lord’s years ÷ 120 (51.1–2); pratyantardashas divide again the same way.", "नौ स्वामी क्रम से नक्षत्रों पर शासन करते हैं, कृत्तिका से तीन आवृत्तियाँ (अश्विनी से गिनें तो केतु से आरम्भ)। पहली दशा चन्द्र के नक्षत्र के स्वामी की होती है; जन्म के समय बीता भाग उतना ही है जितना चन्द्र उस नक्षत्र में चल चुका (४६.१६)। हर दशा उसी क्रम में, अपने स्वामी से आरम्भ करके, नौ अन्तर्दशाओं में बँटती है, प्रत्येक दशा-वर्ष × अन्तर्दशा-स्वामी के वर्ष ÷ १२० की (५१.१–२); प्रत्यन्तर्दशा फिर इसी प्रकार।")}</p>
<div class="tscroll" tabindex="0"><table class="ktable"><thead><tr><th scope="col">${L("Lord", "स्वामी")}</th><th scope="col">${L("Years", "वर्ष")}</th><th scope="col">${L("Nakshatras", "नक्षत्र")}</th></tr></thead><tbody>${dRows}</tbody></table></div>
<h2>${L("7. Yogas", "७. योग")}</h2>
<p>${L("Only yogas with a clear rule in BPHS are checked: the five Mahapurusha yogas (75.1–2), Gajakesari (36.3), Amala (36.5), Adhi (37.5), Sunapha, Anapha and Durudhara (37.7), Kemadruma (37.11–12), and Veshi, Voshi and Ubhayachari (38.1). For the Moon and Sun yogas only Mars, Mercury, Jupiter, Venus and Saturn are counted. The waning Moon, and Mercury in a sign with a malefic, are treated as malefic (BPHS 3).", "केवल वे योग जाँचे जाते हैं जिनका नियम बृ.पा.हो. में स्पष्ट है: पाँच महापुरुष योग (७५.१–२), गजकेसरी (३६.३), अमल (३६.५), अधि (३७.५), सुनफा, अनफा और दुरधरा (३७.७), केमद्रुम (३७.११–१२), और वेशि, वोशि व उभयचरी (३८.१)। चन्द्र और सूर्य के योगों में केवल मंगल, बुध, गुरु, शुक्र और शनि गिने जाते हैं। क्षीण चन्द्र, और पाप ग्रह के साथ बुध, पाप माने गए हैं (बृ.पा.हो. ३)।")}</p>
${verse("केन्द्रे देवगुरौ लग्नाच्चन्द्राद्वा शुभदृग्युते।<br>नीचास्तारिगृहैर्हीने योगोऽयं गजकेसरी॥", "BPHS 36.3", "बृ.पा.हो. ३६.३")}
<h2>${L("8. Panchang at birth", "८. जन्म का पंचांग")}</h2>
<p>${L("Tithi: each 12° the Moon gains on the Sun. Yoga: the sum of the Sun’s and Moon’s longitudes in parts of 13°20′. Karana: half a tithi. Vara: the weekday, which in the Hindu reckoning begins at sunrise, so a birth before sunrise belongs to the previous day.", "तिथि: चन्द्र सूर्य से हर १२° आगे बढ़े। योग: सूर्य और चन्द्र के भोगांशों का योग, १३°२०′ के भागों में। करण: आधी तिथि। वार: दिन, जो हिन्दू गणना में सूर्योदय से आरम्भ होता है, इसलिए सूर्योदय से पहले का जन्म पिछले दिन का माना जाता है।")}</p>
<h2>${L("9. Ashtakavarga", "९. अष्टकवर्ग")}</h2>
<p>${L("BPHS chapter 66 lists, for each of the seven planets, the houses counted from each of eight contributors (the seven planets and the Lagna) in which that contributor gives a benefic point. The planet’s own ashtakavarga is the count in each sign (0 to 8); the seven added together are the Sarvashtakavarga, 337 points in all. The text lists the malefic places first (66.16–42) and then the benefic ones (66.43–60); the table here was checked against both. BPHS calls the benefic points rekhas and the malefic ones bindus, but most almanacs now call the benefic points bindus, and the kundli page follows that usage.", "बृ.पा.हो. अध्याय ६६ सातों ग्रहों में से हर एक के लिए आठ दाताओं (सात ग्रह और लग्न) से गिने वे भाव बताता है जिनमें वह दाता शुभ अंक देता है। ग्रह का अपना अष्टकवर्ग हर राशि में इन अंकों की गिनती है (० से ८); सातों का योग सर्वाष्टकवर्ग है, कुल ३३७। ग्रन्थ पहले अशुभ स्थान (६६.१६–४२) और फिर शुभ स्थान (६६.४३–६०) देता है; यहाँ की सारणी दोनों से मिलाई गई है। बृ.पा.हो. शुभ अंकों को रेखा और अशुभ को बिन्दु कहता है, पर आज अधिकतर पंचांग शुभ अंकों को बिन्दु कहते हैं, और कुण्डली पृष्ठ यही प्रयोग करता है।")}</p>
<div class="tscroll" tabindex="0"><table class="ktable"><thead><tr><th scope="col">${L("Planet (total)", "ग्रह (योग)")}</th>${avHead}</tr></thead><tbody>${avRows}</tbody></table></div>
<p class="small muted">${L("Read across: in the Sun’s ashtakavarga, the Sun itself gives a point to the 1st, 2nd, 4th … houses from where it stands, the Moon to the 3rd, 6th, 10th and 11th from the Moon, and so on.", "पंक्ति पढ़ें: सूर्य के अष्टकवर्ग में सूर्य स्वयं अपने से पहले, दूसरे, चौथे … भाव को अंक देता है, चन्द्र अपने से तीसरे, छठे, दसवें और ग्यारहवें को, इसी प्रकार।")}</p>
<h2>${L("10. Transits and Sade Sati", "१०. गोचर और साढ़ेसाती")}</h2>
<p>${L("The transit table works out the planets’ positions for the chosen date with the same astronomy as the birth chart, and counts their houses from the Lagna and from the Moon sign, from which transits are traditionally read. Saturn’s movement is followed for a hundred years from birth; each change of sign is found to within a minute by halving the interval. Near a station Saturn moves very slowly, so a sign change then can shift by an hour or two between ephemerides; compared with the Swiss Ephemeris over 1950–2050 the largest difference was about two hours.", "गोचर सारणी चुनी गई तिथि के ग्रह उसी गणित से निकालती है जिससे जन्म कुण्डली, और उनके भाव लग्न से और चन्द्र राशि से गिनती है, जहाँ से गोचर परम्परा से देखा जाता है। शनि की गति जन्म से सौ वर्ष तक देखी जाती है; हर राशि-परिवर्तन अन्तराल को बार-बार आधा करके एक मिनट के भीतर निकाला जाता है। स्तम्भन के पास शनि बहुत धीमा चलता है, इसलिए तब राशि-परिवर्तन विभिन्न एफ़ेमेरिस में घण्टे-दो घण्टे आगे-पीछे हो सकता है; १९५०–२०५० में स्विस एफ़ेमेरिस से सबसे बड़ा अन्तर लगभग दो घण्टे रहा।")}</p>
<p>${L("Sade Sati (Saturn in the 12th, 1st and 2nd from the Moon sign) and dhaiya (Saturn in the 4th or 8th) are not in BPHS. They come from later practice and are shown because families ask about them.", "साढ़ेसाती (चन्द्र राशि से बारहवें, पहले और दूसरे में शनि) और ढैय्या (चौथे या आठवें में शनि) बृ.पा.हो. में नहीं हैं। ये बाद की परम्परा से हैं और इसलिए दिखाए गए हैं कि परिवार इनके बारे में पूछते हैं।")}</p>
<h2 id="matching">${L("11. Kundli matching (Ashtakoota)", "११. कुण्डली मिलान (अष्टकूट)")}</h2>
<p>${L("BPHS does not deal with marriage matching. The eight kootas are set out in the muhurta texts; this page follows <i>Muhurta Chintamani</i> of Daivajna Rama (1600), chapter 6 (vivaha prakarana), verses 21–35. Each koota is worth one more guna than the one before it, 36 in all:", "बृ.पा.हो. विवाह-मिलान का विषय नहीं लेता। आठ कूट मुहूर्त-ग्रन्थों में दिए गए हैं; यह पृष्ठ दैवज्ञ राम के <i>मुहूर्तचिन्तामणि</i> (१६००), अध्याय ६ (विवाह प्रकरण), श्लोक २१–३५ का अनुसरण करता है। हर कूट पिछले से एक गुण अधिक का है, कुल ३६:")}</p>
${verse("वर्णो वश्यं तथा तारा योनिश्च ग्रहमैत्रकम्।<br>गणमैत्रं भकूटं च नाडी चैते गुणाधिकाः॥", "Muhurta Chintamani 6.21", "मुहूर्तचिन्तामणि ६.२१")}
<p>${L("The text gives the rules but not the point values. The points below are those of the common North Indian tables. Almanacs differ in a few cells of the vashya, yoni and gana tables, so another almanac may give a total a point or two different.", "ग्रन्थ नियम देता है, अंक नहीं। नीचे के अंक प्रचलित उत्तर भारतीय सारणियों के हैं। वश्य, योनि और गण की सारणियों के कुछ खानों में पंचांगों में अन्तर है, इसलिए दूसरे पंचांग का कुल एक-दो गुण भिन्न हो सकता है।")}</p>
<ul>
<li>${L("<b>Varna (1).</b> Water signs Brahmin, fire Kshatriya, earth Vaishya, air Shudra. 1 if the groom’s varna is the same as or above the bride’s (6.22).", "<b>वर्ण (१)।</b> जल राशियाँ ब्राह्मण, अग्नि क्षत्रिय, पृथ्वी वैश्य, वायु शूद्र। वर का वर्ण कन्या के बराबर या ऊपर हो तो १ (६.२२)।")}</li>
<li>${L("<b>Vashya (2).</b> Chatushpada: Aries, Taurus, second half of Sagittarius, first half of Capricorn. Manava: Gemini, Virgo, Libra, first half of Sagittarius, Aquarius. Jalachara: Cancer, Pisces, second half of Capricorn. Vanachara: Leo. Keeta: Scorpio (6.23).", "<b>वश्य (२)।</b> चतुष्पद: मेष, वृषभ, धनु का उत्तरार्ध, मकर का पूर्वार्ध। मानव: मिथुन, कन्या, तुला, धनु का पूर्वार्ध, कुम्भ। जलचर: कर्क, मीन, मकर का उत्तरार्ध। वनचर: सिंह। कीट: वृश्चिक (६.२३)।")}</li>
</ul>
${grid(K.VASHYA_ORDER, VSN, K.VASHYA_PTS)}
<ul>
<li>${L("<b>Tara (3).</b> Count the nakshatras from the bride’s to the groom’s and from the groom’s to the bride’s, and divide each count by 9. A remainder of 3, 5 or 7 is bad (6.24). Each good direction gives 1½.", "<b>तारा (३)।</b> कन्या के नक्षत्र से वर के नक्षत्र तक, और वर से कन्या तक गिनें, और हर गिनती को ९ से भाग दें। शेष ३, ५ या ७ अशुभ (६.२४)। हर शुभ दिशा पर १½।")}</li>
<li>${L("<b>Yoni (4).</b> Each nakshatra has an animal (6.25–26); the same animal gives 4, natural enemies nothing.", "<b>योनि (४)।</b> हर नक्षत्र का एक पशु है (६.२५–२६); एक ही पशु पर ४, स्वाभाविक शत्रुओं पर शून्य।")}</li>
</ul>
<details class="kmore"><summary>${L("Yoni of each nakshatra, and the yoni table", "नक्षत्रों की योनि, और योनि सारणी")}</summary>
<div class="tscroll" tabindex="0"><table class="ktable"><tbody>${yoniStars}</tbody></table></div>
<div class="tscroll" tabindex="0"><table class="ktable"><thead><tr><th scope="col"><span class="vh">${L("Yoni", "योनि")}</span></th>${yoniHead}</tr></thead><tbody>${yoniRows}</tbody></table></div></details>
<ul>
<li>${L("<b>Graha maitri (5).</b> The natural friendship of the two Moon-sign lords (6.27–28, the same as BPHS 3.55): both friends 5, friend and neutral 4, both neutral 3, friend and enemy 1, neutral and enemy ½, both enemies 0.", "<b>ग्रह मैत्री (५)।</b> दोनों राशि-स्वामियों की नैसर्गिक मैत्री (६.२७–२८, बृ.पा.हो. ३.५५ के समान): दोनों मित्र ५, मित्र और सम ४, दोनों सम ३, मित्र और शत्रु १, सम और शत्रु ½, दोनों शत्रु ०।")}</li>
</ul>
<div class="tscroll" tabindex="0"><table class="ktable"><thead><tr><th scope="col"><span class="vh">${L("Graha", "ग्रह")}</span></th>${SEVEN.map((q) => `<th scope="col">${pn(q)}</th>`).join("")}</tr></thead><tbody>${maitriRows}</tbody></table></div>
<ul>
<li>${L("<b>Gana (6).</b> Deva, Manushya or Rakshasa by nakshatra (6.29). The text says the same gana is best, Deva with Manushya middling, Rakshasa with Deva hostile and Rakshasa with Manushya the worst (6.30).", "<b>गण (६)।</b> नक्षत्र से देव, मनुष्य या राक्षस (६.२९)। ग्रन्थ कहता है कि एक ही गण सर्वोत्तम, देव-मनुष्य मध्यम, राक्षस-देव में वैर और राक्षस-मनुष्य सबसे बुरा (६.३०)।")}</li>
</ul>
${grid(K.GANA_ORDER, GNN, K.GANA_PTS)}
<ul>
<li>${L("<b>Bhakoot (7).</b> Count from one Moon sign to the other and back. 6/8 is called death, 5/9 loss of children, 2/12 poverty; every other pair gives 7 (6.31).", "<b>भकूट (७)।</b> एक राशि से दूसरी तक और वापस गिनें। ६/८ को मृत्यु, ५/९ को सन्तान-हानि, २/१२ को निर्धनता कहा गया है; अन्य हर जोड़ी पर ७ (६.३१)।")}</li>
<li>${L("<b>Nadi (8).</b> Adi, Madhya and Antya nadi by nakshatra; the same nadi for both gives nothing (6.34).", "<b>नाड़ी (८)।</b> नक्षत्र से आदि, मध्य और अन्त्य नाड़ी; दोनों की एक ही नाड़ी पर शून्य (६.३४)।")}</li>
</ul>
${verse("मृत्युः षडष्टके ज्ञेयोऽपत्यहानिर्नवात्मजे।<br>द्विर्द्वादशे निर्धनत्वं द्वयोरन्यत्र सौख्यकृत्॥", "Muhurta Chintamani 6.31, Bhakoot", "मुहूर्तचिन्तामणि ६.३१, भकूट")}
<h3>${L("Exceptions", "अपवाद")}</h3>
<p>${L("The page reports a dosha and, separately, any of these exceptions that apply; it does not change the points:", "पृष्ठ दोष बताता है और अलग से इनमें से जो अपवाद लागू हो; अंक नहीं बदलता:")}</p>
<ul>
<li>${L("A bad bhakoot is allowed when one planet rules both Moon signs or the two lords are friends, provided the nadi is not the same and the nakshatras differ; the friendship of the navamsha lords is also accepted (6.32).", "दुष्ट भकूट तब स्वीकार्य है जब दोनों राशियों का स्वामी एक हो या दोनों स्वामी मित्र हों, यदि नाड़ी एक न हो और नक्षत्र भिन्न हों; नवांश-स्वामियों की मैत्री भी मान्य है (६.३२)।")}</li>
<li>${L("Friendship of the Moon-sign lords, or of the navamsha lords, removes gana dosha (6.33).", "राशि-स्वामियों की, या नवांश-स्वामियों की, मैत्री गण दोष हटाती है (६.३३)।")}</li>
<li>${L("Same Moon sign but different nakshatras, or the same nakshatra in different signs: no nadi or gana dosha. The same nakshatra in different padas is auspicious (6.35).", "एक राशि पर भिन्न नक्षत्र, या एक नक्षत्र पर भिन्न राशि: नाड़ी या गण दोष नहीं। एक नक्षत्र में भिन्न चरण शुभ (६.३५)।")}</li>
</ul>
${verse("राश्यैक्ये चेद्भिन्नमृक्षं द्वयोः स्यान्नक्षत्रैक्ये राशियुग्मं तथैव।<br>नाडीदोषो नो गणानां च दोषो नक्षत्रैक्ये पादभेदे शुभं स्यात्॥", "Muhurta Chintamani 6.35", "मुहूर्तचिन्तामणि ६.३५")}
<p>${L("The rule that 18 of 36 is the minimum, and the bands above it, are later practice and vary between almanacs; some treat an uncancelled nadi dosha as decisive whatever the total. Mangal dosha is also later practice. Matching uses only the Moon of each chart, so astrologers look further: the 7th house and its lord, Venus, and the dashas both will run.", "३६ में से १८ न्यूनतम का नियम, और उसके ऊपर की श्रेणियाँ, बाद की परम्परा हैं और पंचांगों में भिन्न हैं; कुछ लोग अपवाद न लगने पर नाड़ी दोष को कुल गुणों की परवाह किए बिना निर्णायक मानते हैं। मंगल दोष भी बाद की परम्परा है। मिलान केवल दोनों कुण्डलियों के चन्द्र को देखता है, इसलिए ज्योतिषी आगे भी देखते हैं: सातवाँ भाव और उसका स्वामी, शुक्र, और दोनों की आनेवाली दशाएँ।")}</p>
<p><a class="linkbtn" href="/kundli/match/">${L("Match two kundlis", "दो कुण्डलियाँ मिलाएँ")}</a></p>
<h2 id="summary">${L("12. The summary", "१२. सार")}</h2>
<p>${L("The summary at the top of a kundli has two parts. The first is read straight off the chart: Lagna, Moon sign, birth star, the running dasha, planets in exaltation, own sign or fall, the yogas found, the houses with the most and fewest ashtakavarga bindus (house topics from BPHS chapter 11), and the Sade Sati position.", "कुण्डली के ऊपर का सार दो भागों में है। पहला सीधे कुण्डली से: लग्न, राशि, जन्म नक्षत्र, चल रही दशा, उच्च, स्वराशि या नीच के ग्रह, बने हुए योग, सबसे अधिक और सबसे कम अष्टकवर्ग बिन्दुवाले भाव (भावों के विषय बृ.पा.हो. अध्याय ११ से), और साढ़ेसाती की स्थिति।")}</p>
<p>${L("The second gives what three classical passages say about this chart: Brihat Jataka chapter 16 on the Moon’s nakshatra, chapter 17 on the Moon’s sign, and BPHS chapter 24, verses 1–12, on the house the Lagna lord occupies. Verses 24.6 and 24.12 apply only under a condition (malefics joined, or no benefic aspect), which the page checks and states; for 24.7 the page gives the line for a benefic Lagna lord, and for a malefic one says that the line, which is about another person, is left out. Benefic and malefic follow BPHS 3.11: the Sun, Mars, Saturn, Rahu, Ketu and the waning Moon are malefic, and so is Mercury when joined with one of them. The descriptions are paraphrased in plain, gender-neutral words from the translations below, checked against each other; a few remarks about other people’s spouses are left out.", "दूसरा भाग बताता है कि तीन शास्त्रीय प्रसंग इस कुण्डली के बारे में क्या कहते हैं: बृहज्जातक अध्याय १६ चन्द्र के नक्षत्र पर, अध्याय १७ चन्द्र की राशि पर, और बृ.पा.हो. अध्याय २४, श्लोक १–१२, लग्नेश जिस भाव में हो उस पर। श्लोक २४.६ और २४.१२ एक शर्त (पापग्रहों की युति, या शुभ दृष्टि का अभाव) पर लागू होते हैं, जिसे यह पृष्ठ जाँचकर बताता है; २४.७ में लग्नेश शुभग्रह हो तो उसका फल दिया जाता है, और पापग्रह हो तो बताया जाता है कि वह पंक्ति, जो दूसरे व्यक्ति के बारे में है, छोड़ दी गई है। शुभ और पाप बृ.पा.हो. ३.११ के अनुसार: सूर्य, मंगल, शनि, राहु, केतु और क्षीण चन्द्र पाप हैं, और इनमें से किसी के साथ बैठा बुध भी। वर्णन नीचे दिए अनुवादों से, आपस में मिलाकर, सरल शब्दों में दिए गए हैं; दूसरों के जीवनसाथी सम्बन्धी कुछ बातें छोड़ दी गई हैं।")}</p>
<p>${L("Varahamihira himself warns that these results hold fully only when the Moon, its sign and that sign’s lord are strong (Brihat Jataka 17.13). Read them as what the text says about one factor, not as a verdict on a person.", "वराहमिहिर स्वयं कहते हैं कि ये फल पूरे तभी मिलते हैं जब चन्द्रमा, उसकी राशि और राशि-स्वामी बलवान हों (बृहज्जातक १७.१३)। इन्हें एक कारक के बारे में ग्रन्थ का कथन समझें, किसी व्यक्ति पर निर्णय नहीं।")}</p>
<h3 id="upaya">${L("Upayas on the kundli page", "कुण्डली पृष्ठ पर उपाय")}</h3>
<p>${L("In the Today tab, the kundli page lists upayas only for periods running now: the running dasha, a running Sade Sati or dhaiya, and Mangal dosha when its rule is met. Each item is tagged <b>In the text</b>, <b>Commentary</b>, <b>Popular tradition</b> or <b>No remedy found</b>, with the same test as on the kundli matching page. The text items are the ones already source-checked for matching: BPHS chapter 84 on graha shanti (image of the planet, its mantra, havan and feeding Brahmins), BPHS 80.47–49 and Muhurta Chintamani 6.7 for the Mangal yoga. For the running dasha lord specifically, and for Sade Sati readings such as the Hanuman Chalisa, no classical prescription was found in the texts checked for this site, so they are tagged popular tradition or no remedy found, never presented as a textual remedy. Nothing on the page predicts results from a dasha.", "‘आज’ भाग में कुण्डली पृष्ठ अभी चल रही अवधियों के लिए ही उपाय देता है: चल रही दशा, चलती साढ़ेसाती या ढैय्या, और मंगल दोष का नियम लागू हो तो वह। हर बिन्दु पर <b>मूल पाठ में</b>, <b>टीका में</b>, <b>लोक-परम्परा</b> या <b>कोई उपाय नहीं मिला</b> का टैग है, वही कसौटी जो कुण्डली मिलान पृष्ठ पर है। पाठ वाले बिन्दु वही हैं जो मिलान के लिए पहले से स्रोत-जाँचे हैं: ग्रह-शान्ति पर बृ.पा.हो. अध्याय ८४ (ग्रह की प्रतिमा, उसका मन्त्र, हवन और ब्राह्मण-भोजन), मंगल योग के लिए बृ.पा.हो. ८०.४७–४९ और मुहूर्तचिन्तामणि ६.७। चल रही दशा के स्वामी के लिए विशेष उपाय, और साढ़ेसाती में हनुमान चालीसा जैसे पाठ, इस साइट के लिए देखे गए ग्रन्थों में नहीं मिले, इसलिए वे लोक-परम्परा या कोई उपाय नहीं मिला के टैग से ही दिए हैं, पाठ का उपाय कहकर नहीं। दशा से फल बताना इस पृष्ठ पर नहीं किया गया है।")}</p>
<h3 id="areas">${L("Areas of life", "जीवन के क्षेत्र")}</h3>
<p>${L("Below the summary, the kundli page goes through the twelve houses. What each house covers is from BPHS 11.2–13. Its sign, lord and planets are read from the chart (whole-sign houses), and the aspects shown are the full aspects of the seven grahas (BPHS 26.3–4): every graha on the 7th, Mars also on the 4th and 8th, Jupiter on the 5th and 9th, Saturn on the 3rd and 10th. Benefic and malefic follow BPHS 3.11: the Sun, Mars, Saturn, Rahu, Ketu and the waning Moon are malefic, and so is Mercury when joined with one of them.", "सार के नीचे कुण्डली पृष्ठ बारहों भाव क्रम से देता है। किस भाव से क्या देखा जाता है, यह बृ.पा.हो. ११.२–१३ से है। राशि, स्वामी और ग्रह कुण्डली से (पूर्ण-राशि भाव) पढ़े जाते हैं, और दिखाई गई दृष्टि सात ग्रहों की पूर्ण दृष्टि है (बृ.पा.हो. २६.३–४): हर ग्रह की सातवें पर, मंगल की चौथे और आठवें पर भी, गुरु की पाँचवें और नौवें पर, शनि की तीसरे और दसवें पर। शुभ और पाप बृ.पा.हो. ३.११ के अनुसार: सूर्य, मंगल, शनि, राहु, केतु और क्षीण (कृष्ण पक्ष का) चन्द्र पापग्रह, और इनमें से किसी के साथ बुध भी।")}</p>
<p>${L("For the lord of each house, the page gives the verse for the house it sits in: BPHS chapter 24 has one for every lord in every house, 144 in all (24.1–144), paraphrased here from the Sanskrit. A condition at the end of a verse (a planet beside the lord, a benefic aspect) is checked against the chart and stated; in 24.6, 24.12 and 24.94 it is read as governing the whole verse. Verse 24.37 says “2nd house” in the online text, but its place in the chapter shows it is the 4th lord in the 1st. A planet that rules two houses gives two verses (24.146), and results grow or shrink with its strength (24.147–148), which this page does not measure in full. “Support for this house” states the facts that BPHS 11.14–16 weighs: benefics and the house’s own lord on it, and its lord joined with the lord of the 6th, 8th or 12th. That passage also weighs the state (avastha) of the lord, which this page does not work out.", "हर भाव के स्वामी के लिए वह श्लोक दिया जाता है जो उसके बैठने के भाव का है: बृ.पा.हो. अध्याय २४ में हर भावेश के हर भाव में होने पर एक श्लोक है, कुल १४४ (२४.१–१४४), जिनका भाव यहाँ संस्कृत से दिया गया है। श्लोक के अन्त की शर्त (स्वामी के साथ कोई ग्रह, शुभ दृष्टि) कुण्डली में जाँचकर बताई जाती है; २४.६, २४.१२ और २४.९४ में शर्त पूरे श्लोक पर लागू मानी गई है। श्लोक २४.३७ में ऑनलाइन पाठ ‘धन भाव’ लिखता है, पर अध्याय में उसका क्रम बताता है कि यह चतुर्थेश के लग्न में होने का श्लोक है। दो भावों का स्वामी ग्रह दो श्लोक देता है (२४.१४६), और फल ग्रह के बल के अनुसार घटता-बढ़ता है (२४.१४७–१४८), जिसे यह पृष्ठ पूरा नहीं आँकता। ‘इस भाव का बल’ वे तथ्य बताता है जिन्हें बृ.पा.हो. ११.१४–१६ तौलता है: भाव पर शुभ ग्रह और उसका अपना स्वामी, और स्वामी का छठे, आठवें या बारहवें के स्वामी के साथ होना। वह प्रकरण स्वामी की अवस्था भी तौलता है, जिसे यह पृष्ठ नहीं निकालता।")}</p>
<p>${L("For planets in the houses the page uses Brihat Jataka chapter 20: verses 1–9 for the seven grahas (it says nothing of Rahu and Ketu), with Satyacharya’s rule from 20.10 (benefics add to a house and malefics take from it, reversed in the 6th, 8th and 12th) and the share of a good result by sign from 20.11 (all in exaltation, three quarters in moolatrikona, half in own sign, a quarter in a friend’s, a little in an enemy’s, none when debilitated or combust). The Sanskrit on Wikisource is missing verse 20.3 (the Sun in the 7th to 12th houses); it is taken from the two translations below.", "भावों में ग्रहों के लिए बृहज्जातक का २०वाँ अध्याय लिया गया है: सात ग्रहों के श्लोक १–९ (राहु-केतु के बारे में यह कुछ नहीं कहता), २०.१० से सत्याचार्य का नियम (शुभ ग्रह भाव को बढ़ाते और पापग्रह घटाते हैं, ६, ८ और १२वें में उलटा) और २०.११ से राशि के अनुसार शुभ फल का अंश (उच्च में पूरा, मूलत्रिकोण में तीन चौथाई, स्वराशि में आधा, मित्र राशि में चौथाई, शत्रु राशि में थोड़ा, नीच या अस्त में कुछ नहीं)। विकिस्रोत के संस्कृत पाठ में श्लोक २०.३ (सातवें से बारहवें भाव में सूर्य) नहीं है; वह नीचे दिए दोनों अनुवादों से लिया गया है।")}</p>
<p>${L("The wording is plain and gender-neutral, and harsh lines are kept as they stand. Lines about death or length of life, and remarks about other people (a spouse’s health or character, a parent, a child), are left out; where this happens in a verse on a house lord, the page says so.", "शब्द सरल और लिंग-निरपेक्ष हैं, और कठोर पंक्तियाँ वैसी ही रखी गई हैं। मृत्यु या आयु सम्बन्धी पंक्तियाँ और दूसरे लोगों (जीवनसाथी के स्वास्थ्य या स्वभाव, माता-पिता, सन्तान) पर टिप्पणियाँ छोड़ दी गई हैं; भावेश के किसी श्लोक में ऐसा हो तो पृष्ठ पर बताया जाता है।")}</p>
<h2 id="today">${L("13. Today for a kundli", "१३. कुण्डली के लिए आज")}</h2>
<p>${L("The Today tab applies the day-choosing rules of the Muhurta Chintamani (chapter 4, on the planets’ transit) to the birth Moon and birth star. The verses, from the Sanskrit text on Wikisource:", "‘आज’ भाग मुहूर्तचिन्तामणि के गोचर-प्रकरण (अध्याय ४) के दिन-विचार के नियम जन्म के चन्द्रमा और जन्म नक्षत्र पर लगाता है। विकिस्रोत के संस्कृत पाठ से श्लोक:")}</p>
${verse("सूर्यो रसान्त्ये खयुगेऽग्निनन्दे शिवाक्षयोर्भौमशनी तमश्च ।<br>रसाङ्कयोर्लाभशरे गुणान्त्ये चन्द्रोम्बराब्धौ गुणनन्दयोश्च ॥<br>लाभाष्टमे चाद्यशरे रसान्त्ये नगद्वये ज्ञो द्विशरेऽब्धिरामे ।<br>रसाङ्कयोर्नागविधौ खनागे लाभव्यये देवगुरुः शराब्धौ ॥", "Muhurta Chintamani 4.1–2", "मुहूर्तचिन्तामणि ४.१–२")}
<p>${L("These verses, with 4.3 for the rest of Jupiter’s places and for Venus, give each planet its good places counted from the birth rashi, and for each good place the place of obstruction (vedha): a planet standing there takes the good away, except between Sun and Saturn and between Moon and Mercury (4.4). The Moon’s good places are the 1st, 3rd, 6th, 7th, 10th and 11th.", "ये श्लोक, गुरु के शेष स्थानों और शुक्र के लिए ४.३ सहित, हर ग्रह के जन्म राशि से शुभ स्थान और हर शुभ स्थान का वेध-स्थान बताते हैं: वहाँ कोई ग्रह हो तो शुभ फल रुकता है, सूर्य-शनि और चन्द्र-बुध के बीच को छोड़कर (४.४)। चन्द्रमा के शुभ स्थान १, ३, ६, ७, १० और ११ हैं।")}</p>
${verse("दुष्टोऽपि खेटो विपरीतवेधाच्छुभो द्विकोणे शुभदः सितेऽब्जः ॥", "Muhurta Chintamani 4.4", "मुहूर्तचिन्तामणि ४.४")}
<p>${L("A planet in a bad place turns good by the reverse vedha, and in the bright fortnight the Moon is also good in the 2nd, 5th and 9th. Verse 4.5 records Kashyapa’s view that vedha applies only between the Himalaya and the Vindhya; the page says so when vedha decides a result. Verse 4.7 adds conditions about planets joining or aspecting the Moon, which the page does not judge.", "अशुभ स्थान का ग्रह विपरीत वेध से शुभ हो जाता है, और शुक्ल पक्ष में चन्द्रमा दूसरे, पाँचवें और नौवें में भी शुभ है। श्लोक ४.५ कश्यप का मत देता है कि वेध केवल हिमालय और विन्ध्य के बीच लागू है; वेध से निर्णय हो तो पृष्ठ यह बताता है। श्लोक ४.७ चन्द्रमा पर अन्य ग्रहों की युति-दृष्टि की शर्तें जोड़ता है, जिनका आकलन पृष्ठ नहीं करता।")}</p>
${verse("जन्माख्यसम्पद्विपदः क्षेमप्रत्यरिसाधकाः ।<br>वधमैत्राऽतिमैत्राः स्युस्तारा नामसदृक्फलाः ॥", "Muhurta Chintamani 4.12", "मुहूर्तचिन्तामणि ४.१२")}
<p>${L("The tara is the day’s nakshatra counted from the birth star, in three rounds of nine (4.11): Janma, Sampat, Vipat, Kshema, Pratyari, Sadhaka, Vadha, Maitra, Atimaitra. Verse 4.13: Vipat, Pratyari and Vadha are wholly bad in the first round; in the second only the first quarter of Vipat, the last of Pratyari and the third of Vadha; in the third round none. The same verse names gifts: greens for the birth tara, jaggery for Vipat, salt for Pratyari, gold and sesame for Vadha.", "तारा जन्म नक्षत्र से दिन के नक्षत्र की गिनती है, नौ-नौ की तीन आवृत्तियों में (४.११): जन्म, सम्पत्, विपत्, क्षेम, प्रत्यरि, साधक, वध, मैत्र, अतिमैत्र। श्लोक ४.१३: पहली आवृत्ति में विपत्, प्रत्यरि और वध पूरे अशुभ; दूसरी में विपत् का केवल पहला, प्रत्यरि का अन्तिम और वध का तीसरा चरण; तीसरी में कोई नहीं। उसी श्लोक में दान बताए हैं: जन्म तारा में शाक, विपत् में गुड़, प्रत्यरि में लवण, वध में स्वर्ण और तिल।")}</p>
<p>${L("The Moon in the 8th sign from the birth rashi is commonly called chandrashtama; the name is popular usage, and the page shows the times because the 8th is not among the good places above. The Moon’s sign and nakshatra changes are found with the same astronomy as the panchang. The dates for the calendar file are the dasha changes (section 6), Saturn’s periods (section 10) and the Hindu birthday as on the <a href=\"/sanskar/janma-tithi/\">janma tithi page</a>.", "जन्म राशि से आठवीं राशि के चन्द्रमा को प्रायः चन्द्राष्टम कहते हैं; यह नाम लोक-प्रचलित है, और पृष्ठ इसके समय इसलिए दिखाता है कि आठवाँ स्थान ऊपर के शुभ स्थानों में नहीं है। चन्द्रमा की राशि और नक्षत्र का परिवर्तन पंचांग वाली ही खगोल-गणना से निकलता है। कैलेंडर फ़ाइल की तिथियाँ दशा-परिवर्तन (खण्ड ६), शनि की अवधियाँ (खण्ड १०) और <a href=\"/sanskar/janma-tithi/\">जन्म-तिथि पृष्ठ</a> वाला हिन्दू जन्मदिन हैं।")}</p>
<p>${L("When the birth time is not known, the chart is computed for the middle of the chosen hours, the whole span is checked, and whatever changes within it (rashi, nakshatra, tithi, dasha dates) is marked. Lagna, houses, divisional charts and ashtakavarga are left out.", "जन्म-समय ज्ञात न हो तो चुने गए घण्टों के मध्य के लिए गणना होती है, पूरी अवधि जाँची जाती है, और उसमें जो बदलता है (राशि, नक्षत्र, तिथि, दशा की तिथियाँ) वह बताया जाता है। लग्न, भाव, वर्ग कुण्डलियाँ और अष्टकवर्ग छोड़ दिए जाते हैं।")}</p>
<h2>${L("14. What this page does not do", "१४. यह पृष्ठ क्या नहीं करता")}</h2>
<p>${L("Beyond the classical descriptions in the summary and under Areas of life, it does not write predictions. BPHS judges results from the strength of planets (shadbala, ashtakavarga and much else), and a short automatic paragraph would not be faithful to the text. For anything important, take the chart to an astrologer you trust.", "सार और ‘जीवन के क्षेत्र’ के शास्त्रीय वर्णनों के अतिरिक्त यह फलादेश नहीं लिखता। बृ.पा.हो. फल ग्रहों के बल (षड्बल, अष्टकवर्ग और बहुत कुछ) से निकालता है, और स्वचालित छोटा अनुच्छेद ग्रन्थ के प्रति न्याय नहीं करेगा। किसी महत्त्वपूर्ण निर्णय के लिए कुण्डली किसी विश्वसनीय ज्योतिषी को दिखाएँ।")}</p>
<h2>${L("Sources", "स्रोत")}</h2>
<p>${L("For the composer, source, licence and checks of each prayer, see <a href=\"/credits/\">Credits for every text</a>.", "हर पाठ के रचयिता, स्रोत, लाइसेंस और जाँच के लिए <a href=\"/credits/\">हर पाठ का श्रेय</a> देखें।")}</p>
<ul>
<li>${L("<a href=\"https://sa.wikisource.org/wiki/%E0%A4%AC%E0%A5%83%E0%A4%B9%E0%A4%A4%E0%A5%8D%E0%A4%AA%E0%A4%BE%E0%A4%B0%E0%A4%BE%E0%A4%B6%E0%A4%B0%E0%A4%B9%E0%A5%8B%E0%A4%B0%E0%A4%BE%E0%A4%B6%E0%A4%BE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%8D%E0%A4%B0%E0%A4%AE%E0%A5%8D\">Brihat Parashara Hora Shastra</a>, Sanskrit text on Wikisource, chapters 3, 6, 11, 24, 26, 36–38, 46, 51, 66, 75, 80 and 84. Obvious typing errors in the online text (such as विचक्षणौः for विचक्षणैः) are corrected in the verses quoted here.", "<a href=\"https://sa.wikisource.org/wiki/%E0%A4%AC%E0%A5%83%E0%A4%B9%E0%A4%A4%E0%A5%8D%E0%A4%AA%E0%A4%BE%E0%A4%B0%E0%A4%BE%E0%A4%B6%E0%A4%B0%E0%A4%B9%E0%A5%8B%E0%A4%B0%E0%A4%BE%E0%A4%B6%E0%A4%BE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%8D%E0%A4%B0%E0%A4%AE%E0%A5%8D\">बृहत्पाराशरहोराशास्त्र</a>, विकिस्रोत पर संस्कृत पाठ, अध्याय ३, ६, ११, २४, २६, ३६–३८, ४६, ५१, ६६, ७५, ८० और ८४। यहाँ उद्धृत श्लोकों में ऑनलाइन पाठ की स्पष्ट टंकण-त्रुटियाँ (जैसे विचक्षणैः के स्थान पर विचक्षणौः) सुधारी गई हैं।")}</li>
<li>${L("<a href=\"https://sa.wikisource.org/wiki/%E0%A4%AE%E0%A5%81%E0%A4%B9%E0%A5%82%E0%A4%B0%E0%A5%8D%E0%A4%A4%E0%A4%9A%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A4%E0%A4%BE%E0%A4%AE%E0%A4%A3%E0%A4%BF%E0%A4%83\">Muhurta Chintamani</a> of Daivajna Rama, Sanskrit text on Wikisource, vivaha prakarana (chapter 6), verses 21–35, for kundli matching, and gochara prakarana (chapter 4) for the Today part.", "दैवज्ञ राम का <a href=\"https://sa.wikisource.org/wiki/%E0%A4%AE%E0%A5%81%E0%A4%B9%E0%A5%82%E0%A4%B0%E0%A5%8D%E0%A4%A4%E0%A4%9A%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A4%E0%A4%BE%E0%A4%AE%E0%A4%A3%E0%A4%BF%E0%A4%83\">मुहूर्तचिन्तामणि</a>, विकिस्रोत पर संस्कृत पाठ, विवाह प्रकरण (अध्याय ६), श्लोक २१–३५, कुण्डली मिलान के लिए, और ‘आज’ भाग के लिए गोचर प्रकरण (अध्याय ४)।")}</li>
<li>${L("R. Santhanam, <i>Brihat Parasara Hora Sastra</i>, English translation, Ranjan Publications: vol. 1, chapter 24, for the summary, and vol. 2, chapter 66, to check the ashtakavarga tables.", "आर. सन्थानम, <i>बृहत् पराशर होरा शास्त्र</i>, अंग्रेज़ी अनुवाद, रंजन पब्लिकेशंस: खण्ड १, अध्याय २४, सार के लिए, और खण्ड २, अध्याय ६६, अष्टकवर्ग सारणियाँ मिलाने के लिए।")}</li>
<li>${L("Varahamihira, <i>Brihat Jataka</i>, chapters 16–17 and 20 (also <a href=\"https://sa.wikisource.org/wiki/%E0%A4%AC%E0%A5%83%E0%A4%B9%E0%A4%9C%E0%A5%8D%E0%A4%9C%E0%A4%BE%E0%A4%A4%E0%A4%95%E0%A4%AE%E0%A5%8D\">Sanskrit on Wikisource</a>), in the translations of <a href=\"https://archive.org/details/brihatjataka00varaiala\">N. Chidambaram Aiyar</a> (2nd edition, Madras, 1905), B. Suryanarain Rao (Bangalore reprint, 1957) and <a href=\"https://archive.org/details/BrihatJatakaOfVarahamihiraBySwamiVijnananda\">Swami Vijnanananda</a>, for the summary and Areas of life (chapter 20 from Aiyar and Vijnanananda).", "वराहमिहिर, <i>बृहज्जातक</i>, अध्याय १६–१७ और २० (<a href=\"https://sa.wikisource.org/wiki/%E0%A4%AC%E0%A5%83%E0%A4%B9%E0%A4%9C%E0%A5%8D%E0%A4%9C%E0%A4%BE%E0%A4%A4%E0%A4%95%E0%A4%AE%E0%A5%8D\">विकिस्रोत पर संस्कृत</a> भी), <a href=\"https://archive.org/details/brihatjataka00varaiala\">एन. चिदम्बरम अय्यर</a> (द्वितीय संस्करण, मद्रास, १९०५), बी. सूर्यनारायण राव (बेंगलुरु पुनर्मुद्रण, १९५७) और <a href=\"https://archive.org/details/BrihatJatakaOfVarahamihiraBySwamiVijnananda\">स्वामी विज्ञानानन्द</a> के अनुवाद, सार और ‘जीवन के क्षेत्र’ के लिए (अध्याय २० अय्यर और विज्ञानानन्द से)।")}</li>
<li>${L("Jean Meeus, <i>Astronomical Algorithms</i>, 2nd edition, Willmann-Bell, 1998.", "ज्याँ मीयस, <i>एस्ट्रोनॉमिकल एल्गोरिद्म्स</i>, द्वितीय संस्करण, विलमन-बेल, १९९८।")}</li>
<li>${L("<i>Report of the Calendar Reform Committee</i>, Council of Scientific and Industrial Research, New Delhi, 1955 (the Lahiri ayanamsa).", "<i>पंचांग सुधार समिति का प्रतिवेदन</i>, वैज्ञानिक तथा औद्योगिक अनुसन्धान परिषद्, नई दिल्ली, १९५५ (लाहिड़ी अयनांश)।")}</li>
<li>${L("Astronomy Engine 2.1.19, MIT licence. Place search uses the <a href=\"https://open-meteo.com/\">Open-Meteo</a> geocoder (GeoNames data), called through this site’s server so your address is not passed on.", "एस्ट्रोनॉमी इंजन २.१.१९, एमआईटी लाइसेंस। स्थान-खोज <a href=\"https://open-meteo.com/\">ओपन-मीटियो</a> जियोकोडर (जियोनेम्स डेटा) से होती है, इस साइट के सर्वर के माध्यम से, ताकि आपका पता आगे न जाए।")}</li>
</ul>
<p><a class="linkbtn" href="/kundli/">${L("Make a kundli", "कुण्डली बनाएँ")}</a></p>
</div></div>` });

  // ---- account page ----
  const inp = (name, type, labEn, labHi, extra = "") => field(labEn, labHi, `<input name="${name}" type="${type}" ${extra}>`);
  const errP = `<p class="kerr" data-err hidden role="alert"></p>`;
  page({ path: "/account/", title: { en: "Account", hi: "खाता" }, scripts: ["/assets/account.js"], bodyClass: "account-page",
    desc: "Sign in to keep saved kundlis, saved prayers, paath counts and japa logs on every device.",
    body: `
<div class="wrap narrow" data-account>${crumbs([[null, { en: "Account", hi: "खाता" }]])}
<header class="page-head"><h1>${L("Account", "खाता")}</h1><p>${L("Everything on this site works without an account, and is kept in this browser. An account adds one thing: your saved kundlis, bookmarks, japa counts, sadhana and family dates are synced, so they appear on your other devices too. With only one device, the backup file on My Sadhana is enough.", "इस साइट पर सब कुछ बिना खाते के चलता है, और इसी ब्राउज़र में रहता है। खाता एक ही चीज़ जोड़ता है: आपकी सहेजी कुण्डलियाँ, पुस्तक-चिह्न, जप-गिनती, साधना और परिवार की तिथियाँ सिंक हो जाती हैं, ताकि वे आपके दूसरे डिवाइस पर भी दिखें। एक ही डिवाइस हो तो ‘मेरी साधना’ की बैकअप फ़ाइल काफ़ी है।")}</p></header>
<section data-view="out" class="acc-view">
<div class="acc-grid">
<form id="login" class="acc-form" novalidate><h2>${L("Sign in", "साइन इन")}</h2>
  ${inp("email", "email", "Email", "ईमेल", 'autocomplete="username" required')}${inp("password", "password", "Password", "पासवर्ड", 'autocomplete="current-password" required')}
  ${errP}<button type="submit" class="btn primary">${L("Sign in", "साइन इन")}</button> <button type="button" class="linkbtn" data-forgot>${L("Forgot password?", "पासवर्ड भूल गए?")}</button></form>
<form id="signup" class="acc-form" novalidate><h2>${L("Create an account", "नया खाता")}</h2>
  ${inp("name", "text", "Name (optional)", "नाम (वैकल्पिक)", 'autocomplete="name" maxlength="60"')}${inp("email", "email", "Email", "ईमेल", 'autocomplete="username" required')}${inp("password", "password", "Password, at least 8 characters", "पासवर्ड, कम से कम ८ अक्षर", 'autocomplete="new-password" minlength="8" required')}
  ${errP}<button type="submit" class="btn primary">${L("Create account", "खाता बनाएँ")}</button></form>
</div>
<form id="reset" class="acc-form" hidden novalidate><h2>${L("Reset your password", "पासवर्ड फिर से बनाएँ")}</h2>
  <p class="small muted">${L("This site does not send emails. Use the recovery code you were shown when you created the account.", "यह साइट ईमेल नहीं भेजती। खाता बनाते समय दिखाया गया रिकवरी कोड प्रयोग करें।")}</p>
  ${inp("email", "email", "Email", "ईमेल", 'autocomplete="username" required')}${inp("recovery", "text", "Recovery code", "रिकवरी कोड", 'autocomplete="off" spellcheck="false" placeholder="---- ---- ---- ----"')}${inp("password", "password", "New password", "नया पासवर्ड", 'autocomplete="new-password" minlength="8" required')}
  ${errP}<button type="submit" class="btn primary">${L("Set new password", "नया पासवर्ड रखें")}</button></form>
</section>
<section data-view="code" class="acc-view" hidden>
<h2>${L("Your recovery code", "आपका रिकवरी कोड")}</h2>
<p>${L("Write this code down or keep it somewhere safe. It is the only way to reset your password, because the site does not send emails. It will not be shown again.", "यह कोड लिख लें या सुरक्षित रखें। पासवर्ड भूलने पर यही एकमात्र उपाय है, क्योंकि साइट ईमेल नहीं भेजती। यह फिर नहीं दिखेगा।")}</p>
<p class="rc" data-rc></p>
<p><button type="button" class="btn" data-rc-copy>${L("Copy", "कॉपी करें")}</button> <button type="button" class="btn primary" data-rc-done>${L("I have saved it", "मैंने सहेज लिया")}</button></p>
</section>
<section data-view="in" class="acc-view" hidden>
<h2>${L("Your account", "आपका खाता")}</h2><p>${L("Signed in as", "साइन इन हैं:")} <b data-who></b></p>
<div class="facts"><div class="fact"><span>${L("Kundlis", "कुण्डलियाँ")}</span><b data-kcount>…</b></div><div class="fact"><span>${L("Synced progress", "सिंक प्रगति")}</span><b data-synced></b></div></div>
<p class="small muted">${L("Saved prayers, paath counts and the japa log are synced when you use the site while signed in.", "साइन इन रहकर साइट प्रयोग करने पर सहेजे पाठ, पाठ-गिनती और जप-लॉग सिंक होते हैं।")}</p>
<p class="acc-out"><button type="button" class="btn" data-logout>${L("Sign out", "साइन आउट")}</button> <span class="small muted">${L("Your data stays in this browser; the account is only the sync copy.", "आपका डेटा इसी ब्राउज़र में रहता है; खाता केवल सिंक की प्रति है।")}</span></p>
<div class="acc-grid">
<form id="name" class="acc-form" novalidate><h2>${L("Name", "नाम")}</h2>${inp("name", "text", "Your name", "आपका नाम", 'maxlength="60" autocomplete="name"')}${errP}<button type="submit" class="btn">${L("Save", "सहेजें")}</button></form>
<form id="password" class="acc-form" novalidate><h2>${L("Change password", "पासवर्ड बदलें")}</h2>
  ${inp("old", "password", "Current password", "वर्तमान पासवर्ड", 'autocomplete="current-password"')}${inp("password", "password", "New password", "नया पासवर्ड", 'autocomplete="new-password" minlength="8"')}${inp("password2", "password", "New password again", "नया पासवर्ड फिर से", 'autocomplete="new-password" minlength="8"')}
  ${errP}<button type="submit" class="btn">${L("Change password", "पासवर्ड बदलें")}</button></form>
<form id="recovery" class="acc-form" novalidate><h2>${L("New recovery code", "नया रिकवरी कोड")}</h2><p class="small muted">${L("Lost your code? Get a new one; the old one stops working.", "कोड खो गया? नया लें; पुराना काम करना बन्द कर देगा।")}</p>
  ${inp("password", "password", "Password", "पासवर्ड", 'autocomplete="current-password"')}${errP}<button type="submit" class="btn">${L("Show new code", "नया कोड दिखाएँ")}</button></form>
<form id="delete" class="acc-form danger" novalidate><h2>${L("Delete account", "खाता हटाएँ")}</h2><p class="small muted">${L("Deletes the account, its saved kundlis and synced progress from the server. What is stored in this browser stays.", "खाता, उसकी सहेजी कुण्डलियाँ और सिंक प्रगति सर्वर से हट जाती हैं। इस ब्राउज़र में रखा डेटा बना रहता है।")}</p>
  ${inp("password", "password", "Password", "पासवर्ड", 'autocomplete="current-password"')}${errP}<button type="submit" class="btn">${L("Delete account", "खाता हटाएँ")}</button></form>
</div>
</section>
</div>` });
  INDEX.push({ u: "/kundli/match/", k: "tool", g: "", en: "Kundli matching (guna milan)", hi: "कुण्डली मिलान (गुण मिलान)", x: "kundli matching milan guna milan ashtakoota 36 gunas marriage nadi dosha bhakoot manglik कुण्डली मिलान गुण मिलान अष्टकूट विवाह नाड़ी भकूट मांगलिक" });
  INDEX.push({ u: "/kundli/", k: "tool", g: "", en: "Kundli (birth chart)", hi: "जन्म कुण्डली", x: "kundli kundali janam kundli birth chart horoscope jyotish lagna navamsa dasha vimshottari कुण्डली कुंडली जन्मपत्री लग्न नवांश दशा ज्योतिष" });
}
