// The site as an app: the two web app manifests, /app/ (put it on your phone, keep the daily set) and /offline/ (shown by
// assets/sw.js in place of a page that was never saved). Named zz- so it runs after every page it measures exists.
//   public/manifest*.webmanifest, app/, offline/, icons/screens/ (from assets/screenshots, made by tools/app/shots.cjs)
import zlib from "node:zlib";

export default function (H) {
  const { page, L, devNum, esc, crumbs, itemUrl, itemTitle, ROOT, OUT, ASSETS, VERSION, fs, path, W } = H;

  /* ---------- manifests ---------- */
  const SHOTS = path.join(ASSETS, "screenshots");
  const shots = [["home", "narrow", "780x1688", "Today: the panchang for your place", "आज: आपके स्थान का पंचांग"],
    ["read", "narrow", "780x1688", "A chalisa, set for reading", "पढ़ने के लिए सजाई गई चालीसा"],
    ["japa", "narrow", "780x1688", "Japa counter with a mala of 108", "१०८ मनकों की जप माला"],
    ["wide", "wide", "1280x800", "Today on a computer", "कम्प्यूटर पर आज का पृष्ठ"]];
  if (fs.existsSync(SHOTS)) fs.cpSync(SHOTS, path.join(OUT, "icons", "screens"), { recursive: true });
  const icon = (src, sizes, purpose) => ({ src, sizes, type: "image/png", ...(purpose ? { purpose } : {}) });
  const SHORTCUTS = [["japa", "/japa/", "Japa counter", "जप माला"], ["panchang", "/panchang/", "Panchang", "पंचांग"],
    ["prayers", "/prayers/", "Prayers", "पाठ"], ["sadhana", "/sadhana/", "My sadhana", "मेरी साधना"]];
  const manifest = (lang, name, description) => {
    const hi = lang === "hi";
    return JSON.stringify({
      id: "/", name, short_name: name, description, lang, dir: "ltr", start_url: "/", scope: "/", display: "standalone",
      // the paper of the light theme: the splash screen and the status bar before the first page paints
      background_color: "#faf8f3", theme_color: "#faf8f3", categories: ["books", "lifestyle"],
      icons: [icon("/icons/icon-192.png", "192x192"), icon("/icons/icon-512.png", "512x512"), icon("/icons/maskable-512.png", "512x512", "maskable")],
      shortcuts: SHORTCUTS.map(([id, url, en, h]) => ({ name: hi ? h : en, url, icons: [icon(`/icons/shortcut-${id}.png`, "96x96")] })),
      screenshots: shots.filter(([id]) => fs.existsSync(path.join(SHOTS, `${id}-${lang}.webp`)))
        .map(([id, form, sizes, en, h]) => ({ src: `/icons/screens/${id}-${lang}.webp`, sizes, type: "image/webp", form_factor: form, label: hi ? h : en }))
    }, null, 1);
  };
  fs.writeFileSync(path.join(OUT, "manifest.webmanifest"), manifest("en", "Mantra Sangraha", "Hindu prayers, the Gita, vrat and festival dates, in English and Hindi. No ads."));
  fs.writeFileSync(path.join(OUT, "manifest-hi.webmanifest"), manifest("hi", "मन्त्र संग्रह", "हिन्दू प्रार्थनाएँ, गीता, व्रत और पर्व की तिथियाँ, हिन्दी और अंग्रेज़ी में। कोई विज्ञापन नहीं।"));

  /* ---------- the daily set: what one press keeps for reading without a connection ---------- */
  const daily = [["/", "Today", "आज"], ["/japa/", "Japa counter", "जप माला"], ["/sadhana/", "My sadhana", "मेरी साधना"], ["/panchang/", "Panchang", "पंचांग"],
    ["/prayers/", "Prayers", "पाठ"], ["/mantra/", "Mantras", "मन्त्र"], ["/puja-vidhi/", "Daily puja", "दैनिक पूजा"], ["/saved/", "Saved", "सहेजे गए"]]
    .map(([u, en, hi]) => ({ u, en, hi }));
  const texts = [...new Set(W.WEEK.flatMap((w) => w.texts))].map((id) => ({ u: itemUrl(id), en: itemTitle(id).en, hi: itemTitle(id).hi }));
  const gods = [...new Set(W.WEEK.map((w) => w.god))].map((g) => `gods/${g}-s.webp`).filter((f) => fs.existsSync(path.join(ASSETS, f)));
  // what the pages above fetch only when they run; their own script and style tags are read from them at the time of saving
  const late = ["vendor/astronomy.min.js", "kundli.js", "panchang.js", "panchang-ui.js", "panchang-day.js", "home-data.json", "mala-mantras.json", "chakra.svg"];
  const plain = ["menu.json", "search.json", "yantra.svg", ...["eczar-deva-400", "eczar-deva-600", "eczar-deva-800", "eczar-latin-600", "eczar-latin-800", "tiro-deva"].map((f) => `fonts/${f}.woff2`), ...gods];
  const pages = [...daily.map((d) => d.u), "/app/", "/offline/", ...texts.map((t) => t.u)];
  const cfg = { pages, files: [...late.map((f) => `/assets/${f}?${VERSION}`), ...plain.map((f) => `/assets/${f}`)], daily, texts };

  // the size shown on the button: what the download costs on the wire, roughly
  const size = (file) => (fs.existsSync(file) ? zlib.gzipSync(fs.readFileSync(file)).length : 0);
  const bytes = pages.reduce((n, u) => n + size(path.join(OUT, u, "index.html")), 0)
    + [...late, ...plain, "app.js", "pwa.js", "script.js", "sadhana.js", "mala.js", "style.css"].reduce((n, f) => n + Math.max(size(path.join(ASSETS, f)), size(path.join(OUT, "assets", f))), 0);
  cfg.mb = Math.max(0.5, Math.ceil(bytes / 524288) / 2);   // to the next half MB
  const DATA = `<script type="application/json" id="ap-daily">${JSON.stringify(cfg).replace(/</g, "\\u003c")}</script>`;

  /* ---------- /app/ ---------- */
  const plat = (id, en, hi, inner) => `<details data-plat="${id}"><summary>${L(en, hi)}</summary>${inner}</details>`;
  const steps = (list) => `<ol>${list.map(([en, hi]) => `<li>${L(en, hi)}</li>`).join("")}</ol>`;
  page({ path: "/app/", title: { en: "Put on your phone", hi: "फ़ोन पर रखें" }, desc: "Add Mantra Sangraha to your home screen, and keep the daily prayers, japa and panchang for reading without a connection.",
    bodyClass: "app-page", scripts: ["/assets/app-page.js"], body: `<div class="wrap narrow ap" data-ap>
${crumbs([[null, { en: "Put on your phone", hi: "फ़ोन पर रखें" }]])}
<header class="page-head"><h1>${L("Put on your phone", "फ़ोन पर रखें")}</h1>
<p>${L("The site can sit on your home screen and open like an app, with its own icon and without the browser’s bars. It does not come from an app store.",
  "यह साइट आपकी होम स्क्रीन पर रहकर ऐप की तरह खुल सकती है, अपने चिह्न के साथ और ब्राउज़र की पट्टियों के बिना। इसे किसी ऐप स्टोर से नहीं लेना पड़ता।")}</p></header>

<p data-ap-done hidden><b>${L("You are using it as an app on this device now.", "अभी आप इसे इस डिवाइस पर ऐप की तरह ही चला रहे हैं।")}</b></p>

<section data-ap-install aria-label="Steps">
<p data-ap-prompt hidden><button type="button" class="btn primary" data-ap-add>${L("Add to this device", "इस डिवाइस पर जोड़ें")}</button></p>
${plat("android", "Android phone, in Chrome", "एंड्रॉइड फ़ोन, क्रोम में", steps([
  ["Tap the three dots at the top right.", "पते की पट्टी की दाईं ओर तीन बिन्दु (“ज़्यादा”) दबाएँ।"],
  ["Choose “Add to Home screen” or “Install and create shortcut”. The words differ between versions of Chrome.", "“इंस्टॉल करें और शॉर्टकट बनाएं” या “होम स्क्रीन पर जोड़ें” चुनें। क्रोम के अलग संस्करणों में शब्द अलग होते हैं।"],
  ["Tap “Install”.", "“इंस्टॉल करें” दबाएँ।"]]))}
${plat("ios", "iPhone or iPad, in Safari", "आईफ़ोन या आईपैड, सफ़ारी में", steps([
  ["Open this site in Safari.", "इस साइट को सफ़ारी में खोलें।"],
  ["Tap “Share”. If you do not see it, tap the page menu or More button first.", "“शेयर करें” दबाएँ। वह न दिखे तो पहले पेज मेनू या “ज़्यादा” बटन दबाएँ।"],
  ["Scroll down the list and tap “Add to Home Screen”.", "सूची में नीचे जाकर “होम स्क्रीन पर जोड़ें” चुनें।"],
  ["Turn on “Open as Web App” if it is shown, then tap “Add”.", "“वेब ऐप के रूप में खोलें” दिखे तो उसे चालू करें, फिर “जोड़ें” दबाएँ।"]]))}
${plat("desk", "Computer, in Chrome or Edge", "कम्प्यूटर, क्रोम या एज में", `<p>${L("Use the install button at the right end of the address bar, or look for “Install” in the browser’s menu.", "पते की पट्टी के दाएँ सिरे पर बने इंस्टॉल बटन को दबाएँ, या ब्राउज़र के मेनू में “इंस्टॉल” खोजें।")}</p>`)}
<p class="small muted">${L("If you opened this from WhatsApp or another app, open it in Chrome or Safari first.", "यदि यह पृष्ठ व्हाट्सऐप या किसी दूसरे ऐप के भीतर खुला है, तो पहले इसे क्रोम या सफ़ारी में खोलें।")}</p>
</section>

<section aria-labelledby="ap-h-off" id="offline">
<h2 class="sec-title" id="ap-h-off">${L("Reading without a connection", "बिना इंटरनेट पढ़ना")}</h2>
<p>${L("A page you have opened is usually still there without a connection. To be sure of the ones you need every day, save them together.",
  "जो पृष्ठ आप खोल चुके हैं, वे प्रायः बिना इंटरनेट भी खुल जाते हैं। रोज़ काम आने वाले पृष्ठ पक्के तौर पर पास रखने हों, तो उन्हें एक साथ रख लें।")}</p>
<p>${L("The set holds Today, the japa counter, My sadhana, the panchang, the mantras and prayer list, the daily puja, the texts for each day of the week, and what you have read lately or bookmarked.",
  "इस संग्रह में आज का पृष्ठ, जप माला, मेरी साधना, पंचांग, मन्त्र और पाठ-सूची, दैनिक पूजा, सप्ताह के हर दिन के पाठ, और आपके हाल में पढ़े या चिह्न लगाए पाठ आते हैं।")}</p>
<p class="ap-btns"><button type="button" class="btn primary" data-ap-keep><span data-ap-keeplabel>${L(`Keep the daily set (about ${cfg.mb} MB)`, `रोज़ का संग्रह रखें (लगभग ${devNum(cfg.mb)} एमबी)`)}</span></button>
<button type="button" class="btn ghost" data-ap-drop hidden>${L("Remove the set", "संग्रह हटाएँ")}</button></p>
<p class="small" data-ap-status role="status"></p>
<p class="small muted">${L("A single text can also be saved from its own page. Recordings and videos need a connection.", "कोई एक पाठ उसके अपने पृष्ठ से भी रखा जा सकता है। रिकॉर्डिंग और वीडियो के लिए इंटरनेट चाहिए।")}</p>
</section>

<section aria-labelledby="ap-h-rm">
<h2 class="sec-title" id="ap-h-rm">${L("Vrat and festival notices", "व्रत और पर्व की सूचना")}</h2>
<p>${L("The site can send a notice for the days you choose. On iPhone this works only after the site is on the Home Screen.", "साइट आपके चुने दिनों की सूचना भेज सकती है। आईफ़ोन पर यह तभी होता है जब साइट होम स्क्रीन पर जोड़ी गई हो।")} <a href="/reminders/">${L("Set up reminders", "सूचना लगाएँ")}</a></p>
</section>
</div>${DATA}` });

  /* ---------- /offline/ ---------- */
  page({ path: "/offline/", title: { en: "No connection", hi: "इंटरनेट नहीं है" }, desc: "The pages that can be opened without a connection.",
    bodyClass: "offline-page", scripts: ["/assets/app-page.js"], body: `<div class="wrap narrow ap">
<header class="page-head"><h1>${L("No connection", "इंटरनेट नहीं है")}</h1>
<p>${L("This page is not saved on this device. The pages listed below can be opened now.", "यह पृष्ठ इस डिवाइस पर रखा नहीं है। नीचे लिखे पृष्ठ अभी खुल सकते हैं।")}</p></header>
<p><button type="button" class="btn primary" data-ap-retry>${L("Try again", "फिर आज़माएँ")}</button></p>
<section data-ap-avail hidden><h2 class="sec-title">${L("Saved on this device", "इस डिवाइस पर रखे")}</h2><div class="results" data-ap-list></div></section>
<p data-ap-none hidden>${L("Nothing is listed yet. When the connection is back, open “Put on your phone” and keep the daily set.", "अभी सूची खाली है। इंटरनेट आने पर “फ़ोन पर रखें” खोलकर रोज़ का संग्रह रख लें।")}</p>
</div>${DATA}` });
}
