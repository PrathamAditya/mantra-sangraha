/* Kundli matching page (Ashtakoota guna milan). Needs app.js (window.MS), kundli.js and kundli-common.js. */
(function () {
  "use strict";
  const MS = window.MS, K = window.Kundli, C = window.KC;
  const box = document.querySelector("[data-match]");
  if (!box || !MS || !K || !C) return;
  const { Lh, esc, devNum, toast } = MS;
  const { Nn, nm, pName, sName, nak, fDate, ordEn, ho, pts } = C;
  const $ = (s, r = document) => r.querySelector(s);

  const SIDES = ["a", "b"]; // a = groom (vara), b = bride (kanya)
  const forms = {}, picks = {};
  for (const s of SIDES) { forms[s] = C.bindForm($("#mform-" + s)); picks[s] = $(`[data-mpick="${s}"]`); }
  const out = $("#mout");
  let current = null; // { a: chart, b: chart, m: match }
  let style = C.getStyle();

  /* ---------- saved kundlis in the pickers ---------- */
  function fillPickers() {
    const items = C.visible();
    for (const s of SIDES) {
      const sel = picks[s], keep = sel.value;
      sel.innerHTML = `<option value="">${esc(MS.T(items.length ? "Choose a saved kundli" : "No saved kundlis yet", items.length ? "सहेजी कुण्डली चुनें" : "अभी कोई कुण्डली सहेजी नहीं"))}</option>` +
        items.map((k) => `<option value="${esc(k.id)}">${esc((k.data.name || MS.T("Unnamed", "बिना नाम")) + " · " + k.data.date)}</option>`).join("");
      sel.disabled = !items.length;
      if (items.some((k) => k.id === keep)) sel.value = keep;
    }
  }
  for (const s of SIDES) picks[s].addEventListener("change", () => {
    const k = C.visible().find((x) => x.id === picks[s].value); if (k) forms[s].fill(k.data);
  });
  const sync = () => C.syncSaved().then(fillPickers);
  MS.onUser(sync);
  fillPickers();
  if (C.user()) sync();

  /* ---------- reading and matching ---------- */
  function readBoth() {
    const d = {};
    for (const s of SIDES) {
      try { d[s] = forms[s].read(); }
      catch (e) { const who = s === "a" ? MS.T("Groom: ", "वर: ") : MS.T("Bride: ", "कन्या: "); e.message = who + e.message; if (e.hi) e.hi = who + e.hi; throw e; }
    }
    return d;
  }
  function run(d, opts = {}) {
    try {
      const a = C.chartOf(d.a), b = C.chartOf(d.b);
      current = { a, b, m: K.match(a.r, b.r) };
      render();
      history.replaceState(null, "", "#m=" + C.b64(JSON.stringify([C.slim(d.a), C.slim(d.b)])));
      if (opts.scroll !== false) out.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) { toast(C.errText(e)); }
  }
  $("#mgo").addEventListener("click", () => { let d; try { d = readBoth(); } catch (e) { toast(C.errText(e)); return; } run(d); });
  $("#mswap").addEventListener("click", () => {
    let a = null, b = null;
    try { a = forms.a.read(); } catch (e) { /* incomplete */ }
    try { b = forms.b.read(); } catch (e) { /* incomplete */ }
    const fa = $("#mform-a"), fb = $("#mform-b");
    const raw = (f) => Object.fromEntries(["name", "date", "time", "place", "lat", "lon", "tz", "off", "node"].map((k) => [k, f.elements[k].value]));
    const ra = a || raw(fa), rb = b || raw(fb);
    forms.a.fill(rb); forms.b.fill(ra);
    const pa = picks.a.value; picks.a.value = picks.b.value; picks.b.value = pa;
    if (current) { const d = readBothSafe(); if (d) run(d, { scroll: false }); }
  });
  const readBothSafe = () => { try { return readBoth(); } catch (e) { return null; } };
  $("#mclear").addEventListener("click", () => {
    for (const s of SIDES) { $("#mform-" + s).reset(); picks[s].value = ""; }
    out.hidden = true; out.innerHTML = ""; current = null; history.replaceState(null, "", location.pathname);
  });

  /* ---------- result ---------- */
  const KOOTA = {
    varna: ["Varna", "वर्ण", "Temperament in work and duty, from the Moon sign’s element.", "राशि के तत्त्व से कर्म और स्वभाव का मेल।"],
    vashya: ["Vashya", "वश्य", "Mutual influence, from the class of the Moon sign.", "राशि के वर्ग से परस्पर आकर्षण और प्रभाव।"],
    tara: ["Tara", "तारा", "Birth stars counted from each other, read for fortune and health.", "एक-दूसरे के जन्म-नक्षत्र से गिनती, भाग्य और स्वास्थ्य के लिए।"],
    yoni: ["Yoni", "योनि", "The animal of each birth star, read for physical compatibility.", "जन्म-नक्षत्र का पशु, शारीरिक अनुकूलता के लिए।"],
    maitri: ["Graha maitri", "ग्रह मैत्री", "Natural friendship of the two Moon-sign lords, read for understanding.", "दोनों राशि-स्वामियों की नैसर्गिक मैत्री, मानसिक मेल के लिए।"],
    gana: ["Gana", "गण", "Deva, Manushya or Rakshasa nature of the birth star.", "जन्म-नक्षत्र का देव, मनुष्य या राक्षस गण।"],
    bhakoot: ["Bhakoot", "भकूट", "The distance between the two Moon signs, read for family welfare.", "दोनों राशियों की दूरी, परिवार के कल्याण के लिए।"],
    nadi: ["Nadi", "नाड़ी", "Adi, Madhya or Antya nadi of the birth star, read for health and children.", "जन्म-नक्षत्र की आदि, मध्य या अन्त्य नाड़ी, स्वास्थ्य और सन्तान के लिए।"]
  };
  const TARA = [["Janma", "जन्म"], ["Sampat", "सम्पत्"], ["Vipat", "विपत्"], ["Kshema", "क्षेम"], ["Pratyari", "प्रत्यरि"], ["Sadhaka", "साधक"], ["Vadha", "वध"], ["Mitra", "मित्र"], ["Ati-mitra", "अतिमित्र"]];
  const REL = { 1: ["a friend", "मित्र"], 0: ["neutral", "सम"], "-1": ["an enemy", "शत्रु"] };
  const ENEMY_YONI = [["horse", "buffalo"], ["elephant", "lion"], ["sheep", "monkey"], ["serpent", "mongoose"], ["dog", "deer"], ["cat", "rat"], ["cow", "tiger"]];

  function value(k) {
    switch (k.id) {
      case "varna": return [nm(C.VARNA[k.a]), nm(C.VARNA[k.b])];
      case "vashya": return [nm(C.VASHYA[k.a]), nm(C.VASHYA[k.b])];
      case "tara": return [Lh(`${TARA[k.a - 1][0]} (${k.a})`, `${TARA[k.a - 1][1]} (${devNum(k.a)})`), Lh(`${TARA[k.b - 1][0]} (${k.b})`, `${TARA[k.b - 1][1]} (${devNum(k.b)})`)];
      case "yoni": return [C.yoniName(k.a), C.yoniName(k.b)];
      case "maitri": return [pName(k.a), pName(k.b)];
      case "gana": return [nm(C.GANA[k.a]), nm(C.GANA[k.b])];
      case "bhakoot": return [sName(k.a), sName(k.b)];
      case "nadi": return [nm(C.NADI[k.a]), nm(C.NADI[k.b])];
    }
  }
  function why(k) {
    switch (k.id) {
      case "varna": return k.score ? Lh("The groom’s varna is the same as or above the bride’s.", "वर का वर्ण कन्या के बराबर या ऊपर है।") : Lh("The groom’s varna is below the bride’s.", "वर का वर्ण कन्या से नीचे है।");
      case "vashya": return k.a === k.b ? Lh("Both Moon signs are in the same class.", "दोनों राशियाँ एक ही वर्ग की हैं।") : Lh("Points from the vashya table for these two classes.", "इन दो वर्गों के लिए वश्य सारणी के अंक।");
      case "tara": return Lh(`Counting from the bride’s star to the groom’s gives the ${ordEn(k.a)} tara; from the groom’s to the bride’s, the ${ordEn(k.b)}. Vipat (3), Pratyari (5) and Vadha (7) give nothing; each other count gives 1½.`,
        `कन्या के नक्षत्र से वर के नक्षत्र तक गिनने पर ${devNum(k.a)} संख्या की तारा; वर से कन्या तक ${devNum(k.b)} संख्या की। विपत् (३), प्रत्यरि (५) और वध (७) पर शून्य, अन्य हर गिनती पर १½।`);
      case "yoni": return k.a === k.b ? Lh("The same yoni.", "एक ही योनि।") : ENEMY_YONI.some(([x, y]) => (x === k.a && y === k.b) || (x === k.b && y === k.a)) ? Lh("These two yonis are natural enemies.", "ये दोनों योनियाँ स्वाभाविक शत्रु हैं।") : Lh("Points from the yoni table for this pair.", "इस जोड़ी के लिए योनि सारणी के अंक।");
      case "maitri": return k.a === k.b ? Lh("The same planet rules both Moon signs.", "दोनों राशियों का स्वामी एक ही ग्रह है।")
        : Lh(`${K.PN[k.a][0]} treats ${K.PN[k.b][0]} as ${REL[k.rel[0]][0]}; ${K.PN[k.b][0]} treats ${K.PN[k.a][0]} as ${REL[k.rel[1]][0]}.`, `${K.PN[k.a][1]} के लिए ${K.PN[k.b][1]} ${REL[k.rel[0]][1]}; ${K.PN[k.b][1]} के लिए ${K.PN[k.a][1]} ${REL[k.rel[1]][1]}।`);
      case "gana": return k.a === k.b ? Lh("The same gana.", "एक ही गण।") : Lh("Points from the gana table for this pair.", "इस जोड़ी के लिए गण सारणी के अंक।");
      case "bhakoot": { const [x, y] = k.dist, pair = Lh(`${x}/${y}`, `${devNum(x)}/${devNum(y)}`);
        return k.score ? Lh(`The groom’s Moon sign is the ${ordEn(x)} from the bride’s (${pair}), which is not one of the 2/12, 5/9 or 6/8 pairs.`, `वर की राशि कन्या की राशि से ${ho(x)} स्थान पर है (${pair}), जो २/१२, ५/९ या ६/८ में नहीं।`)
          : Lh(`The groom’s Moon sign is the ${ordEn(x)} from the bride’s (${pair}), one of the 2/12, 5/9 and 6/8 pairs that score nothing.`, `वर की राशि कन्या की राशि से ${ho(x)} स्थान पर है (${pair}), यह २/१२, ५/९ या ६/८ में से है, जिन पर शून्य।`); }
      case "nadi": return k.score ? Lh("Different nadis.", "अलग-अलग नाड़ी।") : Lh("The same nadi, which scores nothing (Nadi dosha).", "एक ही नाड़ी, जिस पर शून्य (नाड़ी दोष)।");
    }
  }
  const verdict = (t) => (t < 18 ? Lh("Below the 18 points usually asked for", "सामान्यतः माँगे जानेवाले १८ गुणों से कम")
    : t < 25 ? Lh("Acceptable: 18 or more", "स्वीकार्य: १८ या अधिक") : t < 33 ? Lh("Good: 25 or more", "अच्छा: २५ या अधिक") : Lh("Very good: 33 or more", "बहुत अच्छा: ३३ या अधिक"));
  const EX = {
    sameSignDiffNak: ["Both Moons are in the same sign but in different nakshatras.", "दोनों चन्द्र एक ही राशि में, पर अलग नक्षत्रों में हैं।"],
    sameNakDiffSign: ["Both Moons are in the same nakshatra but in different signs.", "दोनों चन्द्र एक ही नक्षत्र में, पर अलग राशियों में हैं।"],
    sameNakDiffPada: ["Both Moons are in the same nakshatra but in different padas.", "दोनों चन्द्र एक ही नक्षत्र में, पर अलग चरणों में हैं।"],
    sameLord: ["The same planet rules both Moon signs.", "दोनों राशियों का स्वामी एक ही ग्रह है।"],
    friendLords: ["The two Moon-sign lords are natural friends of each other.", "दोनों राशि-स्वामी एक-दूसरे के नैसर्गिक मित्र हैं।"],
    friendNavLords: ["The lords of the two Moons’ navamsha signs are the same planet or friends of each other.", "दोनों चन्द्रों की नवांश राशियों के स्वामी एक ही ग्रह हैं या परस्पर मित्र हैं।"]
  };

  function render() {
    const { a, b, m } = current, na = a.data.name || MS.T("Groom", "वर"), nb = b.data.name || MS.T("Bride", "कन्या");
    const total = m.total, pct = (total / 36) * 100;
    const open = [m.nadi.dosha && !m.nadi.ex.length && ["Nadi", "नाड़ी"], m.bhakoot.dosha && !m.bhakoot.ex.length && ["Bhakoot", "भकूट"]].filter(Boolean);
    const head = `<header class="khead">
      <h2>${esc(na)} <span class="muted">&amp;</span> ${esc(nb)}</h2>
      <div class="kactions noprint">
        <button type="button" class="btn" data-msave>${Lh("Save both kundlis", "दोनों कुण्डलियाँ सहेजें")}</button>
        <button type="button" class="btn ghost" data-mshare>${Lh("Copy link", "लिंक कॉपी करें")}</button>
        <button type="button" class="btn ghost" data-mprint>${Lh("Print", "छापें")}</button>
      </div></header>${[[a, na], [b, nb]].filter(([c]) => c.data.tu).map(([c, n]) => `<p class="kx-warn">${Lh(`The birth time of ${esc(n)} is not known, so ${c.data.time} is assumed. If the Moon changed sign or nakshatra that day, the points can differ, and Mangal dosha from the Lagna cannot be judged.`, `${esc(n)} का जन्म-समय ज्ञात नहीं, इसलिए ${devNum(c.data.time)} माना गया है। उस दिन चन्द्रमा ने राशि या नक्षत्र बदला हो तो गुण बदल सकते हैं, और लग्न से मंगल दोष नहीं आँका जा सकता।`)}</p>`).join("")}`;
    const score = `<section class="ksec mscore">
      <p class="mtotal"><b>${pts(total)}</b> <span>${Lh("of 36 gunas", "/ ३६ गुण")}</span></p>
      <div class="mbar" role="img" aria-label="${total} of 36"><span style="width:${pct.toFixed(1)}%"></span><i style="left:${(18 / 36 * 100).toFixed(1)}%"></i></div>
      <p class="mverdict">${verdict(total)}${open.length ? Lh(`, but with ${open.length > 1 ? "Nadi and Bhakoot dosha" : open[0][0] + " dosha"} and no exception that removes it. Many almanacs treat that as more important than the total.`, `, परन्तु ${open.length > 1 ? "नाड़ी और भकूट दोष" : open[0][1] + " दोष"} है और उसे हटानेवाला कोई अपवाद नहीं। कई पंचांग इसे कुल गुणों से अधिक महत्त्व देते हैं।`) : m.nadi.dosha || m.bhakoot.dosha ? Lh(". A dosha is present but an exception applies; see below.", "। दोष है पर अपवाद लागू होता है; नीचे देखें।") : Lh(".", "।")}</p></section>`;
    // a plain reading of the result, built only from what was calculated above
    const listE = (ks) => ks.map((k) => KOOTA[k.id][0]).join(", "), listH = (ks) => ks.map((k) => KOOTA[k.id][1]).join(", ");
    const pe = (() => { const w = Math.floor(total), h = total - w >= 0.5; return w || !h ? `${w}${h ? "½" : ""}` : "½"; })(), ph = pe.replace(/\d/g, (d) => "०१२३४५६७८९"[d]);
    const full = m.kootas.filter((k) => k.score === k.max), none = m.kootas.filter((k) => k.score === 0);
    const mgDiff = m.manglik.a !== m.manglik.b;
    const general = `<section class="ksec mgeneral"><h2>${Lh("In general", "सामान्य विवेचन")}</h2>
      <p>${Lh(`${esc(na)} and ${esc(nb)} score ${pe} of 36. ${total >= 25 ? "That is a good result" : total >= 18 ? "That is above the 18 points most families ask for" : "That is below the 18 points most families ask for"}.`,
        `${esc(na)} और ${esc(nb)} को ३६ में से ${ph} गुण मिले हैं। ${total >= 25 ? "यह अच्छा परिणाम है" : total >= 18 ? "यह उन १८ गुणों से ऊपर है जो अधिकतर परिवार माँगते हैं" : "यह उन १८ गुणों से कम है जो अधिकतर परिवार माँगते हैं"}।`)}
      ${full.length ? Lh(` Full marks in ${listE(full)}.`, ` पूरे अंक: ${listH(full)}।`) : ""}${none.length ? Lh(` Nothing scored in ${listE(none)}.`, ` शून्य अंक: ${listH(none)}।`) : ""}</p>
      <p>${m.nadi.dosha || m.bhakoot.dosha
        ? Lh(`${m.nadi.dosha ? "Nadi dosha" : ""}${m.nadi.dosha && m.bhakoot.dosha ? " and " : ""}${m.bhakoot.dosha ? "Bhakoot dosha" : ""} ${m.nadi.dosha && m.bhakoot.dosha ? "are" : "is"} present${(m.nadi.dosha && !m.nadi.ex.length) || (m.bhakoot.dosha && !m.bhakoot.ex.length) ? "" : ", and the exception given in Muhurta Chintamani applies"}. See the remedies below.`,
          `${m.nadi.dosha ? "नाड़ी दोष" : ""}${m.nadi.dosha && m.bhakoot.dosha ? " और " : ""}${m.bhakoot.dosha ? "भकूट दोष" : ""} ${m.nadi.dosha && m.bhakoot.dosha ? "हैं" : "है"}${(m.nadi.dosha && !m.nadi.ex.length) || (m.bhakoot.dosha && !m.bhakoot.ex.length) ? "" : ", और मुहूर्तचिन्तामणि में दिया गया अपवाद लागू होता है"}। नीचे उपाय देखें।`)
        : Lh("Neither Nadi nor Bhakoot dosha is present; these are the two that families look at most.", "न नाड़ी दोष है, न भकूट दोष, जिन्हें परिवार सबसे अधिक देखते हैं।")}
        ${mgDiff ? Lh(" Only one of them has Mangal dosha.", " केवल एक में मंगल दोष है।") : m.manglik.a ? Lh(" Both have Mangal dosha, which is traditionally taken to cancel out.", " दोनों में मंगल दोष है, जिसे परम्परा से परस्पर निरस्त माना जाता है।") : Lh(" Neither has Mangal dosha.", " किसी में मंगल दोष नहीं।")}</p>
      <p class="muted small">${Lh("Guna milan compares only the two Moons. It does not look at the rest of the chart, the running dashas or the people themselves, so treat it as one input.", "गुण मिलान केवल दोनों चन्द्रमाओं की तुलना करता है। यह शेष कुण्डली, चल रही दशाओं या स्वयं व्यक्तियों को नहीं देखता, इसलिए इसे एक आधार भर मानें।")}</p></section>`;
    const row = (k) => { const [va, vb] = value(k), K8 = KOOTA[k.id];
      return `<tr><th scope="row">${Lh(K8[0], K8[1])} <small class="kn">${Lh(`max ${k.max}`, `अधिकतम ${devNum(k.max)}`)}</small><span class="mdesc">${Lh(K8[2], K8[3])}</span></th><td>${va}</td><td>${vb}</td>
        <td class="mpts"><b>${pts(k.score)}</b><span class="mmini"><span style="width:${(k.score / k.max * 100).toFixed(0)}%"></span></span></td></tr>
        <tr class="mwhy"><td colspan="4">${why(k)}</td></tr>`; };
    const table = `<section class="ksec"><h2>${Lh("The eight kootas", "अष्टकूट")}</h2><div class="tscroll"><table class="ktable mtable">
      <thead><tr><th scope="col">${Lh("Koota", "कूट")}</th><th scope="col">${esc(na)}</th><th scope="col">${esc(nb)}</th><th scope="col">${Lh("Points", "गुण")}</th></tr></thead>
      <tbody>${m.kootas.map(row).join("")}</tbody>
      <tfoot><tr><th scope="row">${Lh("Total", "योग")}</th><td></td><td></td><td class="mpts"><b>${pts(total)}</b> / ${Nn(36)}</td></tr></tfoot></table></div></section>`;

    const dosha = (title, rule, d, okEn, okHi, badEn, badHi) => `<div class="mdosha ${d.dosha ? (d.ex.length ? "eased" : "bad") : "ok"}"><h3>${title}</h3><p class="mrule">${rule}</p><p>${d.dosha ? Lh(badEn, badHi) : Lh(okEn, okHi)}</p>${d.dosha && d.ex.length ? `<p>${Lh("Exception (Muhurta Chintamani):", "अपवाद (मुहूर्तचिन्तामणि):")} ${d.ex.map((x) => nm(EX[x])).join(" ")}</p>` : ""}</div>`;
    const mgA = a.r.manglik, mgB = b.r.manglik, mgFrom = (g) => [g.lagna && Lh("Lagna", "लग्न"), g.moon && Lh("Moon", "चन्द्र"), g.venus && Lh("Venus", "शुक्र")].filter(Boolean).join(", ");
    const mgLine = (n, g) => `${esc(n)}: ${mgFrom(g) ? Lh("rule met from ", "नियम लागू: ") + mgFrom(g) : Lh("rule not met", "नियम लागू नहीं")}`;
    const mBoth = m.manglik.a === m.manglik.b;
    const doshas = `<section class="ksec"><h2>${Lh("Doshas", "दोष")}</h2><div class="mdoshas">
      ${dosha(Lh("Nadi", "नाड़ी"), Lh("Rule: both have the same nadi (Muhurta Chintamani 6.34); cancellations in 6.35.", "नियम: दोनों की नाड़ी एक ही हो (मुहूर्तचिन्तामणि ६.३४); निरस्त होने की स्थितियाँ ६.३५ में।"), m.nadi, "Different nadis: no Nadi dosha.", "अलग नाड़ी: नाड़ी दोष नहीं।", "Both have the same nadi. Of all the kootas this is weighed most heavily.", "दोनों की नाड़ी एक है। सब कूटों में इसे सबसे भारी माना जाता है।")}
      ${dosha(Lh("Bhakoot", "भकूट"), Lh("Rule: the Moon signs are 2/12, 5/9 or 6/8 apart (Muhurta Chintamani 6.31); exceptions in 6.32.", "नियम: राशियाँ २/१२, ५/९ या ६/८ के भेद में हों (मुहूर्तचिन्तामणि ६.३१); अपवाद ६.३२ में।"), m.bhakoot, "The Moon signs are not in a 2/12, 5/9 or 6/8 relation.", "राशियाँ २/१२, ५/९ या ६/८ सम्बन्ध में नहीं।", "The Moon signs are in a 2/12, 5/9 or 6/8 relation.", "राशियाँ २/१२, ५/९ या ६/८ सम्बन्ध में हैं।")}
      ${dosha(Lh("Gana", "गण"), Lh("Rule: a Rakshasa gana paired with Deva or Manushya (Muhurta Chintamani 6.29–30); exceptions in 6.33 and 6.35.", "नियम: राक्षस गण के साथ देव या मनुष्य गण (मुहूर्तचिन्तामणि ६.२९–३०); अपवाद ६.३३ व ६.३५ में।"), m.gana, "No serious gana mismatch.", "गण में गम्भीर असंगति नहीं।", "One gana is Rakshasa and the other is not; this scores 1 or nothing.", "एक गण राक्षस है और दूसरा नहीं; इस पर १ या शून्य।")}
      <div class="mdosha ${mBoth ? "ok" : "bad"}"><h3>${Lh("Mangal dosha", "मंगल दोष")}</h3><p class="mrule">${Lh("Rule used here: Mars in the 1st, 2nd, 4th, 7th, 8th or 12th from the Lagna, the Moon or Venus. This is later practice; BPHS 80.47 counts it from the Lagna only, in the 1st, 4th, 7th, 8th and 12th.", "यहाँ का नियम: मंगल लग्न, चन्द्र या शुक्र से १, २, ४, ७, ८ या १२वें भाव में। यह बाद की परम्परा है; बृ.पा.हो. ८०.४७ केवल लग्न से १, ४, ७, ८ और १२वें की बात करता है।")}</p><p>${mgLine(na, mgA)}${Lh(".", "।")}<br>${mgLine(nb, mgB)}${Lh(".", "।")}</p><p>${mBoth ? (m.manglik.a ? Lh("Both have it, which is traditionally taken to cancel out.", "दोनों में है, जिसे परम्परा से परस्पर निरस्त माना जाता है।") : Lh("Neither has it.", "किसी में नहीं।")) : Lh("Only one has it. Families differ widely on how much weight to give this and which exceptions to apply.", "केवल एक में है। इसे कितना महत्त्व दें और कौन से अपवाद मानें, इस पर परिवारों में बहुत मतभेद है।")}</p></div>
      </div></section>`;

    // upayas: each item says where it comes from, so a reader can tell the text from later practice
    const TAG = { text: ["In the text", "मूल पाठ में"], comm: ["Commentary", "टीका में"], trad: ["Popular tradition", "लोक-परम्परा"], none: ["No remedy found", "कोई उपाय नहीं मिला"] };
    const it = (tag, en, hi) => `<li><span class="mtag mtag-${tag}">${Lh(TAG[tag][0], TAG[tag][1])}</span> ${Lh(en, hi)}</li>`;
    const blk = (title, items) => `<div class="mupaya"><h3>${title}</h3><ul>${items.join("")}</ul></div>`;
    const ups = [];
    if (m.nadi.dosha) ups.push(blk(Lh("Nadi dosha", "नाड़ी दोष"), m.nadi.ex.length
      ? [it("text", "An exception applies (shown above), so the text treats the dosha as cancelled: Muhurta Chintamani 6.35.", "ऊपर दिखाया अपवाद लागू होता है, इसलिए पाठ इस दोष को निरस्त मानता है: मुहूर्तचिन्तामणि ६.३५।")]
      : [it("text", "Muhurta Chintamani 6.34 names the fault but gives no remedy in the verse. Its cancellations are in 6.35: same Moon sign with different nakshatras, or the same nakshatra in different signs or padas.", "मुहूर्तचिन्तामणि ६.३४ दोष बताता है, पर श्लोक में उपाय नहीं देता। निरस्त होने की स्थितियाँ ६.३५ में हैं: एक राशि पर अलग नक्षत्र, या एक नक्षत्र पर अलग राशि या चरण।"),
         it("comm", "The Piyushadhara commentary on 6.34 quotes a remedy: Mahamrityunjaya japa and homa, and gifts of gold, cows, grain and cloth.", "६.३४ पर पीयूषधारा टीका एक उपाय उद्धृत करती है: महामृत्युंजय जप व होम, और स्वर्ण, गौ, अन्न व वस्त्र का दान।")]));
    if (m.bhakoot.dosha) ups.push(blk(Lh("Bhakoot dosha", "भकूट दोष"), m.bhakoot.ex.length
      ? [it("text", "An exception applies (shown above): the two Moon-sign lords are the same or friends. Muhurta Chintamani 6.32.", "ऊपर दिखाया अपवाद लागू होता है: दोनों राशि-स्वामी एक हैं या मित्र हैं। मुहूर्तचिन्तामणि ६.३२।")]
      : [it("text", "Muhurta Chintamani 6.32 cancels it when the sign lords are the same or friends. That does not apply here.", "मुहूर्तचिन्तामणि ६.३२ इसे तब निरस्त करता है जब राशि-स्वामी एक हों या मित्र हों। यहाँ वह लागू नहीं है।"),
         it("none", "The classical texts we checked give no remedy for it; the cancellations are the traditional answer.", "हमारे देखे हुए शास्त्रीय ग्रन्थ इसका कोई उपाय नहीं देते; निरस्त होने की स्थितियाँ ही परम्परागत उत्तर हैं।")]));
    if (m.gana.dosha) ups.push(blk(Lh("Gana dosha", "गण दोष"), m.gana.ex.length
      ? [it("text", "An exception applies (shown above). Muhurta Chintamani 6.33 and 6.35.", "ऊपर दिखाया अपवाद लागू होता है। मुहूर्तचिन्तामणि ६.३३ व ६.३५।")]
      : [it("text", "Muhurta Chintamani 6.33 cancels it when the sign lords and the navamsha lords are friends; 6.35 cancels it for the same sign or nakshatra with a difference as under Nadi.", "मुहूर्तचिन्तामणि ६.३३ इसे तब निरस्त करता है जब राशि-स्वामी और नवांश-स्वामी मित्र हों; ६.३५ नाड़ी की तरह एक राशि या नक्षत्र के भेद में इसे निरस्त करता है।"),
         it("none", "No remedy is given for it in the texts we checked.", "हमारे देखे हुए ग्रन्थों में इसका कोई उपाय नहीं दिया गया।")]));
    if (mgDiff) ups.push(blk(Lh("Mangal dosha", "मंगल दोष"), [
      it("text", "Brihat Parashara Hora Shastra 80.47 speaks of Mars in the 1st, 4th, 7th, 8th or 12th house from the Lagna as a widowhood yoga when no benefic aspects or joins it. It does not count from the Moon or Venus; that is later practice. Verse 80.49 says the yoga is cancelled when the partner has the matching yoga.", "बृहत्पाराशर होराशास्त्र ८०.४७ लग्न से १, ४, ७, ८ या १२वें भाव में मंगल को, जब उस पर कोई शुभ दृष्टि या योग न हो, वैधव्य योग कहता है। इसमें चन्द्र या शुक्र से गणना नहीं है; वह बाद की परम्परा है। श्लोक ८०.४९ के अनुसार जोड़ीदार में वैसा ही योग हो तो यह भंग हो जाता है।"),
      it("text", "Muhurta Chintamani 6.7 prescribes, for such a yoga, Savitri or Pippala vrata, or first marrying the girl to an image of Vishnu, a pipal tree or a water pot (kumbha), and then to the groom.", "मुहूर्तचिन्तामणि ६.७ ऐसे योग में सावित्री या पैप्पल व्रत, या कन्या का पहले विष्णु की मूर्ति, पीपल या कुम्भ से विवाह कराकर फिर वर को देना बताता है।"),
      it("text", "Brihat Parashara Hora Shastra chapter 84 describes graha shanti: an image of the planet, its mantra, havan and feeding Brahmins.", "बृहत्पाराशर होराशास्त्र का अध्याय ८४ ग्रह-शान्ति बताता है: ग्रह की प्रतिमा, उसका मन्त्र, हवन और ब्राह्मण-भोजन।"),
      it("comm", "Mangalnath temple in Ujjain: the Skanda Purana (Avanti Khanda) tells of Mars born of Shiva and of worship on Tuesday at the linga on the Shipra. It does not mention marriage.", "उज्जैन का मंगलनाथ: स्कन्द पुराण (अवन्ती खण्ड) में शिव से मंगल के जन्म और शिप्रा तट पर शिवलिंग की मंगलवार की पूजा का वर्णन है। उसमें विवाह का उल्लेख नहीं है।"),
      it("trad", "Tuesday fasts, Hanuman worship, the Mars mantra, and gifts of red lentils, red cloth or coral. We found no classical text for these.", "मंगलवार का व्रत, हनुमान जी की उपासना, मंगल का मन्त्र, और मसूर, लाल वस्त्र या मूँगे का दान। इनके लिए हमें कोई शास्त्रीय ग्रन्थ नहीं मिला।")]));
    const upaya = `<section class="ksec"><h2>${Lh("Upayas (remedies)", "उपाय")}</h2>
      ${ups.length ? ups.join("") : `<p>${Lh("No dosha here needs a remedy.", "यहाँ किसी दोष के लिए उपाय की आवश्यकता नहीं।")}</p>`}
      <p class="muted small">${Lh("Each item says whether it is in the text, only in a commentary, or popular tradition. Verse numbers follow the method page; editions number a little differently (the verse on a shared sign or nakshatra is 6.37 in the Kedar Datt Joshi edition). These are devotional practices, not guarantees; nothing here can predict how a marriage will go, and many families set doshas aside altogether.", "हर बिन्दु बताता है कि वह मूल पाठ में है, केवल टीका में, या लोक-परम्परा है। श्लोक-संख्या विधि-पृष्ठ के अनुसार है; संस्करणों में संख्या थोड़ी भिन्न है (एक राशि या नक्षत्र वाला श्लोक केदारदत्त जोशी संस्करण में ६.३७ है)। ये भक्ति-परक आचार हैं, कोई गारण्टी नहीं; इनसे विवाह का भविष्य नहीं बताया जा सकता, और बहुत से परिवार दोषों को मानते ही नहीं।")}</p></section>`;
    const fig = (c, n) => `<figure class="kfig">${C.chartSVG(style, c.r.lagna, C.chartItems(c.r, 1), ["Rashi", "राशि", "D1"])}<figcaption>${esc(n)} · ${Lh("Lagna", "लग्न")} ${sName(c.r.lagna)} · ${Lh("Moon", "चन्द्र")} ${sName(c.r.planets.Mo.sign)}, ${nak(c.r.planets.Mo.nak)} ${Nn(c.r.planets.Mo.pada)}</figcaption></figure>`;
    const enc = (d) => C.b64(JSON.stringify(C.slim(d)));
    const charts = `<section class="ksec"><div class="ksec-h"><h2>${Lh("Birth charts", "जन्म कुण्डलियाँ")}</h2>${C.styleToggle(style)}</div>
      <div class="kcharts">${fig(a, na)}${fig(b, nb)}</div>
      <p class="noprint"><a href="/kundli/#k=${enc(a.data)}">${Lh(`Full kundli of ${esc(na)}`, `${esc(na)} की पूरी कुण्डली`)}</a> · <a href="/kundli/#k=${enc(b.data)}">${Lh(`Full kundli of ${esc(nb)}`, `${esc(nb)} की पूरी कुण्डली`)}</a></p></section>`;
    const now = Date.now(), cur = (c) => { const md = c.r.dasha.periods.find((p) => p.start <= now && now < p.end), ad = md && md.sub.find((p) => p.start <= now && now < p.end); return md ? `${pName(md.lord)} – ${pName(ad.lord)} ${Lh("until ", "")}${fDate(ad.end, c.inp.off)}${Lh("", " तक")}` : "–"; };
    const dashas = `<section class="ksec"><h2>${Lh("Running dashas", "चल रही दशाएँ")}</h2><div class="facts"><div class="fact"><span>${esc(na)}</span><b>${cur(a)}</b></div><div class="fact"><span>${esc(nb)}</span><b>${cur(b)}</b></div></div>
      <p class="muted small">${Lh("Astrologers usually also look at the dashas both will run in the years after marriage, the 7th house and its lord, and Venus, none of which guna milan counts.", "ज्योतिषी सामान्यतः विवाह के बाद के वर्षों की दोनों की दशाएँ, सातवाँ भाव और उसका स्वामी, और शुक्र भी देखते हैं, जिन्हें गुण मिलान नहीं गिनता।")}</p></section>`;
    const foot = `<p class="muted small kfoot">${Lh("Ashtakoota points follow the tables used in North Indian almanacs; the rules come from texts on muhurta such as Muhurta Chintamani, not from BPHS. <a href=\"/kundli/method/#matching\">How matching is calculated</a>. A score is a starting point for a conversation, not a verdict on two people.", "अष्टकूट के अंक उत्तर भारतीय पंचांगों की सारणियों के अनुसार हैं; ये नियम मुहूर्तचिन्तामणि जैसे मुहूर्त-ग्रन्थों से हैं, बृ.पा.हो. से नहीं। <a href=\"/kundli/method/#matching\">मिलान की गणना कैसे होती है</a>। गुण बातचीत का आरम्भ हैं, दो व्यक्तियों पर अन्तिम निर्णय नहीं।")}</p>`;
    out.innerHTML = head + score + general + table + doshas + upaya + charts + dashas + foot;
    out.hidden = false;
  }

  out.addEventListener("click", async (e) => {
    const st = e.target.closest("[data-kstyle]");
    if (st) { style = st.dataset.kstyle; C.setStyle(style); render(); return; }
    if (e.target.closest("[data-mprint]")) { window.print(); return; }
    if (e.target.closest("[data-mshare]")) {
      const link = location.href;
      MS.copyText(link).then((ok) => toast(ok ? MS.T("Link copied. Both sets of birth details are in the link itself.", "लिंक कॉपी हुआ। दोनों जन्म विवरण लिंक में ही हैं।") : link));
      return;
    }
    if (e.target.closest("[data-msave]")) {
      let n = 0;
      for (const c of [current.a, current.b]) { if (C.findSaved(c.data)) continue; try { await C.saveKundli(c.data); n++; } catch (er) { return; } }
      fillPickers();
      toast(n ? MS.T(C.user() ? "Saved to your account" : "Saved in this browser", C.user() ? "खाते में सहेजा गया" : "इस ब्राउज़र में सहेजा गया") : MS.T("Both are already saved", "दोनों पहले से सहेजी हैं"));
    }
  });
  document.addEventListener("langchange", () => { fillPickers(); if (current) render(); });

  /* ---------- start ---------- */
  function fromHash() {
    const h = location.hash;
    try {
      if (h.startsWith("#m=")) { const [da, db] = JSON.parse(C.unb64(h.slice(3))); forms.a.fill(da); forms.b.fill(db); run({ a: da, b: db }, { scroll: false }); }
      else if (h.startsWith("#p=")) { forms.a.fill(JSON.parse(C.unb64(h.slice(3)))); history.replaceState(null, "", location.pathname); }
    } catch (e) { toast(MS.T("This link is damaged.", "यह लिंक ठीक नहीं है।")); }
  }
  fromHash();
  window.addEventListener("hashchange", fromHash);
})();
