// /mantra/<id>/: a page for each mantra, so that one mantra can be sent and found by itself. /mantra/ keeps the whole list.
export default function (H) {
  const { page, L, Lo, crumbs, mantraCard, MANTRAS, GODS, GOD_PROFILES, url, ASSETS, fs, path, W } = H;
  const MALA = fs.existsSync(path.join(ASSETS, "mala.js")) ? ["/assets/mala.js"] : [];
  const link = (m) => `<a class="pill" href="/mantra/${m.id}/">${Lo(m.t)}</a>`;
  for (const m of MANTRAS) {
    const g = GOD_PROFILES[m.god], type = W.TYPES[m.type];
    const more = MANTRAS.filter((x) => x.god === m.god && x.id !== m.id);
    page({
      path: `/mantra/${m.id}/`,
      title: m.t,
      desc: `${m.t.en} in Sanskrit, with roman letters and meaning. ${m.m.en}`,
      active: "/prayers/",
      theme: g ? [g.color, g.color2] : undefined,
      data: { mantras: { [m.id]: { en: m.t.en, hi: m.t.hi, sa: m.sa } } },
      scripts: MALA,
      body: `
<div class="wrap narrow">${crumbs([["/prayers/", { en: "Prayers", hi: "पाठ" }], ["/mantra/", { en: "Mantras", hi: "मन्त्र" }], [null, m.t]])}
<header class="page-head"><h1>${Lo(m.t)}</h1><p>${Lo(GODS[m.god])} · ${Lo(type)}</p></header>
<div class="mantra-one"><h2 class="vh">${L("The mantra", "मन्त्र")}</h2>
${mantraCard(m)}</div>
<section class="mantra-more">${more.length ? `<h2>${L(`More mantras of ${GODS[m.god].en}`, `${GODS[m.god].hi} के और मन्त्र`)}</h2>
<div class="pills">${more.map(link).join("")}</div>` : ""}
<p class="pills">${g ? `<a class="pill" href="${url.god(m.god)}">${L(`About ${GODS[m.god].en}`, `${GODS[m.god].hi} के बारे में`)}</a>` : ""}<a class="pill" href="/mantra/">${L("All mantras", "सभी मन्त्र")}</a></p></section>
</div>`
    });
  }
}
