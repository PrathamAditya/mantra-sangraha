/* Mantra Sangraha: beej (bija) mantras. Loaded by build.mjs after data.js (extra-src hook).
   1. Adds sourced beej mantras to window.MANTRAS (type "beej"): the seven Navagraha beej mantras not already on the site
      (Surya and Shani are in data.js) and two more. They then appear on /mantra/, in search and in the japa mala.
   2. window.BIJA, BIJA_GRAHA, BIJA_SRC: the data for the guide at /beej/ (pages/beej.mjs).
   Every reading of a syllable comes from a text that was read for this page; the source key is given with it (BIJA_SRC).
   Popular forms with no older source are labelled as popular. Nothing here is a substitute for initiation. */

(function () {
  const L = window.MANTRAS;
  const M = (id, god, tags, tEn, tHi, sa, rom, mEn, mHi, uEn, uHi) => {
    if (L.some((m) => m.id === id)) return;
    // keep the list grouped by deity (the japa mala picker shows one heading per run of a deity): insert after the
    // deity's last mantra; the Navagraha mantras go after Shani's, next to Surya's and Shani's own beej mantras
    const last = (g) => L.map((m) => m.god).lastIndexOf(g);
    let at = last(god);
    if (at < 0 && god === "navagraha") at = last("shani");
    L.splice(at < 0 ? L.length : at + 1, 0, { id, god, type: "beej", tags: tags.split(" "), t: { en: tEn, hi: tHi }, sa, rom, m: { en: mEn, hi: mHi }, u: { en: uEn, hi: uHi } });
  };
  const KAL = "The Kalyan Upasana Anka (Gita Press, Gorakhpur, January 1968, pp. 533–534)";
  const KAL_HI = "कल्याण उपासना अंक (गीताप्रेस, गोरखपुर, जनवरी १९६८, पृ. ५३३–५३४)";
  const SEED = "The seed syllables are not translated.";
  const SEED_HI = "बीज अक्षरों का अनुवाद नहीं किया जाता।";
  // the Navagraha beej mantras of the popular manuals (Surya and Shani are already in data.js: surya-beej, shani-beej)
  const G = (id, short, en, hi, dat, datRom, bij, bijRom, dayEn, dayHi, n, nHi, note, noteHi) => M(id, "navagraha", "planets",
    `${short} Beej Mantra`, `${hi} बीज मन्त्र`,
    `ॐ ${bij} सः ${dat} नमः ॥`, `Om ${bijRom} Sah ${datRom} Namah`,
    `Om, the seed syllables ${bijRom} Sah: salutations to ${en}. ${SEED}`,
    `ॐ, बीज अक्षर ${bij} सः: ${hi} को नमस्कार। ${SEED_HI}`,
    `The beej mantra of ${short} as given in popular manuals for the worship of the nine grahas. ${KAL} gives a japa count of ${n}${note ? `; ${note}` : ""}. ${dayEn}`,
    `नवग्रह पूजा की प्रचलित पुस्तकों में दिया गया ${hi} का बीज मन्त्र। ${KAL_HI} में जप-संख्या ${nHi} दी गई है${noteHi ? `; ${noteHi}` : ""}। ${dayHi}`);

  G("chandra-beej", "Chandra", "Chandra, the Moon", "चन्द्र", "चन्द्राय", "Chandraya", "श्रां श्रीं श्रौं", "Shraam Shreem Shraum",
    "Monday is the Moon’s day.", "सोमवार चन्द्र का वार है।", "11,000", "११,०००");
  G("mangal-beej", "Mangal", "Mangal (Bhauma), Mars", "मंगल", "भौमाय", "Bhaumaya", "क्रां क्रीं क्रौं", "Kraam Kreem Kraum",
    "Tuesday is the day of Mars.", "मंगलवार मंगल का वार है।", "10,000", "१०,०००");
  G("budh-beej", "Budh", "Budh, Mercury", "बुध", "बुधाय", "Budhaya", "ब्रां ब्रीं ब्रौं", "Braam Breem Braum",
    "Wednesday is the day of Mercury.", "बुधवार बुध का वार है।", "19,000", "१९,०००",
    "another manual, the Sarvadeva Havana Paddhati (2015), gives 9,000", "एक अन्य पुस्तक, सर्वदेव हवन पद्धति (२०१५), में ९,००० है");
  G("brihaspati-beej", "Brihaspati", "Brihaspati (Guru), Jupiter", "बृहस्पति", "गुरवे", "Gurave", "ग्रां ग्रीं ग्रौं", "Graam Greem Graum",
    "Thursday is the day of Jupiter.", "गुरुवार बृहस्पति का वार है।", "19,000", "१९,०००");
  G("shukra-beej", "Shukra", "Shukra, Venus", "शुक्र", "शुक्राय", "Shukraya", "द्रां द्रीं द्रौं", "Draam Dreem Draum",
    "Friday is the day of Venus.", "शुक्रवार शुक्र का वार है।", "6,000", "६,०००",
    "another manual, the Sarvadeva Havana Paddhati (2015), gives 16,000", "एक अन्य पुस्तक, सर्वदेव हवन पद्धति (२०१५), में १६,००० है");
  G("rahu-beej", "Rahu", "Rahu", "राहु", "राहवे", "Rahave", "भ्रां भ्रीं भ्रौं", "Bhraam Bhreem Bhraum",
    "Rahu has no weekday of its own.", "राहु का अपना कोई वार नहीं है।", "18,000", "१८,०००");
  G("ketu-beej", "Ketu", "Ketu", "केतु", "केतवे", "Ketave", "स्रां स्रीं स्रौं", "Sraam Sreem Sraum",
    "Ketu has no weekday of its own.", "केतु का अपना कोई वार नहीं है।", "17,000", "१७,०००");

  M("chandra-saum", "navagraha", "planets",
    "Chandra Mantra: Saum Somaya Namah", "चन्द्र मन्त्र: सौं सोमाय नमः",
    "सौं सोमाय नमः ॥",
    "Saum Somaya Namah",
    "Saum: salutations to Soma, the Moon. Saum is the seed syllable; the mantra has six syllables.",
    "सौं: सोम (चन्द्र) को नमस्कार। सौं बीज अक्षर है; मन्त्र में छह अक्षर हैं।",
    "The six-syllable Moon mantra that the Mantra Maharnava (Bombay, 1924; purva khanda, taranga 11) gives from the Sharada Tilaka, with Bhrigu as its rishi, pankti as its metre and Saum as its seed.",
    "छह अक्षरों का चन्द्र मन्त्र, जिसे मन्त्रमहार्णव (बम्बई, १९२४; पूर्वखण्ड, ग्यारहवाँ तरंग) शारदातिलक से देता है: ऋषि भृगु, छन्द पंक्ति, बीज सौं।");

  M("durga-ashtakshara", "durga", "devotion",
    "Durga Ashtakshara Mantra", "दुर्गा अष्टाक्षर मन्त्र",
    "ॐ ह्रीं दुं दुर्गायै नमः ॥",
    "Om Hreem Dum Durgayai Namah",
    "Om, Hreem, Dum: salutations to Durga. Hreem is the maya bija and Dum is Durga’s own seed syllable; eight syllables in all.",
    "ॐ, ह्रीं, दुं: दुर्गा को नमस्कार। ह्रीं माया बीज है और दुं दुर्गा का अपना बीज; कुल आठ अक्षर।",
    "The eight-syllable Durga mantra of the Brihat Tantrasara (ch. 2, Durga mantras, v. 95), in the reading it quotes from the commentator Bhatta. Mantras of this kind are traditionally received from a guru; see the guide to beej mantras.",
    "बृहत् तन्त्रसार (परिच्छेद २, दुर्गा मन्त्र, श्लोक ९५) का आठ अक्षरों का दुर्गा मन्त्र, उस पाठ में जो वह टीकाकार भट्ट से उद्धृत करता है। ऐसे मन्त्र परम्परा से गुरु से लिए जाते हैं; बीज मन्त्रों का परिचय देखें।");
})();

/* ---------- sources read for /beej/ ---------- */
(function () {
window.BIJA_SRC = {
  varada: { t: { en: "Varada Tantra ch. 6, as quoted in the Pranatoshini; tr. Sir John Woodroffe (Arthur Avalon), The Garland of Letters (1922), ch. 26 “Bija-mantra”", hi: "वरदा तन्त्र, षष्ठ पटल, प्राणतोषिणी में उद्धृत; अनुवाद: सर जॉन वुडरफ़ (आर्थर एवलॉन), द गार्लैंड ऑफ़ लेटर्स (१९२२), अध्याय २६ ‘बीज मन्त्र’" }, url: "https://archive.org/details/GarlandOfLettersOrStudiesInTheMantraShastra" },
  garland: { t: { en: "Sir John Woodroffe (Arthur Avalon), The Garland of Letters (Madras: Ganesh & Co.; London: Luzac & Co., 1922)", hi: "सर जॉन वुडरफ़ (आर्थर एवलॉन), द गार्लैंड ऑफ़ लेटर्स (मद्रास: गणेश एण्ड कम्पनी; लन्दन: लुज़ैक एण्ड कम्पनी, १९२२)" }, url: "https://archive.org/details/GarlandOfLettersOrStudiesInTheMantraShastra" },
  deviup: { t: { en: "Devi Upanishad (Devi Atharvashirsha), Sanskrit Wikisource", hi: "देव्युपनिषद् (देवी अथर्वशीर्ष), संस्कृत विकिस्रोत" }, url: "https://sa.wikisource.org/wiki/%E0%A4%A6%E0%A5%87%E0%A4%B5%E0%A5%8D%E0%A4%AF%E0%A5%81%E0%A4%AA%E0%A4%A8%E0%A4%BF%E0%A4%B7%E0%A4%A4%E0%A5%8D" },
  sakta: { t: { en: "The Śākta Upaniṣads, with the commentary of Upanishad-brahma-yogin, ed. A. Mahadeva Sastri (Adyar Library, 1925), pp. 558–559", hi: "शाक्त उपनिषद्, उपनिषद्-ब्रह्म-योगी की टीका सहित, सं. ए. महादेव शास्त्री (अड्यार लाइब्रेरी, १९२५), पृ. ५५८–५५९" }, url: "https://archive.org/details/wg1245" },
  kularnava: { t: { en: "Kularnava Tantra, Sanskrit Wikisource", hi: "कुलार्णव तन्त्र, संस्कृत विकिस्रोत" }, url: "https://sa.wikisource.org/wiki/%E0%A4%95%E0%A5%81%E0%A4%B2%E0%A4%BE%E0%A4%B0%E0%A5%8D%E0%A4%A3%E0%A4%B5%E0%A4%A4%E0%A4%A8%E0%A5%8D%E0%A4%A4%E0%A5%8D%E0%A4%B0%E0%A4%AE%E0%A5%8D" },
  ts1: { t: { en: "Brihat Tantrasara of Krishnananda Agamavagisha, ch. 1, Sanskrit Wikisource", hi: "कृष्णानन्द आगमवागीश का बृहत् तन्त्रसार, प्रथम परिच्छेद, संस्कृत विकिस्रोत" }, url: "https://sa.wikisource.org/wiki/%E0%A4%AC%E0%A5%83%E0%A4%B9%E0%A4%A4%E0%A5%8D-%E0%A4%A4%E0%A4%A8%E0%A5%8D%E0%A4%A4%E0%A5%8D%E0%A4%B0%E0%A4%B8%E0%A4%BE%E0%A4%B0%E0%A4%83/%E0%A4%AA%E0%A4%B0%E0%A4%BF%E0%A4%9A%E0%A5%8D%E0%A4%9B%E0%A5%87%E0%A4%A6%E0%A4%83_%E0%A5%A6%E0%A5%A7" },
  ts2: { t: { en: "Brihat Tantrasara, ch. 2, Sanskrit Wikisource", hi: "बृहत् तन्त्रसार, द्वितीय परिच्छेद, संस्कृत विकिस्रोत" }, url: "https://sa.wikisource.org/wiki/%E0%A4%AC%E0%A5%83%E0%A4%B9%E0%A4%A4%E0%A5%8D-%E0%A4%A4%E0%A4%A8%E0%A5%8D%E0%A4%A4%E0%A5%8D%E0%A4%B0%E0%A4%B8%E0%A4%BE%E0%A4%B0%E0%A4%83/%E0%A4%AA%E0%A4%B0%E0%A4%BF%E0%A4%9A%E0%A5%8D%E0%A4%9B%E0%A5%87%E0%A4%A6%E0%A4%83_%E0%A5%A6%E0%A5%A8" },
  ts4: { t: { en: "Brihat Tantrasara, ch. 4, Sanskrit Wikisource", hi: "बृहत् तन्त्रसार, चतुर्थ परिच्छेद, संस्कृत विकिस्रोत" }, url: "https://sa.wikisource.org/wiki/%E0%A4%AC%E0%A5%83%E0%A4%B9%E0%A4%A4%E0%A5%8D-%E0%A4%A4%E0%A4%A8%E0%A5%8D%E0%A4%A4%E0%A5%8D%E0%A4%B0%E0%A4%B8%E0%A4%BE%E0%A4%B0%E0%A4%83/%E0%A4%AA%E0%A4%B0%E0%A4%BF%E0%A4%9A%E0%A5%8D%E0%A4%9B%E0%A5%87%E0%A4%A6%E0%A4%83_%E0%A5%A6%E0%A5%AA" },
  mandukya: { t: { en: "Mandukya Upanishad (on this site, from Sanskrit Wikisource)", hi: "माण्डूक्य उपनिषद् (इस साइट पर, संस्कृत विकिस्रोत से)" }, site: "mandukya-upanishad" },
  gaa: { t: { en: "Ganapati Atharvashirsha (on this site)", hi: "गणपति अथर्वशीर्ष (इस साइट पर)" }, site: "ganapati-atharvashirsha" },
  kunjika: { t: { en: "Siddha Kunjika Stotram (on this site; not yet proof-read)", hi: "सिद्ध कुंजिका स्तोत्र (इस साइट पर; अभी प्रूफ़ नहीं पढ़ा गया)" }, site: "siddha-kunjika-stotram" },
  kalyan: { t: { en: "Kalyan, Upasana Anka (year 42, Gita Press, Gorakhpur, January 1968), “Navagraha-upasana”, pp. 533–534", hi: "कल्याण, उपासना अंक (वर्ष ४२, गीताप्रेस, गोरखपुर, जनवरी १९६८), ‘नवग्रह-उपासना’, पृ. ५३३–५३४" } },
  havana: { t: { en: "Vishnu K. Acharya, Sarvadeva Havana Paddhati (Mathura: Vishnu Vimal Publications, 2015), navagraha section", hi: "विष्णु के. आचार्य, सर्वदेव हवन पद्धति (मथुरा: विष्णु विमल पब्लिकेशन्स, २०१५), नवग्रह प्रकरण" } },
  marnava: { t: { en: "Mantra Maharnava (Bombay: Shri Venkateshvar Steam Press, 1924), purva khanda, taranga 11, Chandra mantra", hi: "मन्त्रमहार्णव (बम्बई: श्रीवेंकटेश्वर स्टीम प्रेस, १९२४), पूर्वखण्ड, ग्यारहवाँ तरंग, चन्द्र मन्त्र" }, url: "https://archive.org/details/ntkg-mantra-maharnava-by-madhava-raya-vaidya-sanskrit-t" },
  jayanti: { t: { en: "Jayanti Mangala Kali (on this site)", hi: "जयन्ती मङ्गला काली (इस साइट पर)" }, url: "/mantra/#durga-jayanti-mangala" },
  kalasarpa: { t: { en: "Kalasarpa-yoga-janana-shanti-karma-prayoga, Sanskrit Wikisource", hi: "कालसर्पयोगजननशान्तिकर्मप्रयोग, संस्कृत विकिस्रोत" }, url: "https://sa.wikisource.org/wiki/%E0%A4%95%E0%A4%BE%E0%A4%B2%E0%A4%B8%E0%A4%B0%E0%A5%8D%E0%A4%AA%E0%A4%AF%E0%A5%8B%E0%A4%97%E0%A4%9C%E0%A4%A8%E0%A4%A8%E0%A4%B6%E0%A4%BE%E0%A4%A8%E0%A5%8D%E0%A4%A4%E0%A4%BF%E0%A4%95%E0%A4%B0%E0%A5%8D%E0%A4%AE%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%AF%E0%A5%8B%E0%A4%97%E0%A4%83" }
};

/* ---------- the syllables ----------
   b: the syllable; rom: roman (English mode only); n: name; d: deity or power; grp: section
   p: the parts as a text reads them: [letter, {en, hi}], with ps (source key) and pr (page or verse)
   x: what other texts say: [{en, hi, s: source key, r: {en, hi} reference, sa?: quoted Sanskrit}]
   say: pronunciation; on: ids on this site that contain the syllable (checked at build) */
const V = (en, hi) => ({ en, hi });
const SORROW = V("dispeller of sorrow", "दुःख हरनेवाला");
const MOTHER = V("mother of the universe", "विश्वमाता");
window.BIJA = [
  { id: "om", grp: "pranava", b: "ॐ", rom: "Om", n: V("Om, the pranava", "ॐ, प्रणव"), d: V("Brahman; the great seed (mahabija) from which the other seed syllables come", "ब्रह्म; महाबीज, जिससे अन्य बीज अक्षर निकलते हैं"),
    p: [["अ", V("the waking state, Vaishvanara: the first measure (mantra 9)", "जाग्रत अवस्था, वैश्वानर: पहली मात्रा (मन्त्र ९)")], ["उ", V("the dream state, Taijasa: the second measure (mantra 10)", "स्वप्न अवस्था, तैजस: दूसरी मात्रा (मन्त्र १०)")], ["म", V("deep sleep, Prajna: the third measure (mantra 11)", "सुषुप्ति, प्राज्ञ: तीसरी मात्रा (मन्त्र ११)")], ["अमात्र", V("the fourth, without measure: beyond dealings, the stilling of the world of appearance, peace (mantra 12)", "चतुर्थ, मात्रारहित: व्यवहार से परे, प्रपंच का उपशम, शान्त (मन्त्र १२)")]],
    ps: "mandukya", pr: V("mantras 8–12", "मन्त्र ८–१२"),
    x: [{ en: "“Om: this syllable is all this. Past, present and future, all is Om; and whatever is beyond the three times, that too is Om.”", hi: "“ॐ, यह अक्षर ही यह सब है। भूत, वर्तमान और भविष्य, सब ॐकार ही है; और जो तीनों कालों से परे है, वह भी ॐकार ही है।”", s: "mandukya", r: V("mantra 1", "मन्त्र १") },
      { en: "Woodroffe calls Om the great seed-mantra (mahabija), the source of all the other seed syllables, and explains that as heard by the ear it is the joining (sandhi) of a, u and m.", hi: "वुडरफ़ ॐ को महाबीज कहते हैं, जो अन्य सभी बीज अक्षरों का स्रोत है, और समझाते हैं कि कान से सुना जानेवाला ॐ अ, उ और म की सन्धि है।", s: "garland", r: V("ch. 26, p. 240", "अध्याय २६, पृ. २४०") }],
    say: V("The three sounds a, u and m join into one long o that closes in the nasal. Woodroffe describes it as sounded as if from the navel, deep and unbroken, ending high in the nose where the chandrabindu is sounded (The Garland of Letters, p. 241).", "अ, उ और म तीनों ध्वनियाँ मिलकर एक लम्बा ‘ओ’ बनती हैं, जो अनुनासिक में समाप्त होता है। वुडरफ़ के अनुसार इसे मानो नाभि से उठती गहरी, अटूट ध्वनि के रूप में बोला जाता है, जो नासिका के ऊपरी भाग में, जहाँ चन्द्रबिन्दु का उच्चारण होता है, पूरी होती है (द गार्लैंड ऑफ़ लेटर्स, पृ. २४१)।"),
    on: ["universal-om", "mandukya-upanishad", "ganapati-atharvashirsha"] },

  { id: "aim", grp: "shakti", b: "ऐं", rom: "Aim", n: V("Aim, the seed of speech", "ऐं, वाणी का बीज"), d: V("Sarasvati (Vani)", "सरस्वती (वाणी)"),
    p: [["ऐ", V("Sarasvati", "सरस्वती")], ["बिन्दु", SORROW]], ps: "varada", pr: V("p. 245", "पृ. २४५"),
    pn: V("This is the seed of Sarasvati; with it Vani is worshipped.", "यह सरस्वती का बीज है; इससे वाणी की पूजा की जाती है।"),
    x: [{ en: "The Devi Upanishad gives the nine-syllable Navarna mantra in code, and its first word is वाक्, speech. Its commentator Upanishad-brahma-yogin reads the two verses as the Navarna of Mahachandi: “चामुण्डा विच्चे” with the seeds he calls yoni, maya and manmatha.", hi: "देव्युपनिषद् नौ अक्षरों का नवार्ण मन्त्र संकेत में देता है, और उसका पहला शब्द है ‘वाक्’, वाणी। उसके टीकाकार उपनिषद्-ब्रह्म-योगी इन दो श्लोकों को महाचण्डी का नवार्ण पढ़ते हैं: योनि, माया और मन्मथ नामक बीजों के साथ “चामुण्डा विच्चे”।", s: "sakta", r: V("Devi Upanishad 22–23 and commentary", "देव्युपनिषद् २२–२३ और टीका"), sa: "वाङ्माया ब्रह्मभूस्तस्मात्षष्ठं वक्त्रसमन्वितम् ।" },
      { en: "The Siddha Kunjika Stotram salutes the three seeds of the Navarna one by one; the first is “ऐंकारी सृष्टिरूपायै”, she who is ऐं, the form of creation.", hi: "सिद्ध कुंजिका स्तोत्र नवार्ण के तीनों बीजों को एक-एक करके नमन करता है; पहला है “ऐंकारी सृष्टिरूपायै”, ऐं-रूपा, सृष्टि का रूप।", s: "kunjika", find: "ऐंकारी" }],
    say: V("The vowel ai followed by the nasal. There is no consonant.", "‘ऐ’ स्वर और उसके बाद अनुस्वार। इसमें कोई व्यंजन नहीं है।"),
    on: ["saraswati-om-aim", "durga-navarna", "siddha-kunjika-stotram"] },

  { id: "hrim", grp: "shakti", b: "ह्रीं", rom: "Hreem", n: V("Hreem, the maya bija", "ह्रीं, माया बीज"), d: V("Bhuvaneshvari; the digests also call it the maya, lajja or bhuvaneshi seed", "भुवनेश्वरी; तन्त्र-संग्रह इसे माया, लज्जा या भुवनेशी बीज भी कहते हैं"),
    p: [["ह", V("Shiva", "शिव")], ["र", V("Prakriti", "प्रकृति")], ["ई", V("Mahamaya", "महामाया")], ["नाद", MOTHER], ["बिन्दु", SORROW]], ps: "varada", pr: V("p. 244", "पृ. २४४"),
    pn: V("With it Bhuvaneshvari is worshipped.", "इससे भुवनेश्वरी की पूजा की जाती है।"),
    x: [{ en: "The Tantrasara gives the seed of Bhuvaneshvari in code and explains it: Nakulisha is ह, fire is र, the left eye is ई, the half-moon is the anusvara.", hi: "तन्त्रसार भुवनेश्वरी का बीज संकेत में देता है और उसकी व्याख्या करता है: नकुलीश ह है, अग्नि र, वामनेत्र ई, अर्धचन्द्र अनुस्वार।", s: "ts2", r: V("Bhuvaneshvari mantras, v. 23", "भुवनेश्वरी मन्त्र, श्लोक २३"), sa: "नकुलीशोऽग्निमारूढो वामनेत्रार्द्धचन्द्रवान् ।\nबीजं तस्याः समाख्यातं सेवितं सिद्धिकांक्षिभिः ॥" },
      { en: "The Devi Upanishad describes the same syllable: sky (ह) joined with ई, with fire (र), bright with the half-moon, “the seed of the Devi”, the one-syllable mantra on which pure-minded ascetics meditate. The 1925 Adyar edition reads वियदीकार (with ई); the Wikisource text has वियदाकार. Its commentator calls this the one-syllable mantra of Bhuvaneshi.", hi: "देव्युपनिषद् इसी अक्षर का वर्णन करता है: आकाश (ह) ई से युक्त, अग्नि (र) के साथ, अर्धचन्द्र से शोभित, “देवी का बीज”, वह एकाक्षर मन्त्र जिसका शुद्धचित्त यति ध्यान करते हैं। १९२५ के अड्यार संस्करण में ‘वियदीकार’ (ई सहित) पाठ है; विकिस्रोत के पाठ में ‘वियदाकार’। टीकाकार इसे भुवनेशी का एकाक्षर मन्त्र कहते हैं।", s: "sakta", r: V("Devi Upanishad 20–21 and commentary", "देव्युपनिषद् २०–२१ और टीका"), sa: "वियदीकारसंयुक्तं वीतिहोत्रसमन्वितम् ।\nअर्धेन्दुलसितं देव्या बीजं सर्वार्थसाधकम् ॥" },
      { en: "That ह stands for the sky and र for fire is stated in the Dakshinamurti Samhita, which the Tantrasara quotes to explain the name Bhuvaneshvari.", hi: "ह आकाश का और र अग्नि का द्योतक है, यह दक्षिणामूर्ति संहिता में कहा गया है, जिसे तन्त्रसार भुवनेश्वरी नाम की व्याख्या में उद्धृत करता है।", s: "ts2", r: V("Bhuvaneshvari mantras, v. 24", "भुवनेश्वरी मन्त्र, श्लोक २४"), sa: "हकारो व्योम … विकारे सति रेफेण साक्षद्वह्निस्वरूपिणी ।" },
      { en: "The Siddha Kunjika Stotram: “ह्रींकारी प्रतिपालिका”, she who is ह्रीं, the protector.", hi: "सिद्ध कुंजिका स्तोत्र: “ह्रींकारी प्रतिपालिका”, ह्रीं-रूपा, पालन करनेवाली।", s: "kunjika", find: "ह्रींकारी" }],
    say: V("h and r are said together as one cluster, then a long ee, then the nasal.", "ह और र एक साथ संयुक्त रूप में, फिर दीर्घ ई, फिर अनुस्वार।"),
    on: ["durga-navarna", "lakshmi-beej", "surya-beej", "durga-ashtakshara", "siddha-kunjika-stotram"] },

  { id: "shrim", grp: "shakti", b: "श्रीं", rom: "Shreem", n: V("Shreem, the seed of Lakshmi", "श्रीं, लक्ष्मी का बीज"), d: V("Lakshmi (Shri); the digests also call it the rama seed", "लक्ष्मी (श्री); तन्त्र-संग्रह इसे रमा बीज भी कहते हैं"),
    p: [["श", V("Mahalakshmi", "महालक्ष्मी")], ["र", V("wealth", "धन")], ["ई", V("satisfaction", "तुष्टि")], ["नाद", V("apara (Woodroffe: perhaps the lower Brahman, or Ishvara)", "अपर (वुडरफ़: सम्भवतः अपर ब्रह्म या ईश्वर)")], ["बिन्दु", SORROW]], ps: "varada", pr: V("pp. 244–245", "पृ. २४४–२४५"),
    pn: V("This is the seed of the goddess Lakshmi; with it the goddess is worshipped.", "यह लक्ष्मी देवी का बीज है; इससे देवी की पूजा की जाती है।"),
    x: [{ en: "The Tantrasara gives the seed of Shri in code: the letter after व (that is, श), mounted on fire (र), with the left eye (ई) and the moon (the anusvara).", hi: "तन्त्रसार श्री का बीज संकेत में देता है: व के बाद का अक्षर (अर्थात् श), अग्नि (र) पर आरूढ़, वामनेत्र (ई) और चन्द्र (अनुस्वार) सहित।", s: "ts2", r: V("Lakshmi mantras, v. 5", "लक्ष्मी मन्त्र, श्लोक ५"), sa: "वान्तं वह्निसमारूढं वामनेत्रेन्दुसंयुतम् ।\nबीजमेतत् श्रियो देव्याः …" }],
    say: V("sh and r together as one cluster, a long ee, then the nasal.", "श और र एक साथ संयुक्त रूप में, दीर्घ ई, फिर अनुस्वार।"),
    on: ["lakshmi-beej"] },

  { id: "klim", grp: "shakti", b: "क्लीं", rom: "Kleem", n: V("Kleem, the kama bija", "क्लीं, काम बीज"), d: V("Kamadeva, or, as some say, Krishna", "कामदेव, या कुछ के मत में कृष्ण"),
    p: [["क", V("Kamadeva, or according to some Krishna", "कामदेव, या कुछ के अनुसार कृष्ण")], ["ल", V("Indra", "इन्द्र")], ["ई", V("contentment", "तुष्टि")], ["अं", V("the giver of happiness and sorrow (as Woodroffe translates it)", "सुख और दुःख देनेवाला (वुडरफ़ के अनुवाद के अनुसार)")]], ps: "varada", pr: V("p. 245", "पृ. २४५"),
    pn: V("“Thus the meaning of the kama bija is told to you.”", "“इस प्रकार काम बीज का अर्थ तुम्हें बताया गया।”"),
    x: [{ en: "It is the third seed of the Navarna. Upanishad-brahma-yogin, commenting on the Devi Upanishad, names it the manmatha seed; Manmatha is a name of Kama.", hi: "यह नवार्ण का तीसरा बीज है। देव्युपनिषद् के टीकाकार उपनिषद्-ब्रह्म-योगी इसे मन्मथ बीज कहते हैं; मन्मथ कामदेव का नाम है।", s: "sakta", r: V("commentary on Devi Upanishad 22–23", "देव्युपनिषद् २२–२३ की टीका") },
      { en: "The Siddha Kunjika Stotram: “क्लींकारी कामरूपिण्यै”, she who is क्लीं, in the form of Kama.", hi: "सिद्ध कुंजिका स्तोत्र: “क्लींकारी कामरूपिण्यै”, क्लीं-रूपा, कामरूपिणी।", s: "kunjika", find: "क्लींकारी" }],
    say: V("k and l together as one cluster, a long ee, then the nasal.", "क और ल एक साथ संयुक्त रूप में, दीर्घ ई, फिर अनुस्वार।"),
    on: ["krishna-kleem", "durga-navarna", "siddha-kunjika-stotram"] },

  { id: "krim", grp: "shakti", b: "क्रीं", rom: "Kreem", n: V("Kreem, the seed of Kali", "क्रीं, काली का बीज"), d: V("Kali", "काली"),
    p: [["क", V("Kali", "काली")], ["र", V("Brahma", "ब्रह्मा")], ["ई", V("Mahamaya", "महामाया")], ["नाद", MOTHER], ["बिन्दु", SORROW]], ps: "varada", pr: V("p. 244", "पृ. २४४"),
    pn: V("With it the goddess Kalika is worshipped, for the ending of sorrow.", "इससे दुःख की शान्ति के लिए कालिका देवी की पूजा की जाती है।"),
    x: [{ en: "Woodroffe, introducing these readings: “the Devatas of Kring, Hring and Rang are Kali, Maya and Agni respectively.”", hi: "इन अर्थों की भूमिका में वुडरफ़ लिखते हैं कि क्रीं, ह्रीं और रं के देवता क्रमशः काली, माया और अग्नि हैं।", s: "garland", r: V("ch. 26, p. 242", "अध्याय २६, पृ. २४२") },
      { en: "The Siddha Kunjika Stotram: “क्रां क्रीं क्रुं कालिका देवि”.", hi: "सिद्ध कुंजिका स्तोत्र: “क्रां क्रीं क्रुं कालिका देवि”।", s: "kunjika", find: "कालिका देवि" }],
    say: V("k and r together as one cluster, a long ee, then the nasal.", "क और र एक साथ संयुक्त रूप में, दीर्घ ई, फिर अनुस्वार।"),
    on: ["kali-om-kreem", "siddha-kunjika-stotram"] },

  { id: "hum", grp: "deva", b: "हूं", alt: "हुं", rom: "Hum (Hoom)", n: V("Hum, the armour (varma) bija", "हूं, वर्म (कवच) बीज"), d: V("Shiva with Bhairava; the syllable of the armour", "शिव और भैरव; कवच का अक्षर"),
    p: [["ह", V("Shiva", "शिव")], ["ऊ", V("Bhairava", "भैरव")], ["नाद", V("the supreme (para)", "पर, परम")], ["बिन्दु", SORROW]], ps: "varada", pr: V("pp. 245–246", "पृ. २४५–२४६"),
    pn: V("“Here the three that make the varma bija are told to you.”", "“यहाँ वर्म बीज बनानेवाले तीनों तुम्हें बताए गए।”"),
    x: [{ en: "In the six-limbed nyasa that precedes worship, the fifth limb is “कवचाय हुं”, to the armour, hum.", hi: "पूजा से पहले के षडंग न्यास में पाँचवाँ अंग है “कवचाय हुं”, कवच के लिए हुं।", s: "ts2", r: V("e.g. the nyasa of the Sarasvati mantras", "जैसे सरस्वती मन्त्रों का न्यास") },
      { en: "In the Tara kavacha quoted in the Tantrasara, ॐ, ह्रीं, स्त्रीं, हूं and फट् each guard a part of the body; हूं guards the heart.", hi: "तन्त्रसार में उद्धृत तारा कवच में ॐ, ह्रीं, स्त्रीं, हूं और फट् एक-एक अंग की रक्षा करते हैं; हूं हृदय की।", s: "ts4", r: V("Tara kavacha, vv. 2–3", "तारा कवच, श्लोक २–३"), sa: "हूंकारः पातु हृदये भवानीशक्तिरूपधृक् ।" }],
    say: V("Written both हूं, with a long u, and हुं, with a short u; the Tantrasara itself uses both. The vowel is followed by the nasal.", "इसे दीर्घ ऊ के साथ हूं और ह्रस्व उ के साथ हुं, दोनों तरह लिखा जाता है; स्वयं तन्त्रसार में दोनों रूप हैं। स्वर के बाद अनुस्वार आता है।"),
    on: ["siddha-kunjika-stotram"] },

  { id: "gam", grp: "deva", b: "गं", rom: "Gam", n: V("Gam, the seed of Ganesha", "गं, गणेश का बीज"), d: V("Ganesha", "गणेश"),
    p: [["ग", V("the first form", "पूर्व रूप")], ["अ", V("the middle form", "मध्यम रूप")], ["अनुस्वार", V("the last form", "अन्त्य रूप")], ["बिन्दु", V("the upper form", "उत्तर रूप")], ["नाद", V("the joining", "सन्धान")]], ps: "gaa", pr: V("the passage ending “सैषा गणेशविद्या”", "“सैषा गणेशविद्या” पर समाप्त होनेवाला अंश"), find: "गणादिं",
    pn: V("“This is the Ganesha-vidya.” The passage then gives the mantra in full: ॐ गं गणपतये नमः.", "“सैषा गणेशविद्या।” इसके बाद पूरा मन्त्र दिया गया है: ॐ गं गणपतये नमः।"),
    x: [{ en: "The Ganapati Atharvashirsha builds the syllable aloud: say first the first letter of गण, then the first of the vowels, the anusvara after them, shining with the half-moon, strengthened by the tara (ॐ).", hi: "गणपति अथर्वशीर्ष इस अक्षर को बोलकर बनाता है: पहले ‘गण’ का आदि अक्षर, फिर वर्णों का आदि (अ), उसके बाद अनुस्वार, अर्धचन्द्र से शोभित, तार (ॐ) से युक्त।", s: "gaa", find: "गणादिं", sa: "गणादिं पूर्वमुच्चार्य वर्णादींस्तदनन्तरम् ।\nअनुस्वारः परतरः ॥ अर्धेन्दुलसितम् । तारेण ऋद्धम् ॥" },
      { en: "The Varada Tantra: ग is Ganesha, the bindu the dispeller of sorrow. The Tantrasara gives the seed in code as “पञ्चान्तक bearing the moon”, glossing पञ्चान्तक as ग.", hi: "वरदा तन्त्र: ग गणेश है, बिन्दु दुःख हरनेवाला। तन्त्रसार यह बीज संकेत में “चन्द्र धारण किए पञ्चान्तक” कहकर देता है और पञ्चान्तक का अर्थ ग बताता है।", s: "ts2", r: V("Ganesha mantras, v. 60; Varada Tantra in The Garland of Letters, p. 246", "गणेश मन्त्र, श्लोक ६०; वरदा तन्त्र, द गार्लैंड ऑफ़ लेटर्स, पृ. २४६"), sa: "पञ्चान्तकं शशिधरं बीजं गणपतेर्विदुः ।" }],
    say: V("ga with a short a, then the nasal.", "ग, ह्रस्व अ के साथ, फिर अनुस्वार।"),
    on: ["ganesha-om-gam", "ganapati-atharvashirsha"] },

  { id: "glaum", grp: "deva", b: "ग्लौं", rom: "Glaum", n: V("Glaum, a seed of Ganesha", "ग्लौं, गणेश का एक बीज"), d: V("Ganesha", "गणेश"),
    p: [["ग", V("Ganesha", "गणेश")], ["ल", V("that which pervades", "व्यापक")], ["औ", V("radiance (tejas)", "तेज")], ["बिन्दु", SORROW]], ps: "varada", pr: V("p. 246", "पृ. २४६"),
    pn: V("With it Ganesha is worshipped.", "इससे गणेश की पूजा की जाती है।"),
    x: [{ en: "The Tantrasara’s fire offering to Vighneshvara builds a mantra one seed at a time over ten oblations: ॐ स्वाहा, then ॐ श्रीं …, ॐ श्रीं ह्रीं …, up to ॐ श्रीं ह्रीं क्लीं ग्लौं गं गणपतये वर-वरद … स्वाहा.", hi: "तन्त्रसार में विघ्नेश्वर का होम दस आहुतियों में एक-एक बीज जोड़कर मन्त्र बनाता है: ॐ स्वाहा, फिर ॐ श्रीं …, ॐ श्रीं ह्रीं …, यहाँ तक कि ॐ श्रीं ह्रीं क्लीं ग्लौं गं गणपतये वर-वरद … स्वाहा।", s: "ts4", r: V("homa, v. 28 and after", "होम, श्लोक २८ के बाद") }],
    say: V("g and l together as one cluster, the vowel au, then the nasal.", "ग और ल एक साथ संयुक्त रूप में, ‘औ’ स्वर, फिर अनुस्वार।"),
    on: ["siddha-kunjika-stotram"] },

  { id: "dum", grp: "shakti", b: "दुं", rom: "Dum", n: V("Dum, the seed of Durga", "दुं, दुर्गा का बीज"), d: V("Durga", "दुर्गा"),
    p: [["द", V("Durga", "दुर्गा")], ["उ", V("protection", "रक्षा")], ["नाद", MOTHER], ["बिन्दु", V("“do” (kuru), as a request", "‘करो’ (कुरु), प्रार्थना के रूप में")]], ps: "varada", pr: V("p. 244", "पृ. २४४"),
    x: [{ en: "The Tantrasara gives the eight-syllable Durga mantra in code (अद्रि is द, कर्ण is उ, with the bindu: दुं) and then, quoting the commentator Bhatta, plainly: ॐ, the maya seed, her own seed, “दुर्गायै”, and the heart (नमः). That is ॐ ह्रीं दुं दुर्गायै नमः, where दुं is called Durga’s own seed.", hi: "तन्त्रसार आठ अक्षरों का दुर्गा मन्त्र संकेत में देता है (अद्रि = द, कर्ण = उ, बिन्दु सहित: दुं) और फिर टीकाकार भट्ट को उद्धृत करके सीधे: तार, माया, स्वबीज, ‘दुर्गायै’, फिर हृदय (नमः)। अर्थात् ॐ ह्रीं दुं दुर्गायै नमः, जहाँ दुं को दुर्गा का अपना बीज कहा गया है।", s: "ts2", r: V("Durga mantras, v. 95", "दुर्गा मन्त्र, श्लोक ९५"), sa: "तारो माया स्वबीजञ्च दुर्गायै हृदयं ततः । इति भट्टः ॥" }],
    say: V("da with a short u, then the nasal.", "द, ह्रस्व उ के साथ, फिर अनुस्वार।"),
    on: ["durga-om-dum", "durga-ashtakshara", "siddha-kunjika-stotram"] },

  { id: "haum", grp: "deva", b: "हौं", rom: "Haum", n: V("Haum, the prasada mantra of Shiva", "हौं, शिव का प्रासाद मन्त्र"), d: V("Shiva (Sadashiva)", "शिव (सदाशिव)"),
    p: [["ह", V("Shiva", "शिव")], ["औ", V("Sadashiva", "सदाशिव")], ["शून्य (ं)", SORROW]], ps: "varada", pr: V("p. 243", "पृ. २४३"),
    pn: V("Hence with it Shiva should be worshipped.", "इसलिए इससे शिव की पूजा करनी चाहिए।"),
    x: [{ en: "The Tantrasara opens its Shiva mantras with this syllable: the letter after स (that is, ह), joined with औ, its head adorned with the bindu, “the mantra called Prasada”.", hi: "तन्त्रसार अपने शिव मन्त्रों का आरम्भ इसी अक्षर से करता है: स के बाद का अक्षर (अर्थात् ह), औकार से युक्त, मस्तक पर बिन्दु से भूषित, “प्रासाद नामक मन्त्र”।", s: "ts2", r: V("Shiva mantras, v. 3", "शिव मन्त्र, श्लोक ३"), sa: "सान्तमौकारसंयुक्तं विन्दुभूषितमस्तकम् ।\nप्रासादाख्यो मनुः प्रोक्तो …" }],
    say: V("ha, the vowel au, then the nasal.", "ह, ‘औ’ स्वर, फिर अनुस्वार।"),
    god: "shiva" },

  { id: "kshraum", grp: "deva", b: "क्ष्रौं", rom: "Kshraum", n: V("Kshraum, the seed of Narasimha", "क्ष्रौं, नृसिंह का बीज"), d: V("Narasimha", "नृसिंह"),
    p: [["क्ष", V("Narasimha", "नृसिंह")], ["र", V("Brahma", "ब्रह्मा")], ["औ", V("the teeth that point upward", "ऊर्ध्वदन्त, ऊपर की ओर उठे दाँत")], ["बिन्दु", SORROW]], ps: "varada", pr: V("p. 246", "पृ. २४६"),
    pn: V("With it Narasimha is worshipped.", "इससे नृसिंह की पूजा की जाती है।"),
    x: [{ en: "Among the texts read for this page, only the Varada Tantra (in Woodroffe’s translation) explains this syllable.", hi: "इस पृष्ठ के लिए पढ़े गए ग्रन्थों में केवल वरदा तन्त्र (वुडरफ़ के अनुवाद में) इस अक्षर की व्याख्या करता है।" }],
    say: V("ksha and r together as one cluster, the vowel au, then the nasal.", "क्ष और र एक साथ संयुक्त रूप में, ‘औ’ स्वर, फिर अनुस्वार।"),
    god: "narasimha" },

  { id: "strim", grp: "shakti", b: "स्त्रीं", rom: "Streem", n: V("Streem, the vadhu bija", "स्त्रीं, वधू बीज"), d: V("called the vadhu (bride) seed; in the Tantrasara it is a syllable of Tara’s kavacha", "वधू बीज कहलाता है; तन्त्रसार में यह तारा कवच का एक अक्षर है"),
    p: [["स", V("crossing over difficulties", "दुर्गोत्तारण, कठिनाइयों से पार")], ["त", V("the one who saves (taraka)", "तारक")], ["र", V("liberation", "मुक्ति")], ["ई", V("Mahamaya", "महामाया")], ["नाद", MOTHER], ["बिन्दु", SORROW]], ps: "varada", pr: V("pp. 246–247", "पृ. २४६–२४७"),
    pn: V("“Thus the meaning of the vadhu bija is told to you.”", "“इस प्रकार वधू बीज का अर्थ तुम्हें बताया गया।”"),
    x: [{ en: "In the Tara kavacha quoted in the Tantrasara, स्त्रीं guards the face.", hi: "तन्त्रसार में उद्धृत तारा कवच में स्त्रीं मुख की रक्षा करता है।", s: "ts4", r: V("Tara kavacha, v. 3", "तारा कवच, श्लोक ३"), sa: "स्त्रींकारः सदा वदने लज्जारूपा महेश्वरी ।" }],
    say: V("s, t and r together as one cluster, a long ee, then the nasal.", "स, त और र एक साथ संयुक्त रूप में, दीर्घ ई, फिर अनुस्वार।") },

  { id: "ham", grp: "bhuta", b: "हं", rom: "Ham", n: V("Ham, the seed of space (akasha)", "हं, आकाश का बीज"), d: V("space, ether (akasha); the vishuddha centre", "आकाश; विशुद्ध चक्र"),
    x: [{ en: "“ह is the sky”: the Dakshinamurti Samhita, quoted in the Tantrasara.", hi: "“हकारो व्योम”: दक्षिणामूर्ति संहिता, तन्त्रसार में उद्धृत।", s: "ts2", r: V("Bhuvaneshvari mantras, v. 24", "भुवनेश्वरी मन्त्र, श्लोक २४") }],
    say: V("ha with a short a, then the nasal.", "ह, ह्रस्व अ के साथ, फिर अनुस्वार।") },
  { id: "yam", grp: "bhuta", b: "यं", rom: "Yam", n: V("Yam, the seed of air (vayu)", "यं, वायु का बीज"), d: V("air (vayu); the anahata centre", "वायु; अनाहत चक्र"),
    x: [{ en: "In bhuta-shuddhi the Tantrasara calls यं the seed of air and gives it a smoke-grey colour.", hi: "भूतशुद्धि में तन्त्रसार यं को वायुबीज कहता है और उसका रंग धूम्र बताता है।", s: "ts2", r: V("v. 44", "श्लोक ४४"), sa: "यमिति वायुबीजं धूम्रवर्णं" }],
    say: V("ya with a short a, then the nasal.", "य, ह्रस्व अ के साथ, फिर अनुस्वार।") },
  { id: "ram", grp: "bhuta", b: "रं", rom: "Ram", n: V("Ram, the seed of fire (agni)", "रं, अग्नि का बीज"), d: V("fire (agni, tejas); the manipura centre", "अग्नि (तेज); मणिपूर चक्र"),
    x: [{ en: "In bhuta-shuddhi the Tantrasara calls रं the seed of fire and gives it a red colour. Woodroffe: the devata of रं is Agni.", hi: "भूतशुद्धि में तन्त्रसार रं को वह्निबीज कहता है और उसका रंग लाल बताता है। वुडरफ़: रं के देवता अग्नि हैं।", s: "ts2", r: V("v. 44; The Garland of Letters, p. 242", "श्लोक ४४; द गार्लैंड ऑफ़ लेटर्स, पृ. २४२"), sa: "रमिति वह्निबीजं रक्तवर्णं" }],
    say: V("ra with a short a, then the nasal.", "र, ह्रस्व अ के साथ, फिर अनुस्वार।") },
  { id: "vam", grp: "bhuta", b: "वं", rom: "Vam", n: V("Vam, the seed of water (ap)", "वं, जल का बीज"), d: V("water (ap); the svadhishthana centre", "जल; स्वाधिष्ठान चक्र"),
    x: [{ en: "In bhuta-shuddhi the Tantrasara calls वं the seed of Varuna, lord of the waters.", hi: "भूतशुद्धि में तन्त्रसार वं को वरुणबीज कहता है।", s: "ts2", r: V("v. 44", "श्लोक ४४"), sa: "वमिति वरुणबीजस्य" }],
    say: V("va with a short a, then the nasal.", "व, ह्रस्व अ के साथ, फिर अनुस्वार।") },
  { id: "lam", grp: "bhuta", b: "लं", rom: "Lam", n: V("Lam, the seed of earth (prithivi)", "लं, पृथ्वी का बीज"), d: V("earth (prithivi); the muladhara centre", "पृथ्वी; मूलाधार चक्र"),
    x: [{ en: "In bhuta-shuddhi the Tantrasara calls लं the seed of earth, which makes the body firm again at the end of the rite.", hi: "भूतशुद्धि में तन्त्रसार लं को पृथ्वीबीज कहता है, जिससे विधि के अन्त में देह को फिर दृढ़ माना जाता है।", s: "ts2", r: V("v. 44", "श्लोक ४४"), sa: "लमिति पृथ्विबीजस्य" }],
    say: V("la with a short a, then the nasal.", "ल, ह्रस्व अ के साथ, फिर अनुस्वार।") },

  { id: "phat", grp: "end", b: "फट्", rom: "Phat", n: V("Phat, the syllable of the weapon (astra)", "फट्, अस्त्र का अक्षर"), d: V("the weapon that drives away obstacles", "विघ्न दूर करनेवाला अस्त्र"),
    x: [{ en: "The six-limbed nyasa ends with “अस्त्राय फट्”, to the weapon, phat.", hi: "षडंग न्यास “अस्त्राय फट्” पर समाप्त होता है, अस्त्र के लिए फट्।", s: "ts2", r: V("e.g. the nyasa of the Sarasvati mantras", "जैसे सरस्वती मन्त्रों का न्यास") },
      { en: "Before bhuta-shuddhi the Tantrasara has the worshipper clean the hands with फट्, clap three times rising upward and bind the ten directions with snaps of the fingers; in its diksha rite, obstacles in the air are driven off with “अस्त्राय फट्” and water.", hi: "भूतशुद्धि से पहले तन्त्रसार उपासक से फट् से हाथ शुद्ध करवाता है, ऊपर की ओर तीन ताली और चुटकियों से दसों दिशाओं का बन्धन करवाता है; उसकी दीक्षा-विधि में “अस्त्राय फट्” और जल से आकाश के विघ्न हटाए जाते हैं।", s: "ts2", r: V("v. 43; and ch. 1, in the kalavati diksha", "श्लोक ४३; और परिच्छेद १, कलावती दीक्षा में") },
      { en: "The Kularnava, quoted in the Tantrasara, puts हूं फट् at the end of mantras for fierce rites. This site does not cover such rites.", hi: "तन्त्रसार में उद्धृत कुलार्णव उग्र कर्मों के लिए मन्त्र के अन्त में हूं फट् रखता है। यह साइट ऐसे कर्मों को नहीं लेती।", s: "ts4", r: V("v. 35", "श्लोक ३५") }],
    say: V("It ends in ट् with no vowel after it: phat, not phata.", "अन्त में ट् है, उसके बाद कोई स्वर नहीं: फट्, ‘फट’ नहीं।"),
    on: ["siddha-kunjika-stotram"] },

  { id: "svaha", grp: "end", b: "स्वाहा", rom: "Svaha", n: V("Svaha, the ending for offerings", "स्वाहा, आहुति का अन्त-पद"), d: V("offering into fire; the digests call it vahnivallabha, beloved of fire", "अग्नि में आहुति; तन्त्र-संग्रह इसे वह्निवल्लभा, अग्नि की प्रिया, कहते हैं"),
    x: [{ en: "The Kularnava, quoted in the Tantrasara: in homa and tarpana, स्वाहा; in nyasa and worship, नमः. “In fire offerings say स्वाहा; in worship, नमः everywhere.”", hi: "तन्त्रसार में उद्धृत कुलार्णव: होम और तर्पण में स्वाहा; न्यास और पूजन में नमः। “अग्निकार्य में स्वाहा, अर्चन में सर्वत्र नमः।”", s: "ts4", r: V("vv. 35–36", "श्लोक ३५–३६"), sa: "होमतर्पणयोः स्वाहा न्यासपूजनयोर्नमः ।" },
      { en: "The Tantrasara writes the ten-syllable Sarasvati mantra as “वद वद वाग्वादिनि वह्निवल्लभा”, using वह्निवल्लभा, beloved of fire, for स्वाहा.", hi: "तन्त्रसार दस अक्षरों का सरस्वती मन्त्र “वद वद वाग्वादिनि वह्निवल्लभा” लिखता है, जहाँ स्वाहा के लिए ‘वह्निवल्लभा’ (अग्नि की प्रिया) है।", s: "ts2", r: V("Vagishvari mantras, v. 23", "वागीश्वरी मन्त्र, श्लोक २३") },
      { en: "In the verse जयन्ती मङ्गला काली, Svaha is also a name of the Devi: “स्वाहा स्वधा नमोऽस्तु ते”.", hi: "जयन्ती मङ्गला काली श्लोक में स्वाहा देवी का नाम भी है: “स्वाहा स्वधा नमोऽस्तु ते”।", s: "jayanti" }],
    say: V("sva-haa: both vowels are long.", "स्वा-हा: दोनों स्वर दीर्घ हैं।"),
    on: ["durga-jayanti-mangala"] },

  { id: "namah", grp: "end", b: "नमः", rom: "Namah", n: V("Namah, the ending of worship", "नमः, पूजा का अन्त-पद"), d: V("salutation; the digests call it hridaya, the heart", "नमस्कार; तन्त्र-संग्रह इसे हृदय कहते हैं"),
    x: [{ en: "The Kularnava, quoted in the Tantrasara: नमः in nyasa and worship, and for calming anger, for peace and for affection.", hi: "तन्त्रसार में उद्धृत कुलार्णव: न्यास और पूजन में नमः, तथा क्रोध की शान्ति, शान्ति और प्रीति के लिए।", s: "ts4", r: V("vv. 35–36", "श्लोक ३५–३६"), sa: "क्रोधोपशमने शान्तौ प्रीतौ योज्यं नमो बुधैः ।" },
      { en: "In mantra code नमः is “the heart”: the Durga mantra above ends “दुर्गायै हृदयं”, read as दुर्गायै नमः, and the first limb of nyasa is “हृदयाय नमः”.", hi: "मन्त्र-संकेत में नमः ‘हृदय’ है: ऊपर का दुर्गा मन्त्र “दुर्गायै हृदयं” पर समाप्त होता है, जो ‘दुर्गायै नमः’ पढ़ा जाता है, और न्यास का पहला अंग है “हृदयाय नमः”।", s: "ts2", r: V("Durga mantras, v. 95", "दुर्गा मन्त्र, श्लोक ९५") }],
    say: V("na-mah: the final ः (visarga) is a soft breath after the a.", "न-मः: अन्त का विसर्ग अ के बाद हल्की श्वास है।"),
    on: ["shiva-om-namah-shivaya", "rama-om-shri-ramaya-namah", "ganesha-om-gam"] }
];

/* ---------- the Navagraha beej mantras (Kalyan, Upasana Anka, 1968, pp. 533–534) ----------
   n: japa count printed there; h: count in the Sarvadeva Havana Paddhati (2015), written out in words there */
window.BIJA_GRAHA = [
  { id: "surya-beej", g: V("Surya (Sun)", "सूर्य"), god: "surya", day: V("Sunday", "रविवार"), sa: "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः", n: 7000, h: 7000 },
  { id: "chandra-beej", g: V("Chandra (Moon)", "चन्द्र"), god: "navagraha", day: V("Monday", "सोमवार"), sa: "ॐ श्रां श्रीं श्रौं सः चन्द्राय नमः", n: 11000, h: 11000 },
  { id: "mangal-beej", g: V("Mangal (Mars)", "मंगल"), god: "navagraha", day: V("Tuesday", "मंगलवार"), sa: "ॐ क्रां क्रीं क्रौं सः भौमाय नमः", n: 10000, h: 10000 },
  { id: "budh-beej", g: V("Budh (Mercury)", "बुध"), god: "navagraha", day: V("Wednesday", "बुधवार"), sa: "ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः", n: 19000, h: 9000 },
  { id: "brihaspati-beej", g: V("Brihaspati (Jupiter)", "बृहस्पति"), god: "navagraha", day: V("Thursday", "गुरुवार"), sa: "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः", n: 19000, h: 19000 },
  { id: "shukra-beej", g: V("Shukra (Venus)", "शुक्र"), god: "navagraha", day: V("Friday", "शुक्रवार"), sa: "ॐ द्रां द्रीं द्रौं सः शुक्राय नमः", n: 6000, h: 16000 },
  { id: "shani-beej", g: V("Shani (Saturn)", "शनि"), god: "shani", day: V("Saturday", "शनिवार"), sa: "ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः", n: 23000, h: 23000 },
  { id: "rahu-beej", g: V("Rahu", "राहु"), god: "navagraha", day: null, sa: "ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः", n: 18000, h: 18000 },
  { id: "ketu-beej", g: V("Ketu", "केतु"), god: "navagraha", day: null, sa: "ॐ स्रां स्रीं स्रौं सः केतवे नमः", n: 17000, h: 17000 }
];
})();
