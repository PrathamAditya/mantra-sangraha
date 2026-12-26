/* /who/: the people of the Ramayana and Mahabharata, how they connect, and how the two epics came down to us.
   Data: src/people.js (window.PEOPLE, PEOPLE_EDGES, PEOPLE_GROUPS), made by tools/people/merge.mjs from the researched files in
   tools/people/data/ (every entry and relation carries the chapter that was read: AGENTS.md rule 5); pictures in
   src/people-images.js (tools/people/images.py; Wikimedia Commons, public domain or CC0) and the deity paintings (GOD_IMG);
   the timeline in src/epic-timeline.js (window.EPIC_TIMELINE). Before people.js exists the older src/characters.js is used.
   Pages: /who/ (two doors, the timeline door, everyone in a filterable list), /who/ramayana/ and /who/mahabharata/ (each
   epic's own map, laid out at build time, made interactive by assets/who-map.js, and its people by group), /who/timeline/,
   and /who/<id>/ for every person. The words are the primary version; the drawings are hidden from screen readers. */
export default function (H) {
  const { page, L, Lo, esc, crumbs, INDEX, W, GOD_PROFILES, GOD_IMG, devNum } = H;
  let P = W.PEOPLE, E = W.PEOPLE_EDGES;
  if (!P || !P.length) {   // fall back to the first, smaller set
    const CH = W.CHARACTERS || [];
    P = CH.map((c) => ({ id: c.id, en: c.en, hi: c.hi, epic: c.epic === "shared" ? "both" : c.epic, kind: c.god ? "god" : "other", group: c.epic === "shared" ? "deva" : c.epic === "ramayana" ? "ikshvaku" : "kuru", bg: c.d, src: [] }));
    E = (W.CHAR_EDGES || []).map((e) => (e.t === "parent" ? { a: e.b, b: e.a, t: "parent", src: e.src } : e));
  }
  if (!P.length) return;
  const byId = Object.fromEntries(P.map((p) => [p.id, p]));
  const IMG = W.PEOPLE_IMG || {};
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
  for (const [g, o] of Object.entries(W.PEOPLE_GROUPS || {})) if (!GROUP[g]) GROUP[g] = [o.en, o.hi];
  const ORDER = { ramayana: ["manu", "ikshvaku", "kosala", "kekaya", "mithila", "kaushika", "nishada", "vulture", "kishkindha", "lanka", "yaksha", "asura", "haihaya", "apsara", "gandharva", "naga"],
    mahabharata: ["manu", "lunar", "kuru", "pandava", "panchala", "matsya", "yadava", "vraja", "vidarbha", "kuntibhoja", "anga", "suta", "magadha", "chedi", "madra", "gandhara", "sindhu", "kashi", "shalva", "kaurava-ally", "trigarta", "kekaya", "avanti", "kamboja", "pragjyotisha", "mleccha", "pandya", "manipura", "nishadha", "shibi", "rakshasa", "naga", "gandharva", "apsara", "asura"] };
  const GROUP_ORDER = [...new Set(["deva", "rishi", ...ORDER.ramayana, ...ORDER.mahabharata, ...Object.keys(GROUP)])].filter((g) => g !== "other").concat("other");
  const grp = (p) => (GROUP[p.group] ? p.group : "other");
  const gL = (g) => L(GROUP[g][0], GROUP[g][1]);
  const kindL = (p) => (KIND[p.kind] && KIND[p.kind][0] ? L(KIND[p.kind][0], KIND[p.kind][1]) : "");
  const nameL = (p) => Lo(p);
  const href = (id) => `/who/${id}/`;
  const link = (id) => (byId[id] ? `<a href="${href(id)}">${nameL(byId[id])}</a>` : "");
  const srcL = (s) => (s ? (s.url ? `<a href="${esc(s.url)}" rel="noopener">${Lo(s)}</a>` : Lo(s)) : "");
  /* ---------- texts on this site tied to a person (the tie is stated, with its source, in each text's own "about") ---------- */
  const TEXTS_OF = { hanuman: ["hanuman-chalisa", "sundarkand", "sankatmochan-hanumanashtak", "vibhishana-krita-hanuman-stotram"], agastya: ["aditya-hridayam"],
    kunti: ["kunti-stuti"], bhishma: ["bhishma-stuti"], ravana: ["shiv-tandav-stotram"], vibhishana: ["vibhishana-krita-hanuman-stotram"], prahlada: ["prahlada-stuti"], dhruva: ["dhruva-stuti"],
    rama: ["ram-raksha-stotram", "shri-ram-stuti", "ramashtakam", "sundarkand"], sita: ["sitaramashtakam"], brahma: ["brahma-stuti"], narasimha: ["narasimha-stuti"] };
  const GITA_OF = { krishna: "/gita/", arjuna: "/gita/", sanjaya: "/gita/1/", dhritarashtra: "/gita/1/", vyasa: "/gita/" };
  const titleOf = (u) => INDEX.find((x) => x.u === u);
  function textsOf(id) {
    const items = (TEXTS_OF[id] || []).map((t) => titleOf(`/read/${t}/`)).filter(Boolean).map((x) => `<a class="pill" href="${x.u}">${L(esc(x.en), esc(x.hi))}</a>`);
    if (GITA_OF[id]) items.unshift(`<a class="pill" href="${GITA_OF[id]}">${GITA_OF[id] === "/gita/1/" ? L("Bhagavad Gita, chapter 1", "भगवद्गीता, अध्याय १") : L("Bhagavad Gita", "भगवद्गीता")}</a>`);
    return items.length ? `<section class="wp-sec wp-texts"><h2>${L("Texts on this site", "इस साइट पर पाठ")}</h2><p class="wp-pills">${items.join("")}</p></section>` : "";
  }

  const first = (o) => ({ en: o.en.split(/(?<=\.)\s/)[0], hi: o.hi.split(/(?<=।)\s/)[0] });
  // a picture for a person: the researched one, or the deity painting the site already has
  const pic = (id) => (IMG[id] ? { dir: "people", m: IMG[id] } : GOD_IMG && GOD_IMG[id] ? { dir: "gods", m: GOD_IMG[id] } : null);
  // the researchers say which figure in a scene is the person ("figure", English only: in Hindi mode the title already names the scene)
  const credit = (m, p) => L(`${m.figure && p ? `${esc(p.en)}: ${esc(m.figure)}. ` : ""}<i>${esc(m.t.en)}</i>. ${esc(m.by.en)}, ${esc(m.date.en)}${m.where ? `. ${esc(m.where.en)}` : ""}. ${esc(m.lic.en)}. <a href="${esc(m.url)}" rel="noopener">Wikimedia Commons</a>`,
    `<i>${esc(m.t.hi)}</i>। ${esc(m.by.hi)}, ${esc(m.date.hi)}${m.where ? `। ${esc(m.where.hi)}` : ""}। ${esc(m.lic.hi).replace(/CC0/g, "सीसी-शून्य")}। <a href="${esc(m.url)}" rel="noopener">विकिमीडिया कॉमन्स</a>`);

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
    // by a shared parent only within one epic (Ganga is Bhishma's mother in the Mahabharata and honours Kartikeya as her son in the Ramayana)
    for (const par of parentsOf(id)) for (const c of childrenOf(par)) if (c !== id && byId[c].epic === byId[id].epic) s.add(c);
    return [...s];
  };
  const edgeSrc = (a, b, t) => { const e = E.find((x) => x.t === t && ((x.a === a && x.b === b) || (x.a === b && x.b === a))); return e && e.src; };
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

  /* ---------- the family diagram of one person (static SVG): parents above, siblings and spouses beside, children below ---------- */
  const W0 = 760, BW = 118, BH = 40, GAP = 12;
  function row(ids, y, max = 5) {
    const shown = ids.slice(0, max), more = ids.length - shown.length, n = shown.length + (more > 0 ? 1 : 0);
    const total = n * BW + (n - 1) * GAP, x0 = (W0 - total) / 2;
    return { nodes: shown.map((id, i) => ({ id, x: x0 + i * (BW + GAP), y })), more: more > 0 ? { n: more, x: x0 + shown.length * (BW + GAP), y } : null };
  }
  const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
  const box = (n, cls) => { const p = byId[n.id], cx = n.x + BW / 2, ty = n.y + BH / 2 + 5;
    return `<a href="${href(n.id)}" class="wf-n ${cls || ""}" tabindex="-1"><rect x="${n.x}" y="${n.y}" width="${BW}" height="${BH}" rx="10"/><text class="l-en" x="${cx}" y="${ty}" text-anchor="middle">${esc(cut(p.en, 17))}</text><text class="l-hi" x="${cx}" y="${ty}" text-anchor="middle">${esc(cut(p.hi, 14))}</text></a>`; };
  const moreBox = (m) => `<text class="wf-more" x="${m.x + BW / 2}" y="${m.y + BH / 2 + 5}" text-anchor="middle"><tspan class="l-en">+${m.n} more</tspan><tspan class="l-hi">+${devNum(m.n)} और</tspan></text>`;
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
    const note = [R0.more > 0 ? [`+${R0.more} parents`, `+${devNum(R0.more)} माता-पिता`] : null, sp.length > 1 ? [`+${sp.length - 1} spouses`, `+${devNum(sp.length - 1)} पति/पत्नी`] : null, R2.more > 0 ? [`+${R2.more} children`, `+${devNum(R2.more)} सन्तान`] : null].filter(Boolean);
    return `<svg class="wf-narrow" viewBox="-2 0 ${NW + 4} ${H1}" aria-hidden="true" focusable="false"><g class="wf-l">${lines.join("")}</g>${R0.nodes.map((n) => box(n)).join("")}${box(me, "me")}${spn ? box(spn, "sp") : ""}${R2.nodes.map((n) => box(n)).join("")}`
      + (note.length ? `<text class="wf-more l-en" x="${NW / 2}" y="${H1 - 6}" text-anchor="middle">${note.map((x) => x[0]).join("   ")}</text><text class="wf-more l-hi" x="${NW / 2}" y="${H1 - 6}" text-anchor="middle">${note.map((x) => x[1]).join("   ")}</text>` : "") + `</svg>`;
  }
  function family(id) {
    const par = [...new Set([...parentsOf(id), ...fosterOf(id)])], sp = spousesOf(id), sib = siblingsOf(id), ch = childrenOf(id);
    if (!par.length && !sp.length && !sib.length && !ch.length) return "";
    const yP = 16, yM = par.length ? 116 : 16, yC = yM + 100;
    const R0 = row(par, yP, 5);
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
    const minX = Math.min(0, ...left.map((n) => n.x)) - 4, maxX = Math.max(W0, ...right.map((n) => n.x + BW)) + 4;
    return `<figure class="wf"><svg class="wf-wide" viewBox="${minX} 0 ${maxX - minX} ${H0}" aria-hidden="true" focusable="false"><g class="wf-l">${lines.join("")}</g>`
      + R0.nodes.map((n) => box(n)).join("") + (R0.more ? moreBox(R0.more) : "") + left.map((n) => box(n, "sib")).join("") + box(me, "me") + right.map((n) => box(n, "sp")).join("")
      + R2.nodes.map((n) => box(n)).join("") + (R2.more ? moreBox(R2.more) : "") + extra
      + `</svg>${familyNarrow(id)}<figcaption>${L("Parents above, husband or wife beside, children below. Every name is also listed in words below.", "ऊपर माता-पिता, साथ में पति या पत्नी, नीचे सन्तान। हर नाम नीचे शब्दों में भी दिया है।")}</figcaption></figure>`;
  }

  /* ---------- a map of one epic, laid out once at build time ----------
     Each family or kingdom pulls its people toward its own area (gods and rishis across the top), then a seeded
     Fruchterman-Reingold layout with a cooling temperature spreads them; the result is fitted to the frame. */
  function layout(people, links, MW, MH, epic) {
    const gs = [...new Set(people.map(grp))];
    const top = gs.filter((g) => g === "deva" || g === "rishi"), pref = ORDER[epic] || [];
    const rest = gs.filter((g) => !top.includes(g)).sort((a, b) => ((pref.indexOf(a) + 1 || 99) - (pref.indexOf(b) + 1 || 99)));
    const C = {};
    top.forEach((g, i) => { C[g] = [MW / 2 + (i - (top.length - 1) / 2) * MW * 0.28, MH * 0.17]; });
    rest.forEach((g, i) => { const th = ((170 - (rest.length > 1 ? (i * 160) / (rest.length - 1) : 80)) * Math.PI) / 180; C[g] = [MW / 2 + Math.cos(th) * MW * 0.36, MH * 0.5 + Math.sin(th) * MH * 0.34]; });
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const pos = people.map((p) => { const c = C[grp(p)]; return { id: p.id, x: c[0] + (rnd() - 0.5) * 90, y: c[1] + (rnd() - 0.5) * 90, dx: 0, dy: 0 }; });
    const pi = Object.fromEntries(pos.map((n, k) => [n.id, k]));
    const L2 = links.filter((e) => pi[e.a] != null && pi[e.b] != null).map((e) => [pi[e.a], pi[e.b], e.t]);
    const K = 0.7 * Math.sqrt((MW * MH) / Math.max(1, pos.length)), STEPS = 520;
    for (let it = 0; it < STEPS; it++) {
      const temp = 44 * (1 - it / STEPS) + 0.5;
      for (const n of pos) { n.dx = 0; n.dy = 0; }
      for (let a = 0; a < pos.length; a++) for (let b = a + 1; b < pos.length; b++) {
        const A = pos[a], B = pos[b], x = A.x - B.x, y = A.y - B.y, d = Math.sqrt(x * x + y * y) + 0.01;
        if (d > 3 * K) continue; const f = (K * K) / d; A.dx += (x / d) * f; A.dy += (y / d) * f; B.dx -= (x / d) * f; B.dy -= (y / d) * f;
      }
      for (const [a, b, ty] of L2) {
        const A = pos[a], B = pos[b], x = A.x - B.x, y = A.y - B.y, d = Math.sqrt(x * x + y * y) + 0.01, w = ty === "parent" || ty === "spouse" || ty === "sibling" || ty === "adopted" ? 1 : 0.3, f = ((d * d) / K) * w;
        A.dx -= (x / d) * f; A.dy -= (y / d) * f; B.dx += (x / d) * f; B.dy += (y / d) * f;
      }
      for (const n of pos) {
        const c = C[grp(byId[n.id])]; n.dx += (c[0] - n.x) * 0.9; n.dy += (c[1] - n.y) * 0.9;
        const d = Math.sqrt(n.dx * n.dx + n.dy * n.dy) + 0.01; n.x += (n.dx / d) * Math.min(d, temp); n.y += (n.dy / d) * Math.min(d, temp);
      }
    }
    const xs = pos.map((n) => n.x), ys = pos.map((n) => n.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const sc = Math.min((MW - 100) / (x1 - x0 || 1), (MH - 100) / (y1 - y0 || 1));
    for (const n of pos) { n.x = 50 + (n.x - x0) * sc + ((MW - 100) - (x1 - x0) * sc) / 2; n.y = 60 + (n.y - y0) * sc + ((MH - 100) - (y1 - y0) * sc) / 2; }
    return { pos, links: L2 };
  }
  const f1 = (v) => v.toFixed(1);
  function mapSVG(people, epic, MW, MH) {
    const ids = new Set(people.map((p) => p.id)), links = E.filter((e) => ids.has(e.a) && ids.has(e.b));
    const { pos, links: L2 } = layout(people, links, MW, MH, epic);
    const dg = {}; for (const e of links) { dg[e.a] = (dg[e.a] || 0) + 1; dg[e.b] = (dg[e.b] || 0) + 1; }
    const deg = (id) => dg[id] || 0;
    // labels: the most connected first; one that would overlap a label already placed is left to the tooltip and the card
    const placed = [], labelled = new Set(), faces = new Set();
    for (const n of [...pos].sort((a, b) => deg(b.id) - deg(a.id))) {
      if (deg(n.id) < 3) break;
      const p = byId[n.id], r = Math.min(10, 3.5 + deg(n.id) * 0.4), w = Math.max(p.en.length * 7.6, p.hi.length * 8.6) + 6, b = [n.x - w / 2, n.y - r - 20, n.x + w / 2, n.y - r - 1];
      if (placed.some((q) => !(b[2] < q[0] || b[0] > q[2] || b[3] < q[1] || b[1] > q[3]))) continue;
      placed.push(b); labelled.add(n.id); if (pic(n.id) && faces.size < 36) faces.add(n.id);
    }
    const nodes = pos.map((n) => { const p = byId[n.id], f = faces.has(n.id), r = f ? 15 : Math.min(10, 3.5 + deg(n.id) * 0.4), pc = f ? pic(n.id) : null;
      return `<a href="${href(n.id)}" class="wm-n e-${p.epic}${f ? " face" : ""}" data-id="${n.id}" tabindex="-1"><title>${esc(p.en)} · ${esc(p.hi)}</title>`
        + (f ? `<clipPath id="cf-${epic}-${n.id}"><circle cx="${f1(n.x)}" cy="${f1(n.y)}" r="${r}"/></clipPath><circle class="ring" cx="${f1(n.x)}" cy="${f1(n.y)}" r="${r + 2.5}"/><image href="/assets/${pc.dir}/${n.id}-s.webp" x="${f1(n.x - r)}" y="${f1(n.y - r * 1.25)}" width="${r * 2}" height="${r * 2.5}" preserveAspectRatio="xMidYMid slice" clip-path="url(#cf-${epic}-${n.id})"/>`
          : `<circle cx="${f1(n.x)}" cy="${f1(n.y)}" r="${f1(r)}"/>`)
        + (labelled.has(n.id) ? `<text class="l-en" x="${f1(n.x)}" y="${f1(n.y - r - (f ? 8 : 5))}" text-anchor="middle">${esc(p.en)}</text><text class="l-hi" x="${f1(n.x)}" y="${f1(n.y - r - (f ? 8 : 5))}" text-anchor="middle">${esc(p.hi)}</text>` : "") + `</a>`; }).join("");
    const lines = L2.map(([a, b, t]) => `<line class="t-${t}" data-a="${pos[a].id}" data-b="${pos[b].id}" x1="${f1(pos[a].x)}" y1="${f1(pos[a].y)}" x2="${f1(pos[b].x)}" y2="${f1(pos[b].y)}"/>`).join("");
    // what the card shows when a person is chosen on the map (assets/who-map.js)
    const card = Object.fromEntries(people.map((p) => [p.id, [p.en, p.hi, p.role ? first(p.role).en : "", p.role ? first(p.role).hi : "", KIND[p.kind] ? KIND[p.kind][0] : "", KIND[p.kind] ? KIND[p.kind][1] : "", pic(p.id) ? `/assets/${pic(p.id).dir}/${p.id}-s.webp` : ""]]));
    return { n: people.length, e: links.length, html: `<div class="wm-wrap" data-wm>
<div class="wm-tools"><label class="search wm-find"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4.2-4.2"/></svg><input type="search" data-wm-find autocomplete="off" aria-label="Find in the map" data-ph-en="Find in the map…" data-ph-hi="नक्शे में खोजें…" placeholder="Find in the map…"></label>
<div class="wm-zoom" role="group" aria-label="Zoom"><button type="button" class="btn ghost" data-wm-zoom="in" aria-label="Zoom in">+</button><button type="button" class="btn ghost" data-wm-zoom="out" aria-label="Zoom out">−</button><button type="button" class="btn ghost" data-wm-zoom="reset">${L("Fit", "पूरा")}</button></div></div>
<svg class="wm" viewBox="0 0 ${MW} ${MH}" data-vb="0 0 ${MW} ${MH}" aria-hidden="true" focusable="false"><g class="wm-e">${lines}</g>${nodes}</svg>
<div class="wm-card" data-wm-card hidden></div>
<script type="application/json" data-wm-data>${JSON.stringify(card).replace(/</g, "\\u003c")}</script>
</div>` };
  }

  /* ---------- one page per person ---------- */
  const groups = GROUP_ORDER.map((g) => ({ g, people: P.filter((p) => grp(p) === g) })).filter((x) => x.people.length);
  const flat = groups.flatMap((x) => x.people);
  const famRow = (en, hi, ids, me, t) => ids.length ? `<div class="wp-fam-r"><dt>${L(en, hi)}</dt><dd>${ids.map((x) => { const s = t ? edgeSrc(x, me, t) : null; return `<span>${link(x)}${s ? ` <small class="wp-src">${srcL(s)}</small>` : ""}</span>`; }).join("")}</dd></div>` : "";
  for (const p of flat) {
    const i = flat.indexOf(p), prev = flat[i - 1], next = flat[i + 1];
    const par = parentsOf(p.id), fos = fosterOf(p.id), sp = spousesOf(p.id), sib = siblingsOf(p.id), ch = childrenOf(p.id), rai = raisedOf(p.id);
    const godPage = GOD_PROFILES && GOD_PROFILES[p.id] ? p.id : (p.id === "brihaspati" && GOD_PROFILES && GOD_PROFILES.guru ? "guru" : null);
    const rels = otherRels(p.id), pc = pic(p.id);
    const meta = [kindL(p), Lo(EPIC[p.epic] || EPIC.both), gL(grp(p))].filter(Boolean).join(" · ");
    const sec = (en, hi, o) => (o ? `<section class="wp-sec"><h2>${L(en, hi)}</h2><p>${Lo(o)}</p></section>` : "");
    const epicHref = p.epic === "ramayana" ? "/who/ramayana/" : p.epic === "mahabharata" ? "/who/mahabharata/" : "/who/";
    page({ path: href(p.id), title: { en: p.en, hi: p.hi }, active: "/granth/",
      desc: `${p.en} in the ${p.epic === "ramayana" ? "Ramayana" : p.epic === "mahabharata" ? "Mahabharata" : "Ramayana and Mahabharata"}: ${(p.role || p.bg || { en: "" }).en}`,
      body: `
<div class="wrap narrow">${crumbs([["/who/", WHO], ...(p.epic === "both" ? [] : [[epicHref, EPIC[p.epic]]]), [null, { en: p.en, hi: p.hi }]])}
<header class="page-head"><h1>${nameL(p)}</h1><p class="wp-meta">${meta}</p>${p.aka ? `<p class="wp-aka">${L("Also called", "अन्य नाम")}: ${Lo(p.aka)}</p>` : ""}</header>
<div class="wp-top">${pc ? `<figure class="wp-pic"><span class="gimg"><img src="/assets/${pc.dir}/${p.id}-m.webp" srcset="/assets/${pc.dir}/${p.id}-s.webp 240w, /assets/${pc.dir}/${p.id}-m.webp 480w, /assets/${pc.dir}/${p.id}.webp 720w" sizes="(max-width: 560px) 60vw, 220px" width="480" height="600" alt="${esc(pc.m.alt || p.en)}" decoding="async"></span><figcaption>${credit(pc.m, p)}</figcaption></figure>` : ""}<div class="wp-words">${sec("Who", "परिचय", p.bg)}${sec("Role in the epic", "महाकाव्य में भूमिका", p.role)}</div></div>
${p.story ? `<section class="wp-sec wp-story"><h2>${L("A story", "एक कथा")}</h2><p>${Lo(p.story)}</p></section>` : ""}
${family(p.id)}
${par.length || fos.length || sp.length || sib.length || ch.length || rai.length ? `<section class="wp-sec"><h2>${L("Family", "परिवार")}</h2><dl class="wp-fam">
  ${famRow("Parents", "माता-पिता", par, p.id, "parent")}${famRow("Raised by", "पालन-पोषण", fos, p.id, "adopted")}${famRow("Husband or wife", "पति या पत्नी", sp, p.id, "spouse")}
  ${famRow("Brothers and sisters", "भाई-बहन", sib)}${famRow("Children", "सन्तान", ch, p.id, "parent")}${famRow("Raised", "पालन-पोषण किया", rai, p.id, "adopted")}</dl></section>` : ""}
${rels.length ? `<section class="wp-sec"><h2>${L("Other connections", "अन्य सम्बन्ध")}</h2><dl class="wp-fam">${rels.map((r) => `<div class="wp-fam-r"><dt>${L(r.lab[0], r.lab[1])}</dt><dd>${r.items.map((x) => `<span>${link(x.id)}${x.src ? ` <small class="wp-src">${srcL(x.src)}</small>` : ""}</span>`).join("")}</dd></div>`).join("")}</dl></section>` : ""}
${p.note ? `<aside class="wp-note"><h2>${L("Other tellings", "अन्य परम्पराएँ")}</h2><p>${Lo(p.note)}</p></aside>` : ""}
${textsOf(p.id)}
${godPage ? `<p><a class="btn" href="/gods/${godPage}/">${L("Prayers and stories on the deity’s page", "देवता के पृष्ठ पर पाठ और कथाएँ")}</a></p>` : ""}
${p.src && p.src.length ? `<section class="wp-sec wp-srcs"><h2>${L("Sources read", "पढ़े गए स्रोत")}</h2><ul>${p.src.map((s) => `<li>${srcL(s)}</li>`).join("")}</ul></section>` : ""}
<nav class="prevnext" aria-label="Previous and next">${prev ? `<a href="${href(prev.id)}"><small>${L("← Previous", "← पिछला")}</small>${nameL(prev)}</a>` : "<span></span>"}${next ? `<a class="next" href="${href(next.id)}"><small>${L("Next →", "अगला →")}</small>${nameL(next)}</a>` : ""}</nav>
<p class="wp-back"><a href="${epicHref}">${p.epic === "both" ? L("Everyone in the two epics", "दोनों महाकाव्यों के सभी पात्र") : L(`Everyone in the ${EPIC[p.epic].en}`, `${EPIC[p.epic].hi} के सभी पात्र`)}</a></p>
</div>` });
    INDEX.push({ u: href(p.id), k: "character", g: godPage || "", en: p.en, hi: p.hi,
      x: [p.en, p.hi, p.aka ? p.aka.en + " " + p.aka.hi : "", EPIC[p.epic] ? EPIC[p.epic].en + " " + EPIC[p.epic].hi : "", p.bg ? p.bg.en + " " + p.bg.hi : "", p.role ? p.role.en + " " + p.role.hi : "",
        [...par, ...sp, ...ch].map((x) => byId[x].en + " " + byId[x].hi).join(" ")].join(" ") });
  }

  /* ---------- the list of people, by group ---------- */
  const listHTML = (people) => GROUP_ORDER.map((g) => ({ g, ps: people.filter((p) => grp(p) === g) })).filter((x) => x.ps.length).map((x, gi) => `<details class="wl-g" data-wg${gi ? "" : " open"}><summary><h2>${gL(x.g)}</h2><small data-wn>${L(String(x.ps.length), devNum(x.ps.length))}</small></summary><ul class="wl">${x.ps.map((p) => { const pc = pic(p.id);
    return `<li data-epic="${p.epic}" data-s="${esc([p.en, p.hi, p.aka ? p.aka.en + " " + p.aka.hi : ""].join(" ").toLowerCase())}"><a href="${href(p.id)}">${pc ? `<img class="wl-face" src="/assets/${pc.dir}/${p.id}-s.webp" width="48" height="60" alt="" loading="lazy" decoding="async">` : `<span class="wl-face none" aria-hidden="true">${esc([...p.hi][0] || "")}</span>`}<span><b>${nameL(p)}</b><small>${kindL(p)}${p.role ? `${kindL(p) ? " · " : ""}${Lo(first(p.role))}` : ""}</small></span></a></li>`; }).join("")}</ul></details>`).join("");
  // typing a name opens every group that has a match; with the box empty the groups go back to how they were
  const FILTER = `(function(){var q=document.querySelector('[data-wq]');if(!q)return;var ch=document.querySelectorAll('[data-we]'),gs=[].slice.call(document.querySelectorAll('[data-wg]')),ep='all',was=null;function dev(n){return String(n).replace(/[0-9]/g,function(d){return'०१२३४५६७८९'[d]})}function run(){var v=(q.value||'').trim().toLowerCase();if(v&&!was)was=gs.map(function(s){return s.open});gs.forEach(function(s,i){var n=0,c=s.querySelector('[data-wn]');s.querySelectorAll('.wl li').forEach(function(li){var ok=(ep==='all'||li.dataset.epic===ep||li.dataset.epic==='both')&&(!v||li.dataset.s.indexOf(v)>=0);if(ok)n++;li.hidden=!ok});s.hidden=!n;if(v)s.open=!!n;else if(was)s.open=was[i];c.querySelector('.l-en').textContent=n;c.querySelector('.l-hi').textContent=dev(n)});if(!v)was=null}q.addEventListener('input',run);ch.forEach(function(b){b.addEventListener('click',function(){ep=b.dataset.we;ch.forEach(function(c){c.setAttribute('aria-pressed',String(c===b))});run()})})})();`;
  const findBox = (chips) => `<div class="filters wl-f"><label class="search"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4.2-4.2"/></svg><input type="search" data-wq autocomplete="off" aria-label="Find a person" data-ph-en="Find a person…" data-ph-hi="कोई पात्र खोजें…" placeholder="Find a person…"></label>${chips ? `
<div class="row"><span class="lbl">${L("Epic", "महाकाव्य")}</span><div class="chips"><button type="button" class="chip" data-we="all" aria-pressed="true">${L("Both", "दोनों")}</button><button type="button" class="chip" data-we="ramayana" aria-pressed="false">${L("Ramayana", "रामायण")}</button><button type="button" class="chip" data-we="mahabharata" aria-pressed="false">${L("Mahabharata", "महाभारत")}</button></div></div>` : ""}</div>`;
  const SRC_NOTE = `<p class="small muted">${L("Sources: the Valmiki Ramayana (R. T. H. Griffith’s and M. N. Dutt’s translations and the Sanskrit on Wikisource) and the Mahabharata (K. M. Ganguli’s translation and the Sanskrit on Wikisource); the Harivamsa, Vishnu Purana or Bhagavata Purana only where the epics are silent, and said so. Popular episodes that the epics do not tell are kept apart, under “Other tellings”. Pictures: Wikimedia Commons, public domain or CC0, credited on each page. Corrections are welcome: write to me with the chapter.", "स्रोत: वाल्मीकि रामायण (आर. टी. एच. ग्रिफ़िथ और एम. एन. दत्त के अनुवाद और विकिस्रोत पर संस्कृत) और महाभारत (के. एम. गांगुली का अनुवाद और विकिस्रोत पर संस्कृत); हरिवंश, विष्णु पुराण या भागवत पुराण केवल वहाँ जहाँ महाकाव्य मौन हैं, और यह बताकर। जो प्रचलित प्रसंग महाकाव्यों में नहीं हैं, वे “अन्य परम्पराएँ” में अलग रखे गए हैं। चित्र: विकिमीडिया कॉमन्स, सार्वजनिक या सीसी-शून्य, हर पृष्ठ पर श्रेय सहित। सुधार का स्वागत है: अध्याय के साथ मुझे लिखें।")}</p>`;

  /* ---------- the war at Kurukshetra, day by day (PEOPLE_WAR from mb-kings.json, and the "killed" relations that carry a day) ---------- */
  function warHTML() {
    const war = W.PEOPLE_WAR; if (!war || !war.days) return "";
    const fell = {}; for (const e of E) if (e.t === "killed" && e.day && byId[e.a] && byId[e.b]) (fell[e.day] = fell[e.day] || []).push(e);
    const side = { kaurava: ["Kauravas", "कौरव"], pandava: ["Pandavas", "पाण्डव"] };
    const bars = (war.commanders || []).map((c) => { const [d0, d1] = c.days || [1, 1], p = byId[c.id];
      return `<li class="wc-${c.side}"><span class="wc-n">${p ? link(c.id) : Lo(c)}</span><span class="wc-bar" style="--d0:${d0};--d1:${d1}" title="${d0}–${d1}"></span><span class="wc-d">${L(d0 === d1 ? `day ${d0}` : `days ${d0}–${d1}`, d0 === d1 ? `दिन ${devNum(d0)}` : `दिन ${devNum(d0)}–${devNum(d1)}`)}</span></li>`; }).join("");
    const nightOf = new Set(war.days.filter((d) => d.night).map((d) => d.day));
    const days = war.days.map((d) => { const f = (fell[d.day] || []).filter((e) => !nightOf.has(d.day) || !!e.night === !!d.night);
      return `<li class="wd${d.night ? " wd-night" : ""}"><div class="wd-n"><small>${d.night ? L("Night", "रात") : L("Day", "दिन")}</small><b>${L(String(d.day), devNum(d.day))}</b></div><div class="wd-b"><p>${Lo(d)}</p>${f.length ? `<p class="wd-fell"><span class="wd-fell-h">${d.night ? L("Fell that night", "उस रात गिरे") : L("Fell this day", "इस दिन गिरे")}</span> ${f.map((e) => `<span class="wd-k">${link(e.b)} <small>${L("by", "द्वारा")} ${link(e.a)}</small></span>`).join("")}</p>` : ""}${d.src && d.src.length ? `<p class="tl-src">${d.src.map(srcL).join(" · ")}</p>` : ""}</div></li>`; }).join("");
    const armies = war.armies ? Object.entries(war.armies).map(([k, v]) => `<div class="wa wa-${k}"><h3>${L(side[k] ? side[k][0] : k, side[k] ? side[k][1] : k)}</h3><p>${Lo(v)}</p></div>`).join("") : "";
    return `<section class="war" aria-labelledby="war-h"><h2 class="sec-title" id="war-h">${L("The war at Kurukshetra, day by day", "कुरुक्षेत्र का युद्ध, दिन-प्रतिदिन")}</h2>
<p>${Lo(war)}</p>${armies ? `<div class="war-armies">${armies}</div>` : ""}
${bars ? `<h3 class="war-h3">${L("Who led each side", "किसने किस पक्ष का नेतृत्व किया")}</h3><ol class="war-cmd" style="--days:18">${bars}</ol>` : ""}
<ol class="war-days">${days}</ol></section>`;
  }

  /* ---------- each epic's own map and people ---------- */
  const epicPeople = (ep) => {
    const own = P.filter((p) => p.epic === ep), ownIds = new Set(own.map((p) => p.id));
    // gods, rishis and others of both epics appear in this map when they are connected to its people
    const shared = P.filter((p) => p.epic === "both" && E.some((e) => (e.a === p.id && ownIds.has(e.b)) || (e.b === p.id && ownIds.has(e.a))));
    return [...own, ...shared];
  };
  const EP = {};
  for (const ep of ["ramayana", "mahabharata"]) {
    const ps = epicPeople(ep), m = mapSVG(ps, ep, 1400, 1000);
    EP[ep] = { n: m.n, e: m.e };
    const other = ep === "ramayana" ? "mahabharata" : "ramayana";
    page({ path: `/who/${ep}/`, title: { en: `People of the ${EPIC[ep].en}`, hi: `${EPIC[ep].hi} के पात्र` }, active: "/granth/", scripts: [`/assets/who-map.js`],
      desc: `The people of the ${EPIC[ep].en} and how they connect: a map of ${m.n} people and ${m.e} relations, each with its source.`,
      body: `
<div class="wrap">${crumbs([["/who/", WHO], [null, EPIC[ep]]])}
<header class="page-head"><h1>${L(`The people of the ${EPIC[ep].en}`, `${EPIC[ep].hi} के पात्र`)}</h1>
<p>${L(`${m.n} people and ${m.e} relations between them, from the ${ep === "ramayana" ? "Valmiki Ramayana" : "Mahabharata"} itself. Gods and rishis who also appear in the ${EPIC[other].en} are shown where they touch this story. Hover over a person or tap them to see who they are connected to; open their page for the whole story.`, `${devNum(m.n)} पात्र और उनके बीच ${devNum(m.e)} सम्बन्ध, स्वयं ${ep === "ramayana" ? "वाल्मीकि रामायण" : "महाभारत"} से। जो देवता और ऋषि ${EPIC[other].hi} में भी आते हैं, वे वहाँ दिखाए गए हैं जहाँ वे इस कथा से जुड़ते हैं। किसी पात्र पर रुकें या उसे छुएँ तो उसके सम्बन्ध दिखेंगे; पूरी कथा के लिए उसका पृष्ठ खोलें।`)}</p></header>
<figure class="wm-fig">${m.html}<figcaption>${L("Lines are relations: solid for family, dashed red for war, curses and killings. Larger dots have more relations; portraits mark the central figures.", "रेखाएँ सम्बन्ध हैं: परिवार के लिए सीधी, युद्ध, शाप और वध के लिए लाल टूटी रेखा। बड़े बिन्दुओं के अधिक सम्बन्ध हैं; चित्र मुख्य पात्रों के हैं।")}</figcaption></figure>
${ep === "mahabharata" ? warHTML() : ""}
${findBox(false)}
${listHTML(ps)}
<nav class="who-next" aria-label="More"><a class="door" href="/who/${other}/"><span class="door-sa l-en" lang="hi" aria-hidden="true">${EPIC[other].hi}</span><b>${L(`The people of the ${EPIC[other].en}`, `${EPIC[other].hi} के पात्र`)}</b></a>${(W.EPIC_TIMELINE && W.EPIC_TIMELINE.events || []).length ? `<a class="door" href="/who/timeline/"><span class="door-sa l-en" lang="hi" aria-hidden="true">काल-क्रम</span><b>${L("How the two epics came down to us", "दोनों महाकाव्य हम तक कैसे पहुँचे")}</b></a>` : ""}</nav>
${SRC_NOTE}
</div>
<script>${FILTER}</script>` });
  }

  /* ---------- the timeline: how the two epics came down to us ---------- */
  const TL = (W.EPIC_TIMELINE && W.EPIC_TIMELINE.events) || [];
  if (TL.length) {
    const KINDT = { tradition: ["In tradition", "परम्परा में"], composition: ["Composition", "रचना"], recension: ["Recensions", "पाठ-परम्पराएँ"], manuscript: ["Manuscripts", "पाण्डुलिपियाँ"], retelling: ["Retellings", "पुनर्कथन"],
      art: ["Art", "कला"], performance: ["Performance", "मंचन"], translation: ["Translations", "अनुवाद"], print: ["Print", "छपाई"], scholarship: ["Scholarship", "शोध"], media: ["Screen", "दूरदर्शन व सिनेमा"] };
    const ERA = [[-1e9, -1, ["Before the common era", "ईसा पूर्व"]], [0, 999, ["The first millennium", "पहली सहस्राब्दी"]], [1000, 1799, ["Retold across India and Asia", "भारत और एशिया भर में पुनर्कथन"]], [1800, 1e9, ["Print, translation and the screen", "छपाई, अनुवाद और परदा"]]];
    const trad = TL.filter((x) => x.kind === "tradition"), hist = TL.filter((x) => x.kind !== "tradition").sort((a, b) => a.sort - b.sort);
    const ev = (x) => `<li class="tl-e e-${x.epic}" data-epic="${x.epic}"><div class="tl-when">${Lo(x.when)}</div><div class="tl-body"><p class="tl-tags"><span class="tl-epic">${Lo(EPIC[x.epic] || EPIC.both)}</span>${KINDT[x.kind] ? ` <span>${L(KINDT[x.kind][0], KINDT[x.kind][1])}</span>` : ""}</p><h3>${Lo(x.t)}</h3><p>${Lo(x.d)}</p>${x.src && x.src.length ? `<p class="tl-src">${x.src.map(srcL).join(" · ")}</p>` : ""}</div></li>`;
    const eras = ERA.map(([a, b, t]) => ({ t, xs: hist.filter((x) => x.sort >= a && x.sort <= b) })).filter((x) => x.xs.length);
    page({ path: "/who/timeline/", title: { en: "How the two epics came down to us", hi: "दोनों महाकाव्य हम तक कैसे पहुँचे" }, active: "/granth/",
      desc: "A sourced timeline of the Ramayana and the Mahabharata: how tradition dates them, what scholars say about their composition, the recensions and critical editions, the retellings across India and Asia, translations, print and the screen.",
      body: `
<div class="wrap narrow">${crumbs([["/who/", WHO], [null, { en: "Timeline", hi: "काल-क्रम" }]])}
<header class="page-head"><h1>${L("How the two epics came down to us", "दोनों महाकाव्य हम तक कैसे पहुँचे")}</h1>
<p>${L(`${TL.length} moments, from the epics’ own account of how they were first told to the editions and screens of today. Tradition and scholarship are kept apart: dates that scholars dispute are given as ranges, and every item names its source.`, `${devNum(TL.length)} पड़ाव, महाकाव्यों के अपने वर्णन से कि वे पहली बार कैसे कहे गए, आज के संस्करणों और परदे तक। परम्परा और शोध अलग रखे गए हैं: जिन तिथियों पर विद्वानों में मतभेद है वे अवधि के रूप में दी हैं, और हर प्रविष्टि में उसका स्रोत है।`)}</p></header>
<div class="filters wl-f"><div class="row"><span class="lbl">${L("Epic", "महाकाव्य")}</span><div class="chips"><button type="button" class="chip" data-te="all" aria-pressed="true">${L("Both", "दोनों")}</button><button type="button" class="chip" data-te="ramayana" aria-pressed="false">${L("Ramayana", "रामायण")}</button><button type="button" class="chip" data-te="mahabharata" aria-pressed="false">${L("Mahabharata", "महाभारत")}</button></div></div></div>
${trad.length ? `<section class="tl-era"><h2 class="sec-title">${L("As the tradition tells it", "जैसा परम्परा कहती है")}</h2><ol class="tl">${trad.map(ev).join("")}</ol></section>` : ""}
${eras.map((x) => `<section class="tl-era"><h2 class="sec-title">${L(x.t[0], x.t[1])}</h2><ol class="tl">${x.xs.map(ev).join("")}</ol></section>`).join("")}
${W.EPIC_TIMELINE.notes ? `<p class="small muted">${Lo(W.EPIC_TIMELINE.notes)}</p>` : ""}
</div>
<script>(function(){var ch=document.querySelectorAll('[data-te]');ch.forEach(function(b){b.addEventListener('click',function(){var ep=b.dataset.te;ch.forEach(function(c){c.setAttribute('aria-pressed',String(c===b))});document.querySelectorAll('.tl-e').forEach(function(li){li.hidden=!(ep==='all'||li.dataset.epic===ep||li.dataset.epic==='both')});document.querySelectorAll('.tl-era').forEach(function(s){s.hidden=!s.querySelector('.tl-e:not([hidden])')})})})})();</script>` });
  }

  /* ---------- /who/ ---------- */
  const tile = (ep, img) => { const pc = pic(img);
    return `<a class="who-tile t-${ep}" href="/who/${ep}/">${pc ? `<img src="/assets/${pc.dir}/${img}-m.webp" width="480" height="600" alt="" loading="lazy" decoding="async">` : ""}<span class="who-tile-t"><span class="door-sa" lang="hi" aria-hidden="true">${EPIC[ep].hi}</span><b>${L(`The people of the ${EPIC[ep].en}`, `${EPIC[ep].hi} के पात्र`)}</b><small>${L(`${EP[ep].n} people, ${EP[ep].e} relations`, `${devNum(EP[ep].n)} पात्र, ${devNum(EP[ep].e)} सम्बन्ध`)}</small></span></a>`; };
  const nP = P.length, nE = E.length;
  page({ path: "/who/", title: { en: "Who is who in the Ramayana and Mahabharata", hi: "रामायण और महाभारत में कौन कौन है" }, active: "/granth/",
    desc: "Gods, rishis, kings, queens, warriors, rakshasas and vanaras of the Ramayana and Mahabharata: who each one is, their parents, their part in the epic, a short story, and how they connect. Every entry cites the chapter it comes from.",
    body: `
<div class="wrap">${crumbs([["/granth/", { en: "Library", hi: "ग्रन्थालय" }], [null, WHO]])}
<header class="page-head"><h1 data-hang="कौन कौन है">${L("Who is who", "कौन कौन है")}</h1>
<p>${L(`${nP} people of the Ramayana and the Mahabharata, and ${nE} relations between them: parents, marriages, teachers, boons, curses, allies and enemies. Each person has a page with their background, their part in the epic, a short story and their family. Every entry names the chapter of the Valmiki Ramayana or the Mahabharata it was taken from.`, `रामायण और महाभारत के ${devNum(nP)} पात्र और उनके बीच ${devNum(nE)} सम्बन्ध: माता-पिता, विवाह, गुरु, वर, शाप, मित्र और शत्रु। हर पात्र का अपना पृष्ठ है, जिसमें उसका परिचय, महाकाव्य में भूमिका, एक छोटी कथा और परिवार है। हर प्रविष्टि में वाल्मीकि रामायण या महाभारत का वह अध्याय दिया है जिससे वह ली गई है।`)}</p></header>
<div class="who-tiles">${tile("ramayana", "rama")}${tile("mahabharata", "krishna")}</div>
<h2 class="sec-title">${L("Everyone", "सभी पात्र")}</h2>
${findBox(true)}
${listHTML(P)}
${TL.length ? `<a class="door door-who" href="/who/timeline/"><span><span class="door-sa l-en" lang="hi" aria-hidden="true">काल-क्रम</span><b>${L("How the two epics came down to us", "दोनों महाकाव्य हम तक कैसे पहुँचे")}</b><small>${L("From the epics’ own account of their first telling to the critical editions, the retellings across Asia, print and the screen.", "महाकाव्यों के अपने वर्णन से समीक्षित संस्करणों, एशिया भर के पुनर्कथनों, छपाई और परदे तक।")}</small></span><span class="door-who-n">${L(String(TL.length), devNum(TL.length))}<small>${L("moments", "पड़ाव")}</small></span></a>` : ""}
${SRC_NOTE}
</div>
<script>${FILTER}</script>` });
}
