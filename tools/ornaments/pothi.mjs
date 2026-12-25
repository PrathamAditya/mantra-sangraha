#!/usr/bin/env node
/* Draws the ornaments of the Pothi layer (24 Dec 2026) into assets/orn/. Every file is used as a CSS mask, so it takes the
   colour of the place it is used in; none carries a colour of its own. Run: node tools/ornaments/pothi.mjs

   padma.svg     a row of lotus petals, the moulding at the foot of a shrine: the top edge of the footer (repeats sideways)
   floret.svg    the eight-petalled flower scribes put between verses and at the end of a chapter (pushpika)
   pushpika.svg  the same flower between two double dandas and two tapering rules: the mark at the end of a page
   torana.svg    a cusped arch (three foils a side and a pointed crown): the niche a deity's picture sits in
   ratna.svg     a band of gems (a lozenge and a bead, between two fine rules): the hem of the title band (repeats sideways)
   jaali.svg     a lattice of overlapping circles, as on a pierced stone screen (repeats both ways)
   The diagrams behind the title bands, one per part of the site, in the same line weight as yantra.svg:
   kundli.svg    the North Indian birth chart: a square, its diagonals and the diamond that joins the middles of its sides
   kaal.svg      a dial of time: 27 divisions for the nakshatras, 12 for the rashis, a lotus of eight petals and the bindu
   mala.svg      108 beads on a thread and the sumeru bead with its tassel
   kamala.svg    a lotus seen from above: rings of 8, 16 and 32 petals round the seed-cup
   These are general forms, not copies of any one named yantra. */
import fs from "node:fs";
import path from "node:path";
const DIR = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "..", "assets", "orn");
fs.mkdirSync(DIR, { recursive: true });
const f = (v) => +v.toFixed(2);
const write = (name, svg) => { fs.writeFileSync(path.join(DIR, name), svg + "\n"); console.log("wrote", name, svg.length, "bytes"); };
const NS = 'xmlns="http://www.w3.org/2000/svg"';

/* ---------- padma: the lotus-petal moulding ---------- */
{
  const W = 32, H = 16;
  // a pointed petal standing on the base line
  const petal = (cx, w, h) => `M${f(cx - w / 2)} ${H}C${f(cx - w / 2)} ${f(H - h * 0.56)} ${f(cx - w * 0.1)} ${f(H - h * 0.7)} ${cx} ${f(H - h)}C${f(cx + w * 0.1)} ${f(H - h * 0.7)} ${f(cx + w / 2)} ${f(H - h * 0.56)} ${f(cx + w / 2)} ${H}Z`;
  const front = petal(W / 2, 27, 15), back = petal(0, 24, 10.5) + petal(W, 24, 10.5);
  // the petals behind show between the petals in front; a fine gap is cut where they meet, and a vein down each front petal
  write("padma.svg", `<svg ${NS} viewBox="0 0 ${W} ${H}"><defs><mask id="a"><rect width="${W}" height="${H}" fill="#fff"/><path d="${front}" fill="none" stroke="#000" stroke-width="2.2"/></mask><mask id="b"><rect width="${W}" height="${H}" fill="#fff"/><path d="M${W / 2} ${H}V7.5" stroke="#000" stroke-width="1" stroke-linecap="round"/></mask></defs><path d="${back}" mask="url(#a)"/><path d="${front}" mask="url(#b)"/></svg>`);
}

/* ---------- floret and pushpika ---------- */
// one petal from the centre to (0, -len), `wid` wide at its fullest
const fpetal = (len, wid) => `M0 0C${f(-wid)} ${f(-len * 0.3)} ${f(-wid * 0.8)} ${f(-len * 0.74)} 0 ${f(-len)}C${f(wid * 0.8)} ${f(-len * 0.74)} ${f(wid)} ${f(-len * 0.3)} 0 0Z`;
const floretBody = (id = "h") => {
  const big = [0, 90, 180, 270].map((a) => `<path transform="rotate(${a})" d="${fpetal(10.6, 3.5)}"/>`).join("");
  const small = [45, 135, 225, 315].map((a) => `<path transform="rotate(${a})" d="${fpetal(7.2, 2.3)}"/>`).join("");
  return `<defs><mask id="${id}"><rect x="-12" y="-12" width="24" height="24" fill="#fff"/><circle r="1.7" fill="#000"/></mask></defs><g mask="url(#${id})">${small}${big}</g>`;
};
write("floret.svg", `<svg ${NS} viewBox="-12 -12 24 24">${floretBody()}</svg>`);
{
  // 240 x 24: rule, double danda, flower, double danda, rule
  const danda = (x) => `<rect x="${x - 0.8}" y="4.5" width="1.6" height="15" rx=".8"/>`;
  const rule = (x0, x1) => `<path d="M${x0} 11.1L${x1} 11.75V12.25L${x0} 12.9Z"/><circle cx="${x1}" cy="12" r="1.5"/>`;
  write("pushpika.svg", `<svg ${NS} viewBox="0 0 240 24"><g transform="translate(120 12)">${floretBody()}</g>${danda(98)}${danda(102.5)}${danda(137.5)}${danda(142)}${rule(92, 14)}${rule(148, 226)}</svg>`);
}

/* ---------- torana: the cusped arch ---------- */
{
  // cusp points of the left side, from the ledge at the springing up to the crown; mirrored for the right side
  const P = [[6, 50], [8, 31], [19, 15.5], [36, 7.5]], A = [50, 0.4];
  const R = (p, q, k) => f(Math.hypot(q[0] - p[0], q[1] - p[1]) * k);
  const mir = (p) => [100 - p[0], p[1]];
  let d = `M0 122.5V50H${P[0][0]}`;
  for (let i = 0; i < P.length - 1; i++) { const r = R(P[i], P[i + 1], 0.62); d += `A${r} ${r} 0 0 1 ${P[i + 1][0]} ${P[i + 1][1]}`; }
  const rc = R(P[3], A, 1.7);
  d += `A${rc} ${rc} 0 0 1 ${A[0]} ${A[1]}A${rc} ${rc} 0 0 1 ${mir(P[3])[0]} ${mir(P[3])[1]}`;
  for (let i = P.length - 1; i > 0; i--) { const r = R(P[i], P[i - 1], 0.62), q = mir(P[i - 1]); d += `A${r} ${r} 0 0 1 ${q[0]} ${q[1]}`; }
  d += `H100V122.5Q100 125 97.5 125H2.5Q0 125 0 122.5Z`;
  write("torana.svg", `<svg ${NS} viewBox="0 0 100 125" preserveAspectRatio="none"><path d="${d}"/></svg>`);
}

/* ---------- ratna: a band of gems between two fine rules ---------- */
{
  const W = 22, H = 14, m = H / 2;
  write("ratna.svg", `<svg ${NS} viewBox="0 0 ${W} ${H}"><path d="M0 0H${W}V1H0ZM0 ${H - 1}H${W}V${H}H0Z"/><path d="M${W / 2} ${m - 3.6}L${W / 2 + 5.2} ${m}L${W / 2} ${m + 3.6}L${W / 2 - 5.2} ${m}Z"/><circle cx="0" cy="${m}" r="1.5"/><circle cx="${W}" cy="${m}" r="1.5"/></svg>`);
}

/* ---------- jaali: overlapping circles ---------- */
{
  const S = 44, r = S / 2;
  const c = [[0, 0], [S, 0], [0, S], [S, S], [r, r]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
  write("jaali.svg", `<svg ${NS} viewBox="0 0 ${S} ${S}"><g fill="none" stroke="#000" stroke-width="1">${c}</g><circle cx="${r}" cy="0" r="1.4"/><circle cx="${r}" cy="${S}" r="1.4"/><circle cx="0" cy="${r}" r="1.4"/><circle cx="${S}" cy="${r}" r="1.4"/></svg>`);
}

/* ---------- the diagrams behind the title bands ---------- */
const C = 200, pt = (r, a) => [f(C + r * Math.cos(a)), f(C + r * Math.sin(a))];
const emblem = (name, parts, solid = "") => write(name, `<svg ${NS} viewBox="-4 -4 408 408"><g fill="none" stroke="#000" stroke-width="1.3" stroke-linejoin="round">${parts.join("")}</g>${solid}</svg>`);
const circle = (r) => `<circle cx="${C}" cy="${C}" r="${r}"/>`;
// a ring of n petals between r0 and r1 (the same construction as tools/ornaments/yantra.mjs)
const petals = (n, r0, r1, rot = -Math.PI / 2) => { const out = []; for (let i = 0; i < n; i++) { const a = rot + (i * 2 * Math.PI) / n, w = Math.PI / n;
  const [x0, y0] = pt(r0, a - w), [x1, y1] = pt(r0, a + w), [tx, ty] = pt(r1, a), [c0x, c0y] = pt(r1 * 0.98, a - w * 0.9), [c1x, c1y] = pt(r1 * 0.98, a + w * 0.9);
  out.push(`<path d="M${x0} ${y0}Q${c0x} ${c0y} ${tx} ${ty}Q${c1x} ${c1y} ${x1} ${y1}"/>`); } return out; };
const spokes = (n, r0, r1, rot = -Math.PI / 2) => Array.from({ length: n }, (_, i) => { const a = rot + (i * 2 * Math.PI) / n, [x0, y0] = pt(r0, a), [x1, y1] = pt(r1, a); return `<path d="M${x0} ${y0}L${x1} ${y1}"/>`; });

// kundli: the chart of twelve houses, drawn smaller than the round diagrams so that the whole square shows in a band
{
  const a = 72, b = 328, m = C;
  emblem("kundli.svg", [
    `<path d="M${a - 9} ${a - 9}H${b + 9}V${b + 9}H${a - 9}Z"/>`, `<path d="M${a} ${a}H${b}V${b}H${a}Z"/>`,
    `<path d="M${a} ${a}L${b} ${b}M${b} ${a}L${a} ${b}"/>`,
    `<path d="M${m} ${a}L${b} ${m}L${m} ${b}L${a} ${m}Z"/>`
  ]);
}
// kaal: the dial of nakshatras and rashis
emblem("kaal.svg", [
  circle(196), circle(189), ...spokes(27, 158, 189), circle(158), ...spokes(12, 112, 158, -Math.PI / 2 + Math.PI / 12), circle(112), circle(106),
  ...petals(8, 62, 104, -Math.PI / 2 + Math.PI / 8), circle(62), circle(30)
], `<circle cx="${C}" cy="${C}" r="4"/>`);
// mala: 108 beads and the sumeru
{
  const R = 176, parts = [];
  for (let i = 0; i < 108; i++) { const a = Math.PI / 2 + ((i + 0.5) * 2 * Math.PI) / 108, [x, y] = pt(R, a); parts.push(`<circle cx="${x}" cy="${y}" r="4.1"/>`); }
  // the sumeru hangs where the thread is tied, with a tassel under it
  parts.push(`<circle cx="${C}" cy="${f(C + R + 13)}" r="8.5"/>`, `<path d="M${C} ${f(C + R + 21.5)}V${f(C + R + 28)}M${C - 6} ${f(C + R + 28)}H${C + 6}M${C - 6} ${f(C + R + 28)}L${C - 9} 404M${C - 2} ${f(C + R + 28)}L${C - 3} 404M${C + 2} ${f(C + R + 28)}L${C + 3} 404M${C + 6} ${f(C + R + 28)}L${C + 9} 404"/>`);
  parts.push(circle(150), ...petals(16, 112, 148), circle(112));
  emblem("mala.svg", parts, `<circle cx="${C}" cy="${C}" r="4"/>`);
}
// kamala: the open lotus
{
  const seeds = Array.from({ length: 8 }, (_, i) => { const [x, y] = pt(22, (i * Math.PI) / 4); return `<circle cx="${x}" cy="${y}" r="3"/>`; }).join("");
  emblem("kamala.svg", [
    circle(196), circle(190), ...petals(32, 150, 188), circle(150), ...petals(16, 100, 148, -Math.PI / 2 + Math.PI / 16), circle(100),
    ...petals(8, 44, 98), circle(44), circle(38)
  ], seeds + `<circle cx="${C}" cy="${C}" r="5"/>`);
}
