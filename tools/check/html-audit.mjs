// Static audit of the built HTML: internal links, alt text, duplicate ids,
// unlabelled inputs, heading order, iframes.
// Usage: node html-audit.mjs [--dir public]
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const arg = (name, def) => {
  const i = process.argv.indexOf("--" + name);
  if (i < 0) return def;
  const v = process.argv[i + 1];
  return v === undefined || v.startsWith("--") ? true : v;
};
const ROOT = resolve(arg("dir", join(import.meta.dirname, "../../public")));

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith(".html") ? [join(dir, e.name)] : []);
}
const files = walk(ROOT).sort();
const issues = { links: [], alt: [], dupIds: [], labels: [], headings: [], iframe: [] };
const exists = (p) => { try { statSync(p); return true; } catch { return false; } };
const targetExists = (urlPath) => {
  const clean = decodeURIComponent(urlPath.split("#")[0].split("?")[0]);
  if (!clean.startsWith("/")) return true; // external, mailto, data:
  const p = join(ROOT, clean);
  return exists(p) || exists(p + ".html") || exists(join(p, "index.html"));
};

for (const f of files) {
  const html = readFileSync(f, "utf8");
  const rel = f.slice(ROOT.length);
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (m[1].startsWith("/") && !targetExists(m[1])) issues.links.push(`${rel} -> ${m[1]}`);
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(m[0])) issues.alt.push(`${rel}: ${m[0].slice(0, 90)}`);
  }
  const seen = new Set(), dup = new Set();
  for (const m of html.matchAll(/\sid="([^"]+)"/g)) { if (seen.has(m[1])) dup.add(m[1]); seen.add(m[1]); }
  if (dup.size) issues.dupIds.push(`${rel}: ${[...dup].join(",")}`);
  const labelRanges = [...html.matchAll(/<label\b[\s\S]*?<\/label>/g)].map((m) => [m.index, m.index + m[0].length]);
  for (const m of html.matchAll(/<input\b[^>]*>/g)) {
    const tag = m[0];
    if (/type="(hidden|submit|button|checkbox|radio)"/.test(tag)) continue;
    if (/aria-hidden="true"/.test(tag)) continue;
    if (/aria-label|aria-labelledby|\bid=|title=/.test(tag)) continue;
    if (labelRanges.some(([a, b]) => m.index > a && m.index < b)) continue;
    issues.labels.push(`${rel}: ${tag.slice(0, 90)}`);
  }
  let prev = 0;
  for (const m of html.matchAll(/<h([1-6])\b/g)) {
    const h = Number(m[1]);
    if (prev && h > prev + 1) { issues.headings.push(`${rel}: h${prev} -> h${h}`); break; }
    prev = h;
  }
  if (/<iframe/.test(html)) issues.iframe.push(rel);
}

for (const [k, v] of Object.entries(issues)) {
  console.log(`\n## ${k}: ${v.length}`);
  for (const x of v.slice(0, 40)) console.log("  " + x);
}
