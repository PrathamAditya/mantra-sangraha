/* /who/: the people of the Ramayana and Mahabharata, and how they connect.
   Data: src/people.js (window.PEOPLE, window.PEOPLE_EDGES), made by tools/people/merge.mjs from the researched files in
   tools/people/data/; every entry and every relation carries the chapter that was read (AGENTS.md rule 5). Before that
   file exists the older src/characters.js is used.
   Pages: /who/ (an overview map drawn at build time, and the full list, filterable) and /who/<id>/ for every person
   (background, role, a story, a family diagram drawn at build time, every other relation with its source). No library;
   the only script is a small filter on /who/. The list and the words on each page are the primary version: the drawings
   are for sighted browsing and are hidden from screen readers. */
export default function (H) {
  const { page, L, Lo, esc, crumbs, INDEX, W, GOD_PROFILES, gpic, devNum } = H;
  let P = W.PEOPLE, E = W.PEOPLE_EDGES;
  if (!P || !P.length) {   // fall back to the first, smaller set
    const CH = W.CHARACTERS || [];
    P = CH.map((c) => ({ id: c.id, en: c.en, hi: c.hi, epic: c.epic === "shared" ? "both" : c.epic, kind: c.god ? "god" : "other", group: c.epic === "shared" ? "deva" : c.epic === "ramayana" ? "ikshvaku" : "kuru", bg: c.d, src: [] }));
    E = (W.CHAR_EDGES || []).map((e) => (e.t === "parent" ? { a: e.b, b: e.a, t: "parent", src: e.src } : e));   // old edges: a is the child
  }
  if (!P.length) return;
  const byId = Object.fromEntries(P.map((p) => [p.id, p]));
  const WHO = { en: "Who is who", hi: "कौन कौन है" };
  const EPIC = { ramayana: { en: "Ramayana", hi: "रामायण" }, mahabharata: { en: "Mahabharata", hi: "महाभारत" }, both: { en: "Both epics", hi: "दोनों महाकाव्य" } };
  const KIND = { god: ["God", "देवता"], devta: ["Devta", "देव"], rishi: ["Rishi", "ऋषि"], king: ["King", "राजा"], queen: ["Queen", "रानी"], prince: ["Prince", "राजकुमार"], princess: ["Princess", "राजकुमारी"],
    warrior: ["Warrior", "योद्धा"], rakshasa: ["Rakshasa", "राक्षस"], vanara: ["Vanara", "वानर"], asura: ["Asura", "असुर"], naga: ["Naga", "नाग"], other: ["", ""] };
  const GROUP = { kuru: ["The Kuru line", "कुरु वंश"], pandava: ["The Pandavas and their families", "पाण्डव और उनके परिवार"], yadava: ["Krishna and the Yadavas", "कृष्ण और यादव"],
    panchala: ["Panchala", "पांचाल"], matsya: ["Matsya", "मत्स्य"], magadha: ["Magadha", "मगध"], chedi: ["Chedi", "चेदि"], madra: ["Madra", "मद्र"], gandhara: ["Gandhara", "गान्धार"], naga: ["Nagas", "नाग"],
    ikshvaku: ["The Ikshvaku line, Ayodhya", "इक्ष्वाकु वंश, अयोध्या"], mithila: ["Mithila", "मिथिला"], lanka: ["Lanka", "लंका"], kishkindha: ["Kishkindha", "किष्किन्धा"],
    rishi: ["Rishis", "ऋषि"], deva: ["Gods and devtas", "देवी-देवता"], asura: ["Asuras", "असुर"], vulture: ["Jatayu and Sampati", "जटायु और सम्पाति"], nishada: ["Nishadas", "निषाद"],
    haihaya: ["Haihaya", "हैहय"], anga: ["Anga", "अंग"], suta: ["Sutas", "सूत"], kashi: ["Kashi", "काशी"], sindhu: ["Sindhu", "सिन्धु"], rakshasa: ["Rakshasas of the Mahabharata", "महाभारत के राक्षस"],
    manipura: ["Manipura", "मणिपुर"], vraja: ["Vraja", "व्रज"], vidarbha: ["Vidarbha", "विदर्भ"], other: ["Others", "अन्य"] };
  const GROUP_ORDER = ["deva", "rishi", "asura", "naga", "haihaya", "ikshvaku", "mithila", "vulture", "nishada", "kishkindha", "lanka", "kuru", "kashi", "pandava", "panchala", "matsya", "anga", "suta", "rakshasa", "manipura",
    "yadava", "vraja", "vidarbha", "magadha", "chedi", "madra", "gandhara", "sindhu", "other"];
  const grp = (p) => (GROUP[p.group] ? p.group : "other");
  const gL = (g) => L(GROUP[g][0], GROUP[g][1]);
  const kindL = (p) => (KIND[p.kind] && KIND[p.kind][0] ? L(KIND[p.kind][0], KIND[p.kind][1]) : "");
  const nameL = (p) => Lo(p);
  const href = (id) => `/who/${id}/`;
  const link = (id) => (byId[id] ? `<a href="${href(id)}">${nameL(byId[id])}</a>` : "");
  const srcL = (s) => (s ? (s.url ? `<a href="${esc(s.url)}" rel="noopener">${Lo(s)}</a>` : Lo(s)) : "");

  /* ---------- relations ---------- */
  const out = {}, inn = {};
  for (const e of E) { if (!byId[e.a] || !byId[e.b]) continue; (out[e.a] = out[e.a] || []).push(e); (inn[e.b] = inn[e.b] || []).push(e); }
  const parentsOf = (id) => (inn[id] || []).filter((e) => e.t === "parent").map((e) => e.a);
  const fosterOf = (id) => (inn[id] || []).filter((e) => e.t === "adopted").map((e) => e.a);
  // children by birth only; those a person raised (Bhishma raised Dhritarashtra, Pandu and Vidura) are listed apart
  const childrenOf = (id) => [...new Set((out[id] || []).filter((e) => e.t === "parent").map((e) => e.b))];
  const raisedOf = (id) => [...new Set((out[id] || []).filter((e) => e.t === "adopted").map((e) => e.b))];
  const spousesOf = (id) => [...new Set([...(out[id] || []), ...(inn[id] || [])].filter((e) => e.t === "spouse").map((e) => (e.a === id ? e.b : e.a)))];
  const siblingsOf = (id) => {
    const s = new Set([...(out[id] || []), ...(inn[id] || [])].filter((e) => e.t === "sibling").map((e) => (e.a === id ? e.b : e.a)));
    // brothers and sisters by a shared parent, within the same epic (Ganga is mother to Bhishma in the Mahabharata and honours
    // Kartikeya as her son in the Ramayana; that does not make them brothers); explicit sibling relations always count
    for (const par of parentsOf(id)) for (const c of childrenOf(par)) if (c !== id && byId[c].epic === byId[id].epic) s.add(c);
    return [...s];
  };
  const edgeSrc = (a, b, t) => { const e = E.find((x) => x.t === t && ((x.a === a && x.b === b) || (x.a === b && x.b === a))); return e && e.src; };
  // every other relation, as seen from this person's side
  const REL = {
    guru: [["Teacher of", "के गुरु"], ["Student of", "के शिष्य"]], avatar: [["Avatar of", "के अवतार"], ["Takes form as", "का अवतार-रूप"]],
    devotee: [["Devotee of", "के भक्त"], ["Devotees", "भक्त"]], killed: [["Killed", "का वध किया"], ["Killed by", "द्वारा वध"]],
    cursed: [["Cursed", "को शाप दिया"], ["Cursed by", "से शाप मिला"]], boon: [["Gave a boon to", "को वर दिया"], ["Received a boon from", "से वर मिला"]],
    helped: [["Helped", "की सहायता की"], ["Helped by", "से सहायता मिली"]], enemy: [["Fought against", "से युद्ध"], ["Fought against", "से युद्ध"]],
    ally: [["Fought alongside", "के साथ लड़े"], ["Fought alongside", "के साथ लड़े"]], charioteer: [["Charioteer of", "के सारथी"], ["Chariot driven by", "जिनके सारथी"]]
  };
  const otherRels = (id) => {
    const rows = {};
    for (const e of [...(out[id] || []), ...(inn[id] || [])]) {
      if (!REL[e.t]) continue;
      const mine = e.a === id, other = mine ? e.b : e.a, lab = REL[e.t][mine ? 0 : 1], k = lab[0];
      (rows[k] = rows[k] || { lab, items: [] }).items.push({ id: other, src: e.src });
    }
    return Object.values(rows);
  };
  const degree = (id) => (out[id] || []).length + (inn[id] || []).length;

  /* ---------- the family diagram of one person (static SVG): parents above, siblings and spouses beside, children below ---------- */
  const W0 = 760, BW = 118, BH = 40, GAP = 12;
  function row(ids, y, max = 5) {
    const shown = ids.slice(0, max), more = ids.length - shown.length, n = shown.length + (more > 0 ? 1 : 0);
    const total = n * BW + (n - 1) * GAP, x0 = (W0 - total) / 2;
    return { nodes: shown.map((id, i) => ({ id, x: x0 + i * (BW + GAP), y })), more: more > 0 ? { n: more, x: x0 + shown.length * (BW + GAP), y } : null };
  }
  const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
  const box = (n, cls) => { const p = byId[n.id], cx = n.x + BW / 2, ty = n.y + BH / 2 + 5;
    return `<a href="${href(n.id)}" class="wf-n ${cls || ""}" tabindex="-1"><rect x="${n.x}" y="${n.y}" width="${BW}" height="${BH}" rx="6"/><text class="l-en" x="${cx}" y="${ty}" text-anchor="middle">${esc(cut(p.en, 17))}</text><text class="l-hi" x="${cx}" y="${ty}" text-anchor="middle">${esc(cut(p.hi, 14))}</text></a>`; };
  const moreBox = (m) => `<text class="wf-more" x="${m.x + BW / 2}" y="${m.y + BH / 2 + 5}" text-anchor="middle"><tspan class="l-en">+${m.n} more</tspan><tspan class="l-hi">+${devNum(m.n)} और</tspan></text>`;
  function family(id) {
    const par = [...new Set([...parentsOf(id), ...fosterOf(id)])], sp = spousesOf(id), sib = siblingsOf(id), ch = childrenOf(id);
    if (!par.length && !sp.length && !sib.length && !ch.length) return "";
    const yP = 16, yM = par.length ? 116 : 16, yC = yM + 100;
    const R0 = row(par, yP, 5);
    // the person in the middle, siblings to the left, spouses to the right
    const me = { id, x: (W0 - BW) / 2, y: yM };
    const left = sib.slice(0, 2).map((s, i) => ({ id: s, x: me.x - (i + 1) * (BW + GAP), y: yM }));
    const right = sp.slice(0, 2).map((s, i) => ({ id: s, x: me.x + (i + 1) * (BW + GAP), y: yM }));
    const R2 = row(ch, yC, 5);
    const H0 = (ch.length ? yC + BH : yM + BH) + 18;
    const lines = [], mid = (n) => n.x + BW / 2;
    if (R0.nodes.length) { const busY = yP + BH + 22; lines.push(`<path d="M${mid(me)} ${yM} V${busY}"/>`); for (const n of R0.nodes) lines.push(`<path d="M${mid(n)} ${yP + BH} V${busY} H${mid(me)}"/>`); }
    if (R2.nodes.length) { const busY = yM + BH + 22; lines.push(`<path d="M${mid(me)} ${yM + BH} V${busY}"/>`); for (const n of R2.nodes) lines.push(`<path d="M${mid(n)} ${yC} V${busY} H${mid(me)}"/>`); }
    for (const n of right) lines.push(`<path class="wf-sp" d="M${n.x - GAP} ${yM + BH / 2} H${n.x}"/>`);
    const extra = (sib.length > 2 ? `<text class="wf-more" x="${me.x - 2 * (BW + GAP) - 8}" y="${yM + BH / 2 + 5}" text-anchor="end"><tspan class="l-en">+${sib.length - 2}</tspan><tspan class="l-hi">+${devNum(sib.length - 2)}</tspan></text>` : "")
      + (sp.length > 2 ? `<text class="wf-more" x="${me.x + 3 * (BW + GAP) + 8}" y="${yM + BH / 2 + 5}"><tspan class="l-en">+${sp.length - 2}</tspan><tspan class="l-hi">+${devNum(sp.length - 2)}</tspan></text>` : "");
    const lab = (y, en, hi) => `<text class="wf-lab" x="${Math.min(0, ...left.map((n) => n.x)) + 4}" y="${y - 4}"><tspan class="l-en">${en}</tspan><tspan class="l-hi">${hi}</tspan></text>`;
    const minX = Math.min(0, ...left.map((n) => n.x)) - 4, maxX = Math.max(W0, ...right.map((n) => n.x + BW)) + 4;
    return `<figure class="wf"><svg class="wf-wide" viewBox="${minX} 0 ${maxX - minX} ${H0}" aria-hidden="true" focusable="false"><g class="wf-l">${lines.join("")}</g>`
      + R0.nodes.map((n) => box(n)).join("") + (R0.more ? moreBox(R0.more) : "") + left.map((n) => box(n, "sib")).join("") + box(me, "me") + right.map((n) => box(n, "sp")).join("")
      + R2.nodes.map((n) => box(n)).join("") + (R2.more ? moreBox(R2.more) : "") + extra
      + `</svg>${familyNarrow(id)}<figcaption>${L("Parents above, husband or wife beside, children below. Every name is also listed in words below.", "ऊपर माता-पिता, साथ में पति या पत्नी, नीचे सन्तान। हर नाम नीचे शब्दों में भी दिया है।")}</figcaption></figure>`;
  }

  // the same family on a phone: three columns (parents, the person and one spouse, children), large enough to read
  function familyNarrow(id) {
    const par = [...new Set([...parentsOf(id), ...fosterOf(id)])], sp = spousesOf(id), ch = childrenOf(id);
    if (!par.length && !sp.length && !ch.length) return "";
    const NW = 3 * BW + 2 * GAP, rowN = (ids, y) => { const shown = ids.slice(0, 3), more = ids.length - shown.length, x0 = (NW - (shown.length * BW + (shown.length - 1) * GAP)) / 2;
      return { nodes: shown.map((x, i) => ({ id: x, x: x0 + i * (BW + GAP), y })), more }; };
    const yP = 8, yM = par.length ? 92 : 8, yC = yM + 84;
    const R0 = rowN(par, yP), me = { id, x: sp.length ? (NW - 2 * BW - GAP) / 2 : (NW - BW) / 2, y: yM }, spn = sp.length ? { id: sp[0], x: me.x + BW + GAP, y: yM } : null, R2 = rowN(ch, yC);
    const mid = (n) => n.x + BW / 2, lines = [];
    if (R0.nodes.length) { const bus = yP + BH + 18; lines.push(`<path d="M${mid(me)} ${yM} V${bus}"/>`); for (const n of R0.nodes) lines.push(`<path d="M${mid(n)} ${yP + BH} V${bus} H${mid(me)}"/>`); }
    if (R2.nodes.length) { const bus = yM + BH + 18; lines.push(`<path d="M${mid(me)} ${yM + BH} V${bus}"/>`); for (const n of R2.nodes) lines.push(`<path d="M${mid(n)} ${yC} V${bus} H${mid(me)}"/>`); }
    if (spn) lines.push(`<path class="wf-sp" d="M${me.x + BW} ${yM + BH / 2} H${spn.x}"/>`);
    const H1 = (ch.length ? yC + BH : yM + BH) + (R0.more > 0 || R2.more > 0 || sp.length > 1 ? 26 : 8);
    const note = [R0.more > 0 ? L(`+${R0.more} parents`, `+${devNum(R0.more)} माता-पिता`) : "", sp.length > 1 ? L(`+${sp.length - 1} spouses`, `+${devNum(sp.length - 1)} पति/पत्नी`) : "", R2.more > 0 ? L(`+${R2.more} children`, `+${devNum(R2.more)} सन्तान`) : ""].filter(Boolean);
    return `<svg class="wf-narrow" viewBox="-2 0 ${NW + 4} ${H1}" aria-hidden="true" focusable="false"><g class="wf-l">${lines.join("")}</g>${R0.nodes.map((n) => box(n)).join("")}${box(me, "me")}${spn ? box(spn, "sp") : ""}${R2.nodes.map((n) => box(n)).join("")}`
      + (note.length ? `<text class="wf-more" x="${NW / 2}" y="${H1 - 6}" text-anchor="middle">${note.map((x) => x.replace(/<span class="l-(en|hi)"( lang="hi")?>/g, '<tspan class="l-$1">').replace(/<\/span>/g, "</tspan>")).join("<tspan>  </tspan>")}</text>` : "") + `</svg>`;
  }

  /* ---------- one page per person ---------- */
  const groups = GROUP_ORDER.map((g) => ({ g, people: P.filter((p) => grp(p) === g) })).filter((x) => x.people.length);
  const flat = groups.flatMap((x) => x.people);
  const famRow = (en, hi, ids, me, t) => ids.length ? `<div class="wp-fam-r"><dt>${L(en, hi)}</dt><dd>${ids.map((x) => { const s = t ? edgeSrc(x, me, t) : null; return `<span>${link(x)}${s ? ` <small class="wp-src">${srcL(s)}</small>` : ""}</span>`; }).join("")}</dd></div>` : "";
  for (const p of flat) {
    const i = flat.indexOf(p), prev = flat[i - 1], next = flat[i + 1];
    const par = parentsOf(p.id), fos = fosterOf(p.id), sp = spousesOf(p.id), sib = siblingsOf(p.id), ch = childrenOf(p.id), rai = raisedOf(p.id);
    const godPage = GOD_PROFILES && GOD_PROFILES[p.id] ? p.id : null;
    const rels = otherRels(p.id);
    const meta = [kindL(p), Lo(EPIC[p.epic] || EPIC.both), gL(grp(p))].filter(Boolean).join(" · ");
    const sec = (en, hi, o) => (o ? `<section class="wp-sec"><h2>${L(en, hi)}</h2><p>${Lo(o)}</p></section>` : "");
    page({ path: href(p.id), title: { en: p.en, hi: p.hi }, active: "/granth/",
      desc: `${p.en} in the ${p.epic === "ramayana" ? "Ramayana" : p.epic === "mahabharata" ? "Mahabharata" : "Ramayana and Mahabharata"}: ${(p.role || p.bg || { en: "" }).en}`,
      body: `
<div class="wrap narrow">${crumbs([["/who/", WHO], [null, { en: p.en, hi: p.hi }]])}
<header class="page-head"><h1>${nameL(p)}</h1><p class="wp-meta">${meta}</p>${p.aka ? `<p class="wp-aka">${L("Also called", "अन्य नाम")}: ${Lo(p.aka)}</p>` : ""}</header>
<div class="wp-top">${godPage && gpic ? `<div class="wp-pic">${gpic(godPage, "160px")}</div>` : ""}<div class="wp-words">${sec("Who", "परिचय", p.bg)}${sec("Role in the epic", "महाकाव्य में भूमिका", p.role)}</div></div>
${p.story ? `<section class="wp-sec wp-story"><h2>${L("A story", "एक कथा")}</h2><p>${Lo(p.story)}</p></section>` : ""}
${family(p.id)}
${par.length || fos.length || sp.length || sib.length || ch.length || rai.length ? `<section class="wp-sec"><h2>${L("Family", "परिवार")}</h2><dl class="wp-fam">
  ${famRow("Parents", "माता-पिता", par, p.id, "parent")}${famRow("Raised by", "पालन-पोषण", fos, p.id, "adopted")}${famRow("Husband or wife", "पति या पत्नी", sp, p.id, "spouse")}
  ${famRow("Brothers and sisters", "भाई-बहन", sib)}${famRow("Children", "सन्तान", ch, p.id, "parent")}${famRow("Raised", "पालन-पोषण किया", rai, p.id, "adopted")}</dl></section>` : ""}
${rels.length ? `<section class="wp-sec"><h2>${L("Other connections", "अन्य सम्बन्ध")}</h2><dl class="wp-fam">${rels.map((r) => `<div class="wp-fam-r"><dt>${L(r.lab[0], r.lab[1])}</dt><dd>${r.items.map((x) => `<span>${link(x.id)}${x.src ? ` <small class="wp-src">${srcL(x.src)}</small>` : ""}</span>`).join("")}</dd></div>`).join("")}</dl></section>` : ""}
${p.note ? `<aside class="wp-note"><h2>${L("Other tellings", "अन्य परम्पराएँ")}</h2><p>${Lo(p.note)}</p></aside>` : ""}
${godPage ? `<p><a class="btn" href="/gods/${godPage}/">${L("Prayers and stories on the deity’s page", "देवता के पृष्ठ पर पाठ और कथाएँ")}</a></p>` : ""}
${p.src && p.src.length ? `<section class="wp-sec wp-srcs"><h2>${L("Sources read", "पढ़े गए स्रोत")}</h2><ul>${p.src.map((s) => `<li>${srcL(s)}</li>`).join("")}</ul></section>` : ""}
<nav class="prevnext" aria-label="Previous and next">${prev ? `<a href="${href(prev.id)}"><small>${L("← Previous", "← पिछला")}</small>${nameL(prev)}</a>` : "<span></span>"}${next ? `<a class="next" href="${href(next.id)}"><small>${L("Next →", "अगला →")}</small>${nameL(next)}</a>` : ""}</nav>
<p><a href="/who/">${L("Everyone in the two epics", "दोनों महाकाव्यों के सभी पात्र")}</a></p>
</div>` });
    INDEX.push({ u: href(p.id), k: "character", g: godPage || "", en: p.en, hi: p.hi,
      x: [p.en, p.hi, p.aka ? p.aka.en + " " + p.aka.hi : "", EPIC[p.epic] ? EPIC[p.epic].en + " " + EPIC[p.epic].hi : "", p.bg ? p.bg.en + " " + p.bg.hi : "", p.role ? p.role.en + " " + p.role.hi : "",
        [...par, ...sp, ...ch].map((x) => byId[x].en + " " + byId[x].hi).join(" ")].join(" ") });
  }

  /* ---------- the overview map: everyone, laid out once at build time (a seeded force layout: the same picture every build) ---------- */
  const MW = 1200, MH = 860;
  // each family or kingdom pulls its people toward its own area: the Ramayana on the left, the Mahabharata on the right,
  // the gods and rishis of both in the middle
  const AREA = { ikshvaku: [230, 300], mithila: [130, 520], kishkindha: [200, 720], lanka: [420, 640], deva: [600, 300], rishi: [600, 620],
    kuru: [800, 360], pandava: [930, 560], panchala: [1080, 430], yadava: [1050, 220], matsya: [1100, 700], magadha: [830, 720], chedi: [980, 760], madra: [1120, 600], gandhara: [760, 180], naga: [880, 120], other: [600, 800],
    asura: [520, 780], vulture: [330, 420], nishada: [600, 780], haihaya: [700, 760], anga: [980, 650], suta: [870, 480], kashi: [740, 470], sindhu: [860, 640], rakshasa: [1040, 700], manipura: [1130, 520], vraja: [1140, 140], vidarbha: [960, 130] };
  const gc = (p) => AREA[grp(p)] || AREA.other;
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pos = P.map((p) => { const c = gc(p); return { id: p.id, x: c[0] + (rnd() - 0.5) * 80, y: c[1] + (rnd() - 0.5) * 80, dx: 0, dy: 0 }; });
  const pi = Object.fromEntries(pos.map((n, k) => [n.id, k]));
  const links = E.filter((e) => pi[e.a] != null && pi[e.b] != null).map((e) => [pi[e.a], pi[e.b], e.t]);
  // Fruchterman-Reingold with a cooling temperature, plus a gentle pull to each group's area; fitted to the frame at the end
  const K = 0.72 * Math.sqrt((MW * MH) / Math.max(1, pos.length)), STEPS = 500;
  for (let it = 0; it < STEPS; it++) {
    const temp = 40 * (1 - it / STEPS) + 0.5;
    for (const n of pos) { n.dx = 0; n.dy = 0; }
    for (let a = 0; a < pos.length; a++) for (let b = a + 1; b < pos.length; b++) {
      const A = pos[a], B = pos[b], x = A.x - B.x, y = A.y - B.y, d = Math.sqrt(x * x + y * y) + 0.01;
      if (d > 3 * K) continue; const f = (K * K) / d; A.dx += (x / d) * f; A.dy += (y / d) * f; B.dx -= (x / d) * f; B.dy -= (y / d) * f;
    }
    for (const [a, b, ty] of links) {
      const A = pos[a], B = pos[b], x = A.x - B.x, y = A.y - B.y, d = Math.sqrt(x * x + y * y) + 0.01, w = ty === "parent" || ty === "spouse" || ty === "sibling" ? 1 : 0.35, f = ((d * d) / K) * w;
      A.dx -= (x / d) * f; A.dy -= (y / d) * f; B.dx += (x / d) * f; B.dy += (y / d) * f;
    }
    for (const n of pos) {
      const c = gc(byId[n.id]); n.dx += (c[0] - n.x) * 0.9; n.dy += (c[1] - n.y) * 0.9;
      const d = Math.sqrt(n.dx * n.dx + n.dy * n.dy) + 0.01; n.x += (n.dx / d) * Math.min(d, temp); n.y += (n.dy / d) * Math.min(d, temp);
    }
  }
  { const xs = pos.map((n) => n.x), ys = pos.map((n) => n.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const sc = Math.min((MW - 90) / (x1 - x0 || 1), (MH - 110) / (y1 - y0 || 1));
    for (const n of pos) { n.x = 45 + (n.x - x0) * sc + ((MW - 90) - (x1 - x0) * sc) / 2; n.y = 70 + (n.y - y0) * sc + ((MH - 110) - (y1 - y0) * sc) / 2; } }
  // labels: the most connected people first; a label that would overlap one already placed is left to the dot's tooltip
  const placed = [], labelled = new Set();
  for (const n of [...pos].sort((a, b) => degree(b.id) - degree(a.id))) {
    if (degree(n.id) < 3) break;
    const p = byId[n.id], r = Math.min(9, 3.2 + degree(n.id) * 0.45), w = Math.max(p.en.length * 7.4, p.hi.length * 8.4) + 6, box2 = [n.x - w / 2, n.y - r - 19, n.x + w / 2, n.y - r - 1];
    if (placed.some((q) => !(box2[2] < q[0] || box2[0] > q[2] || box2[3] < q[1] || box2[1] > q[3]))) continue;
    placed.push(box2); labelled.add(n.id);
  }
  const big = (id) => labelled.has(id);
  const f1 = (v) => v.toFixed(1);
  const map = `<svg class="wm" viewBox="0 0 ${MW} ${MH}" aria-hidden="true" focusable="false">`
    + `<text class="wm-cl l-en" x="24" y="30">Ramayana</text><text class="wm-cl l-hi" x="24" y="30">रामायण</text>`
    + `<text class="wm-cl l-en" x="${MW - 24}" y="30" text-anchor="end">Mahabharata</text><text class="wm-cl l-hi" x="${MW - 24}" y="30" text-anchor="end">महाभारत</text>`
    + `<g class="wm-e">${links.map(([a, b, t]) => `<line class="t-${t}" x1="${f1(pos[a].x)}" y1="${f1(pos[a].y)}" x2="${f1(pos[b].x)}" y2="${f1(pos[b].y)}"/>`).join("")}</g>`
    + pos.map((n) => { const p = byId[n.id], r = Math.min(9, 3.2 + degree(n.id) * 0.45);
      return `<a href="${href(n.id)}" class="wm-n e-${p.epic}" tabindex="-1"><title>${esc(p.en)} · ${esc(p.hi)}</title><circle cx="${f1(n.x)}" cy="${f1(n.y)}" r="${f1(r)}"/>${big(n.id) ? `<text class="l-en" x="${f1(n.x)}" y="${f1(n.y - r - 4)}" text-anchor="middle">${esc(p.en)}</text><text class="l-hi" x="${f1(n.x)}" y="${f1(n.y - r - 4)}" text-anchor="middle">${esc(p.hi)}</text>` : ""}</a>`; }).join("")
    + `</svg>`;

  /* ---------- /who/ ---------- */
  const first = (o) => ({ en: o.en.split(/(?<=\.)\s/)[0], hi: o.hi.split(/(?<=।)\s/)[0] });
  const list = groups.map((x) => `<section class="wl-g" data-wg><h2 class="sec-title">${gL(x.g)} <small>${L(String(x.people.length), devNum(x.people.length))}</small></h2><ul class="wl">${x.people.map((p) => `<li data-epic="${p.epic}" data-s="${esc([p.en, p.hi, p.aka ? p.aka.en + " " + p.aka.hi : ""].join(" ").toLowerCase())}"><a href="${href(p.id)}"><b>${nameL(p)}</b><small>${kindL(p)}${p.role ? `${kindL(p) ? " · " : ""}${Lo(first(p.role))}` : ""}</small></a></li>`).join("")}</ul></section>`).join("");
  const nP = P.length, nE = E.length;
  const FILTER = `(function(){var q=document.querySelector('[data-wq]'),ch=document.querySelectorAll('[data-we]'),ep='all';function run(){var v=(q.value||'').trim().toLowerCase();document.querySelectorAll('.wl li').forEach(function(li){li.hidden=!((ep==='all'||li.dataset.epic===ep||li.dataset.epic==='both')&&(!v||li.dataset.s.indexOf(v)>=0))});document.querySelectorAll('[data-wg]').forEach(function(s){s.hidden=!s.querySelector('li:not([hidden])')})}q.addEventListener('input',run);ch.forEach(function(b){b.addEventListener('click',function(){ep=b.dataset.we;ch.forEach(function(c){c.setAttribute('aria-pressed',String(c===b))});run()})})})();`;
  page({ path: "/who/", title: { en: "Who is who in the Ramayana and Mahabharata", hi: "रामायण और महाभारत में कौन कौन है" }, active: "/granth/",
    desc: "Gods, rishis, kings, queens, warriors, rakshasas and vanaras of the Ramayana and Mahabharata: who each one is, their parents, their part in the epic, a short story, and how they connect. Every entry cites the chapter it comes from.",
    body: `
<div class="wrap">${crumbs([["/granth/", { en: "Library", hi: "ग्रन्थालय" }], [null, WHO]])}
<header class="page-head"><h1>${L("Who is who in the Ramayana and Mahabharata", "रामायण और महाभारत में कौन कौन है")}</h1>
<p>${L(`${nP} people of the two epics and ${nE} relations between them: parents, marriages, teachers, boons, curses, allies and enemies. Each person has a page with their background, their part in the epic, a short story and their family. Every entry names the chapter of the Valmiki Ramayana or the Mahabharata it was taken from.`, `दोनों महाकाव्यों के ${devNum(nP)} पात्र और उनके बीच ${devNum(nE)} सम्बन्ध: माता-पिता, विवाह, गुरु, वर, शाप, मित्र और शत्रु। हर पात्र का अपना पृष्ठ है, जिसमें उसका परिचय, महाकाव्य में भूमिका, एक छोटी कथा और परिवार है। हर प्रविष्टि में वाल्मीकि रामायण या महाभारत का वह अध्याय दिया है जिससे वह ली गई है।`)}</p></header>
<figure class="wm-fig">${map}<figcaption>${L("The web of the two epics: the Ramayana on the left, the Mahabharata on the right, the gods and rishis who appear in both between them. Lines are relations; larger dots have more of them. Tap a dot to open that person.", "दोनों महाकाव्यों का जाल: बाईं ओर रामायण, दाईं ओर महाभारत, बीच में वे देवता और ऋषि जो दोनों में आते हैं। रेखाएँ सम्बन्ध हैं; बड़े बिन्दुओं के अधिक सम्बन्ध हैं। किसी बिन्दु को छूकर उस पात्र का पृष्ठ खोलें।")}</figcaption></figure>
<div class="filters wl-f"><label class="search"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4.2-4.2"/></svg><input type="search" data-wq autocomplete="off" aria-label="Find a person" data-ph-en="Find a person…" data-ph-hi="कोई पात्र खोजें…" placeholder="Find a person…"></label>
<div class="row"><span class="lbl">${L("Epic", "महाकाव्य")}</span><div class="chips"><button type="button" class="chip" data-we="all" aria-pressed="true">${L("Both", "दोनों")}</button><button type="button" class="chip" data-we="ramayana" aria-pressed="false">${L("Ramayana", "रामायण")}</button><button type="button" class="chip" data-we="mahabharata" aria-pressed="false">${L("Mahabharata", "महाभारत")}</button></div></div></div>
${list}
<p class="small muted">${L("Sources: the Valmiki Ramayana (R. T. H. Griffith’s translation and the Sanskrit on Wikisource) and the Mahabharata (K. M. Ganguli’s translation and the Sanskrit on Wikisource); the Harivamsa, Vishnu Purana or Bhagavata Purana only where the epics are silent, and said so. Popular episodes that the epics do not tell are kept apart, under “Other tellings”. Corrections are welcome: write to me with the chapter.", "स्रोत: वाल्मीकि रामायण (आर. टी. एच. ग्रिफ़िथ का अनुवाद और विकिस्रोत पर संस्कृत) और महाभारत (के. एम. गांगुली का अनुवाद और विकिस्रोत पर संस्कृत); हरिवंश, विष्णु पुराण या भागवत पुराण केवल वहाँ जहाँ महाकाव्य मौन हैं, और यह बताकर। जो प्रचलित प्रसंग महाकाव्यों में नहीं हैं, वे “अन्य परम्पराएँ” में अलग रखे गए हैं। सुधार का स्वागत है: अध्याय के साथ मुझे लिखें।")}</p>
</div>
<script>${FILTER}</script>` });
}
