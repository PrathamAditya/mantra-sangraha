// Structured data in the page head, for search engines: the breadcrumbs the page shows (BreadcrumbList) and, on a page
// that is one text, mantra or Gita chapter, a CreativeWork. Built from the page's own content; nothing is added to it.
const plain = (html) => html.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").trim();
const script = (o) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...o }).replace(/</g, "\\u003c")}</script>\n`;

export function breadcrumbs(path, body, SITE) {
  const nav = body.match(/<nav class="crumbs"[^>]*>([\s\S]*?)<\/nav>/);
  if (!nav) return "";
  const items = nav[1].split('<span aria-hidden="true">›</span>').map((part, i, all) => {
    const href = (part.match(/<a href="([^"]*)"/) || [])[1];
    const en = part.match(/<span class="l-en"[^>]*>([\s\S]*?)<\/span>/);   // the English name, where the crumb has both
    return { "@type": "ListItem", position: i + 1, name: plain(en ? en[1] : part), item: SITE + (i === all.length - 1 ? path : href || path) };
  });
  return script({ "@type": "BreadcrumbList", itemListElement: items });
}

export function creativeWork(path, { SITE, TEXT, MANTRA, KINDS, GITA_META, image }) {
  const [, section, id] = path.match(/^\/(read|mantra|gita)\/([^/]+)\/$/) || [];
  if (!section) return "";
  const base = { "@type": "CreativeWork", url: SITE + path, isPartOf: { "@type": "WebSite", name: "Mantra Sangraha", url: SITE + "/" }, ...(image ? { image } : {}) };
  if (section === "read" && TEXT[id]) {
    const t = TEXT[id];
    return script({ ...base, name: t.t.en, alternateName: t.t.hi, inLanguage: t.lang, genre: KINDS[t.kind] && KINDS[t.kind].en,
      description: t.about.en, ...(t.poet ? { author: { "@type": "Person", name: t.poet.en } } : {}) });
  }
  if (section === "mantra" && MANTRA[id]) {
    const m = MANTRA[id];
    return script({ ...base, name: m.t.en, alternateName: m.t.hi, inLanguage: "sa", genre: "Mantra", description: m.m.en });
  }
  const meta = section === "gita" && GITA_META[+id - 1];
  if (!meta) return "";
  return script({ ...base, name: `Bhagavad Gita, chapter ${+id}: ${meta.en}`, inLanguage: "sa", position: +id, description: meta.s.en,
    isPartOf: { "@type": "Book", name: "Bhagavad Gita", url: SITE + "/gita/" } });
}
