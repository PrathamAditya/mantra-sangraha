// /beej/: a guide to beej (bija) mantras, from the texts. Data: src/beej.js (BIJA, BIJA_GRAHA, BIJA_SRC); styles: assets/css/beej.css.
// Every reading of a syllable cites the text it comes from; popular forms are labelled as popular. Static page, no script.
export default function (H) {
  const { page, L, Lo, esc, nl, crumbs, csec, devNum, translit, TEXT, MANTRA, itemUrl, itemTitle, itemKind, KINDS, GODS, GOD_PROFILES, W } = H;
  const B = W.BIJA || [], GR = W.BIJA_GRAHA || [], SRC = W.BIJA_SRC || {};
  if (!B.length) return;
  const BY = Object.fromEntries(B.map((b) => [b.id, b]));
  const has = (id) => TEXT[id] || MANTRA[id];
  const ext = (href, label) => `<a href="${esc(href)}" rel="noopener">${label}</a>`;
  const used = new Set();   // source keys cited on the page, for the list at the end

  // the verse of a text on this site that contains a phrase, as a link target (#v<n>, as versesHTML numbers them)
  const verseUrl = (id, find) => {
    const t = TEXT[id];
    if (!t) return null;
    const i = find ? t.v.findIndex((v) => v.x.includes(find)) : -1;
    if (find && i < 0) console.warn(`beej: "${find}" not found in ${id}`);
    return `/read/${id}/${i >= 0 ? `#v${i + 1}` : ""}`;
  };
  const srcLabel = (key) => { const s = SRC[key]; if (!s) { console.warn(`beej: unknown source ${key}`); return ""; } used.add(key); return Lo(s.t); };
  const srcHref = (key, find) => { const s = SRC[key] || {}; return s.site ? verseUrl(s.site, find) : s.url || null; };
  // "Source: <title>, <ref>"
  const cite = (key, ref, find) => {
    if (!key) return "";
    const href = srcHref(key, find), lab = srcLabel(key);
    return `<p class="bj-cite">${L("Source", "स्रोत")}: ${href ? ext(href, lab) : lab}${ref ? `, ${Lo(ref)}` : ""}</p>`;
  };
  const num = (n) => L(n.toLocaleString("en-IN"), devNum(n.toLocaleString("en-IN")));

  // a link to a mantra or text on this site; the syllable must be in it (checked here, warned at build)
  const contains = (id, syl) => {
    const m = MANTRA[id], t = TEXT[id];
    const s = m ? m.sa : t ? t.v.map((v) => v.x).join(" ") : "";
    return syl.split("|").some((x) => s.includes(x));
  };
  const onSite = (b) => {
    const ids = (b.on || []).filter((id) => {
      if (!has(id)) { console.warn(`beej: ${b.id}: ${id} is not on the site`); return false; }
      if (!contains(id, [b.b, b.alt].filter(Boolean).join("|"))) console.warn(`beej: ${b.id}: ${id} does not contain ${b.b}`);
      return true;
    });
    const god = b.god && GODS[b.god] && GOD_PROFILES[b.god] ? `<a class="pill" href="/gods/${b.god}/">${Lo(GODS[b.god])}<small>${L("Deity", "देवता")}</small></a>` : "";
    if (!ids.length && !god) return "";
    return `<div class="bj-on"><span class="bj-k">${L("On this site", "इस साइट पर")}</span><div class="pills">${ids.map((id) => `<a class="pill" href="${itemUrl(id)}">${Lo(itemTitle(id))}<small>${Lo(KINDS[itemKind(id)])}</small></a>`).join("")}${god}</div></div>`;
  };

  /* ---------- one syllable ---------- */
  const partsBlock = (b) => {
    if (!b.p) return "";
    const src = b.ps === "gaa" ? L("Ganapati Atharvashirsha", "गणपति अथर्वशीर्ष") : b.ps === "mandukya" ? L("Mandukya Upanishad", "माण्डूक्य उपनिषद्") : L("Varada Tantra", "वरदा तन्त्र");
    return `<div class="bj-parts">
      <p class="bj-k">${L("Its parts, as the", "इसके अंग,")} ${src} ${L("reads them", "के अनुसार")}</p>
      <ol>${b.p.map(([l, m]) => `<li><b lang="sa">${esc(l)}</b><span>${Lo(m)}</span></li>`).join("")}</ol>
      ${b.pn ? `<p class="bj-pn">${Lo(b.pn)}</p>` : ""}
      ${cite(b.ps, b.pr, b.find)}
    </div>`;
  };
  const xBlock = (b) => (b.x || []).length ? `<ul class="bj-x">${b.x.map((x) => `<li><p>${L(esc(x.en), esc(x.hi))}</p>${x.sa ? `<p class="sa" lang="sa">${nl(x.sa)}</p>` : ""}${cite(x.s, x.r, x.find)}</li>`).join("")}</ul>` : "";
  const card = (b, small) => `<article class="bj-card${small ? " bj-small" : ""}" id="${b.id}">
  <div class="bj-head"><p class="bj-glyph" lang="sa">${b.b}</p>${b.alt ? `<p class="bj-alt" lang="sa">${b.alt}</p>` : ""}<p class="rom">${esc(b.rom)}</p></div>
  <div class="bj-body">
    <h3>${Lo(b.n)}</h3>
    <p class="bj-d"><span class="bj-k">${L("Deity or power", "देवता या शक्ति")}</span> ${Lo(b.d)}</p>
    ${partsBlock(b)}
    ${!b.p && b.id === "phat" ? `<p class="bj-none">${L("No letter-by-letter reading of this syllable was found in the texts read for this page.", "इस पृष्ठ के लिए पढ़े गए ग्रन्थों में इस अक्षर की अक्षरशः व्याख्या नहीं मिली।")}</p>` : ""}
    ${xBlock(b)}
    ${b.say ? `<p class="bj-say"><span class="bj-k">${L("Saying it", "उच्चारण")}</span> ${Lo(b.say)}</p>` : ""}
    ${onSite(b)}
  </div>
</article>`;

  const GROUPS = [
    ["pranava", { en: "Om", hi: "ॐ" }, null],
    ["shakti", { en: "Seeds of the Devi", hi: "देवी के बीज" }, { en: "ऐं, ह्रीं and क्लीं are the three seeds of the Navarna mantra, ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे. Strung before a name, seeds make a longer mantra; ending it with नमः, स्वाहा or another ending makes it complete.", hi: "ऐं, ह्रीं और क्लीं नवार्ण मन्त्र ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे के तीन बीज हैं। नाम से पहले जुड़कर बीज लम्बा मन्त्र बनाते हैं; नमः, स्वाहा या किसी अन्य अन्त-पद से मन्त्र पूरा होता है।" }],
    ["deva", { en: "Seeds of other deities", hi: "अन्य देवताओं के बीज" }, null],
    ["bhuta", { en: "Seeds of the five elements", hi: "पंचभूतों के बीज" }, { en: "Woodroffe: the five elements, space, air, fire, water and earth, have their centres in the body from the vishuddha down to the muladhara, and their seed mantras are हं, यं, रं, वं and लं (The Garland of Letters, ch. 1, p. 18; again in ch. 26, p. 243). In bhuta-shuddhi, the purification of the elements with which tantric worship begins, the Tantrasara has the worshipper think of यं, रं, वं and लं in turn with the breath; in the same passage ठं is the seed of the moon (ch. 2, v. 44).", hi: "वुडरफ़: पाँच भूत, आकाश, वायु, अग्नि, जल और पृथ्वी, शरीर में विशुद्ध से मूलाधार तक के केन्द्रों में हैं, और उनके बीज मन्त्र हं, यं, रं, वं और लं हैं (द गार्लैंड ऑफ़ लेटर्स, अध्याय १, पृ. १८; फिर अध्याय २६, पृ. २४३)। भूतशुद्धि में, जिससे तान्त्रिक पूजा आरम्भ होती है, तन्त्रसार उपासक से श्वास के साथ क्रम से यं, रं, वं और लं का चिन्तन करवाता है; उसी प्रसंग में ठं चन्द्रबीज है (परिच्छेद २, श्लोक ४४)।" }],
    ["end", { en: "Endings: फट्, स्वाहा, नमः", hi: "अन्त-पद: फट्, स्वाहा, नमः" }, { en: "These close a mantra rather than open it. The Kularnava, quoted in the Tantrasara (ch. 4, vv. 35–36), says which ending goes with which act.", hi: "ये मन्त्र को आरम्भ नहीं, पूरा करते हैं। तन्त्रसार (परिच्छेद ४, श्लोक ३५–३६) में उद्धृत कुलार्णव बताता है कि किस कर्म में कौन-सा अन्त-पद लगता है।" }]
  ];
  for (const b of B) if (!GROUPS.some(([g]) => g === b.grp)) console.warn(`beej: ${b.id} has unknown group ${b.grp}`);
  const groupsHTML = GROUPS.map(([g, t, intro]) => {
    const bs = B.filter((b) => b.grp === g);
    if (!bs.length) return "";
    if (g === "bhuta") used.add("garland").add("ts2");
    return `<section class="bj-group" id="g-${g}"><h3 class="bj-gh">${Lo(t)}</h3>${intro ? `<p class="bj-gi">${Lo(intro)}</p>` : ""}
    <div class="${g === "bhuta" ? "bj-five" : "bj-list"}">${bs.map((b) => card(b, g === "bhuta")).join("\n")}</div></section>`;
  }).join("\n");

  /* ---------- the index of syllables ---------- */
  const short = (b) => ({ en: b.rom.split(" ")[0], hi: b.n.hi.split(", ")[1] || b.n.hi });
  const ORDER = GROUPS.flatMap(([g]) => B.filter((b) => b.grp === g));
  const tiles = `<nav class="bj-index" aria-label="${esc("The syllables on this page")}">${ORDER.map((b) => `<a class="bj-tile" href="#${b.id}"><span class="bj-tg" lang="sa">${b.b}</span><small>${Lo(short(b))}</small></a>`).join("")}<a class="bj-tile bj-tile-wide" href="#navagraha"><span class="bj-tg bj-tg-s" lang="sa">नवग्रह</span><small>${L("The nine grahas", "नौ ग्रह")}</small></a></nav>`;

  /* ---------- how a bija is read: ह्रीं in two readings ---------- */
  const H_ = BY.hrim;
  const fig = H_ ? `<figure class="bj-fig">
    <div class="bj-fig-row" role="list">
      ${[["ह", "Shiva", "शिव", "Nakulisha", "नकुलीश"], ["र", "Prakriti", "प्रकृति", "fire", "अग्नि"], ["ई", "Mahamaya", "महामाया", "the left eye", "वामनेत्र"], ["ं", "nada: mother of the universe; bindu: dispeller of sorrow", "नाद: विश्वमाता; बिन्दु: दुःख हरनेवाला", "the half-moon", "अर्धचन्द्र"]]
        .map(([l, a, ah, c, ch], i) => `${i ? `<span class="bj-plus" aria-hidden="true">+</span>` : ""}<div class="bj-cell" role="listitem"><b lang="sa">${l === "ं" ? "◌ं" : l}</b><span class="bj-r1">${L(a, ah)}</span><span class="bj-r2">${L(c, ch)}</span></div>`).join("")}
      <span class="bj-plus" aria-hidden="true">=</span><div class="bj-cell bj-sum"><b lang="sa">ह्रीं</b></div>
    </div>
    <figcaption><span class="bj-key bj-k1"></span>${L("The Varada Tantra’s meaning of each part", "वरदा तन्त्र के अनुसार हर अंग का अर्थ")} <span class="bj-key bj-k2"></span>${L("the code word the Tantrasara uses for it", "तन्त्रसार में उसका संकेत-शब्द")}</figcaption>
  </figure>` : "";

  // names the digests use for the syllables, each attested in a text read for this page
  const NAMES = [
    ["ॐ", L("tara, pranava", "तार, प्रणव"), L("Ganapati Atharvashirsha (“तारेण ऋद्धम्”, then ॐ गं गणपतये नमः)", "गणपति अथर्वशीर्ष (“तारेण ऋद्धम्”, फिर ॐ गं गणपतये नमः)")],
    ["ऐं", L("vak (speech)", "वाक्"), L("Devi Upanishad 22", "देव्युपनिषद् २२")],
    ["ह्रीं", L("maya, lajja, bhuvaneshi", "माया, लज्जा, भुवनेशी"), L("Tantrasara ch. 3 and 4 (e.g. the Bhuvaneshvari kavacha: “ह्रीं बीजं मे शिरः पातु”)", "तन्त्रसार परिच्छेद ३ और ४ (जैसे भुवनेश्वरी कवच: “ह्रीं बीजं मे शिरः पातु”)")],
    ["श्रीं", L("rama, shri, lakshmi", "रमा, श्री, लक्ष्मी"), L("Tantrasara ch. 1, v. 36 (“लक्ष्मीः श्रीबीजमित्यर्थः”) and ch. 3", "तन्त्रसार परिच्छेद १, श्लोक ३६ (“लक्ष्मीः श्रीबीजमित्यर्थः”) और परिच्छेद ३")],
    ["क्लीं", L("kama, manmatha", "काम, मन्मथ"), L("Varada Tantra; Upanishad-brahma-yogin on the Devi Upanishad", "वरदा तन्त्र; देव्युपनिषद् पर उपनिषद्-ब्रह्म-योगी")],
    ["हूं", L("varma (armour)", "वर्म (कवच)"), L("Varada Tantra; nyasa: “कवचाय हुं”", "वरदा तन्त्र; न्यास: “कवचाय हुं”")],
    ["फट्", L("astra (weapon)", "अस्त्र"), L("nyasa: “अस्त्राय फट्”", "न्यास: “अस्त्राय फट्”")],
    ["स्वाहा", L("vahnivallabha (beloved of fire)", "वह्निवल्लभा"), L("Tantrasara ch. 2, Vagishvari mantras, v. 23", "तन्त्रसार परिच्छेद २, वागीश्वरी मन्त्र, श्लोक २३")],
    ["नमः", L("hridaya (the heart)", "हृदय"), L("Tantrasara ch. 2, Durga mantras, v. 95; nyasa: “हृदयाय नमः”", "तन्त्रसार परिच्छेद २, दुर्गा मन्त्र, श्लोक ९५; न्यास: “हृदयाय नमः”")]
  ];
  const names = `<div class="bj-scroll"><table class="bj-table bj-names"><thead><tr><th scope="col">${L("Syllable", "अक्षर")}</th><th scope="col">${L("Name in the texts", "ग्रन्थों में नाम")}</th><th scope="col">${L("Where", "कहाँ")}</th></tr></thead>
    <tbody>${NAMES.map(([s, n, w]) => `<tr><td class="bj-ts" lang="sa">${s}</td><td>${n}</td><td class="bj-w">${w}</td></tr>`).join("")}</tbody></table></div>`;

  /* ---------- Navagraha ---------- */
  const grahaLink = (g) => { const id = g.god; return GODS[id] && GOD_PROFILES[id] ? `<a href="/gods/${id}/">${Lo(g.g)}</a>` : Lo(g.g); };
  const grahaRows = GR.map((g) => {
    if (!MANTRA[g.id]) console.warn(`beej: graha mantra ${g.id} missing`);
    else if (MANTRA[g.id].sa.replace(/\s*॥\s*$/, "") !== g.sa) console.warn(`beej: ${g.id} text differs from the mantra entry: ${MANTRA[g.id].sa}`);
    const diff = g.n !== g.h;
    return `<tr${diff ? ' class="bj-diff"' : ""}><td>${grahaLink(g)}</td><td>${g.day ? Lo(g.day) : L("none of its own", "अपना कोई नहीं")}</td>
      <td><a class="bj-gm" href="/mantra/#${g.id}" lang="sa">${esc(g.sa)}</a><span class="rom">${esc(MANTRA[g.id] ? MANTRA[g.id].rom : translit(g.sa, "sa"))}</span></td>
      <td class="bj-n">${num(g.n)}${diff ? `<span class="bj-alt-n">${L(`another manual: ${g.h.toLocaleString("en-IN")}`, `अन्य पुस्तक: ${devNum(g.h.toLocaleString("en-IN"))}`)}</span>` : ""}</td></tr>`;
  }).join("");
  used.add("kalyan").add("havana").add("kalasarpa").add("marnava");
  const navagraha = `<section class="bj-graha" id="navagraha">
    <p class="bj-lead">${L("In graha-shanti the nine grahas are worshipped together. Popular manuals give each graha a beej mantra of three seed syllables followed by सः and the graha’s name. The forms below, and a japa count for each, are printed in the “Navagraha-upasana” pages of the Kalyan Upasana Anka (Gita Press, January 1968). We did not find these forms in the older texts read for this page, so they are given here as the popular practice that they are.", "ग्रह-शान्ति में नौ ग्रहों की एक साथ पूजा होती है। प्रचलित पुस्तकें हर ग्रह के लिए तीन बीज अक्षरों, फिर ‘सः’ और ग्रह के नाम वाला बीज मन्त्र देती हैं। नीचे के रूप, और हर एक की जप-संख्या, कल्याण के उपासना अंक (गीताप्रेस, जनवरी १९६८) के ‘नवग्रह-उपासना’ पृष्ठों में छपे हैं। इस पृष्ठ के लिए पढ़े गए पुराने ग्रन्थों में ये रूप हमें नहीं मिले, इसलिए इन्हें यहाँ प्रचलित परम्परा के रूप में ही दिया गया है।")}</p>
    <div class="bj-scroll"><table class="bj-table bj-gt"><thead><tr><th scope="col">${L("Graha", "ग्रह")}</th><th scope="col">${L("Day", "वार")}</th><th scope="col">${L("Beej mantra", "बीज मन्त्र")}</th><th scope="col">${L("Japa count", "जप-संख्या")}</th></tr></thead><tbody>${grahaRows}</tbody></table></div>
    <ul class="bj-notes">
      <li>${L("Two counts differ between the manuals read. The Kalyan prints 19,000 for Mercury, the same as for Jupiter, and 6,000 for Venus; the Sarvadeva Havana Paddhati (Mathura, 2015), which writes every count out in words, gives 9,000 and 16,000. The other seven agree. Follow the count your own tradition or priest gives.", "पढ़ी गई पुस्तकों में दो संख्याएँ भिन्न हैं। कल्याण में बुध के लिए १९,००० छपा है, जो बृहस्पति के समान है, और शुक्र के लिए ६,०००; सर्वदेव हवन पद्धति (मथुरा, २०१५), जो हर संख्या शब्दों में भी लिखती है, ९,००० और १६,००० देती है। शेष सात संख्याएँ मिलती हैं। अपनी परम्परा या पुरोहित द्वारा बताई संख्या का पालन करें।")}</li>
      <li>${L("For Ketu, a Kalasarpa-shanti manual on Sanskrit Wikisource uses ॐ प्रां प्रीं प्रौं सः केतवे नमः, the syllables the other manuals give to Saturn.", "केतु के लिए संस्कृत विकिस्रोत पर एक कालसर्प-शान्ति प्रयोग ॐ प्रां प्रीं प्रौं सः केतवे नमः देता है, जो अन्य पुस्तकों में शनि के बीज हैं।")}</li>
      <li>${L("The Kalyan gives a Vedic verse for each graha beside the beej mantra (for the Sun, आ कृष्णेन रजसा, Rigveda 1.35.2), and advises a fast and a night vigil on the weekday of the graha whose peace is sought.", "कल्याण हर ग्रह के बीज मन्त्र के साथ एक वैदिक मन्त्र भी देता है (सूर्य के लिए आ कृष्णेन रजसा, ऋग्वेद १.३५.२), और जिस ग्रह की शान्ति चाहिए उसके वार को व्रत और जागरण की सलाह देता है।")}</li>
      <li>${L(`An older manual gives a shorter graha mantra with a single seed: the Mantra Maharnava (1924) gives सौं सोमाय नमः for the Moon from the Sharada Tilaka, with सौं as its seed (<a href="/mantra/#chandra-saum">on the mantra page</a>).`, `एक पुराना ग्रन्थ एक ही बीज वाला छोटा ग्रह-मन्त्र देता है: मन्त्रमहार्णव (१९२४) चन्द्र के लिए शारदातिलक से सौं सोमाय नमः देता है, जिसका बीज सौं है (<a href="/mantra/#chandra-saum">मन्त्र पृष्ठ पर</a>)।`)}</li>
    </ul>
    <p class="bj-cite">${L("Sources", "स्रोत")}: ${Lo(SRC.kalyan.t)}; ${Lo(SRC.havana.t)}; ${ext(SRC.kalasarpa.url, Lo(SRC.kalasarpa.t))}; ${ext(SRC.marnava.url, Lo(SRC.marnava.t))}.</p>
  </section>`;

  /* ---------- guru ---------- */
  used.add("kularnava").add("ts1").add("garland");
  const guru = `<aside class="bj-guru" id="guru" aria-labelledby="bj-guru-h">
    <h2 class="bj-guru-h" id="bj-guru-h">${L("A beej mantra is received from a guru", "बीज मन्त्र गुरु से लिया जाता है")}</h2>
    <p>${L("In the tradition, a beej mantra for one’s own practice is given by a guru at diksha, initiation, and is not picked up from a book. The Kularnava Tantra says so plainly:", "परम्परा में अपनी साधना का बीज मन्त्र दीक्षा के समय गुरु देते हैं; उसे किसी पुस्तक से नहीं उठाया जाता। कुलार्णव तन्त्र यह स्पष्ट कहता है:")}</p>
    <div class="bj-leaf">
      <ol class="bj-verses">
        <li><p class="sa" lang="sa">अनेककोटिमन्त्राणि चित्ताकुलकराणि च ।<br>मन्त्रं गुरुकृपाप्राप्तमेकं स्यात् सर्वसिद्धिदम् ॥ १९ ॥</p><p class="rom">${esc(translit("अनेककोटिमन्त्राणि चित्ताकुलकराणि च । मन्त्रं गुरुकृपाप्राप्तमेकं स्यात् सर्वसिद्धिदम् ॥", "sa"))}</p><p>${L("Many crores of mantras only unsettle the mind. One mantra received by the guru’s grace is enough for everything.", "करोड़ों मन्त्र मन को केवल व्याकुल करते हैं। गुरु की कृपा से मिला एक मन्त्र ही सब कुछ देता है।")}</p></li>
        <li><p class="sa" lang="sa">यदृच्छया श्रुतं मन्त्रं दृष्टेनापि छलेन च ।<br>पत्रे स्थितं वा चाध्याप्य तज्जपः स्यादनर्थकृत् ॥ २० ॥</p><p class="rom">${esc(translit("यदृच्छया श्रुतं मन्त्रं दृष्टेनापि छलेन च । पत्रे स्थितं वा चाध्याप्य तज्जपः स्यादनर्थकृत् ॥", "sa"))}</p><p>${L("A mantra overheard by chance, or seen, or got by a trick, or learnt from a written leaf: repeating it does harm.", "संयोग से सुना, देखा, छल से पाया या लिखे पत्र से सीखा मन्त्र: उसका जप अनर्थ करता है।")}</p></li>
        <li><p class="sa" lang="sa">पुस्तके लिखितान्मन्त्रान् विलोक्य प्रजपन्ति ये ।<br>ब्रह्महत्यासमं तेषां पातकं व्याधिदुःखदम् ॥ २१ ॥</p><p class="rom">${esc(translit("पुस्तके लिखितान्मन्त्रान् विलोक्य प्रजपन्ति ये । ब्रह्महत्यासमं तेषां पातकं व्याधिदुःखदम् ॥", "sa"))}</p><p>${L("Those who look at mantras written in a book and repeat them incur a sin the text compares to the gravest, bringing illness and sorrow.", "जो पुस्तक में लिखे मन्त्र देखकर उनका जप करते हैं, उन्हें वह पाप लगता है जिसे ग्रन्थ सबसे बड़े पाप के समान बताता है, और जो रोग और दुःख देता है।")}</p></li>
      </ol>
      ${cite("kularnava", { en: "ch. 15, vv. 19–21", hi: "पंचदश उल्लास, श्लोक १९–२१" })}
    </div>
    <p>${L("The digests explain why the guru’s part matters: the Brihat Tantrasara gives tables (the kulakula, rashi, nakshatra, akathaha, akadama and rina-dhani chakras) by which a guru checks whether a mantra suits the disciple, and Woodroffe notes that the guru chooses the letters of a disciple’s mantra after examining the person (The Garland of Letters, p. 242). The texts also differ on who may be given which mantra. Only a guru can settle these things for a particular person.", "तन्त्र-संग्रह बताते हैं कि गुरु की भूमिका क्यों आवश्यक है: बृहत् तन्त्रसार में वे चक्र हैं (कुलाकुल, राशि, नक्षत्र, अकथह, अकडम और ऋणी-धनी चक्र) जिनसे गुरु देखते हैं कि मन्त्र शिष्य के अनुकूल है या नहीं, और वुडरफ़ लिखते हैं कि गुरु व्यक्ति को परखकर उसके मन्त्र के अक्षर चुनते हैं (द गार्लैंड ऑफ़ लेटर्स, पृ. २४२)। कौन-सा मन्त्र किसे दिया जाए, इस पर भी ग्रन्थों में मतभेद है। किसी व्यक्ति विशेष के लिए ये बातें गुरु ही तय कर सकते हैं।")}</p>
    ${cite("ts1", { en: "the sections on choosing a mantra (मन्त्राणां सिद्धादिविचारः and the chakras after it)", hi: "मन्त्र-चयन के प्रकरण (मन्त्राणां सिद्धादिविचारः और उसके बाद के चक्र)" })}
    <p class="bj-strong">${L("So this page explains what the texts say each syllable means. It does not give initiation and does not replace it. Many of the mantras on this site, such as ॐ नमः शिवाय, are commonly chanted at home without diksha; that is popular practice. For a beej mantra of your own, ask your guru or follow your family’s tradition.", "इसलिए यह पृष्ठ केवल यह बताता है कि ग्रन्थों के अनुसार हर अक्षर का क्या अर्थ है। यह दीक्षा नहीं देता और उसका स्थान नहीं लेता। इस साइट के अनेक मन्त्र, जैसे ॐ नमः शिवाय, घरों में प्रायः बिना दीक्षा के जपे जाते हैं; यह प्रचलित परम्परा है। अपने लिए बीज मन्त्र के विषय में अपने गुरु से पूछें या अपनी कुल-परम्परा का पालन करें।")}</p>
  </aside>`;

  /* ---------- reciting ---------- */
  used.add("ts1");
  const recite = `<section class="bj-recite" id="japa">
    <p>${L(`A beej mantra is counted on the mala like any other mantra; how to hold the mala, the sumeru bead and the three kinds of japa are explained on the <a href="/japa/">japa mala</a> page, with their sources. The Brihat Tantrasara, in its section on japa, adds three points that matter most for short mantras.`, `बीज मन्त्र भी अन्य मन्त्रों की तरह माला पर गिना जाता है; माला कैसे पकड़ें, सुमेरु और जप के तीन प्रकार, स्रोतों सहित, <a href="/japa/">जप माला</a> पृष्ठ पर बताए गए हैं। बृहत् तन्त्रसार अपने जप-प्रकरण में तीन बातें जोड़ता है, जो छोटे मन्त्रों के लिए सबसे महत्त्वपूर्ण हैं।`)}</p>
    <ol class="bj-points">
      <li><p class="sa" lang="sa">उच्चैर्जपोऽधमः प्रोक्त उपांशुर्मध्यमः स्मृतः । उत्तमो मानसो देवि …</p><p>${L("Japa aloud is called the lowest, whispered japa the middle, and mental japa the highest.", "उच्च स्वर का जप अधम, उपांशु मध्यम और मानस जप उत्तम कहा गया है।")}</p></li>
      <li><p class="sa" lang="sa">मनसा यत्स्मरेत्स्तोत्रं वचसा वा मनुं स्मरेत् । उभयं निष्फलं याति भिन्नभाण्डोदकं यथा ॥</p><p>${L("A stotra recited only in the mind, or a mantra recited with the voice: both run out like water from a cracked pot. That is, a hymn is said aloud and a mantra is repeated within.", "मन में पढ़ा स्तोत्र, या वाणी से जपा मन्त्र: दोनों फूटे घड़े के जल की तरह बह जाते हैं। अर्थात् स्तोत्र बोलकर पढ़ा जाता है और मन्त्र भीतर जपा जाता है।")}</p></li>
      <li><p class="sa" lang="sa">… अक्षराक्षरसंयुक्तं जपेन्मौक्तिकहारवत् ॥</p><p>${L("Neither hurried nor drawn out: syllable joined to syllable, like pearls on a string.", "न बहुत जल्दी, न बहुत खींचकर: अक्षर से अक्षर जोड़ते हुए, मोतियों की माला की तरह।")}</p></li>
    </ol>
    ${cite("ts1", { en: "जपनिरूपणम्, verses quoted from “another tantra”", hi: "जपनिरूपणम्, ‘तन्त्रान्तर’ से उद्धृत श्लोक" })}
    <p>${L("Many teachers say that beej mantras in particular are repeated mentally. The texts read for this page say it of mantras in general, so take the stricter form from your guru. The same section quotes the Kularnava: one who does not know the meaning of a mantra, and two further things the text names, gains no siddhi even after a hundred crore repetitions. Knowing what each syllable stands for, as on this page, is part of knowing the meaning.", "अनेक आचार्य कहते हैं कि विशेषकर बीज मन्त्र मानसिक रूप से जपे जाते हैं। इस पृष्ठ के लिए पढ़े गए ग्रन्थ यह बात सामान्य रूप से सभी मन्त्रों के लिए कहते हैं, इसलिए विशेष नियम अपने गुरु से लें। उसी प्रकरण में कुलार्णव का वचन है कि जो मन्त्र का अर्थ, और ग्रन्थ में कही दो अन्य बातें, नहीं जानता, उसे सौ करोड़ जप से भी सिद्धि नहीं मिलती। हर अक्षर किसका द्योतक है, यह जानना, जैसा इस पृष्ठ पर है, अर्थ जानने का ही एक भाग है।")}</p>
    <p>${L("On the closing nasal Woodroffe writes that the m which ends a beej is sounded nasally, high up in the bridge of the nose, and never reaches the lips (The Garland of Letters, p. 242).", "अन्त के अनुनासिक के विषय में वुडरफ़ लिखते हैं कि बीज के अन्त का ‘म्’ नासिका के ऊपरी भाग में अनुनासिक रूप में बोला जाता है और होंठों तक नहीं पहुँचता (द गार्लैंड ऑफ़ लेटर्स, पृ. २४२)।")}</p>
  </section>`;

  /* ---------- sources ---------- */
  const sourcesList = () => `<details class="bj-sources"><summary>${L("Sources for this page", "इस पृष्ठ के स्रोत")}</summary><ul>${Object.keys(SRC).filter((k) => used.has(k)).map((k) => { const s = SRC[k], href = s.site ? `/read/${s.site}/` : s.url; return `<li>${href ? ext(href, Lo(s.t)) : Lo(s.t)}${s.url || s.site ? "" : ` <span class="muted">${L("(in copyright; cited, not linked)", "(कॉपीराइट में; उल्लेख, लिंक नहीं)")}</span>`}</li>`; }).join("")}</ul>
    <p>${L("Translations of the Sanskrit are our own. Woodroffe’s English (1922) is followed for the Varada Tantra, whose Sanskrit we could read only in his roman transliteration; it is not reproduced here.", "संस्कृत के अनुवाद हमारे अपने हैं। वरदा तन्त्र के लिए वुडरफ़ का अंग्रेज़ी अनुवाद (१९२२) लिया गया है, क्योंकि उसका संस्कृत पाठ हम केवल उनके रोमन लिप्यन्तरण में पढ़ सके; वह यहाँ नहीं दिया गया।")}</p></details>`;

  const body = `
<div class="wrap">
  ${crumbs([["/mantra/", { en: "Mantras", hi: "मन्त्र" }], [null, { en: "Beej mantras", hi: "बीज मन्त्र" }]])}
  <header class="page-head"><h1>${L("Beej mantras", "बीज मन्त्र")}</h1><p>${L("The seed syllables of Hindu worship, ॐ, ऐं, ह्रीं, श्रीं, क्लीं and the rest: what each one stands for, as the texts explain it, where it appears, and how it is said.", "हिन्दू उपासना के बीज अक्षर, ॐ, ऐं, ह्रीं, श्रीं, क्लीं आदि: ग्रन्थों के अनुसार हर एक किसका द्योतक है, कहाँ आता है और कैसे बोला जाता है।")}</p></header>
  <section class="bj-intro">
    <p>${L("A beej (bija, “seed”) mantra is, strictly, a mantra of a single letter closed by the nasal, as कं is क with the chandrabindu. The name is also given to other short syllables such as ह्रीं, श्रीं, क्रीं, हूं, ऐं and फट्, which carry two or more letters. They have no meaning in ordinary language; each is held to be the form of a particular deity, and each deity has its seed.", "बीज मन्त्र, कठोर अर्थ में, एक अक्षर का मन्त्र है जो अनुनासिक से बन्द होता है, जैसे कं, चन्द्रबिन्दु सहित क। यही नाम ह्रीं, श्रीं, क्रीं, हूं, ऐं और फट् जैसे दूसरे छोटे अक्षरों को भी दिया जाता है, जिनमें दो या अधिक वर्ण होते हैं। साधारण भाषा में इनका कोई अर्थ नहीं होता; हर एक को किसी देवता का स्वरूप माना जाता है, और हर देवता का अपना बीज है।")}</p>
    ${cite("garland", { en: "ch. 26, pp. 241–242", hi: "अध्याय २६, पृ. २४१–२४२" })}
    <p>${L(`Seeds are seldom said alone. They stand at the head of longer mantras, before the deity’s name and an ending such as नमः or स्वाहा: ॐ गं गणपतये नमः, or the Navarna, <a href="/mantra/#durga-navarna">ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे</a>. The fire offering to Ganesha in the Brihat Tantrasara shows this being done, adding one seed at each of ten oblations until the mantra is whole (see <a href="#glaum">ग्लौं</a>).`, `बीज प्रायः अकेले नहीं बोले जाते। वे लम्बे मन्त्रों के आरम्भ में, देवता के नाम और नमः या स्वाहा जैसे अन्त-पद से पहले आते हैं: ॐ गं गणपतये नमः, या नवार्ण, <a href="/mantra/#durga-navarna">ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे</a>। बृहत् तन्त्रसार में गणेश का होम यही करता दिखता है: दस आहुतियों में हर बार एक बीज जोड़कर मन्त्र पूरा होता है (देखें <a href="#glaum">ग्लौं</a>)।`)}</p>
  </section>
  ${guru}
  ${tiles}
  ${csec("How the texts read a beej", "ग्रन्थ बीज को कैसे पढ़ते हैं", "बीजार्थः")}
  <section class="bj-read">
    <p>${L("The texts take a seed apart letter by letter. The closing nasal is itself read as two parts: nada, the resonance, and bindu, the dot. Two kinds of reading are found. One gives each letter a meaning, as the Varada Tantra does for twelve seeds (quoted in the Pranatoshini and translated by Woodroffe in 1922). The other names each letter by a code word so that the mantra is not written openly, as the Tantrasara and the Devi Upanishad do. Here is ह्रीं in both.", "ग्रन्थ बीज को अक्षर-अक्षर खोलते हैं। अन्त का अनुनासिक भी दो अंगों में पढ़ा जाता है: नाद, अर्थात् गूँज, और बिन्दु। दो प्रकार की व्याख्या मिलती है। एक में हर अक्षर का अर्थ बताया जाता है, जैसे वरदा तन्त्र बारह बीजों के लिए करता है (प्राणतोषिणी में उद्धृत, वुडरफ़ द्वारा १९२२ में अनूदित)। दूसरी में हर अक्षर को संकेत-शब्द से कहा जाता है, ताकि मन्त्र खुला न लिखा जाए, जैसे तन्त्रसार और देव्युपनिषद् करते हैं। यहाँ ह्रीं दोनों प्रकार से है।")}</p>
    ${fig}
    <p>${L("The digests also call the common seeds by names, which helps when reading them:", "तन्त्र-संग्रह प्रचलित बीजों को नामों से भी पुकारते हैं; उन्हें पढ़ते समय यह सहायक है:")}</p>
    ${names}
    <p class="bj-note">${L("Woodroffe, who translated the Varada Tantra’s readings, adds that “a close examination of the above may raise some difficulties”. The readings are given below as he translated them, without smoothing them over.", "वरदा तन्त्र की व्याख्याओं के अनुवादक वुडरफ़ स्वयं जोड़ते हैं कि इन्हें ध्यान से देखने पर कुछ कठिनाइयाँ उठ सकती हैं। नीचे ये व्याख्याएँ वैसी ही दी गई हैं जैसी उन्होंने अनूदित कीं, बिना कुछ सँवारे।")}</p>
  </section>
  ${csec("The seed syllables", "बीज अक्षर", "बीजानि")}
  ${groupsHTML}
  ${csec("Navagraha beej mantras", "नवग्रह बीज मन्त्र", "नवग्रहबीजानि")}
  ${navagraha}
  ${csec("Reciting a beej mantra", "बीज मन्त्र का जप", "जपविधिः")}
  ${recite}
  <section class="bj-close">
    <p>${L("This page is for understanding. Where the texts disagree, or where we found no source, we have said so. Follow your guru or your family’s tradition, and if you find a mistake here, it is ours and not the tradition’s.", "यह पृष्ठ समझने के लिए है। जहाँ ग्रन्थों में मतभेद है, या जहाँ हमें स्रोत नहीं मिला, वहाँ हमने वैसा ही कहा है। अपने गुरु या कुल-परम्परा का पालन करें; यहाँ कोई त्रुटि मिले तो वह हमारी है, परम्परा की नहीं।")}</p>
    <p><a class="linkbtn" href="/mantra/">${L("All mantras", "सभी मन्त्र")} →</a> <a class="linkbtn" href="/japa/">${L("Japa mala", "जप माला")} →</a></p>
  </section>
  ${sourcesList()}
</div>`;

  page({ path: "/beej/", title: { en: "Beej mantras", hi: "बीज मन्त्र" }, active: "/mantra/", bodyClass: "beej-page",
    desc: "Beej (bija) mantras explained from the texts: Om, Aim, Hreem, Shreem, Kleem, Kreem, Hum, Gam, Dum, the five element seeds, Phat, Svaha and Namah, with the Navagraha beej mantras. Each reading cites its source; a beej mantra for one's own practice is received from a guru.",
    body });

  /* ---------- search ---------- */
  H.INDEX.push({ u: "/beej/", k: "page", g: "", en: "Beej mantras: what each seed syllable means", hi: "बीज मन्त्र: हर बीज अक्षर का अर्थ",
    x: "beej mantra bija mantra beej mantras bija seed syllable seed mantra meaning of beej mantra hreem hrim shreem shrim kleem klim aim kreem krim hum hoom gam dum glaum haum kshraum streem phat svaha swaha namah om aum pranava diksha guru navarna बीज मन्त्र बीज मंत्र बीजाक्षर बीज अक्षर ॐ ऐं ह्रीं श्रीं क्लीं क्रीं हूं हुं गं दुं ग्लौं हौं क्ष्रौं स्त्रीं फट् स्वाहा नमः प्रणव दीक्षा गुरु नवार्ण" });
  H.INDEX.push({ u: "/beej/#navagraha", k: "page", g: "navagraha", en: "Navagraha beej mantras and japa counts", hi: "नवग्रह बीज मन्त्र और जप-संख्या",
    x: "navagraha beej mantra navagraha bija mantra graha beej mantra planet mantra surya chandra mangal budh guru brihaspati shukra shani rahu ketu japa count nine planets नवग्रह बीज मन्त्र नवग्रह बीज मंत्र ग्रह बीज मन्त्र सूर्य चन्द्र मंगल बुध गुरु बृहस्पति शुक्र शनि राहु केतु जप संख्या" });
  for (const b of B) H.INDEX.push({ u: `/beej/#${b.id}`, k: "page", g: "", en: `${b.rom.split(" ")[0]} (${b.b}): ${b.n.en.split(", ")[1] || b.n.en}`, hi: `${b.b}: ${b.n.hi.split(", ")[1] || b.n.hi}`,
    x: [b.b, b.alt || "", b.rom, "beej bija meaning बीज अर्थ", b.d.en, b.d.hi, (b.p || []).map(([l, m]) => `${l} ${m.en} ${m.hi}`).join(" ")].join(" ") });
}
