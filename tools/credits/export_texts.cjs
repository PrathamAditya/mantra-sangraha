// Dumps every existing text (TEXTS + VEDA_TEXTS + BHAJANS, as build.mjs sees them) to JSON for the audit.
// Usage: node export_texts.cjs <repo root> <out.json>
const fs = require("fs");
const W = require("./load.cjs")(process.argv[2]);
const out = [...W.TEXTS, ...W.VEDA_TEXTS, ...W.BHAJANS].map((t) => ({ id: t.id, kind: t.kind, god: t.god, src: t.src, lang: t.lang, t: t.t, about: t.about, v: t.v, refrain: t.refrain || null }));
fs.writeFileSync(process.argv[3], JSON.stringify(out));
console.log(out.length, "texts");
