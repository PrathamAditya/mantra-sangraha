// /dhyana/: sitting in meditation. A timer with a bell (assets/dhyana.js) and what the Gita, chapter 6, and the Shvetashvatara
// Upanishad, chapter 2, say about where and how to sit. The Sanskrit and the Hindi meaning of the Gita are taken from the site's
// own data (src/gita.js, src/gita-hi.js, src/veda-upanishads.js). English: K. T. Telang, The Bhagavadgita, Sacred Books of the East 8
// (1882), pp. 68-71, and F. Max Müller, The Upanishads part II, SBE 15 (1884), pp. 241-242, both read on sacred-texts.com on
// 25 Dec 2026; names respelt (Arguna to Arjuna). The two Upanishad verses have no Hindi source here: the Hindi is this site's own.
export default function (H) {
  const { page, L, crumbs, INDEX, W, nl, devNum, csec } = H;
  const G6 = W.GITA_TEXT.find((c) => c.n === 6), GH = W.GITA_HI[5];
  const SU = W.VEDA_TEXTS.find((t) => t.id === "shvetashvatara-upanishad").v;
  const su = (start) => { const v = SU.find((x) => x.x.startsWith(start)); if (!v) throw new Error("dhyana: Upanishad verse not found: " + start); return v.x; };
  const T8 = {
    11: "Fixing his seat firmly in a clean place, not too high nor too low, and covered over with a sheet of cloth, a deerskin, and (blades of) Kusa (grass)",
    12: "And there seated on (that) seat, fixing his mind exclusively on one point, with the workings of the mind and senses restrained, he should practice devotion for purity of self.",
    13: "Holding his body, head, and neck even and unmoved, (remaining) steady, looking at the tip of his own nose, and not looking about in (all) directions",
    16: "Devotion is not his, O Arjuna! who eats too much, nor his who eats not at all; not his who is addicted to too much sleep, nor his who is (ever) awake.",
    17: "That devotion which destroys (all) misery is his, who takes due food and exercise, who toils duly in all works, and who sleeps and awakes (in) due (time).",
    19: "As a light standing in a windless (place) flickers not, that is declared to be the parallel for a devotee, whose mind is restrained, and who devotes his self to abstraction.",
    26: "Wherever the active and unsteady mind breaks forth, there one should ever restrain it, and fix it steadily on the self alone.",
    35: "Doubtless, O you of mighty arms! the mind is difficult to restrain, and fickle. Still, O son of Kunti! it may be restrained by constant practice and by indifference (to worldly objects)."
  };
  const verse = (sa, en, hi, ref) => `<figure class="dh-v"><p class="sa" lang="sa">${nl(sa)}</p><p class="dh-m">${L(en, hi)}</p><figcaption>${ref}</figcaption></figure>`;
  const gita = (n) => verse(G6.v[n - 1].x, T8[n], GH[n - 1].replace(/^श्रीभगवान ने कहा — /, ""), `<a href="/gita/6/#v${n}">${L(`Gita 6.${n}`, `गीता ६.${devNum(n)}`)}</a>`);
  const upa = (start, n, en, hi) => verse(su(start), en, hi, `<a href="/read/shvetashvatara-upanishad/">${L(`Shvetashvatara Upanishad 2.${n}`, `श्वेताश्वतर उपनिषद् २.${devNum(n)}`)}</a>`);
  const radio = (name, v, label, on) => `<label class="dh-opt"><input type="radio" name="${name}" value="${v}"${on ? " checked" : ""}><span>${label}</span></label>`;
  const mins = [5, 10, 15, 20, 30, 45];
  page({
    path: "/dhyana/",
    title: { en: "Meditation: a timer with a bell", hi: "ध्यान" },
    desc: "A quiet meditation timer with a bell at the start and end, and what the Bhagavad Gita (chapter 6) and the Shvetashvatara Upanishad say about where and how to sit.",
    active: "/dhyana/",
    bodyClass: "dh-page",
    scripts: ["/assets/dhyana.js"],
    body: `
<div class="wrap narrow">${crumbs([["/sadhana/", { en: "My Sadhana", hi: "साधना" }], [null, { en: "Meditation", hi: "ध्यान" }]])}
<header class="page-head"><h1>${L("Meditation", "ध्यान")}</h1>
<p>${L("Choose how long to sit. A bell marks the beginning and the end, and the screen shows only a still lamp.", "कितनी देर बैठना है, चुनें। आरम्भ और अन्त में घण्टी बजती है, और परदे पर केवल एक स्थिर दीपक रहता है।")}</p></header>
<form class="card dh-form" data-dh>
  <fieldset><legend>${L("Minutes", "मिनट")}</legend><div class="dh-opts">${mins.map((m) => radio("min", m, L(String(m), devNum(m)), m === 10)).join("")}</div></fieldset>
  <fieldset><legend>${L("A bell in between", "बीच में घण्टी")}</legend><div class="dh-opts">${radio("mid", "0", L("None", "नहीं"), true)}${radio("mid", "half", L("Halfway", "आधे पर"))}${radio("mid", "5", L("Every 5 minutes", "हर ५ मिनट"))}</div></fieldset>
  <p class="dh-go"><button type="submit" class="btn primary">${L("Begin", "आरम्भ करें")}</button> <button type="button" class="btn" data-dh-hear>${L("Hear the bell", "घण्टी सुनें")}</button></p>
  <p class="small muted">${L("The screen stays on while you sit. If the phone is locked, the bell may not ring.", "बैठे रहने तक स्क्रीन चालू रहती है। फ़ोन लॉक हो जाए तो सम्भव है घण्टी न बजे।")}</p>
</form>
<p class="dh-rec" data-dh-rec hidden></p>
<p class="dh-add small">${L("To keep it every day, add it to your niyam in <a href=\"/sadhana/#sd-niyam\">My Sadhana</a>.", "इसे रोज़ का नियम बनाना हो तो <a href=\"/sadhana/#sd-niyam\">मेरी साधना</a> में जोड़ें।")}</p>

${csec("Where to sit", "कहाँ बैठें")}
${gita(11)}
${upa("समे शुचौ", 10, "Let him perform his exercises in a place level, pure, free from pebbles, fire, and dust, delightful by its sounds, its water, and bowers, not painful to the eye, and full of shelters and caves.",
    "समतल और पवित्र स्थान में, जहाँ कंकड़, आग और रेत न हो, जो शब्द, जल और आश्रय से मन को अनुकूल लगे, आँखों को न खटके, और जहाँ हवा से बची गुफा जैसी आड़ हो, वहाँ अभ्यास करे।")}
${csec("How to sit", "कैसे बैठें")}
${gita(12)}
${gita(13)}
${upa("त्रिरुन्नतं", 8, "If a wise man hold his body with its three erect parts (chest, neck, and head) even, and turn his senses with the mind towards the heart, he will then in the boat of Brahman cross all the torrents which cause fear.",
    "छाती, गर्दन और सिर, इन तीनों को ऊँचा और शरीर को सीधा रखकर, मन के द्वारा इन्द्रियों को हृदय में लगाकर, विद्वान ब्रह्मरूपी नौका से भय देनेवाली सब धाराओं को पार करे।")}
${csec("When the mind wanders", "जब मन भटके")}
${gita(26)}
${gita(35)}
${csec("Food, sleep and work", "आहार, नींद और काम")}
${gita(16)}
${gita(17)}
<p class="small muted dh-src">${L("English: K. T. Telang, <i>The Bhagavadgita</i> (Sacred Books of the East 8, 1882) and F. Max Müller, <i>The Upanishads</i>, part II (Sacred Books of the East 15, 1884), both in the public domain; they translate yoga as “devotion” and “abstraction”. The words in brackets are the translators’.", "हिन्दी: गीता के श्लोकों का अर्थ लोकमान्य तिलक के गीतारहस्य (अनुवाद माधवराव सप्रे, १९१७) से; उपनिषद् के दो मन्त्रों का हिन्दी अर्थ इस साइट का अपना है।")}</p>
<p>${L("To sit with a mantra instead, open the <a href=\"/japa/\">japa mala</a>. To read the whole teaching, open <a href=\"/gita/6/\">Gita chapter 6</a>.", "मन्त्र के साथ बैठना हो तो <a href=\"/japa/\">जप माला</a> खोलें। पूरा उपदेश पढ़ने के लिए <a href=\"/gita/6/\">गीता अध्याय ६</a> खोलें।")}</p>
<template data-dh-flame><p class="sa" lang="sa">${nl(G6.v[18].x)}</p><p class="dh-m">${L(T8[19], GH[18])}</p><p class="dh-ref">${L("Gita 6.19", "गीता ६.१९")}</p></template>
</div>`
  });
  INDEX.push({ u: "/dhyana/", k: "tool", g: "", en: "Meditation timer with a bell, and how to sit", hi: "ध्यान: घण्टी वाला समय-मापक, और कैसे बैठें",
    x: "meditation dhyana timer bell sit sitting posture asana how to meditate silence calm mind wanders concentration yoga gita chapter 6 ध्यान समाधि आसन एकाग्रता मन घण्टी टाइमर मौन शान्ति ध्यान कैसे करें" });
}
