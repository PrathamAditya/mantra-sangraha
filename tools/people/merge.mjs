#!/usr/bin/env node
/* Merge the researched people of the two epics into src/people.js (window.PEOPLE, window.PEOPLE_EDGES) for /who/.
   Input: tools/people/data/*.json, one file per cluster, each {cluster, people[], edges[], unsourced[]} as described in
   tools/people/README.md. Every person and every edge carries the source that was read. This script only checks and joins:
   - one entry per id (a later file may fill fields the first left empty, never overwrite them);
   - edges deduplicated (symmetric types once per pair), edges to unknown ids dropped and listed;
   - Hindi strings must have no Latin letters or ASCII digits; required fields present.
   Usage: node tools/people/merge.mjs [--check]   (--check prints the report and writes nothing) */
import fs from "node:fs";
import path from "node:path";
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.join(HERE, "..", "..");
const DATA = path.join(HERE, "data"), OUT = path.join(ROOT, "src", "people.js");
const check = process.argv.includes("--check");
const KINDS = new Set(["god", "devta", "rishi", "king", "queen", "prince", "princess", "warrior", "rakshasa", "vanara", "asura", "naga", "other"]);
const TYPES = new Set(["parent", "spouse", "sibling", "guru", "avatar", "devotee", "killed", "cursed", "boon", "helped", "enemy", "ally", "charioteer", "adopted"]);
const SYM = new Set(["spouse", "sibling", "enemy", "ally"]);
const ORDER = ["devas-rishis", "ra-ayodhya", "ra-lanka", "mb-kuru", "mb-pandava", "mb-yadava"];   // owner first when two files describe one person
const files = fs.readdirSync(DATA).filter((f) => f.endsWith(".json")).sort((a, b) => (ORDER.indexOf(a.replace(".json", "")) + 99) % 99 - (ORDER.indexOf(b.replace(".json", "")) + 99) % 99);
const problems = [], people = new Map(), edges = new Map(), unsourced = [], groups = {};
let war = null;
const latin = (s) => /[A-Za-z0-9]/.test(String(s || ""));
const bi = (o) => o && typeof o.en === "string" && typeof o.hi === "string" && o.en.trim() && o.hi.trim();
for (const f of files) {
  let d; try { d = JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8")); } catch (e) { problems.push(`${f}: not valid JSON (${e.message})`); continue; }
  for (const u of d.unsourced || []) unsourced.push(`${f}: ${u}`);
  if (d.war && !war) war = d.war;   // the Kurukshetra war day by day (mb-kings.json), shown on /who/mahabharata/
  for (const [g, o] of Object.entries(d.groups || {})) { if (!bi(o)) problems.push(`${f}: group ${g} needs en and hi`); else if (latin(o.hi)) problems.push(`${f}: group ${g} hi has Latin letters`); else if (!groups[g]) groups[g] = { en: o.en, hi: o.hi }; }
  for (const p of d.people || []) {
    if (!p.id || !/^[a-z0-9-]+$/.test(p.id)) { problems.push(`${f}: bad id ${JSON.stringify(p.id)}`); continue; }
    if (!p.en || !p.hi) problems.push(`${f}: ${p.id} has no name`);
    if (latin(p.hi)) problems.push(`${f}: ${p.id} Hindi name has Latin letters or digits: ${p.hi}`);
    if (!KINDS.has(p.kind)) problems.push(`${f}: ${p.id} kind "${p.kind}"`);
    for (const k of ["bg", "role", "story", "note", "aka"]) if (p[k]) { if (!bi(p[k])) problems.push(`${f}: ${p.id}.${k} needs en and hi`); else if (latin(p[k].hi)) problems.push(`${f}: ${p.id}.${k}.hi has Latin letters or ASCII digits`); }
    if (!p.src || !p.src.length) problems.push(`${f}: ${p.id} has no source`);
    const old = people.get(p.id);
    if (!old) people.set(p.id, { ...p, cluster: d.cluster || f.replace(".json", "") });
    else { if (old.epic && p.epic && old.epic !== p.epic) old.epic = "both";   // two books tell of the same person
      for (const k of Object.keys(p)) if (old[k] == null || (Array.isArray(old[k]) && !old[k].length)) old[k] = p[k]; old.src = [...(old.src || []), ...(p.src || []).filter((s) => !(old.src || []).some((o) => o.url === s.url && o.en === s.en))]; }
  }
  for (const e of d.edges || []) {
    if (!TYPES.has(e.t)) { problems.push(`${f}: edge type "${e.t}" (${e.a} -> ${e.b})`); continue; }
    if (!e.a || !e.b || e.a === e.b) { problems.push(`${f}: bad edge ${JSON.stringify(e)}`); continue; }
    if (e.src && latin(e.src.hi)) problems.push(`${f}: edge ${e.a}-${e.b} source hi has Latin letters or digits`);
    const [a, b] = SYM.has(e.t) && e.a > e.b ? [e.b, e.a] : [e.a, e.b];
    const key = `${a}|${b}|${e.t}`;
    if (!edges.has(key)) edges.set(key, { a, b, t: e.t, src: e.src || null, ...(e.day ? { day: e.day } : {}), ...(e.night ? { night: true } : {}), ...(e.later ? { later: true } : {}) });
    else { const o = edges.get(key); if (!o.src && e.src) o.src = e.src; if (!o.day && e.day) { o.day = e.day; if (e.night) o.night = true; } }
  }
}
const dropped = [];
for (const [k, e] of edges) if (!people.has(e.a) || !people.has(e.b)) { dropped.push(`${e.a} -> ${e.b} (${e.t})`); edges.delete(k); }
const P = [...people.values()], E = [...edges.values()];
console.log(`files: ${files.join(", ")}\npeople: ${P.length}, edges: ${E.length}, edges dropped (unknown id): ${dropped.length}`);
if (dropped.length) console.log("  dropped: " + dropped.join("; "));
if (problems.length) console.log(`problems (${problems.length}):\n  ` + problems.join("\n  "));
if (unsourced.length) console.log(`left out by the researchers (${unsourced.length}):\n  ` + unsourced.join("\n  "));
if (!check) {
  const banner = `/* People of the Ramayana and Mahabharata for /who/ (pages/who.mjs). GENERATED by tools/people/merge.mjs from
   tools/people/data/*.json: edit those, then run the script. Every entry and relation carries the chapter that was read. */\n`;
  fs.writeFileSync(OUT, banner + `window.PEOPLE = ${JSON.stringify(P)};\nwindow.PEOPLE_EDGES = ${JSON.stringify(E)};\nwindow.PEOPLE_GROUPS = ${JSON.stringify(groups)};\nwindow.PEOPLE_WAR = ${JSON.stringify(war)};\n`);
  console.log("wrote " + path.relative(ROOT, OUT));
}
