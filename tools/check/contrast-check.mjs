#!/usr/bin/env node
// WCAG contrast audit of the colour tokens in assets/style.css. No dependencies.
//
// It reads the token values from:
//   :root                                   light (paper)
//   :root[data-theme="dark"]                 dark (night indigo)
//   @media (prefers-color-scheme: dark)      the same dark values for visitors with no stored theme
//   [data-sky="dawn|day|dusk|night"]         light, and dark where the dark blocks override them
//                                           (the dark sky blocks only change some tokens, so the rest is inherited)
//
// Pairs checked (all of them are used by the CSS):
//   normal text, AA 4.5:1 / AAA 7:1
//     --ink / --bg, --ink / --card, --ink / --leaf          body text on the page, cards, the pothi leaf
//     --muted / --bg, --muted / --card, --muted / --leaf    secondary text on the same surfaces
//     --sa / --bg                                          Sanskrit verse
//     --accent / --bg                                      links
//     --accent-ink / --accent                              the label on a filled (primary) button
//     --kumkum / --bg                                      kumkum headings and labels
//     --gold / --bg                                        the gold verse number (.vk), small caps
//     --sky-ink, --sky-muted, --sky-link, --sky-orn / --sky-a/b   every text colour of the sky band
//   ornament / large, AA 3:1 / AAA 4.5:1 (the class is supported; nothing is in it today: --sky-orn is
//   1rem/1.12rem glyph text, below the 24px / 18.66px-bold large-text cutoff, so it is held to 4.5)
//
// The horizon strip --sky-c is printed too (all four sky colours on it) but is not gated by default:
// style.css documents that --sky-c is the last --sky-glow px of the band, where no text sits (only the diya
// and the horizon line). Those rows are marked "~"; --strict gates them as well. On a dark horizontal band
// the ink sits on --sky-a and --sky-b, and both pass in every phase, light and dark.
//
// Values the tool cannot read (color-mix(), rgba() with alpha, var() indirection) are skipped with a note,
// never a crash.
//
// Usage: node tools/check/contrast-check.mjs [--css <path>] [--strict]
// Exit:  0 if every gated pair meets its AA threshold, 1 otherwise.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const here = import.meta.dirname;
const args = process.argv.slice(2);
const flag = (name) => args.includes("--" + name);
const opt = (name, def) => {
  const i = args.indexOf("--" + name);
  return i < 0 ? def : args[i + 1];
};

if (flag("help")) {
  console.log("Usage: node tools/check/contrast-check.mjs [--css <path>] [--strict]");
  process.exit(0);
}

const cssPath = resolve(opt("css", resolve(here, "../../assets/style.css")));
const strict = flag("strict");

// ---------- a minimal CSS reader: nested blocks, comments, media context ----------

function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

// Returns [{ selectors: string[], media: string|null, body: string }] in source order.
function parseRules(css, media = null) {
  const rules = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf("{", i);
    if (open === -1) break;
    const prelude = css.slice(i, open).trim();
    let depth = 1;
    let k = open + 1;
    while (k < css.length && depth > 0) {
      if (css[k] === "{") depth++;
      else if (css[k] === "}") depth--;
      k++;
    }
    const body = css.slice(open + 1, k - 1);
    if (prelude.startsWith("@media")) {
      rules.push(...parseRules(body, prelude));
    } else if (!prelude.startsWith("@")) {
      rules.push({ selectors: prelude.split(",").map((s) => s.trim()).filter(Boolean), media, body });
    }
    i = k;
  }
  return rules;
}

// Split a declaration block on top-level semicolons only (quotes and parentheses are respected).
function splitDecls(body) {
  const out = [];
  let buf = "";
  let depth = 0;
  let quote = null;
  for (const ch of body) {
    if (quote) {
      buf += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "(") depth++;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    else if (ch === ";" && depth === 0) {
      out.push(buf);
      buf = "";
      continue;
    }
    buf += ch;
  }
  out.push(buf);
  return out;
}

function customProps(body) {
  const map = new Map();
  for (const part of splitDecls(body)) {
    const colon = part.indexOf(":");
    if (colon < 0) continue;
    const name = part.slice(0, colon).trim();
    if (!name.startsWith("--")) continue;
    map.set(name, part.slice(colon + 1).trim());
  }
  return map;
}

// ---------- colour maths ----------

function parseColor(raw) {
  const v = String(raw).trim();
  const hex = v.match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    let h = hex[1];
    if (![3, 4, 6, 8].includes(h.length)) return { skip: `odd hex length (${v})` };
    if (h.length <= 4) h = [...h].map((c) => c + c).join("");
    const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    const alpha = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    if (alpha < 1) return { skip: `translucent colour (alpha ${alpha.toFixed(2)})` };
    return { rgb };
  }
  const fn = v.match(/^rgba?\(([^)]*)\)$/i);
  if (fn) {
    const parts = fn[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length < 3) return { skip: "malformed rgb()" };
    const alphaRaw = parts[3] ?? "1";
    const alpha = alphaRaw.endsWith("%") ? parseFloat(alphaRaw) / 100 : parseFloat(alphaRaw);
    if (!(alpha >= 1)) return { skip: `rgba() with alpha (${alphaRaw})` };
    const rgb = parts.slice(0, 3).map((p) => (p.endsWith("%") ? Math.round((parseFloat(p) / 100) * 255) : parseFloat(p)));
    if (rgb.some((n) => !Number.isFinite(n))) return { skip: "malformed rgb()" };
    return { rgb };
  }
  if (/^color-mix\(/i.test(v)) return { skip: "color-mix()" };
  if (/^var\(/i.test(v)) return { skip: "var() indirection" };
  return { skip: `not a plain colour (${v.slice(0, 40)})` };
}

const channel = (c) => {
  const x = c / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
};
const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const hex = (rgb) => "#" + rgb.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");

// ---------- read the tokens ----------

const rules = parseRules(stripComments(readFileSync(cssPath, "utf8")));
const isPrint = (r) => r.media && /print/.test(r.media);
const isDarkMedia = (r) => r.media && /prefers-color-scheme:\s*dark/.test(r.media);

const collect = (pred) => {
  const map = new Map();
  for (const r of rules) if (pred(r)) for (const [k, v] of customProps(r.body)) map.set(k, v);
  return map;
};

const light = collect((r) => !r.media && r.selectors.includes(":root"));
const dark = collect((r) => !r.media && r.selectors.includes(':root[data-theme="dark"]'));
const darkMedia = collect((r) => isDarkMedia(r) && r.selectors.includes(':root:not([data-theme="light"])'));

const PHASES = ["day", "dawn", "dusk", "night"];
const skyLight = {};
const skyDark = {};
for (const phase of PHASES) {
  const tag = `[data-sky="${phase}"]`;
  skyLight[phase] = collect((r) => !r.media && r.selectors.includes(tag));
  // the dark sky blocks override a subset of the light ones; merge them on top
  skyDark[phase] = collect(
    (r) =>
      !isPrint(r) &&
      r.selectors.some((s) => s.includes(tag)) &&
      (isDarkMedia(r) ||
        r.selectors.some((s) => s.includes(tag) && s.includes('data-theme="dark"'))),
  );
}

// ---------- the pairs ----------

const BASE_PAIRS = [
  { fg: "--ink", bg: "--bg", kind: "text", use: "body text on the page" },
  { fg: "--ink", bg: "--card", kind: "text", use: "body text on cards" },
  { fg: "--ink", bg: "--leaf", kind: "text", use: "body text on the pothi leaf" },
  { fg: "--muted", bg: "--bg", kind: "text", use: "secondary text on the page" },
  { fg: "--muted", bg: "--card", kind: "text", use: "secondary text on cards" },
  { fg: "--muted", bg: "--leaf", kind: "text", use: "secondary text on the leaf" },
  { fg: "--sa", bg: "--bg", kind: "text", use: "Sanskrit verse" },
  { fg: "--accent", bg: "--bg", kind: "text", use: "links" },
  { fg: "--accent-ink", bg: "--accent", kind: "text", use: "label on a primary button" },
  { fg: "--kumkum", bg: "--bg", kind: "text", use: "kumkum headings and labels" },
  { fg: "--gold", bg: "--bg", kind: "text", use: "gold verse number (.vk)" },
];

const SKY_PAIRS = [];
for (const fg of ["--sky-ink", "--sky-muted", "--sky-link", "--sky-orn"]) {
  for (const bg of ["--sky-a", "--sky-b", "--sky-c"]) {
    SKY_PAIRS.push({
      fg,
      bg,
      kind: "text",
      use: fg === "--sky-orn" ? "ornamental ॥ ॐ ॥, invocation, arc" : "sky band text",
    });
  }
}

const contexts = [
  { label: "light", tokens: light, pairs: BASE_PAIRS },
  { label: "dark theme", tokens: dark, pairs: BASE_PAIRS },
  { label: "dark media", tokens: darkMedia, pairs: BASE_PAIRS },
];
for (const phase of PHASES) {
  contexts.push({ label: `sky ${phase} light`, tokens: skyLight[phase], pairs: SKY_PAIRS });
  contexts.push({ label: `sky ${phase} dark`, tokens: new Map([...skyLight[phase], ...skyDark[phase]]), pairs: SKY_PAIRS });
}

// ---------- measure ----------

const rows = [];
const notes = [];
for (const ctx of contexts) {
  for (const p of ctx.pairs) {
    const fgRaw = ctx.tokens.get(p.fg);
    const bgRaw = ctx.tokens.get(p.bg);
    if (fgRaw == null || bgRaw == null) {
      notes.push(`${ctx.label}: ${p.fg} / ${p.bg} - token missing, skipped`);
      continue;
    }
    const fg = parseColor(fgRaw);
    const bg = parseColor(bgRaw);
    if (fg.skip || bg.skip) {
      notes.push(`${ctx.label}: ${p.fg} / ${p.bg} - skipped (${fg.skip || bg.skip})`);
      continue;
    }
    const ratio = contrast(fg.rgb, bg.rgb);
    const ornament = p.kind === "ornament";
    const threshold = ornament ? 3 : 4.5;
    const aaa = ornament ? 4.5 : 7;
    const outcome = ratio >= aaa ? "AAA" : ratio >= threshold ? "AA" : "FAIL";
    // --sky-c is the horizon strip: printed for the record, not gated unless --strict
    const horizon = p.bg === "--sky-c" && !strict;
    rows.push({ ctx: ctx.label, pair: `${p.fg} / ${p.bg}`, fg: hex(fg.rgb), bg: hex(bg.rgb), ratio, outcome, horizon, ornament, use: p.use });
  }
}

// ---------- print ----------

const pad = (s, n) => String(s).padEnd(n);
const padStart = (s, n) => String(s).padStart(n);
const line = "─".repeat(96);
console.log(`contrast-check: ${cssPath}`);
console.log(`pairs: text AA 4.5:1 / AAA 7:1, ornament AA 3:1 / AAA 4.5:1; ${rows.length} measured\n`);
console.log(pad("CONTEXT", 18) + pad("PAIR", 24) + pad("FG", 9) + pad("BG", 9) + padStart("RATIO", 6) + "  RESULT");
let last = null;
for (const r of rows) {
  if (r.ctx !== last) {
    if (last !== null) console.log("");
    last = r.ctx;
  }
  const result = r.horizon ? "~" + r.outcome : r.outcome;
  const mark = r.outcome === "FAIL" && !r.horizon ? "  <-- below AA" : "";
  console.log(pad(r.ctx, 18) + pad(r.pair, 24) + pad(r.fg, 9) + pad(r.bg, 9) + padStart(r.ratio.toFixed(2), 6) + "  " + result + mark);
}

const gated = rows.filter((r) => !r.horizon);
const horizon = rows.filter((r) => r.horizon);
const fails = gated.filter((r) => r.outcome === "FAIL");
const count = (list, o) => list.filter((r) => r.outcome === o).length;

console.log("\n" + line);
console.log(`gated: ${gated.length} pairs - ${count(gated, "AAA")} AAA, ${count(gated, "AA")} AA, ${fails.length} FAIL`);
if (horizon.length) {
  console.log(`~horizon: ${horizon.length} pairs on --sky-c printed for the record (no text sits there, style.css) - ` +
    `${count(horizon, "AAA")} AAA, ${count(horizon, "AA")} AA, ${count(horizon, "FAIL")} below their threshold; not gated (--strict gates them)`);
}
if (notes.length) {
  console.log("\nskipped with a note:");
  for (const n of notes) console.log("  " + n);
}
if (fails.length) {
  console.log("\nfailing pairs:");
  for (const r of fails) console.log(`  ${r.ctx}: ${r.pair} ${r.fg} on ${r.bg} = ${r.ratio.toFixed(2)} (${r.use})`);
  console.log("\nexit 1: fix the colour or document why the pair is not text");
  process.exit(1);
}
console.log("\nexit 0: every gated pair passes WCAG AA");
