/* /akash/ (the sky now): where the nine grahas stand among the twelve rashis and twenty-seven nakshatras at any moment, which
   half of the zodiac is above the horizon at the visitor's place, and the lagna through the day.
   Positions are the kundli engine's (assets/kundli.js: sidereal, Lahiri ayanamsa, mean node), so this page and a kundli agree.
   It gives positions and times only; no results are read from them.
   The first half is plain functions (window.Akash, also run by Node in tools/akash-test.cjs); the second half is the page. */
(function (G) {
  "use strict";
  const K = G.Kundli, A = () => G.Astronomy, MIN = 60000, HOUR = 3600000, DAY = 86400000, D2R = Math.PI / 180;
  const norm = (x) => ((x % 360) + 360) % 360, diff = (a, b) => ((a - b + 540) % 360) - 180;
  const NAK = 360 / 27;

  // sidereal longitude of one graha at an instant (the same formulas as Kundli.positions, one graha at a time)
  function lon(p, ms) {
    const t = A().MakeTime(new Date(ms));
    if (p === "Ra" || p === "Ke") { const T = t.tt / 36525, r = norm(K.lunarNode(T) - K.ayanamsa(T)); return p === "Ra" ? r : norm(r + 180); }
    return K.sidereal(p, t);
  }
  // the first moment after `from` at which test(ms) differs from test(from), looked for in steps, then narrowed to a second
  function change(test, from, step, limit) {
    const v0 = test(from);
    for (let a = from, b = from + step; a < from + limit; a = b, b += step) {
      if (test(b) === v0) continue;
      let lo = a, hi = b;
      while (hi - lo > 1000) { const m = (lo + hi) / 2; if (test(m) === v0) lo = m; else hi = m; }
      return hi;
    }
    return null;
  }
  const STEP = { Mo: DAY / 8, Su: DAY, Me: DAY, Ve: DAY, Ma: 2 * DAY, Ju: 4 * DAY, Sa: 8 * DAY, Ra: 8 * DAY, Ke: 8 * DAY };
  const LIMIT = { Mo: 4 * DAY, Su: 40 * DAY, Me: 120 * DAY, Ve: 200 * DAY, Ma: 300 * DAY, Ju: 500 * DAY, Sa: 1200 * DAY, Ra: 600 * DAY, Ke: 600 * DAY };
  // when the graha next changes rashi, and which it enters (backwards, for one that is retrograde)
  function nextSign(p, ms) {
    const at = change((x) => Math.floor(lon(p, x) / 30), ms, STEP[p], LIMIT[p]);
    return at === null ? null : { ms: at, sign: Math.floor(lon(p, at) / 30) };
  }
  // retrograde: when a graha that moves back turns forward, or the other way round (the five that do turn)
  const back = (p, ms) => diff(lon(p, ms + 6 * HOUR), lon(p, ms - 6 * HOUR)) < 0;
  const turn = (p, ms) => change((x) => back(p, x), ms, 2 * DAY, 800 * DAY);

  // the rising point of the zodiac (lagna) at a place, as in Kundli.compute
  function asc(ms, lat, lo) {
    const a = A(), t = a.MakeTime(new Date(ms)), tilt = a.e_tilt(t), ay = K.ayanamsa(t.tt / 36525) + tilt.dpsi / 3600;
    const th = norm(a.SiderealTime(t) * 15 + lo) * D2R, e = tilt.tobl * D2R, phi = lat * D2R;
    return norm(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(e) + Math.tan(phi) * Math.sin(e))) / D2R - ay);
  }
  // the lagnas between two instants: [{sign, from, to}]
  function lagnas(from, to, lat, lo) {
    const out = [], sg = (x) => Math.floor(asc(x, lat, lo) / 30);
    for (let a = from; a < to && out.length < 40;) {
      const n = change(sg, a, 4 * MIN, to - a + 4 * MIN), end = n === null || n > to ? to : n;
      out.push({ sign: sg(a), from: a, to: end }); a = end;
    }
    return out;
  }
  // rising and setting of a graha that can be seen, on the civil day that starts at `day0`
  function riseSet(p, day0, lat, lo) {
    const a = A(), B = { Su: "Sun", Mo: "Moon", Ma: "Mars", Me: "Mercury", Ju: "Jupiter", Ve: "Venus", Sa: "Saturn" }[p];
    if (!B) return null;
    const obs = new a.Observer(lat, lo, 0), t0 = a.MakeTime(new Date(day0));
    const f = (d) => { try { const r = a.SearchRiseSet(a.Body[B], obs, d, t0, 1); return r ? r.date.getTime() : null; } catch (e) { return null; } };
    return { rise: f(1), set: f(-1) };
  }
  G.Akash = { lon, change, nextSign, back, turn, asc, lagnas, riseSet };
  if (typeof document === "undefined") return;

  /* ================= the page ================= */
  const root = document.querySelector("[data-ak]"), MS = G.MS, P = G.Panchang;
  if (!root || !MS || !P || !K || !G.Astronomy) return;
  const { Lh, T, devNum, esc } = MS, $ = (s) => root.querySelector(s);
  const GR = K.P, SH = { Su: "सू", Mo: "चं", Ma: "मं", Me: "बु", Ju: "गु", Ve: "शु", Sa: "श", Ra: "रा", Ke: "के" };
  const name = (p) => Lh(K.PN[p][0], K.PN[p][1]);
  const sign = (s) => Lh(K.SIGNS[s][1], K.SIGNS[s][2]);
  const place = () => P.placeOf(P.savedPlace());
  const pad = (n) => String(n).padStart(2, "0");
  const parts = (ms, tz) => { const o = {}; for (const x of new Intl.DateTimeFormat("en-GB", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(ms))) o[x.type] = x.value; return o; };
  const MON = [["Jan", "जनवरी"], ["Feb", "फ़रवरी"], ["Mar", "मार्च"], ["Apr", "अप्रैल"], ["May", "मई"], ["Jun", "जून"], ["Jul", "जुलाई"], ["Aug", "अगस्त"], ["Sep", "सितम्बर"], ["Oct", "अक्टूबर"], ["Nov", "नवम्बर"], ["Dec", "दिसम्बर"]];
  const clock = (ms, tz) => { const o = parts(ms, tz), h = +o.hour; return Lh(`${h % 12 || 12}:${o.minute} ${h < 12 ? "am" : "pm"}`, `${o.hour}:${o.minute}`); };
  const dateL = (ms, tz, year) => { const o = parts(ms, tz), m = MON[+o.month - 1]; return Lh(`${+o.day} ${m[0]}${year ? " " + o.year : ""}`, `${+o.day} ${m[1]}${year ? " " + o.year : ""}`); };
  const dms = (d) => { let m = Math.floor(d * 60); return Lh(`${Math.floor(m / 60)}°${pad(m % 60)}′`, `${Math.floor(m / 60)}°${pad(m % 60)}′`); };
  // the instant of a local clock time at the place
  const at = (y, m, d, h, mi, tz) => Date.UTC(y, m - 1, d, h, mi) - K.localOffset(tz, y, m, d, h, mi) * MIN;

  let when = Date.now(), live = true, picked = "", dayKey = "", day = null;

  // the six long names, shortened on the wheel the way printed panchangs shorten them
  const SHORT = { 10: ["P. Phalguni", "पू.फा."], 11: ["U. Phalguni", "उ.फा."], 19: ["P. Ashadha", "पू.षा."], 20: ["U. Ashadha", "उ.षा."], 24: ["P. Bhadra", "पू.भा."], 25: ["U. Bhadra", "उ.भा."] };
  /* ---------- the wheel: Mesha begins at the top and the signs run clockwise, as on the wheel of Today ---------- */
  const R = { out: 392, sign: 352, nak: 296, in: 246, horizon: 236 };
  const xy = (r, deg) => { const a = (deg - 90) * D2R; return [+(r * Math.cos(a)).toFixed(1), +(r * Math.sin(a)).toFixed(1)]; };
  const arc = (r0, r1, a, b) => { const big = norm(b - a) > 180 ? 1 : 0, [x0, y0] = xy(r1, a), [x1, y1] = xy(r1, b), [x2, y2] = xy(r0, b), [x3, y3] = xy(r0, a); return `M${x0} ${y0}A${r1} ${r1} 0 ${big} 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${big} 0 ${x3} ${y3}Z`; };
  // a name set along its ring; turned round in the lower half so that it is never upside down
  function curved(id, r, a, b, cls, en, hi) {
    const mid = norm((a + b) / 2), low = mid > 90 && mid < 270, [x0, y0] = xy(low ? r + 5 : r - 5, low ? b : a), [x1, y1] = xy(low ? r + 5 : r - 5, low ? a : b), rr = low ? r + 5 : r - 5;
    const t = (l, s) => `<text class="${cls} l-${l}"${l === "hi" ? ' lang="hi"' : ""}><textPath href="#${id}" startOffset="50%" text-anchor="middle">${s}</textPath></text>`;
    return `<path id="${id}" d="M${x0} ${y0}A${rr} ${rr} 0 0 ${low ? 0 : 1} ${x1} ${y1}" fill="none"/>${t("en", en)}${t("hi", hi)}`;
  }
  function wheel() {
    const line = (r0, r1, d) => { const [a, b] = xy(r0, d), [c, e] = xy(r1, d); return `<path d="M${a} ${b}L${c} ${e}"/>`; };
    const rings = [R.out, R.sign - 28, R.nak - 24, R.in].map((r) => `<circle r="${r}"/>`).join("");
    const signs = K.SIGNS.map((s, i) => curved("ak-s" + i, R.sign + 6, i * 30, i * 30 + 30, "ak-sign", s[1], s[2])).join("");
    const naks = K.NAKS.map((n, i) => curved("ak-n" + i, R.nak + 2, i * NAK, (i + 1) * NAK, "ak-nak", ...(SHORT[i] || n))).join("");
    return `<svg class="ak-svg" viewBox="-400 -400 800 800" role="img" aria-labelledby="ak-title"><title id="ak-title"></title>
      <path class="ak-below" data-ak-below></path><g class="ak-lines">${rings}${K.SIGNS.map((_, i) => line(R.sign - 28, R.out, i * 30)).join("")}${K.NAKS.map((_, i) => line(R.nak - 24, R.sign - 28, i * NAK)).join("")}</g>
      ${signs}${naks}<g data-ak-hor></g><g data-ak-moon></g><g data-ak-gr></g></svg>`;
  }
  // the Moon at the centre, at its phase
  function moon(el) {
    const r = 46, k = Math.cos(el * D2R), wax = el < 180, x = Math.abs(k) * r;
    return `<circle class="ak-moon-d" r="${r}"/><path class="ak-moon-l" d="M0 ${-r}A${r} ${r} 0 0 ${wax ? 1 : 0} 0 ${r}A${x.toFixed(1)} ${r} 0 0 ${(k > 0) === wax ? 0 : 1} 0 ${-r}Z"/>`;
  }
  function paintWheel(pos, a) {
    $("[data-ak-below]").setAttribute("d", arc(0.1, R.in, a, a + 180));
    const [x0, y0] = xy(R.in, a), [x1, y1] = xy(R.in, a + 180), [tx, ty] = xy(R.in - 22, a + 7);
    $("[data-ak-hor]").innerHTML = `<path class="ak-hz" d="M${x0} ${y0}L${x1} ${y1}"/><path class="ak-rise" d="${arc(R.in, R.nak - 24, a - 1.2, a + 1.2)}"/>`;
    $("[data-ak-moon]").innerHTML = moon(norm(pos.Mo - pos.Su));
    // grahas close together step inwards so that each can be read
    const by = GR.map((p) => [p, pos[p]]).sort((m, n) => m[1] - n[1]), rad = {};
    by.forEach(([p, l], i) => { const near = by.slice(0, i).filter(([q, m]) => Math.abs(diff(l, m)) < 11).map(([q]) => rad[q]); let r = 218; while (near.some((x) => Math.abs(x - r) < 34)) r -= 38; rad[p] = r; });
    $("[data-ak-gr]").innerHTML = by.map(([p, l]) => { const [x, y] = xy(rad[p], l), [m, n] = xy(R.in, l), rt = p !== "Ra" && p !== "Ke" && back(p, when);
      return `<g class="ak-g ak-${p}${picked === p ? " on" : ""}" data-ak-p="${p}"><path d="M${m} ${n}L${x} ${y}"/><circle class="ak-hit" cx="${x}" cy="${y}" r="30"/><circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y + 6}" text-anchor="middle"><tspan class="l-en">${p}</tspan><tspan class="l-hi" lang="hi">${SH[p]}</tspan></text>${rt ? `<text class="ak-rt" x="${x + 15}" y="${y - 11}"><tspan class="l-en">R</tspan><tspan class="l-hi" lang="hi">व</tspan></text>` : ""}</g>`; }).join("");
    const s = Math.floor(a / 30);
    $("#ak-title").textContent = T(`The zodiac at this moment. Rising: ${K.SIGNS[s][1]}. ${GR.map((p) => `${K.PN[p][0]} in ${K.SIGNS[Math.floor(pos[p] / 30)][1]}`).join(", ")}.`,
      `इस समय का राशिचक्र। लग्न: ${K.SIGNS[s][2]}। ${GR.map((p) => `${K.PN[p][1]} ${K.SIGNS[Math.floor(pos[p] / 30)][2]} में`).join(", ")}।`);
  }

  /* ---------- the table ---------- */
  function dayData(pl) {
    const o = parts(when, pl.tz), key = [o.year, o.month, o.day, pl.key, pl.lat, pl.lon].join("-");
    if (key === dayKey) return day;
    dayKey = key;
    const d0 = at(+o.year, +o.month, +o.day, 0, 0, pl.tz), g = {};
    for (const p of GR) g[p] = { rs: riseSet(p, d0, pl.lat, pl.lon), next: nextSign(p, d0 + 12 * HOUR), turn: ["Ma", "Me", "Ju", "Ve", "Sa"].includes(p) ? turn(p, d0 + 12 * HOUR) : null };
    const sr = g.Su.rs.rise, sr2 = riseSet("Su", d0 + DAY, pl.lat, pl.lon).rise;
    day = { d0, g, sr, lag: sr && sr2 && Math.abs(pl.lat) < 66 ? lagnas(sr, sr2, pl.lat, pl.lon) : null };
    return day;
  }
  function paintTable(pos, pl, d) {
    const row = (p) => { const l = pos[p], s = Math.floor(l / 30), n = Math.floor(l / NAK), pd = Math.floor((l - n * NAK) / (NAK / 4)) + 1, x = d.g[p], node = p === "Ra" || p === "Ke", rt = node || back(p, when);
      const move = node ? Lh("always backwards", "सदा वक्री") : p === "Su" || p === "Mo" ? "" : `${rt ? Lh("Retrograde", "वक्री") : Lh("Direct", "मार्गी")}${x.turn ? ` <small>${rt ? Lh("until ", "") : Lh("turns back ", "")}${dateL(x.turn, pl.tz, x.turn - when > 200 * DAY)}${rt ? Lh("", " तक") : Lh("", " से वक्री")}</small>` : ""}`;
      const next = x.next ? `${sign(x.next.sign)} <small>${dateL(x.next.ms, pl.tz, x.next.ms - when > 200 * DAY)}${p === "Mo" ? `, ${clock(x.next.ms, pl.tz)}` : ""}</small>` : "–";
      const rs = x.rs ? `${x.rs.rise ? clock(x.rs.rise, pl.tz) : "–"} <small>${Lh("sets", "अस्त")} ${x.rs.set ? clock(x.rs.set, pl.tz) : "–"}</small>` : `<span class="muted">${Lh("not a visible body", "दिखाई नहीं देता")}</span>`;
      return `<tr data-ak-p="${p}"${picked === p ? ' class="on"' : ""}><th scope="row"><button type="button" class="ak-pick" aria-pressed="${picked === p}">${name(p)}</button></th><td data-l="${T("Rashi", "राशि")}">${sign(s)} <small>${dms(l - s * 30)}</small></td><td data-l="${T("Nakshatra", "नक्षत्र")}">${Lh(K.NAKS[n][0], K.NAKS[n][1])} <small>${Lh("pada " + pd, "पाद " + pd)}</small></td><td class="ak-mv${move ? "" : " none"}" data-l="${T("Motion", "गति")}">${move || "–"}</td><td data-l="${T("Next rashi", "अगली राशि")}">${next}</td><td data-l="${T("Rises", "उदय")}">${rs}</td></tr>`; };
    $("[data-ak-rows]").innerHTML = GR.map(row).join("");
  }
  function paintLagna(pl, d, a) {
    const el = $("[data-ak-lagna]");
    if (!d.lag) { el.innerHTML = `<p class="muted">${Lh("At this latitude the Sun may not rise or set, and the lagna does not run through the signs in order, so there is no table.", "इस अक्षांश पर सूर्य का उदय-अस्त प्रतिदिन नहीं होता और लग्न क्रम से नहीं चलते, इसलिए सारणी नहीं है।")}</p>`; return; }
    el.innerHTML = `<ol class="ak-lag">${d.lag.map((x) => { const on = when >= x.from && when < x.to, nd = parts(x.from, pl.tz).day !== parts(d.sr, pl.tz).day;
      return `<li${on ? ' class="on" aria-current="time"' : ""}><b>${sign(x.sign)}</b><span>${clock(x.from, pl.tz)}–${clock(x.to, pl.tz)}</span>${nd ? `<small>${dateL(x.from, pl.tz)}</small>` : ""}</li>`; }).join("")}</ol>`;
  }

  /* ---------- painting and the controls ---------- */
  const inD = $("[data-ak-date]"), inT = $("[data-ak-time]");
  function paint() {
    const pl = place(), d = dayData(pl), pos = {}; for (const p of GR) pos[p] = lon(p, when);
    const a = asc(when, pl.lat, pl.lon), o = parts(when, pl.tz), s = Math.floor(a / 30);
    paintWheel(pos, a); paintTable(pos, pl, d); paintLagna(pl, d, a);
    $("[data-ak-place]").innerHTML = Lh(esc(pl.en), esc(pl.hi || pl.en));
    $("[data-ak-when]").innerHTML = `${dateL(when, pl.tz, true)}, ${clock(when, pl.tz)}`;
    $("[data-ak-asc]").innerHTML = `${sign(s)} <small>${dms(a - s * 30)}</small>`;
    $("[data-ak-mo]").innerHTML = `${Lh(...K.NAKS[Math.floor(pos.Mo / NAK)])} <small>${sign(Math.floor(pos.Mo / 30))}</small>`;
    const v = `${o.year}-${o.month}-${o.day}`; if (inD.value !== v) { inD.value = v; inD.dispatchEvent(new Event("change", { bubbles: false })); }
    inT.value = +o.hour * 60 + +o.minute; inT.setAttribute("aria-valuetext", `${o.hour}:${o.minute}`);
    $("[data-ak-now]").disabled = live;
  }
  let busy = false;
  const soon = () => { if (!busy) { busy = true; requestAnimationFrame(() => { busy = false; paint(); }); } };
  const set = (ms) => { when = ms; live = false; soon(); };
  const local = (dd, mins) => { const pl = place(), [y, m, d] = (inD.value || "").split("-").map(Number); if (!y || y < 1800 || y > 2150) return; const x = new Date(Date.UTC(y, m - 1, d + dd)); set(at(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate(), Math.floor(mins / 60), mins % 60, pl.tz)); };
  $("[data-ak-wheel]").innerHTML = wheel();
  inT.addEventListener("input", () => local(0, +inT.value));
  inD.addEventListener("input", () => { const o = parts(when, place().tz); if (inD.value !== `${o.year}-${o.month}-${o.day}`) local(0, +inT.value); });
  root.addEventListener("click", (e) => {
    const st = e.target.closest("[data-ak-step]"), g = e.target.closest("[data-ak-p]");
    if (st) return local(+st.dataset.akStep, +inT.value);
    if (e.target.closest("[data-ak-now]")) { live = true; when = Date.now(); return soon(); }
    if (g) { const again = e.target.closest(".ak-pick"); picked = picked === g.dataset.akP ? "" : g.dataset.akP; const p = g.dataset.akP; paint(); if (again) root.querySelector(`tr[data-ak-p="${p}"] .ak-pick`).focus(); }
  });
  const tick = () => { if (live && document.visibilityState === "visible") { when = Date.now(); paint(); } };
  setInterval(tick, MIN); document.addEventListener("visibilitychange", tick); document.addEventListener("langchange", paint);
  paint();
  root.classList.add("ready");
})(typeof window !== "undefined" ? window : globalThis);
