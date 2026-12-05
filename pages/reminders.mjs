// /reminders/: subscribe a calendar app to the feed (/cal/<place>.ics) and/or turn on browser notifications (Web Push).
// The page is static; assets/reminders.js does the work. Also writes the web app manifest and icons (needed for Web Push
// on iPhone, where it works only from the Home Screen): public/manifest.webmanifest, manifest-hi.webmanifest, icons/.
import vm from "node:vm";

const GROUPS = [
  ["festivals", "Festivals", "पर्व-त्योहार"], ["ekadashi", "Ekadashi", "एकादशी"], ["purnima", "Purnima (full moon)", "पूर्णिमा"],
  ["amavasya", "Amavasya (new moon)", "अमावस्या"], ["pradosh", "Pradosh", "प्रदोष"], ["sankashti", "Sankashti Chaturthi", "संकष्टी चतुर्थी"],
  ["chaturthi", "Vinayaka Chaturthi", "विनायक चतुर्थी"], ["shivratri", "Masik Shivratri", "मासिक शिवरात्रि"],
  ["sankranti", "Sankranti (the Sun enters a sign)", "संक्रान्ति (सूर्य का राशि-प्रवेश)"]
];

export default function (H) {
  const { page, L, esc, crumbs, devNum, fs, path, ASSETS, OUT, ROOT } = H;

  // the cities of the panchang engine (panchang.js needs Astronomy only when it calculates, not to load)
  const box = {}; vm.runInNewContext(fs.readFileSync(path.join(ASSETS, "panchang.js"), "utf8"), { window: box, Intl });
  const PLACES = box.Panchang.PLACES;

  /* ---------- manifest and icons ---------- */
  const icons = path.join(ROOT, "assets", "icons");
  if (fs.existsSync(icons)) {
    fs.mkdirSync(path.join(OUT, "icons"), { recursive: true });
    for (const f of fs.readdirSync(icons).filter((f) => f.endsWith(".png"))) fs.copyFileSync(path.join(icons, f), path.join(OUT, "icons", f));
    fs.copyFileSync(path.join(icons, "apple-touch-icon.png"), path.join(OUT, "apple-touch-icon.png"));   // iPhone asks for it at the root
  }
  const manifest = (lang, name, short, description) => JSON.stringify({
    id: "/", name, short_name: short, description, lang, dir: "ltr", start_url: "/", scope: "/", display: "standalone",
    background_color: "#fbf4e7", theme_color: "#c2410c",
    icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }]
  }, null, 1);
  fs.writeFileSync(path.join(OUT, "manifest.webmanifest"), manifest("en", "Mantra Sangraha", "Mantra Sangraha", "Hindu prayers, the Gita, vrat and festival dates, in English and Hindi. No ads."));
  fs.writeFileSync(path.join(OUT, "manifest-hi.webmanifest"), manifest("hi", "मन्त्र संग्रह", "मन्त्र संग्रह", "हिन्दू प्रार्थनाएँ, गीता, व्रत और पर्व की तिथियाँ, हिन्दी और अंग्रेज़ी में। कोई विज्ञापन नहीं।"));

  /* ---------- the page ---------- */
  const opt = (v, en, hi, sel) => `<option value="${esc(v)}" data-en="${esc(en)}" data-hi="${esc(hi)}"${sel ? " selected" : ""}>${esc(en)}</option>`;
  const hm = (h, m) => `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  const timeOpts = (from, to, def) => { let s = ""; for (let h = from; h <= to; h++) for (const m of [0, 15, 30, 45]) s += opt(hm(h, m), `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`, devNum(hm(h, m)), hm(h, m) === def); return s; };
  const placeOpts = Object.entries(PLACES).map(([k, p]) => opt(k, p.en, p.hi, k === "delhi")).join("") + opt("other", "Another place…", "कोई और स्थान…");
  const calBoxes = GROUPS.map(([k, en, hi]) => `<label class="rm-check"><input type="checkbox" data-rm-cal="${k}"${["festivals", "ekadashi", "purnima", "amavasya"].includes(k) ? " checked" : ""}> ${L(esc(en), esc(hi))}</label>`).join("");
  const evRows = GROUPS.map(([k, en, hi]) => `<tr><th scope="row" id="rm-g-${k}">${L(esc(en), esc(hi))}</th>`
    + `<td><input type="checkbox" data-rm-ev="${k}" data-when="e" aria-labelledby="rm-g-${k} rm-col-e"></td>`
    + `<td><input type="checkbox" data-rm-ev="${k}" data-when="d" aria-labelledby="rm-g-${k} rm-col-d"></td></tr>`).join("");

  const body = `<div class="wrap narrow rm" data-rm>
${crumbs([[null, { en: "Reminders", hi: "व्रत-पर्व सूचना" }]])}
<header class="page-head"><h1>${L("Reminders", "व्रत-पर्व सूचना")}</h1>
<p>${L("Vrat and festival days for your place, in your own calendar app or as a notification from this site. Both are optional and need no account.",
  "आपके स्थान के व्रत और पर्व के दिन, आपके अपने कैलेंडर ऐप में या इस साइट की सूचना के रूप में। दोनों वैकल्पिक हैं और इनके लिए खाते की ज़रूरत नहीं।")}</p></header>

<section class="rm-sec" id="place" aria-labelledby="rm-h-place">
<h2 class="sec-title" id="rm-h-place">${L("1. Your place", "१. आपका स्थान")}</h2>
<p class="small muted">${L("A tithi begins and ends at the same moment everywhere, but the day a vrat is kept depends on sunrise where you live.",
  "तिथि हर जगह एक ही क्षण बदलती है, पर व्रत किस दिन रखा जाए, यह आपके यहाँ के सूर्योदय पर निर्भर है।")}</p>
<div class="rm-place">
<label class="kf"><span>${L("City", "शहर")}</span><select data-rm-place>${placeOpts}</select></label>
<div class="rm-search" data-rm-search hidden>
<label class="kf"><span>${L("Search for your town", "अपना शहर खोजें")}</span><input type="search" autocomplete="off" data-rm-q data-ph-en="Type a town or city" data-ph-hi="शहर या कस्बे का नाम लिखें" placeholder="Type a town or city"></label>
<ul class="rm-results" data-rm-results></ul>
<p class="small muted">${L("The search goes through this site's server to the Open-Meteo place list. Nothing is kept.", "खोज इस साइट के सर्वर के रास्ते ओपन-मीटियो की स्थान-सूची में होती है। कुछ भी रखा नहीं जाता।")}</p>
</div>
<p class="rm-chosen" data-rm-chosen hidden></p>
</div>
</section>

<section class="rm-sec" id="calendar" aria-labelledby="rm-h-cal">
<h2 class="sec-title" id="rm-h-cal">${L("2. Add to your calendar", "२. अपने कैलेंडर में जोड़ें")}</h2>
<p>${L("Your calendar app subscribes to a link and checks it on its own, so new dates appear without you doing anything. Nothing about you is stored: the link holds only the place and the days you pick.",
  "आपका कैलेंडर ऐप एक लिंक की सदस्यता लेता है और उसे अपने-आप देखता रहता है, इसलिए नई तिथियाँ बिना कुछ किए आ जाती हैं। आपके बारे में कुछ भी नहीं रखा जाता: लिंक में केवल स्थान और आपके चुने हुए दिन होते हैं।")}</p>
<fieldset class="rm-groups"><legend>${L("Which days", "कौन-से दिन")}</legend>${calBoxes}</fieldset>
<fieldset class="rm-lang"><legend>${L("Language of the calendar", "कैलेंडर की भाषा")}</legend>
<label class="rm-check"><input type="radio" name="rm-cal-lang" value="en" data-rm-cal-lang> ${L("English", "अंग्रेज़ी")}</label>
<label class="rm-check"><input type="radio" name="rm-cal-lang" value="hi" data-rm-cal-lang> ${L("Hindi", "हिन्दी")}</label></fieldset>
<div class="rm-link"><label class="kf l-en"><span>Calendar link</span><input type="text" readonly data-rm-url spellcheck="false"></label>
<button type="button" class="btn" data-rm-copy>${L("Copy link", "लिंक कॉपी करें")}</button></div>
<p class="rm-apps"><a class="btn primary" data-rm-google href="#" target="_blank" rel="noopener">${L("Add to Google Calendar", "गूगल कैलेंडर में जोड़ें")}</a>
<a class="btn" data-rm-webcal href="#">${L("Apple Calendar (iPhone, Mac)", "एप्पल कैलेंडर (आईफ़ोन, मैक)")}</a>
<a class="btn ghost" data-rm-download href="#" download>${L("Download file", "फ़ाइल डाउनलोड करें")}</a></p>
<details class="rm-how"><summary>${L("How to add it in other apps", "दूसरे ऐप में कैसे जोड़ें")}</summary><ul>
<li>${L("Google Calendar: the button opens Google Calendar in your browser, which asks before adding. On a computer you can also choose Other calendars, then From URL, and paste the link.",
  "गूगल कैलेंडर: बटन ब्राउज़र में गूगल कैलेंडर खोलता है, जो जोड़ने से पहले पूछता है। कम्प्यूटर पर ‘अन्य कैलेंडर’ में ‘यूआरएल से’ चुनकर लिंक चिपका भी सकते हैं।")}</li>
<li>${L("iPhone and iPad: the Apple Calendar button asks whether to subscribe. You can also paste the link in Settings, under Calendar, Accounts, Add Account, Other, Add Subscribed Calendar (the path differs a little between iOS versions).",
  "आईफ़ोन और आईपैड: एप्पल कैलेंडर बटन सदस्यता के लिए पूछता है। सेटिंग में ‘कैलेंडर’, ‘खाते’, ‘खाता जोड़ें’, ‘अन्य’, ‘सदस्यता वाला कैलेंडर जोड़ें’ में जाकर लिंक चिपका भी सकते हैं (आईओएस के संस्करण के साथ रास्ता थोड़ा बदलता है)।")}</li>
<li>${L("Mac: the button opens the Calendar app. Or use File, New Calendar Subscription.", "मैक: बटन कैलेंडर ऐप खोलता है। या ‘फ़ाइल’ मेनू में ‘नई कैलेंडर सदस्यता’ चुनें।")}</li>
<li>${L("Outlook: Add calendar, then Subscribe from web, and paste the link.", "आउटलुक: ‘कैलेंडर जोड़ें’, फिर ‘वेब से सदस्यता लें’, और लिंक चिपकाएँ।")}</li>
<li>${L("Other apps: look for ‘subscribe’ or ‘add by URL’. The Download file button gives a one-time copy that does not update.", "दूसरे ऐप: ‘सदस्यता’ या ‘यूआरएल से जोड़ें’ ढूँढें। ‘फ़ाइल डाउनलोड करें’ से एक बार की प्रति मिलती है, जो आगे नहीं बदलती।")}</li>
<li>${L("Calendar apps decide how often they check the link; some take a day or more to show changes.", "लिंक कितनी बार देखा जाए, यह कैलेंडर ऐप तय करता है; कुछ ऐप बदलाव दिखाने में एक दिन या अधिक लेते हैं।")}</li>
</ul></details>
<div class="rm-preview" data-rm-preview hidden><h3>${L("Next in this calendar", "इस कैलेंडर में आगे")}</h3><ol data-rm-next></ol>
<p class="small muted">${L("Dates are calculated by this site for the chosen place. Local almanacs can differ by a day.", "तिथियाँ चुने हुए स्थान के लिए इसी साइट ने निकाली हैं। स्थानीय पंचांगों में एक दिन का अन्तर हो सकता है।")}</p></div>
</section>

<section class="rm-sec" id="notifications" aria-labelledby="rm-h-push">
<h2 class="sec-title" id="rm-h-push">${L("3. Notifications from this site", "३. इस साइट से सूचनाएँ")}</h2>
<p>${L("Your browser shows a short notice at the times you choose, even when this site is closed. You can turn it off here at any time, or in your browser's settings.",
  "आपके चुने हुए समय पर ब्राउज़र एक छोटी सूचना दिखाता है, साइट बन्द हो तब भी। इसे यहाँ या ब्राउज़र की सेटिंग में कभी भी बन्द कर सकते हैं।")}</p>
<p class="rm-note" data-rm-ios>${L("iPhone and iPad: notifications from websites work only on iOS 16.4 or later, and only after you add this site to the Home Screen (Share, then Add to Home Screen) and open it from there.",
  "आईफ़ोन और आईपैड: वेबसाइट की सूचनाएँ केवल आईओएस १६.४ या उसके बाद के संस्करण में आती हैं, और तभी जब आप इस साइट को होम स्क्रीन पर जोड़ें (‘शेयर’, फिर ‘होम स्क्रीन पर जोड़ें’) और वहीं से खोलें।")}</p>
<p class="rm-note" data-rm-unsupported hidden>${L("This browser cannot show notifications from websites. The calendar link above works in every calendar app.", "यह ब्राउज़र वेबसाइट की सूचनाएँ नहीं दिखा सकता। ऊपर का कैलेंडर लिंक हर कैलेंडर ऐप में चलता है।")}</p>
<form class="rm-form" data-rm-form>
<table class="rm-ev"><thead><tr><th scope="col">${L("Day", "दिन")}</th><th scope="col" id="rm-col-e">${L("Evening before", "एक शाम पहले")}</th><th scope="col" id="rm-col-d">${L("On the day", "उसी दिन")}</th></tr></thead><tbody>${evRows}</tbody></table>
<div class="rm-times">
<label class="kf"><span>${L("Evening notice at", "शाम की सूचना का समय")}</span><select data-rm-pm>${timeOpts(15, 23, "19:00")}</select></label>
<label class="kf"><span>${L("Morning notice at", "सुबह की सूचना का समय")}</span><select data-rm-am>${timeOpts(3, 11, "06:00")}</select></label>
</div>
<div class="rm-daily"><label class="rm-check"><input type="checkbox" data-rm-daily-on> ${L("A daily reminder for your practice, at", "अपनी दैनिक साधना की रोज़ याद, इस समय")}</label>
<label class="kf rm-daily-time"><span class="rm-sr">${L("Time of the daily reminder", "दैनिक याद का समय")}</span><select data-rm-daily>${timeOpts(0, 23, "06:30")}</select></label></div>
<p class="small muted">${L("Notifications use the language this page is in when you save.", "सहेजते समय यह पृष्ठ जिस भाषा में हो, सूचनाएँ उसी भाषा में आएँगी।")}</p>
<div class="rm-actions">
<button type="submit" class="btn primary" data-rm-on>${L("Turn on notifications", "सूचनाएँ चालू करें")}</button>
<button type="submit" class="btn primary" data-rm-save hidden>${L("Save changes", "बदलाव सहेजें")}</button>
<button type="button" class="btn" data-rm-test hidden>${L("Send a test", "जाँच के लिए एक सूचना भेजें")}</button>
<button type="button" class="btn ghost" data-rm-off hidden>${L("Turn off", "सूचनाएँ बन्द करें")}</button>
</div>
<p class="rm-status" data-rm-status role="status" aria-live="polite"></p>
</form>
</section>

<section class="rm-sec rm-privacy" id="privacy" aria-labelledby="rm-h-privacy">
<h2 class="sec-title" id="rm-h-privacy">${L("What is stored", "क्या रखा जाता है")}</h2>
<ul>
<li>${L("Calendar link: nothing about you. The place and the days are in the link itself. The server makes the calendar when your app asks and keeps that copy for 12 hours so it need not calculate again.",
  "कैलेंडर लिंक: आपके बारे में कुछ नहीं। स्थान और दिन लिंक में ही होते हैं। आपका ऐप माँगता है तब सर्वर कैलेंडर बनाता है और दोबारा गणना से बचने के लिए वह प्रति १२ घंटे रखता है।")}</li>
<li>${L("Notifications: the push address your browser gives (issued by Google, Mozilla, Apple or Microsoft, depending on the browser), your place rounded to about 11 km, your choices and the time of the next notice. No email, no IP address, no account. A push carries no text; when one arrives, your browser fetches the words from this site.",
  "सूचनाएँ: आपके ब्राउज़र का दिया पुश-पता (ब्राउज़र के अनुसार गूगल, मोज़िला, एप्पल या माइक्रोसॉफ़्ट का), लगभग ११ किलोमीटर तक गोल किया गया आपका स्थान, आपकी पसंद और अगली सूचना का समय। न ईमेल, न आईपी पता, न खाता। पुश अपने साथ कोई शब्द नहीं लाता; उसके आने पर ब्राउज़र शब्द इसी साइट से लेता है।")}</li>
<li>${L("Turning notifications off deletes all of this at once. It is also deleted when the push service says the address no longer works.",
  "सूचनाएँ बन्द करते ही यह सब तुरन्त मिट जाता है। पुश सेवा बताए कि पता अब काम नहीं करता, तब भी मिटा दिया जाता है।")}</li>
<li>${L("To stop misuse, the server counts sign-ups from each network for one day, using a scrambled (hashed) form of the IP address that is deleted after a day.",
  "दुरुपयोग रोकने के लिए सर्वर एक दिन तक हर नेटवर्क से हुए पंजीकरण गिनता है; इसके लिए आईपी पते का एक बदला हुआ (हैश) रूप रखा जाता है, जो एक दिन बाद मिट जाता है।")}</li>
<li>${L("Your choices on this page are also kept in this browser, so the page remembers them.", "इस पृष्ठ पर आपकी पसंद इसी ब्राउज़र में भी रखी जाती है, ताकि पृष्ठ उन्हें याद रखे।")}</li>
</ul>
</section>
</div>`;

  page({ path: "/reminders/", title: { en: "Reminders", hi: "व्रत-पर्व सूचना" },
    desc: "Vrat and festival dates for your city in Google, Apple or Outlook calendar, or as browser notifications. No account, nothing personal stored.",
    active: "/reminders/", scripts: ["/assets/reminders.js"],
    data: { rm: { places: Object.entries(PLACES).map(([k, p]) => [k, p.en, p.hi, p.tz]), groups: GROUPS } }, body });
  H.INDEX.push({ u: "/reminders/", k: "page", g: "", en: "Reminders: vrat and festival calendar, notifications", hi: "व्रत-पर्व सूचना, कैलेंडर",
    x: "reminder calendar ics google apple outlook notification ekadashi purnima amavasya alert subscribe सूचना याद कैलेंडर एकादशी" });
}
