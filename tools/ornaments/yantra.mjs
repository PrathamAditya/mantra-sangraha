#!/usr/bin/env node
/* Draws assets/yantra.svg: the line yantra behind every title band (used as a CSS mask, so it takes the band's colour).
   From the outside in: the bhupura (a square enclosure with a gate on each side), three circles, a ring of sixteen lotus
   petals, a ring of eight, a six-pointed star of two triangles, an inner downward triangle, and the bindu at the centre.
   A general yantra form, not a copy of any one named yantra. Run: node tools/ornaments/yantra.mjs */
import fs from "node:fs";
import path from "node:path";
const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "..", "assets", "yantra.svg");
const C = 200, f = (v) => +v.toFixed(2), pt = (r, a) => [f(C + r * Math.cos(a)), f(C + r * Math.sin(a))];
const parts = [];
// bhupura: square with a T-shaped gate at the middle of each side, drawn twice (inner and outer line)
for (const s of [188, 180]) {
  const g = 26, d = 12, e = C - s, E = C + s;
  parts.push(`<path d="M${e} ${e}H${C - g}V${e - d}H${C + g}V${e}H${E}V${C - g}H${E + d}V${C + g}H${E}V${E}H${C + g}V${E + d}H${C - g}V${E}H${e}V${C + g}H${e - d}V${C - g}H${e}Z"/>`);
}
for (const r of [166, 160, 154]) parts.push(`<circle cx="${C}" cy="${C}" r="${r}"/>`);
// a ring of n petals between r0 and r1
const petals = (n, r0, r1, rot) => { for (let i = 0; i < n; i++) { const a = rot + (i * 2 * Math.PI) / n, w = Math.PI / n;
  const [x0, y0] = pt(r0, a - w), [x1, y1] = pt(r0, a + w), [tx, ty] = pt(r1, a), [c0x, c0y] = pt(r1 * 0.98, a - w * 0.9), [c1x, c1y] = pt(r1 * 0.98, a + w * 0.9);
  parts.push(`<path d="M${x0} ${y0}Q${c0x} ${c0y} ${tx} ${ty}Q${c1x} ${c1y} ${x1} ${y1}"/>`); } };
petals(16, 120, 150, -Math.PI / 2);
parts.push(`<circle cx="${C}" cy="${C}" r="120"/>`);
petals(8, 92, 118, -Math.PI / 2 + Math.PI / 8);
parts.push(`<circle cx="${C}" cy="${C}" r="92"/>`);
const tri = (r, up) => { const a0 = up ? -Math.PI / 2 : Math.PI / 2; const p = [0, 1, 2].map((k) => pt(r, a0 + (k * 2 * Math.PI) / 3)); return `<path d="M${p[0][0]} ${p[0][1]}L${p[1][0]} ${p[1][1]}L${p[2][0]} ${p[2][1]}Z"/>`; };
parts.push(tri(86, true), tri(86, false), tri(56, false), tri(34, true));
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 408 408"><g fill="none" stroke="#000" stroke-width="1.3" stroke-linejoin="round">${parts.join("")}</g><circle cx="${C}" cy="${C}" r="4" fill="#000"/></svg>\n`;
fs.writeFileSync(OUT, svg); console.log("wrote", OUT, svg.length, "bytes");
