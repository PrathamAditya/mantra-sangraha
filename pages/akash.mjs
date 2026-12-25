// /akash/: the sky now. The grahas among the rashis and nakshatras at any moment, the half of the zodiac above the horizon at
// the visitor's place, and the lagna through the day (assets/akash.js, on the kundli engine). Positions and times only.
export default function (H) {
  const { page, L, crumbs, INDEX } = H;
  const step = (n, en, hi) => `<button type="button" class="btn" data-ak-step="${n}">${L(en, hi)}</button>`;
  page({
    path: "/akash/",
    title: { en: "The sky now: grahas, rashis and lagna", hi: "आकाश: ग्रह, राशि और लग्न" },
    desc: "Where the nine grahas stand now among the rashis and nakshatras, which are retrograde, when each changes sign, when it rises, and the lagna table for your place today.",
    active: "/panchang/",
    bodyClass: "ak-page",
    scripts: ["/assets/vendor/astronomy.min.js", "/assets/kundli.js", "/assets/panchang.js", "/assets/akash.js"],
    body: `
<div class="wrap">${crumbs([["/panchang/", { en: "Panchang", hi: "पंचांग" }], [null, { en: "The sky now", hi: "आकाश" }]])}
<header class="page-head"><h1>${L("The sky now", "आकाश")}</h1>
<p>${L("The nine grahas among the twelve rashis and twenty-seven nakshatras, for your place and any moment. The shaded half is below the horizon.", "नौ ग्रह, बारह राशियों और सत्ताईस नक्षत्रों के बीच, आपके स्थान और किसी भी समय के लिए। छायांकित आधा भाग क्षितिज के नीचे है।")}</p></header>
<noscript><p class="tipbox">${L("The positions are worked out in your browser, so JavaScript must be on.", "स्थितियाँ आपके ब्राउज़र में निकाली जाती हैं, इसलिए जावास्क्रिप्ट चालू होनी चाहिए।")}</p></noscript>
<div class="ak" data-ak>
  <div class="ak-top">
    <div class="ak-wheel" data-ak-wheel></div>
    <div class="ak-side">
      <p class="ak-when"><b data-ak-when></b><br><span><span data-ak-place></span> <a href="/panchang/#place">${L("Change place", "स्थान बदलें")}</a></span></p>
      <dl class="ak-facts"><div><dt>${L("Rising now (lagna)", "अभी का लग्न")}</dt><dd data-ak-asc></dd></div><div><dt>${L("The Moon is in", "चन्द्रमा")}</dt><dd data-ak-mo></dd></div></dl>
      <label class="ak-lab">${L("Time of day", "दिन का समय")}<input type="range" min="0" max="1439" step="5" data-ak-time></label>
      <label class="ak-lab">${L("Date", "तारीख़")}<input type="date" min="1800-01-01" max="2150-12-31" data-ak-date></label>
      <p class="ak-btns">${step(-1, "Previous day", "पिछला दिन")}${step(1, "Next day", "अगला दिन")}<button type="button" class="btn primary" data-ak-now>${L("Now", "अभी")}</button></p>
      <p class="small muted">${L("Move the time to watch the sky turn: a new rashi rises about every two hours. Choose a graha in the wheel or the table to find it in both.", "समय खिसकाएँ और आकाश को घूमते देखें: लगभग हर दो घण्टे में नई राशि उदित होती है। चक्र या सारणी में कोई ग्रह चुनें, वह दोनों में दिखेगा।")}</p>
    </div>
  </div>
  <h2 class="sec-title">${L("The nine grahas", "नवग्रह")}</h2>
  <div class="tscroll ak-t"><table class="ktable ak-table"><thead><tr><th scope="col">${L("Graha", "ग्रह")}</th><th scope="col">${L("Rashi", "राशि")}</th><th scope="col">${L("Nakshatra", "नक्षत्र")}</th><th scope="col">${L("Motion", "गति")}</th><th scope="col">${L("Next rashi", "अगली राशि")}</th><th scope="col">${L("Rises", "उदय")}</th></tr></thead><tbody data-ak-rows></tbody></table></div>
  <h2 class="sec-title" id="lagna">${L("Lagna through the day", "दिन भर के लग्न")}</h2>
  <p>${L("The rashi rising in the east, from this sunrise to the next.", "पूर्व में उदित होती राशि, इस सूर्योदय से अगले सूर्योदय तक।")}</p>
  <div data-ak-lagna></div>
</div>
<section class="ak-notes"><h2 class="sec-title">${L("How this is worked out", "यह कैसे निकाला गया")}</h2>
<p>${L("The positions come from the same engine as the kundli on this site: sidereal, with the Lahiri ayanamsa and the mean node for Rahu and Ketu. The lagna is the point of the zodiac on the eastern horizon at your latitude and longitude. <a href=\"/kundli/method/\">The method, with sources</a>.", "स्थितियाँ इसी साइट की कुण्डली वाली गणना से हैं: निरयण, लाहिड़ी अयनांश, राहु-केतु के लिए मध्यम पात। लग्न राशिचक्र का वह बिन्दु है जो आपके अक्षांश-देशान्तर पर पूर्वी क्षितिज पर है। <a href=\"/kundli/method/\">विधि, स्रोत सहित</a>।")}</p>
<p>${L("“Rises” is for the calendar day shown, at a level horizon. Mercury and any graha close to the Sun may be up and still not be seen. This page gives positions and times; it reads no results from them. For your own chart, <a href=\"/kundli/\">make a kundli</a>; for the day’s tithi and muhurtas, see the <a href=\"/panchang/\">panchang</a>.", "“उदय” दिखाई गई तारीख़ का है, समतल क्षितिज पर। बुध और सूर्य के पास का कोई भी ग्रह उदित होकर भी न दिखे, यह सम्भव है। यह पृष्ठ स्थिति और समय बताता है, उनसे फल नहीं निकालता। अपनी जन्म कुण्डली के लिए <a href=\"/kundli/\">कुण्डली बनाएँ</a>; आज की तिथि और मुहूर्त <a href=\"/panchang/\">पंचांग</a> में हैं।")}</p></section>
</div>`
  });
  INDEX.push({ u: "/akash/", k: "tool", g: "", en: "The sky now: grahas, rashis and the lagna table", hi: "आकाश: ग्रह, राशि और लग्न सारणी",
    x: "sky now planets today graha gochar transit position retrograde vakri lagna table udaya lagna ascendant rising sign moon nakshatra mercury retrograde saturn jupiter rahu ketu ग्रह गोचर वक्री मार्गी लग्न सारणी उदय लग्न ग्रह स्थिति आज का गोचर शनि गुरु राहु केतु चन्द्र नक्षत्र राशि परिवर्तन" });
}
