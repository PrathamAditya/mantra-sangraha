// /tirtha/: pilgrimage circuits (Jyotirlinga, Char Dham, Sapta Puri, Shakti Peetha, Ashtavinayak, Kumbh), the verses that list
// them, each place with its scriptural association and source, and what to recite. Data: src/tirtha.js. Styles: assets/css/tirtha.css.
// Maps are abstract dot plots on a plain latitude/longitude grid: no borders, no tiles, nothing loaded from elsewhere.
export default function (H) {
  const { page, L, Lo, esc, nl, crumbs, csec, devNum, translit, TEXT, MANTRA, itemUrl, itemTitle, itemKind, KINDS, GOD_PROFILES, W } = H;
  const TX = Object.fromEntries((W.TIRTHA_TEXTS || []).map((t) => [t.id, t]));
  const P = W.TIRTHAS || {}, SETS = W.TIRTHA_SETS || [];
  if (!SETS.length) return;
  const SET = Object.fromEntries(SETS.map((s) => [s.id, s]));
  const crumbTop = ["/tirtha/", { en: "Tirtha", hi: "तीर्थ" }];
  const has = (id) => TEXT[id] || MANTRA[id];
  const ext = (href, label) => `<a href="${esc(href)}" rel="noopener" target="_blank">${label}</a>`;
  const osm = (ll) => `https://www.openstreetmap.org/?mlat=${ll[0]}&mlon=${ll[1]}#map=15/${ll[0]}/${ll[1]}`;
  const llText = (ll) => L(`${ll[0].toFixed(3)}° N, ${ll[1].toFixed(3)}° E`, `${ll[0].toFixed(3)}° उत्तर, ${ll[1].toFixed(3)}° पूर्व`);
  const num = (n) => L(String(n), devNum(n));
  const srcLine = (src, url) => `<p class="tr-cite">${L("Source", "स्रोत")}: ${url ? ext(url, Lo(src)) : Lo(src)}</p>`;
  const linkItem = (id) => `<a class="pill" href="${itemUrl(id)}">${Lo(itemTitle(id))}<small>${Lo(KINDS[itemKind(id)])}</small></a>`;
  // every set a place belongs to, directly or through its city (e.g. Mahakaleshwar is in Ujjain, one of the Sapta Puri)
  const setsOf = (pid) => { const p = P[pid], out = [];
    for (const s of SETS) for (const q of s.places) if (q === pid || (p.city && (q === p.city || P[q].city === p.city)) || P[q].city === pid) out.push([s, q]);
    return out.filter(([s, q], i, a) => a.findIndex(([s2, q2]) => s2 === s && q2 === q) === i); };
  // all locations of a place: its own, or each claimant's when the location is disputed
  const spots = (p) => p.ll ? [{ ll: p.ll, n: p.n, where: p.where }] : (p.alt || []).filter((a) => a.ll).map((a) => ({ ll: a.ll, n: a.n, where: a.where }));

  /* ---------- verses ---------- */
  // keep dandas and verse numbers on the line they close
  const keep = (x) => x.replace(/ ॥ ([०-९]+) ॥/g, "\u00a0॥\u00a0$1\u00a0॥").replace(/ ([।॥])/g, "\u00a0$1");
  function verses(t, { title = true, id } = {}) {
    if (!t) return "";
    return `<section class="tr-text"${id ? ` id="${id}"` : ""}>
  ${title ? `<h2 class="tr-text-h">${Lo(t.t)}</h2>` : ""}
  <ol class="tr-verses">${t.v.map((v) => `<li><p class="sa" lang="sa">${nl(keep(v.x))}</p><p class="rom">${nl(translit(v.x, "sa"))}</p><p class="tr-tr">${Lo(v.tr)}${v.n ? ` <span class="tr-vn">(${num(v.n)})</span>` : ""}</p></li>`).join("")}</ol>
  ${srcLine(t.src, t.url)}${t.note ? `<p class="tr-note">${Lo(t.note)}</p>` : ""}
</section>`;
  }

  /* ---------- the dot plot ---------- */
  // equirectangular, x shrunk by cos(mid-latitude) so shapes are not stretched; the frame fits the page's points, on a 5° (or 1°) grid
  function frame(pts) {
    const la = pts.map((p) => p.ll[0]), lo = pts.map((p) => p.ll[1]);
    const span = Math.max(Math.max(...la) - Math.min(...la), Math.max(...lo) - Math.min(...lo)), pad = Math.min(1.5, Math.max(0.3, span * 0.12));
    let lat0 = Math.min(...la) - pad, lat1 = Math.max(...la) + pad, lon0 = Math.min(...lo) - pad, lon1 = Math.max(...lo) + pad;
    const grow = (a, b, min) => (b - a < min ? [(a + b) / 2 - min / 2, (a + b) / 2 + min / 2] : [a, b]);
    [lat0, lat1] = grow(lat0, lat1, 1.6); [lon0, lon1] = grow(lon0, lon1, 1.6);
    const big = Math.max(lat1 - lat0, lon1 - lon0), step = big <= 3 ? 0.5 : big <= 8 ? 1 : 5;   // finer grid for a small region such as the Himalayan shrines
    const cx = Math.cos(((lat0 + lat1) / 2) * Math.PI / 180), PAD = 40, WIDTH = 480;
    const K = WIDTH / ((lon1 - lon0) * cx);
    const X = (lon) => PAD + (lon - lon0) * K * cx, Y = (lat) => 10 + (lat1 - lat) * K;
    return { lat0, lat1, lon0, lon1, step, X, Y, PAD, W: Math.round(X(lon1) + 10), H: Math.round(Y(lat0) + 26) };
  }
  function grid(F) {
    const { X, Y, PAD, W, H, lat0, lat1, lon0, lon1, step } = F, top = 10, bot = Y(lat0), right = X(lon1);
    let g = `<rect x="${PAD}" y="${top}" width="${(right - PAD).toFixed(1)}" height="${(bot - top).toFixed(1)}" class="tr-frame"/>`, en = "", hi = "";
    for (let lon = Math.ceil(lon0 / step) * step; lon < lon1; lon += step) { const x = X(lon).toFixed(1); g += `<line x1="${x}" y1="${top}" x2="${x}" y2="${bot.toFixed(1)}"/>`;
      const v = +lon.toFixed(1); en += `<text x="${x}" y="${H - 8}" text-anchor="middle">${v}°E</text>`; hi += `<text x="${x}" y="${H - 8}" text-anchor="middle">${devNum(v)}° पू</text>`; }
    for (let lat = Math.ceil(lat0 / step) * step; lat < lat1; lat += step) { const y = Y(lat).toFixed(1); g += `<line x1="${PAD}" y1="${y}" x2="${right.toFixed(1)}" y2="${y}"/>`;
      const v = +lat.toFixed(1); en += `<text x="${PAD - 4}" y="${(+y + 4).toFixed(1)}" text-anchor="end">${v}°N</text>`; hi += `<text x="${PAD - 4}" y="${(+y + 4).toFixed(1)}" text-anchor="end">${devNum(v)}° उ</text>`; }
    return `<g class="tr-grid">${g}</g><g class="tr-axis l-en">${en}</g><g class="tr-axis l-hi" lang="hi">${hi}</g>`;
  }
  // numbered labels: try right, left, above, below; skip a side that overlaps a label already placed or a dot
  function placeLabels(pts) {
    const R = 9, boxes = [], dots = pts.map((p) => [p.x - R, p.y - R, p.x + R, p.y + R]);
    const hit = (b) => boxes.concat(dots).some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    for (const p of pts) {
      const w = 10 * String(p.label).length + 2, h = 16;
      const tries = [[p.x + 11, p.y + 5, "start"], [p.x - 11, p.y + 5, "end"], [p.x, p.y - 12, "middle"], [p.x, p.y + 23, "middle"], [p.x + 11, p.y - 10, "start"], [p.x - 11, p.y - 10, "end"], [p.x + 11, p.y + 20, "start"], [p.x - 11, p.y + 20, "end"]];
      const box = (t) => { const x0 = t[2] === "start" ? t[0] : t[2] === "end" ? t[0] - w : t[0] - w / 2; return [x0, t[1] - h + 3, x0 + w, t[1] + 3]; };
      const best = tries.find((t) => !hit(box(t))) || tries[0];
      boxes.push(box(best)); p.lx = best[0]; p.ly = best[1]; p.anchor = best[2];
    }
  }
  // pts: [{ ll, href, en, hi, label?, sets? }]
  function dotmap(pts, { caption, id, numbered } = {}) {
    if (!pts.length) return "";
    const F = frame(pts);
    const ps = pts.map((p) => ({ ...p, x: +F.X(p.ll[1]).toFixed(1), y: +F.Y(p.ll[0]).toFixed(1) }));
    if (numbered) placeLabels(ps);
    const dots = ps.map((p) => `<a class="tr-dot" href="${p.href}" aria-label="${esc(p.en)}" data-en="${esc(p.en)}" data-hi="${esc(p.hi)}"${p.sets ? ` data-sets="${p.sets}"` : ""}><circle cx="${p.x}" cy="${p.y}" r="14" class="tr-hit"/><circle cx="${p.x}" cy="${p.y}" r="7"/></a>`).join("");
    const labs = numbered ? `<g class="tr-labels l-en">${ps.map((p) => `<text x="${p.lx}" y="${p.ly}" text-anchor="${p.anchor}">${esc(p.label)}</text>`).join("")}</g><g class="tr-labels l-hi" lang="hi">${ps.map((p) => `<text x="${p.lx}" y="${p.ly}" text-anchor="${p.anchor}">${esc(devNum(p.label))}</text>`).join("")}</g>` : "";
    return `<figure class="tr-map"${id ? ` id="${id}"` : ""}>
  <svg viewBox="0 0 ${F.W} ${F.H}" role="group" aria-label="Places plotted by latitude and longitude">${grid(F)}${labs}${dots}</svg>
  <figcaption><span class="tr-hover" aria-live="polite"></span>${caption ? `<span class="tr-mapnote">${caption}</span>` : ""}</figcaption>
</figure>`;
  }
  const MAPNOTE = L("Each dot is placed by its latitude and longitude on a plain grid. No borders or terrain are drawn.", "हर बिन्दु अपने अक्षांश और देशान्तर के अनुसार सादे जाल पर रखा गया है। कोई सीमा या भू-आकृति नहीं बनाई गई है।");

  /* ---------- one place ---------- */
  function placeCard(pid, i, set) {
    const p = P[pid];
    const rel = setsOf(pid).filter(([s]) => s !== set);
    const recite = (p.recite || []).filter(has);
    const row = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : "";
    const where = p.ll ? `${Lo(p.where)}<br><span class="tr-ll">${llText(p.ll)}</span> · ${ext(osm(p.ll), L("Open in OpenStreetMap", "ओपनस्ट्रीटमैप पर देखें"))}` : Lo(p.where);
    const alt = p.alt ? `<div class="tr-claims"><p class="tr-claims-h">${L("Temples that claim this Jyotirlinga", "इस ज्योतिर्लिंग का दावा करनेवाले मन्दिर")}</p><ul>${p.alt.map((a) => `<li id="${pid}-${a.id}"><b>${Lo(a.n)}</b>, ${Lo(a.where)}${a.ll ? `<br><span class="tr-ll">${llText(a.ll)}</span> · ${ext(osm(a.ll), L("Open in OpenStreetMap", "ओपनस्ट्रीटमैप पर देखें"))}` : ""}
      ${a.basis ? `<p>${Lo(a.basis)}</p>` : ""}${a.claim ? `<p class="tr-cite">${L("Source", "स्रोत")}: ${ext(a.claim.url, Lo(a.claim.t))}${a.claim2 ? `; ${ext(a.claim2.url, Lo(a.claim2.t))}` : ""}</p>` : ""}</li>`).join("")}</ul></div>` : "";
    return `<article class="tr-place" id="${pid}">
  <span class="tr-num" aria-hidden="true">${num(i + 1)}</span>
  <div class="tr-pbody">
    <h3>${Lo(p.n)}</h3>
    <p class="tr-form">${Lo(p.form)}</p>
    <dl class="tr-dl">
      ${row(L("Where", "स्थान"), where)}
      ${p.assoc ? row(p.assocK ? Lo(p.assocK) : L("In the scriptures", "शास्त्र में"), `${Lo(p.assoc)}${srcLine(p.src, p.url)}`) : ""}
      ${p.extra ? p.extra.map((e) => row(Lo(e.k), `${Lo(e.v)}${e.src ? srcLine(e.src, e.url) : ""}`)).join("") : ""}
      ${p.fest ? row(L("Festival", "पर्व"), `${Lo(p.fest)}${p.fest.src ? srcLine(p.fest.src, p.fest.url) : ""}`) : ""}
      ${p.season ? row(L("When to go", "कब जाएँ"), `${Lo(p.season)}${p.season.src ? srcLine(p.season.src, p.season.url) : ""}`) : ""}
      ${recite.length ? row(L("Recite here", "यहाँ पढ़ें"), `<span class="pills static">${recite.map((id) => `<a class="pill" href="${itemUrl(id)}">${Lo(itemTitle(id))}</a>`).join("")}</span>`) : ""}
      ${rel.length ? row(L("Also part of", "इनमें भी"), `<span class="pills static">${rel.map(([s, q]) => `<a class="pill" href="/tirtha/${s.id}/#${q}"><span>${Lo(s.t)}${q !== pid ? `: ${Lo(P[q].n)}` : ""}</span></a>`).join("")}</span>`) : ""}
    </dl>
    ${alt}
  </div>
</article>`;
  }

  const table = (t) => `<div class="tr-scroll"><table class="tr-table"><thead><tr>${t.head.map((h) => `<th scope="col">${Lo(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${Lo(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

  /* ---------- sources of a page ---------- */
  function sourcesOf(set) {
    const seen = new Map(), add = (src, url) => { if (src && url && !seen.has(url)) seen.set(url, src); };
    if (TX[set.verse]) add(TX[set.verse].src, TX[set.verse].url);
    for (const id of set.texts || []) if (TX[id]) add(TX[id].src, TX[id].url);
    for (const pid of set.places) { const p = P[pid]; if (p.assoc) add(p.src, p.url); for (const e of p.extra || []) add(e.src, e.url);
      if (p.fest && p.fest.url) add(p.fest.src, p.fest.url); if (p.season && p.season.url) add(p.season.src, p.season.url);
      for (const a of p.alt || []) { if (a.claim) add(a.claim.t, a.claim.url); if (a.claim2) add(a.claim2.t, a.claim2.url); } }
    for (const a of set.after || []) { if (a.url) add(a.src, a.url); for (const l of a.links || []) add(l.t, l.url); }
    if (set.order && set.order.url) add(set.order.src, set.order.url);
    for (const s of set.sources || []) add(s.t, s.url);
    return `<details class="tr-sources"><summary>${L("Sources for this page", "इस पृष्ठ के स्रोत")}</summary><ul>${[...seen].map(([url, src]) => `<li>${ext(url, Lo(src))}</li>`).join("")}</ul>
  <p>${L("Coordinates: English Wikipedia and Wikidata, rounded to three decimals (about 100 m). Translations of the verses are our own.", "निर्देशांक: अंग्रेज़ी विकिपीडिया और विकिडेटा से, तीन दशमलव तक (लगभग १०० मीटर)। श्लोकों के अनुवाद हमारे अपने हैं।")}</p></details>`;
  }

  /* ---------- circuit pages ---------- */
  // whose places these are: the deity's own page (and for the Char Dham with Gangotri, Ganga and Bhagiratha)
  const SHIVA = [["/gods/shiva/", "About Shiva Ji", "शिव जी के बारे में"]];
  const DEITY = { jyotirlinga: SHIVA, "panch-kedar": SHIVA, ashtavinayak: [["/gods/ganesha/", "About Ganesha", "गणेश के बारे में"]],
    "shakti-peetha": [["/gods/durga/", "About the Goddess", "देवी के बारे में"]], "chota-char-dham": [["/who/ganga/", "Ganga", "गंगा"], ["/who/bhagiratha/", "Bhagiratha", "भगीरथ"]] };
  for (const set of SETS) {
    const g = GOD_PROFILES[set.god] || GOD_PROFILES.shiva;
    const pts = set.places.flatMap((pid, i) => spots(P[pid]).map((s) => ({ ll: s.ll, href: `#${pid}`, en: `${i + 1}. ${s.n.en}`, hi: `${devNum(i + 1)}. ${s.n.hi}`, label: String(i + 1) })));
    const recite = (set.recite || []).filter(has);
    page({ path: `/tirtha/${set.id}/`, title: set.t, desc: `${set.t.en}: ${set.sub.en}. The verse that lists them, every place with its scriptural source, and what to recite.`, active: "/tirtha/", theme: [g.color, g.color2], bodyClass: "tirtha-page", scripts: ["/assets/tirtha.js"], body: `
<div class="wrap">
  ${crumbs([crumbTop, [null, set.t]])}
  <header class="page-head"><h1>${Lo(set.t)}</h1><p>${L(`${esc(set.sub.en)}. ${esc(set.intro.en)}`, `${esc(set.sub.hi)}। ${esc(set.intro.hi)}`)}</p></header>
  ${DEITY[set.id] ? `<div class="pills static">${DEITY[set.id].map(([h, en, hi]) => `<a class="pill" href="${h}">${L(en, hi)}</a>`).join("")}</div>` : ""}
  ${set.verse ? `<div class="tr-leaf">${verses(TX[set.verse], { id: "verse" })}</div>` : ""}
  ${set.lead ? set.lead.map((x) => `<p class="tr-lead">${Lo(x)}</p>`).join("") : ""}
  ${set.notes && set.notes.length ? `<ul class="tr-notes">${set.notes.map((n) => `<li>${Lo(n)}</li>`).join("")}</ul>` : ""}
  ${set.order ? `<section class="tr-order"><h2 class="sec-title">${L("The traditional order", "पारम्परिक क्रम")}</h2><p>${Lo(set.order)}</p>${srcLine(set.order.src, set.order.url)}</section>` : ""}
  <div class="tr-layout">
    <div class="tr-places">
      <h2 class="sec-title">${set.placesTitle ? Lo(set.placesTitle) : L(`The ${set.places.length} places`, `${devNum(set.places.length)} स्थान`)}</h2>
      ${set.places.map((pid, i) => placeCard(pid, i, set)).join("")}
    </div>
    <aside class="tr-side">${dotmap(pts, { numbered: true, caption: MAPNOTE })}</aside>
  </div>
  ${set.after ? set.after.map((sec) => `<section class="tr-after"${sec.id ? ` id="${sec.id}"` : ""}><h2 class="sec-title">${Lo(sec.t)}</h2>${(sec.p || []).map((x) => `<p>${Lo(x)}</p>`).join("")}${sec.table ? table(sec.table) : ""}${sec.src ? srcLine(sec.src, sec.url) : ""}${sec.links ? `<ul class="tr-links small">${sec.links.map((l) => `<li>${ext(l.url, Lo(l.t))}</li>`).join("")}</ul>` : ""}</section>`).join("") : ""}
  ${recite.length || (set.texts || []).length ? `<section class="tr-recite" id="recite"><h2 class="sec-title">${L("What to recite", "क्या पढ़ें")}</h2>
    ${(set.texts || []).map((id) => `<div class="tr-leaf">${verses(TX[id], { id: "text-" + id })}</div>`).join("")}
    ${recite.length ? `<h3 class="tr-sub">${L("On this site", "इस साइट पर")}</h3><div class="pills">${recite.map(linkItem).join("")}</div>
    <p class="tr-note">${set.reciteNote ? Lo(set.reciteNote) : L(`Texts on this site addressed to the deity of these places. The scriptures above do not prescribe a particular text for the pilgrimage.`, `इन स्थानों के देवता के, इस साइट पर उपलब्ध पाठ। ऊपर के शास्त्र यात्रा के लिए कोई विशेष पाठ निर्धारित नहीं करते।`)}</p>` : ""}
  </section>` : ""}
  ${sourcesOf(set)}
  <nav class="tr-next" aria-label="Other tirthas">${SETS.filter((s) => s !== set).map((s) => `<a href="/tirtha/${s.id}/"><b>${Lo(s.t)}</b><small>${Lo(s.sub)}</small></a>`).join("")}</nav>
</div>` });
    H.INDEX.push({ u: `/tirtha/${set.id}/`, k: "page", g: set.god || "", en: `${set.t.en}: ${set.sub.en}`, hi: `${set.t.hi}: ${set.sub.hi}`, x: [set.kw || "", set.intro.en, set.intro.hi, ...set.places.map((pid) => `${P[pid].n.en} ${P[pid].n.hi} ${P[pid].where.en} ${P[pid].where.hi}`)].join(" ") });
  }

  /* ---------- index ---------- */
  {
    const REG = [["n", { en: "North", hi: "उत्तर" }], ["c", { en: "Central", hi: "मध्य" }], ["w", { en: "West", hi: "पश्चिम" }], ["e", { en: "East and North-east", hi: "पूर्व और पूर्वोत्तर" }], ["s", { en: "South", hi: "दक्षिण" }], ["x", { en: "Outside India", hi: "भारत के बाहर" }], ["u", { en: "Site not identified", hi: "स्थल अनिश्चित" }]];
    const all = [...new Set(SETS.flatMap((s) => s.places))];
    const short = (w) => ({ en: w.en.split(/\. | \(|: /)[0], hi: w.hi.split(/। | \(|: /)[0] });
    // one dot per distinct spot; a spot lists every circuit it belongs to
    const spotMap = new Map();
    for (const pid of all) for (const s of spots(P[pid])) {
      const key = `${Math.round(s.ll[0] * 20)}:${Math.round(s.ll[1] * 20)}`, home = setsOf(pid)[0];
      const e = spotMap.get(key) || { ll: s.ll, en: [], hi: [], sets: new Set(), href: `/tirtha/${home[0].id}/#${home[1]}` };
      if (!e.en.includes(s.n.en)) { e.en.push(s.n.en); e.hi.push(s.n.hi); }
      setsOf(pid).forEach(([x]) => e.sets.add(x.id)); spotMap.set(key, e);
    }
    const pts = [...spotMap.values()].map((e) => ({ ll: e.ll, href: e.href, en: e.en.join(", "), hi: e.hi.join(", "), sets: [...e.sets].join(" ") }));
    const filters = `<div class="tr-filter" role="group" aria-label="Show a circuit" hidden><button type="button" class="chip" data-tr-set="all" aria-pressed="true">${L("All", "सभी")}</button>${SETS.map((s) => `<button type="button" class="chip" data-tr-set="${s.id}" aria-pressed="false">${Lo(s.t)}</button>`).join("")}</div>`;
    const regions = REG.map(([r, t]) => { const ids = all.filter((pid) => P[pid].region === r); if (!ids.length) return "";
      return `<section class="tr-region"><h3>${Lo(t)}</h3><ul>${ids.map((pid) => { const p = P[pid], ss = setsOf(pid).filter(([, q]) => q === pid), sp = spots(p);
        return `<li><a href="/tirtha/${ss[0][0].id}/#${pid}"><b>${Lo(p.n)}</b></a> <span class="muted">${Lo(p.ll ? short(p.where) : p.alt ? { en: "disputed location", hi: "विवादित स्थान" } : { en: "site not identified", hi: "स्थल अनिश्चित" })}</span>
          <span class="tr-in">${ss.map(([s]) => Lo(s.t)).join(" · ")}${p.ll ? ` · ${ext(osm(p.ll), L("OpenStreetMap", "ओपनस्ट्रीटमैप"))}` : ""}</span></li>`; }).join("")}</ul></section>`; }).join("");
    const T = (id) => TX[id];
    page({ path: "/tirtha/", title: { en: "Tirtha: pilgrimage", hi: "तीर्थ और तीर्थयात्रा" }, desc: "The great Hindu pilgrimage circuits: the twelve Jyotirlingas, Char Dham, Sapta Puri, the Shakti Peethas, Ashtavinayak and the Kumbh Mela, with the verses that list them, scriptural sources and what to recite.", active: "/tirtha/", bodyClass: "tirtha-page", scripts: ["/assets/tirtha.js"], body: `
<div class="wrap">
  ${crumbs([[null, { en: "Tirtha", hi: "तीर्थ" }]])}
  <header class="page-head"><h1>${L("Tirtha: places of pilgrimage", "तीर्थ और तीर्थयात्रा")}</h1><p>${L("The great pilgrimage circuits, each with the verse or text that lists it, every place with its story and source, and what to recite.", "प्रमुख तीर्थयात्राएँ: हर एक के साथ वह श्लोक या ग्रन्थ जो उसकी सूची देता है, हर स्थान की कथा और स्रोत, और वहाँ क्या पढ़ें।")}</p></header>
  ${csec("The circuits", "तीर्थयात्राएँ", "तीर्थमाला")}
  <div class="tr-sets">${SETS.map((s) => { const v = TX[s.verse]; const first = v ? v.v[s.cardVerse || 0] : null;
    return `<a class="tr-set" href="/tirtha/${s.id}/"><b>${Lo(s.t)}</b><small>${Lo(s.sub)}</small>${first ? `<span class="sa small" lang="sa">${nl(first.x.replace(/\s*॥\s*[०-९]+\s*॥\s*$/, " ॥"))}</span>` : ""}<span class="tr-count">${L(`${s.places.length} places`, `${devNum(s.places.length)} स्थान`)}</span></a>`; }).join("")}</div>
  <section class="tr-overview">
    <h2 class="sec-title">${L("All the places", "सभी स्थान")}</h2>
    ${filters}
    <div class="tr-layout wide">
      ${dotmap(pts, { id: "tr-all", caption: MAPNOTE })}
      <div class="tr-regions">${regions}</div>
    </div>
  </section>
  <section class="tr-intro">
    <h2 class="sec-title">${L("What a tirtha is", "तीर्थ क्या है")}</h2>
    <p>${L("The Sanskrit word <i>tīrtha</i> first means a ford or crossing place, the steps down to a river, a bathing place. From there it came to mean a place of pilgrimage, most often on the bank of a sacred river: a place where one crosses over.", "संस्कृत शब्द ‘तीर्थ’ का पहला अर्थ है घाट या नदी पार करने का स्थान, नदी में उतरने की सीढ़ियाँ, स्नान का स्थान। इसी से इसका अर्थ तीर्थस्थान हुआ, प्रायः किसी पवित्र नदी के तट पर: वह स्थान जहाँ से पार उतरा जाता है।")}</p>
    <p class="tr-cite">${L("Source", "स्रोत")}: ${ext("https://www.sanskrit-lexicon.uni-koeln.de/scans/MWScan/2020/web/webtc/indexcaller.php", L("Monier-Williams, Sanskrit-English Dictionary (1899), s.v. tīrtha, p. 449", "मोनियर-विलियम्स, संस्कृत-अंग्रेज़ी कोश (१८९९), ‘तीर्थ’, पृ. ४४९"))}</p>
    <p>${L("In the Tirtha-yatra section of the Mahabharata’s forest book, the sage Pulastya tells Bhishma what a pilgrimage is worth and to whom. The Kashi Khanda goes further and names the tirthas of the mind.", "महाभारत के वन पर्व के तीर्थयात्रा प्रसंग में पुलस्त्य ऋषि भीष्म को बताते हैं कि तीर्थयात्रा का क्या फल है और वह किसे मिलता है। काशी खण्ड इससे आगे बढ़कर मन के तीर्थ गिनाता है।")}</p>
    <div class="tr-two">
      <div class="tr-leaf">${verses(T("mbh-tirthaphala"))}</div>
      <div class="tr-leaf">${verses(T("kashi-manasa"))}</div>
    </div>
  </section>
  <section class="tr-bath"><h2 class="sec-title">${L("A verse for the bath at any tirtha", "किसी भी तीर्थ पर स्नान का श्लोक")}</h2>
    <p>${L("In its rite for the daily bath, the Narada Purana has the bather call the sacred rivers and tirthas into the water. The third verse is the same list of seven cities as the Sapta Puri.", "नित्य स्नान की विधि में नारद पुराण स्नान करनेवाले से पवित्र नदियों और तीर्थों का जल में आवाहन करवाता है। तीसरा श्लोक सप्तपुरी की वही सात नगरियाँ गिनाता है।")}</p>
    <div class="tr-leaf">${verses(T("snana-avahana"), { title: false })}</div>
  </section>
  ${SETS.length && W.TIRTHA_CHECKLIST ? `<p><a class="linkbtn" href="/tirtha/checklist/">${L("Pilgrim’s checklist: registrations and official links", "यात्री के लिए: पंजीकरण और आधिकारिक लिंक")} →</a></p>` : ""}
  <p class="note">${L("Where a place is outside India today, the country is named. Where more than one temple claims a place, each claim is listed with its source and none is preferred.", "जो स्थान आज भारत से बाहर है, वहाँ देश का नाम दिया गया है। जहाँ एक स्थान पर एक से अधिक मन्दिरों का दावा है, वहाँ हर दावा स्रोत सहित दिया गया है और किसी को वरीयता नहीं दी गई है।")}</p>
</div>` });
    H.INDEX.push({ u: "/tirtha/", k: "page", g: "", en: "Tirtha: pilgrimage circuits", hi: "तीर्थ और तीर्थयात्रा",
      x: "tirtha teerth pilgrimage yatra jyotirlinga list 12 jyotirlinga char dham chardham chota char dham sapta puri saptapuri shakti peeth shaktipeeth shakti peetha ashtavinayak kumbh mela kumbh simhastha तीर्थ तीर्थयात्रा यात्रा द्वादश ज्योतिर्लिंग बारह ज्योतिर्लिंग चार धाम छोटा चार धाम सप्तपुरी शक्तिपीठ अष्टविनायक कुम्भ मेला कुंभ सिंहस्थ" });
  }

  /* ---------- pilgrim's checklist (official links only) ---------- */
  if (W.TIRTHA_CHECKLIST) {
    const C = W.TIRTHA_CHECKLIST;
    page({ path: "/tirtha/checklist/", title: { en: "Pilgrim’s checklist", hi: "तीर्थयात्री के लिए" }, desc: "Official registration portals and links for Hindu pilgrimages: Char Dham, Amarnath and others.", active: "/tirtha/", bodyClass: "tirtha-page", body: `
<div class="wrap narrow">
  ${crumbs([crumbTop, [null, { en: "Checklist", hi: "यात्री के लिए" }]])}
  <header class="page-head"><h1>${L("Pilgrim’s checklist", "तीर्थयात्री के लिए")}</h1><p>${Lo(C.intro)}</p></header>
  ${C.items.map((it) => `<section class="tr-check" id="${it.id}"><h2 class="sec-title">${Lo(it.t)}</h2>${it.p.map((x) => `<p>${Lo(x)}</p>`).join("")}
    <ul class="tr-links">${it.links.map((l) => `<li>${ext(l.url, Lo(l.t))} <span class="muted small l-en">${esc(l.url.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</span></li>`).join("")}</ul></section>`).join("")}
  <p class="note">${Lo(C.foot)}</p>
</div>` });
    H.INDEX.push({ u: "/tirtha/checklist/", k: "page", g: "", en: "Pilgrim’s checklist: registration and official links", hi: "तीर्थयात्री के लिए: पंजीकरण और आधिकारिक लिंक", x: "char dham registration amarnath registration yatra portal चार धाम पंजीकरण अमरनाथ पंजीकरण" });
  }
}
