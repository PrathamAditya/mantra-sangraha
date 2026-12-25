// My Sadhana (/sadhana/): the practitioner's own niyam, sankalp and record. Everything lives in localStorage
// ("sadhana", see assets/sadhana.js); this module writes the page frame, the forms and the list of things to pick from.
export default function (H) {
  const { page, L, esc, crumbs, INDEX, TEXT_KINDS } = H;

  // what can go into the niyam: every text, mantra and Gita chapter in the search index
  const KINDS_OK = new Set([...TEXT_KINDS, "mantra", "gita"]);
  const pick = INDEX.filter((r) => KINDS_OK.has(r.k)).map((r) => {
    const ref = r.k === "mantra" ? r.u.replace("/mantra/#", "") : r.k === "gita" ? "gita-" + r.u.split("/")[2] : r.u.split("/")[2];
    return [ref, r.k, r.en, r.hi, r.u];
  });

  const wdBoxes = (name) => [["Sun", "रवि"], ["Mon", "सोम"], ["Tue", "मंगल"], ["Wed", "बुध"], ["Thu", "गुरु"], ["Fri", "शुक्र"], ["Sat", "शनि"]]
    .map(([en, hi], i) => `<label class="sd-chip"><input type="checkbox" name="${name}" value="${i}" checked><span>${L(en, hi)}</span></label>`).join("");
  const whenSel = (attr) => `<select ${attr}>
      <option value="" data-en="Any time" data-hi="किसी भी समय">Any time</option>
      <option value="m" data-en="Morning" data-hi="प्रातः">Morning</option>
      <option value="d" data-en="Midday" data-hi="मध्याह्न">Midday</option>
      <option value="e" data-en="Evening" data-hi="सायं">Evening</option>
      <option value="n" data-en="Night" data-hi="रात्रि">Night</option></select>`;
  const numIn = (attr, val, label) => `<input type="text" inputmode="numeric" autocomplete="off" class="sd-num" data-sd-num ${attr} value="${val}" aria-label="${esc(label)}">`;
  const VRATS = [["ekadashi", "Ekadashi", "एकादशी"], ["pradosh", "Pradosh", "प्रदोष"], ["purnima", "Purnima", "पूर्णिमा"], ["amavasya", "Amavasya", "अमावस्या"],
    ["sankashti", "Sankashti Chaturthi", "संकष्टी चतुर्थी"], ["vinayaka-chaturthi", "Vinayaka Chaturthi", "विनायक चतुर्थी"], ["masik-shivratri", "Masik Shivratri", "मासिक शिवरात्रि"]];

  const body = `<div class="wrap narrow sd" data-sd-page>
${crumbs([[null, { en: "My Sadhana", hi: "मेरी साधना" }]])}
<header class="page-head"><h1>${L("My Sadhana", "मेरी साधना")}</h1>
<p>${L("Your own niyam, the practice you keep each day, with your sankalps and a record of the days kept. It is stored in this browser and needs no connection.",
  "आपका अपना नियम, यानी रोज़ की साधना, आपके संकल्प और नियम निभाए गए दिनों का लेखा। यह इसी ब्राउज़र में रहता है और इसके लिए इंटरनेट नहीं चाहिए।")} ${L('<a href="/dhyana/">Sit in meditation</a> or <a href="/japa/">count a mala</a>.', '<a href="/dhyana/">ध्यान में बैठें</a> या <a href="/japa/">माला जपें</a>।')}</p></header>
<nav class="sd-jump" aria-label="${esc("On this page")}"><a href="#sd-today">${L("Today", "आज")}</a><a href="#sd-niyam">${L("Niyam", "नियम")}</a><a href="#sd-sankalp">${L("Sankalp", "संकल्प")}</a><a href="#sd-record">${L("Record", "लेखा")}</a><a href="#sd-data">${L("Your data", "आपका डेटा")}</a></nav>
<noscript><p class="note">${L("This page keeps your practice in the browser and needs JavaScript.", "यह पृष्ठ आपकी साधना ब्राउज़र में रखता है, इसके लिए जावास्क्रिप्ट चाहिए।")}</p></noscript>

<section class="sd-sec" id="sd-today" aria-labelledby="sd-today-h">
  <h2 class="sec-title" id="sd-today-h">${L("Today", "आज")}</h2>
  <p class="sd-date" data-sd-date></p>
  <div class="sd-vrat" data-sd-vrat aria-live="polite"></div>
  <div data-sd-today></div>
</section>

<section class="sd-sec" id="sd-niyam" aria-labelledby="sd-niyam-h">
  <h2 class="sec-title" id="sd-niyam-h">${L("Niyam", "नियम")}</h2>
  <p class="muted sd-lead">${L("The list of what you do each day, or on chosen days. Change the days, the time of day and the count of any item; removing an item keeps its past days in the record.",
    "रोज़ या चुने हुए दिनों में आप जो करते हैं, उसकी सूची। किसी भी चीज़ के दिन, समय और संख्या बदल सकते हैं; हटाने पर भी उसके बीते दिन लेखे में बने रहते हैं।")}</p>
  <ol class="sd-items" data-sd-items></ol>
  <details class="sd-box" data-sd-addbox>
    <summary>${L("Add to your niyam", "नियम में जोड़ें")}</summary>
    <form class="sd-form" data-sd-add novalidate>
      <fieldset class="sd-kinds"><legend>${L("What to add", "क्या जोड़ें")}</legend>
        <label><input type="radio" name="sdk" value="text" checked> ${L("A prayer or text", "कोई पाठ या स्तोत्र")}</label>
        <label><input type="radio" name="sdk" value="japa"> ${L("Japa of a mantra", "मन्त्र का जप")}</label>
        <label><input type="radio" name="sdk" value="gita"> ${L("A Gita reading plan", "गीता पाठ का क्रम")}</label>
        <label><input type="radio" name="sdk" value="vrat"> ${L("A vrat", "कोई व्रत")}</label>
        <label><input type="radio" name="sdk" value="free"> ${L("Your own practice", "अपना कोई नियम")}</label>
      </fieldset>
      <div class="sd-f" data-sd-f="text japa">
        <label class="kf"><span data-sd-qlabel>${L("Find a prayer", "पाठ खोजें")}</span><input type="search" autocomplete="off" data-sd-q data-ph-en="Type a name, for example Hanuman Chalisa" data-ph-hi="नाम लिखें, जैसे हनुमान चालीसा" placeholder="Type a name"></label>
        <ul class="sd-picks" data-sd-picks></ul>
        <p class="sd-chosen" data-sd-chosen hidden></p>
      </div>
      <div class="sd-f" data-sd-f="japa">
        <label class="sd-check"><input type="checkbox" data-sd-ownm> ${L("A mantra that is not on this site", "ऐसा मन्त्र जो इस साइट पर नहीं है")}</label>
        <label class="kf" data-sd-ownname hidden><span>${L("Name of the mantra", "मन्त्र का नाम")}</span><input type="text" maxlength="80" data-sd-mname></label>
        <label class="kf sd-kn"><span>${L("Malas a day (108 each)", "दिन में कितनी माला (हर माला १०८)")}</span>${numIn("data-sd-malas", 1, "Malas a day")}</label>
      </div>
      <div class="sd-f" data-sd-f="text">
        <label class="kf sd-kn"><span>${L("Times a day", "दिन में कितनी बार")}</span>${numIn("data-sd-times", 1, "Times a day")}</label>
      </div>
      <div class="sd-f" data-sd-f="gita">
        <fieldset class="sd-plans"><legend>${L("Reading plan", "पाठ का क्रम")}</legend>
          <label><input type="radio" name="sdplan" value="plan-18" checked> <span><b>${L("The Gita in 18 days", "१८ दिन में गीता")}</b><small>${L("A chapter a day", "प्रतिदिन एक अध्याय")}</small></span></label>
          <label><input type="radio" name="sdplan" value="plan-30"> <span><b>${L("The Gita in 30 days", "३० दिन में गीता")}</b><small>${L("About 23 verses a day; a day never runs across two chapters", "प्रतिदिन लगभग २३ श्लोक; एक दिन का पाठ दो अध्यायों में नहीं बँटता")}</small></span></label>
          <label><input type="radio" name="sdplan" value="plan-700"> <span><b>${L("A verse a day", "प्रतिदिन एक श्लोक")}</b><small>${L("All 700 verses, one each day", "सभी ७०० श्लोक, प्रतिदिन एक")}</small></span></label>
        </fieldset>
        <p class="small muted">${L("The next reading comes up only after you finish the one before, so a missed day does not leave you behind.", "अगला पाठ पिछला पूरा होने पर ही आता है, इसलिए कोई दिन छूट जाए तो आप पीछे नहीं होते।")}</p>
      </div>
      <div class="sd-f" data-sd-f="vrat">
        <label class="kf"><span>${L("Vrat", "व्रत")}</span><select data-sd-vratsel>${VRATS.map(([id, en, hi]) => `<option value="${id}" data-en="${en}" data-hi="${hi}">${en}</option>`).join("")}</select></label>
        <p class="small muted">${L("A vrat appears in Today on the day it falls, worked out for your place from the panchang. Read about each one on <a href=\"/vrat/\">Vrat</a>.", "व्रत उसी दिन ‘आज’ में दिखता है जिस दिन वह पड़ता है; तिथि आपके स्थान के पंचांग से निकाली जाती है। हर व्रत के बारे में <a href=\"/vrat/\">व्रत</a> पृष्ठ पर पढ़ें।")}</p>
      </div>
      <div class="sd-f" data-sd-f="free">
        <label class="kf"><span>${L("Name", "नाम")}</span><input type="text" maxlength="80" data-sd-fname data-ph-en="For example: Sandhya vandana, water to the Tulsi" data-ph-hi="जैसे: सन्ध्या वन्दन, तुलसी को जल" placeholder="For example: Sandhya vandana"></label>
      </div>
      <fieldset class="sd-wd sd-f" data-sd-f="text japa gita free"><legend>${L("Days", "दिन")}</legend><div class="sd-chips">${wdBoxes("sdwd")}</div></fieldset>
      <label class="kf sd-f sd-when" data-sd-f="text japa gita free vrat"><span>${L("Time of day", "दिन का समय")}</span>${whenSel("data-sd-when")}</label>
      <p class="sd-err" data-sd-adderr role="alert" hidden></p>
      <button type="submit" class="btn primary">${L("Add", "जोड़ें")}</button>
    </form>
  </details>
</section>

<section class="sd-sec" id="sd-sankalp" aria-labelledby="sd-sankalp-h">
  <h2 class="sec-title" id="sd-sankalp-h">${L("Sankalp", "संकल्प")}</h2>
  <p class="muted sd-lead">${L("A resolve to keep one item of your niyam for a set number of days, or until a total count is reached. You can pause it, and mark it complete when you are done.",
    "नियम की किसी एक चीज़ को तय दिनों तक, या एक कुल संख्या पूरी होने तक निभाने का निश्चय। इसे रोका जा सकता है, और पूरा होने पर पूर्ण चिह्नित किया जा सकता है।")}</p>
  <div class="sd-vows" data-sd-vows></div>
  <details class="sd-box" data-sd-vowbox>
    <summary>${L("Take a sankalp", "संकल्प लें")}</summary>
    <form class="sd-form" data-sd-vowform novalidate>
      <label class="kf"><span>${L("Practice", "किस नियम का")}</span><select data-sd-vitem></select></label>
      <p class="small muted" data-sd-vnoitem hidden>${L("First add the practice to your niyam above.", "पहले ऊपर नियम में वह चीज़ जोड़ें।")}</p>
      <fieldset class="sd-kinds"><legend>${L("Kind of sankalp", "संकल्प का प्रकार")}</legend>
        <label><input type="radio" name="sdv" value="days" checked> ${L("Every day for a number of days", "कुछ दिनों तक प्रतिदिन")}</label>
        <label data-sd-vcountopt><input type="radio" name="sdv" value="count"> ${L("Reach a total count", "एक कुल संख्या पूरी करना")}</label>
      </fieldset>
      <div class="sd-f" data-sd-v="days">
        <label class="kf sd-kn"><span>${L("Number of days", "कितने दिन")}</span>${numIn("data-sd-vdays", 40, "Number of days")}</label>
        <div class="sd-presets" data-sd-presets="days"></div>
        <p class="small muted" data-sd-vper></p>
      </div>
      <div class="sd-f" data-sd-v="count" hidden>
        <label class="kf sd-kn"><span data-sd-vcountl>${L("Total count", "कुल संख्या")}</span>${numIn("data-sd-vcount", "1,25,000", "Total count")}</label>
        <div class="sd-presets" data-sd-presets="count"></div>
        <label class="kf sd-kn"><span>${L("Within how many days (optional)", "कितने दिनों में (वैकल्पिक)")}</span>${numIn("data-sd-vdur", "", "Within how many days")}</label>
      </div>
      <label class="kf"><span>${L("Begins", "आरम्भ")}</span><select data-sd-vstart>
        <option value="0" data-en="Today" data-hi="आज">Today</option><option value="1" data-en="Tomorrow" data-hi="कल">Tomorrow</option><option value="x" data-en="Another date" data-hi="कोई और दिन">Another date</option></select></label>
      <label class="kf" data-sd-vdatew hidden><span>${L("Date", "तारीख़")}</span><input type="date" data-sd-vdate></label>
      <label class="kf"><span>${L("Note (optional)", "टिप्पणी (वैकल्पिक)")}</span><input type="text" maxlength="200" data-sd-vnote data-ph-en="For example, the purpose of the sankalp" data-ph-hi="जैसे, संकल्प का उद्देश्य" placeholder="For example, the purpose of the sankalp"></label>
      <p class="small muted">${L("The numbers offered are ones people commonly choose; they are popular practice, not rules from a text. Follow your guru or family tradition for an anushthan.",
        "यहाँ दी गई संख्याएँ वे हैं जो लोग प्रायः चुनते हैं; ये लोक-प्रचलित हैं, किसी ग्रन्थ के नियम नहीं। अनुष्ठान के लिए अपने गुरु या कुल-परम्परा का पालन करें।")}</p>
      <p class="sd-err" data-sd-vowerr role="alert" hidden></p>
      <button type="submit" class="btn primary">${L("Take this sankalp", "यह संकल्प लें")}</button>
    </form>
  </details>
  <div class="sd-goals" data-sd-goals hidden></div>
</section>

<section class="sd-sec" id="sd-record" aria-labelledby="sd-record-h">
  <h2 class="sec-title" id="sd-record-h">${L("Record", "लेखा")}</h2>
  <p class="muted sd-lead">${L("A day counts as kept when everything due that day was done. Days with nothing due are left blank and do not break a run. A new day begins at midnight.",
    "जिस दिन उस दिन का पूरा नियम हुआ, वह दिन पूरा गिना जाता है। जिन दिनों कुछ तय नहीं था, वे ख़ाली रहते हैं और क्रम नहीं तोड़ते। नया दिन आधी रात से शुरू होता है।")}</p>
  <p class="sd-empty" data-sd-norecord hidden>${L("The record begins on the day you add your first niyam.", "लेखा उस दिन से शुरू होता है जिस दिन आप पहला नियम जोड़ते हैं।")}</p>
  <div data-sd-recordbody>
  <div class="sd-runs" data-sd-runs></div>
  <div class="sd-yearbar"><button type="button" class="btn ghost" data-sd-year="-1">${L("Previous year", "पिछला वर्ष")}</button><b data-sd-yearl></b><button type="button" class="btn ghost" data-sd-year="1">${L("Next year", "अगला वर्ष")}</button></div>
  <div class="sd-year" data-sd-yeargrid></div>
  <div class="sd-legend" aria-hidden="true"><span><i class="sd-l-n"></i>${L("Nothing due", "कुछ तय नहीं")}</span><span><i class="sd-l0"></i>${L("None done", "कुछ नहीं हुआ")}</span><span><i class="sd-l1"></i>${L("Some", "कुछ")}</span><span><i class="sd-l2"></i>${L("Half or more", "आधा या अधिक")}</span><span><i class="sd-l3"></i>${L("All", "पूरा")}</span></div>
  <div class="sd-day" data-sd-daypanel></div>
  <h3 class="sd-h3">${L("Each practice, last 30 days", "हर नियम, पिछले ३० दिन")}</h3>
  <div class="sd-hist" data-sd-hist></div>
  </div>
  <div class="sd-weekopt">
    <label class="sd-check"><input type="checkbox" data-sd-weekmark checked> ${L("Show the seven-day mark on the home page", "मुख्य पृष्ठ पर सात दिन का चिह्न दिखाएँ")}</label>
    <p class="small muted">${L("A plain row of the last seven days under your practice on Today. A missed day is only left unmarked.", "आज पर आपकी साधना के नीचे पिछले सात दिनों की सादी पंक्ति। छूटा हुआ दिन बस बिना चिह्न रहता है।")}</p>
  </div>
</section>

<section class="sd-sec" id="sd-data" aria-labelledby="sd-data-h">
  <h2 class="sec-title" id="sd-data-h">${L("Your data", "आपका डेटा")}</h2>
  <p class="muted sd-lead">${L("Your sadhana is kept in this browser. If you sign in, it is also saved with your account so it appears on your other devices. The backup file is JSON, meant to be restored on another device, not read.",
    "आपकी साधना इसी ब्राउज़र में रहती है। साइन इन करने पर यह आपके खाते में भी सहेजी जाती है, ताकि आपके दूसरे डिवाइस पर भी दिखे। बैकअप फ़ाइल मशीन द्वारा पढ़ी जाने वाली होती है, दूसरे डिवाइस पर वापस लाने के लिए, पढ़ने के लिए नहीं।")}</p>
  <div class="sd-databtns">
    <button type="button" class="btn" data-sd-export>${L("Save a backup file (JSON)", "बैकअप फ़ाइल सहेजें")}</button>
    <label class="btn sd-file">${L("Restore from a file", "फ़ाइल से वापस लाएँ")}<input type="file" accept="application/json,.json" data-sd-import></label>
    <button type="button" class="btn" data-sd-print>${L("Print a niyam card", "नियम-पत्र छापें")}</button>
    <button type="button" class="btn sd-danger" data-sd-erase>${L("Erase my sadhana data", "मेरी साधना का डेटा मिटाएँ")}</button>
  </div>
  <p class="small muted">${L("Restoring adds the file to what is already here: for each item, sankalp and day, the more recent version is kept.", "फ़ाइल से वापस लाने पर वह यहाँ पहले से मौजूद डेटा में जुड़ती है: हर नियम, संकल्प और दिन का नया रूप रखा जाता है।")}</p>
  <p class="sd-msg" data-sd-datamsg role="status"></p>
</section>
<div class="sd-card" data-sd-card></div>
</div>`;

  page({ path: "/sadhana/", title: { en: "My Sadhana", hi: "मेरी साधना" }, active: "/sadhana/", bodyClass: "sd-page",
    desc: "Your daily niyam, sankalps and a record of the days kept: prayers, japa targets, Gita reading plans and vrat days, kept privately in your browser.",
    scripts: ["/assets/vendor/astronomy.min.js", "/assets/kundli.js", "/assets/panchang.js", "/assets/sadhana.js", "/assets/sadhana-page.js"],
    data: { sadhana: { pick } }, body });

  H.INDEX.push({ u: "/sadhana/", k: "tool", g: "", en: "My Sadhana: daily niyam, sankalp and record", hi: "मेरी साधना: नित्य नियम, संकल्प और लेखा",
    x: "sadhana my sadhana niyam nitya niyam daily practice sankalp vow anushthan japa target mala count tracker habit gita reading plan 18 days vrat ekadashi record "
      + "साधना मेरी साधना नियम नित्य नियम दैनिक साधना संकल्प अनुष्ठान जप लक्ष्य माला गिनती गीता पाठ व्रत एकादशी लेखा" });
}
