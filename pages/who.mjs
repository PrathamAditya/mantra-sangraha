/* /who/: who is who in the Ramayana and Mahabharata - a static relation map (SVG, drawn at
   build time from src/characters.js) over a full text list. The list is the primary version;
   the map is for sighted browsing: its links are removed from tab order and screen readers
   read the list below. No JS, no library. */
export default function (H) {
  const { page, L, Lo, esc, crumbs, itemUrl, INDEX, W } = H;
  const CH = W.CHARACTERS || [], ED = W.CHAR_EDGES || [];
  if (!CH.length) return;
  const byId = Object.fromEntries(CH.map((c) => [c.id, c]));
  const WHO = { en: "Who is who", hi: "कौन कौन है" };
  const EPIC = { ramayana: { en: "Ramayana", hi: "रामायण" }, mahabharata: { en: "Mahabharata", hi: "महाभारत" }, shared: { en: "Both epics", hi: "दोनों महाकाव्य" } };
  const disp = (c) => c.god ? { en: c.en + " Ji", hi: c.hi + " जी" } : c;   // gods keep the Ji of Phase 1
  // relation word for a character: the edge as seen from that character's side
  const REL = {
    parent: { f: ["Child of", "सन्तान"], r: ["Parent of", "माता-पिता"] },
    spouse: { f: ["Married to", "विवाह-सम्बन्ध"], r: ["Married to", "विवाह-सम्बन्ध"] },
    sibling: { f: ["Brother or sister", "भाई या बहन"], r: ["Brother or sister", "भाई या बहन"] },
    guru: { f: ["Guru (teacher)", "गुरु"], r: ["Disciple", "शिष्य"] },
    devotee: { f: ["Devotee of", "भक्त"], r: ["Devotee", "भक्त"] },
    avatar: { f: ["Avatar of", "अवतार"], r: ["Avatar (form)", "अवतार-रूप"] },
    enemy: { f: ["Enemy in the epic", "शत्रु"], r: ["Enemy in the epic", "शत्रु"] },
    helped: { f: ["Helped", "सहायता की"], r: ["Helped by", "से सहायता मिली"] },
    author: { f: ["Composed the epic of", "रचयिता"], r: ["Epic composed by", "रचित"] },
    elder: { f: ["Elder kinsman", "वरिष्ठ सम्बन्धी"], r: ["Younger kinsman", "कनिष्ठ सम्बन्धी"] }
  };
  const relsOf = (id) => {
    const out = [];
    for (const e of ED) {
      if (e.a === id && byId[e.b]) out.push({ to: e.b, f: true, t: e.t, src: e.src });
      else if (e.b === id && byId[e.a]) out.push({ to: e.a, f: false, t: e.t, src: e.src });
    }
    return out;
  };
  const graph = `<svg class="who-graph" viewBox="0 0 800 575" aria-hidden="true" focusable="false">`
    + `<text class="who-cluster l-en" x="14" y="28">Ramayana</text><text class="who-cluster l-hi" x="14" y="28">रामायण</text>`
    + `<text class="who-cluster l-en" x="14" y="302">Mahabharata</text><text class="who-cluster l-hi" x="14" y="302">महाभारत</text>`
    + ED.map((e) => { const a = byId[e.a], b = byId[e.b]; return a && b ? `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="who-edge"/>` : ""; }).join("")
    + CH.map((c) => `<a href="#${c.id}" class="who-node" tabindex="-1"><circle cx="${c.x}" cy="${c.y}" r="5"/><text class="who-nm l-en" x="${c.x}" y="${c.y - 11}" text-anchor="middle">${esc(c.en)}</text><text class="who-nm l-hi" x="${c.x}" y="${c.y - 11}" text-anchor="middle">${esc(c.hi)}</text></a>`).join("")
    + `</svg>`;
  const cards = CH.map((c) => {
    const rels = relsOf(c.id);
    const links = [];
    if (c.god) links.push(`<a class="pill" href="/gods/${c.god}/">${Lo({ en: "Stories and prayers", hi: "कथाएँ और पाठ" })}</a>`);
    if (c.read) links.push(`<a class="pill" href="${esc(itemUrl(c.read))}">${Lo({ en: "Read the text", hi: "पाठ पढ़ें" })}</a>`);
    return `<article class="who-card" id="${c.id}"><details><summary><b>${Lo(disp(c))}</b> <span class="who-epic">${Lo(EPIC[c.epic])}</span></summary>
      <p>${Lo(c.d)}</p>
      ${links.length ? `<div class="pills static">${links.join("")}</div>` : ""}
      ${rels.length ? `<p class="who-rel"><span class="who-rel-l">${L("Connected to", "सम्बन्धित")}</span>${rels.map((r) => { const o = byId[r.to], lab = (REL[r.t] || REL.sibling)[r.f ? "f" : "r"]; return ` <span class="who-rel-i">${L(lab[0], lab[1])} <a href="#${r.to}">${Lo(disp(o))}</a>${r.src ? ` <span class="who-src">(${Lo(r.src)})</span>` : ""}</span>`; }).join("")}</p>` : ""}
      </details></article>`;
  }).join("");
  for (const c of CH) INDEX.push({ u: `/who/#${c.id}`, k: "character", g: c.god || "", en: disp(c).en, hi: disp(c).hi,
    x: `${c.en} ${c.hi} ${EPIC[c.epic].en} ${EPIC[c.epic].hi} ${c.d.en} ${c.d.hi} ${relsOf(c.id).map((r) => byId[r.to].en + " " + byId[r.to].hi).join(" ")}` });
  page({ path: "/who/", title: { en: "Who is who: Ramayana and Mahabharata characters", hi: "कौन कौन है: रामायण और महाभारत के पात्र" }, active: "/granth/",
    desc: "The main characters of the Ramayana and Mahabharata, who they are, what each one does in the epic, and how they connect to one another.",
    body: `
<div class="wrap">${crumbs([["/granth/", { en: "Library", hi: "ग्रन्थालय" }], [null, WHO]])}
<header class="page-head"><h1>${L("Who is who in the Ramayana and Mahabharata", "रामायण और महाभारत में कौन कौन है")}</h1>
<p>${L("The main people of the two epics, and how they connect: who is whose parent, wife, brother, guru or enemy. Tap a name in the map to jump to its entry below, or open each entry in the list. Gods of the two epics sit between the two stories, where Vishnu descends as Rama and Krishna, and Shiva is held by later tradition to have descended as Hanuman.", "दोनों महाकाव्यों के मुख्य पात्र, और उनके आपसी सम्बन्ध: कौन किसका माता-पिता, पत्नी, भाई, गुरु या शत्रु है। नक्शे में नाम छूकर नीचे उसकी प्रविष्टि पर जाएँ, या नीचे सूची में हर प्रविष्टि खोलें। दोनों महाकाव्यों के देवता दोनों कथाओं के बीच बैठे हैं, जहाँ विष्णु राम और कृष्ण के रूप में उतरते हैं, और शिव को बाद की परम्परा हनुमान के रूप में उतरा मानती है।")}</p></header>
<figure class="who-fig">${graph}<figcaption>${L("The map. The list below the map is the full version, in words.", "नक्शा। नक्शे के नीचे सूची ही पूरी जानकारी है, शब्दों में।")}</figcaption></figure>
<section><h2 class="sec-title">${L("The characters", "पात्र")}</h2>
<div class="who-list">${cards}</div>
<p class="small muted">${L("Relations and contributions follow the epics as this site tells them: Valmiki Ramayana for Rama's story (the Sundarkand is on this site), the Mahabharata - Adi Parva for births and relations, Bhishma Parva, the Gita on this site, for Krishna and Arjuna - and Bhagavata Purana 1.3 for the avatar links. Where a relation has been checked against the text, its chapter and verse are shown beside it; the older entries are still being proof-read.", "सम्बन्ध और योगदान उसी प्रकार दिए हैं जैसे यह साइट महाकाव्यों को कहती है: राम की कथा के लिए वाल्मीकि रामायण (सुन्दरकाण्ड इस साइट पर है), महाभारत (जन्म और सम्बन्धों के लिए आदि पर्व, कृष्ण और अर्जुन के लिए भीष्म पर्व, अर्थात् इस साइट पर गीता), और अवतार-सम्बन्धों के लिए भागवत पुराण १.३। जहाँ किसी सम्बन्ध को ग्रन्थ से मिलाकर देखा गया है, वहाँ उसका अध्याय और श्लोक साथ दिया है; पुरानी प्रविष्टियों का शोधन अभी चल रहा है।")}</p></section>
</div>` });
}
