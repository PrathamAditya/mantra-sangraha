/* /panchang/: day view and month calendar, drawn from window.Panchang (assets/panchang.js). Needs app.js (window.MS).
   URL state: ?d=YYYY-MM-DD (day) or ?m=YYYY-MM (month), place ?p=<PLACES key> or ?lat=&lon=&tz=&n=<name>; #month opens the month.
   Place memory: localStorage "place" = a PLACES key, or "custom" with the place in "placeObj" ({en, lat, lon, tz}). */
(function () {
  "use strict";
  const root = document.querySelector("[data-pc]");
  if (!root) return;
  const MS = window.MS, P = window.Panchang, out = root.querySelector("[data-pc-out]");
  if (!MS || !P || !P.day) { if (out) out.innerHTML = MS ? `<p>${MS.Lh("The panchang could not be loaded. Please reload the page.", "पंचांग लोड नहीं हो सका। पृष्ठ फिर से लोड करें।")}</p>` : "<p>The panchang could not be loaded. Please reload the page.</p>"; return; }
  const { Lh, devNum, esc, store, api, lang } = MS;
  const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const DAY = 86400000, pad = (n) => String(n).padStart(2, "0");

  /* ---------- names ---------- */
  const WD = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]];
  const WDS = [["Sun", "रवि"], ["Mon", "सोम"], ["Tue", "मंगल"], ["Wed", "बुध"], ["Thu", "गुरु"], ["Fri", "शुक्र"], ["Sat", "शनि"]];
  const MON = [["January", "जनवरी"], ["February", "फ़रवरी"], ["March", "मार्च"], ["April", "अप्रैल"], ["May", "मई"], ["June", "जून"], ["July", "जुलाई"], ["August", "अगस्त"], ["September", "सितम्बर"], ["October", "अक्टूबर"], ["November", "नवम्बर"], ["December", "दिसम्बर"]];
  const nm = (o) => Lh(esc(o.en), esc(o.hi));
  const pakshaL = (p) => (p === "S" ? Lh("Shukla", "शुक्ल") : Lh("Krishna", "कृष्ण"));
  const masaL = (x) => (x ? (x.adhika ? Lh("Adhika ", "अधिक ") : "") + nm(x) : "");

  /* ---------- place ---------- */
  const ZONE = { "Asia/Calcutta": "delhi", "Asia/Kolkata": "delhi", "Europe/London": "london", "America/New_York": "newyork", "America/Toronto": "toronto", "Asia/Dubai": "dubai", "Asia/Singapore": "singapore", "Australia/Sydney": "sydney" };
  const validTz = (tz) => { try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); return true; } catch (e) { return false; } };
  const okPlace = (o) => o && isFinite(o.lat) && isFinite(o.lon) && Math.abs(o.lat) <= 89.9 && Math.abs(o.lon) <= 180 && o.tz && validTz(o.tz);
  function placeFromKey(k) { const p = P.PLACES[k]; return p ? { key: k, ...p } : null; }
  function savedPlace() {
    const k = store.get("place", "");
    if (k === "custom") { const o = store.json("placeObj", null); if (okPlace(o)) return { key: "custom", en: String(o.en || "").slice(0, 80), hi: "", lat: +o.lat, lon: +o.lon, tz: o.tz }; }
    if (k && P.PLACES[k]) return placeFromKey(k);
    let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* ignore */ }
    return placeFromKey(ZONE[tz] || Object.keys(P.PLACES).find((x) => P.PLACES[x].tz === tz) || "delhi");   // as Panchang.savedPlace
  }
  function remember(pl) {
    if (pl.key !== "custom") store.set("place", pl.key);
    else { store.set("place", "custom"); store.put("placeObj", { en: pl.en, lat: pl.lat, lon: pl.lon, tz: pl.tz }); }
  }

  /* ---------- state from the URL ---------- */
  const S = { view: "day", y: 0, m: 0, d: 0, pl: null };
  function readUrl() {
    const q = new URLSearchParams(location.search);
    let pl = null;
    if (q.get("p") && P.PLACES[q.get("p")]) pl = placeFromKey(q.get("p"));
    else if (q.get("lat") && q.get("lon") && q.get("tz")) {
      const o = { key: "custom", en: (q.get("n") || "").slice(0, 80), hi: "", lat: Math.round(+q.get("lat") * 1e4) / 1e4, lon: Math.round(+q.get("lon") * 1e4) / 1e4, tz: q.get("tz") };
      if (okPlace(o)) pl = o;
    }
    S.pl = pl || savedPlace();
    const t = P.local(S.pl, Date.now());
    S.y = t.y; S.m = t.m; S.d = t.d; S.view = "day";
    const d = (q.get("d") || "").match(/^(\d{4})-(\d{2})-(\d{2})$/), m = (q.get("m") || "").match(/^(\d{4})-(\d{2})$/);
    if (d && +d[1] >= 1900 && +d[1] <= 2099) { S.y = +d[1]; S.m = Math.min(12, Math.max(1, +d[2])); S.d = Math.min(new Date(Date.UTC(S.y, S.m, 0)).getUTCDate(), Math.max(1, +d[3])); }
    if (m && +m[1] >= 1900 && +m[1] <= 2099) { S.y = +m[1]; S.m = Math.min(12, Math.max(1, +m[2])); S.d = 1; S.view = "month"; }
    if (location.hash === "#month") S.view = "month";
  }
  function writeUrl(push) {
    const q = new URLSearchParams();
    if (S.view === "month") q.set("m", `${S.y}-${pad(S.m)}`); else q.set("d", `${S.y}-${pad(S.m)}-${pad(S.d)}`);
    if (S.pl.key !== "custom") q.set("p", S.pl.key);
    else { q.set("lat", S.pl.lat); q.set("lon", S.pl.lon); q.set("tz", S.pl.tz); if (S.pl.en) q.set("n", S.pl.en); }
    const u = location.pathname + "?" + q.toString() + (location.hash && location.hash !== "#month" ? location.hash : "");
    try { history[push ? "pushState" : "replaceState"](null, "", u); } catch (e) { /* ignore */ }
  }

  /* ---------- formatting ---------- */
  const round = (ms) => Math.round(ms / 60000) * 60000;
  // a time at the place; when it falls on another civil date than (y, m, d) the date is added
  function timeL(ms, ref) {
    if (ms == null) return Lh("none", "नहीं");
    const l = P.local(S.pl, round(ms)), h12 = l.h % 12 || 12, mm = pad(l.mi);
    const en = `${h12}:${mm} ${l.h < 12 ? "am" : "pm"}`, hi = `${pad(l.h)}:${mm}`;
    if (ref && (l.y !== ref.y || l.m !== ref.m || l.d !== ref.d)) return Lh(`${en}, ${l.d} ${MON[l.m - 1][0].slice(0, 3)}`, `${l.d} ${MON[l.m - 1][1]}, ${hi}`);
    return Lh(en, hi);
  }
  const rangeL = (r, ref) => (r ? `${timeL(r[0], ref)}${Lh(" to ", " से ")}${timeL(r[1], ref)}${Lh("", " तक")}` : Lh("not today", "आज नहीं"));
  const durL = (ms) => { if (ms == null) return "–"; const m = Math.round(ms / 60000), h = Math.floor(m / 60), mi = m % 60; return Lh(`${h} h ${mi} min`, `${h} घण्टे ${mi} मिनट`); };
  const tzL = () => {
    if (S.pl.tz === "Asia/Kolkata") return Lh("Indian Standard Time", "भारतीय मानक समय");
    let z = ""; try { z = new Intl.DateTimeFormat("en-US", { timeZone: S.pl.tz, timeZoneName: "short" }).formatToParts(new Date(Date.UTC(S.y, S.m - 1, S.d, 12))).find((x) => x.type === "timeZoneName").value; } catch (e) { /* ignore */ }
    return Lh(`local time (${esc(z)})`, "स्थानीय समय");
  };
  const placeName = () => (S.pl.key === "custom" ? Lh(esc(S.pl.en || coords()), esc(S.pl.en || coords())) : Lh(esc(S.pl.en), esc(S.pl.hi)));
  const coords = () => `${Math.abs(S.pl.lat).toFixed(2)}° ${S.pl.lat >= 0 ? "N" : "S"}, ${Math.abs(S.pl.lon).toFixed(2)}° ${S.pl.lon >= 0 ? "E" : "W"}`;
  const coordsL = () => Lh(coords(), `${devNum(Math.abs(S.pl.lat).toFixed(2))}° ${S.pl.lat >= 0 ? "उ" : "द"}, ${devNum(Math.abs(S.pl.lon).toFixed(2))}° ${S.pl.lon >= 0 ? "पू" : "प"}`);
  const dateL = (y, m, d, wd) => Lh(`${WD[wd][0]}, ${d} ${MON[m - 1][0]} ${y}`, `${WD[wd][1]}, ${d} ${MON[m - 1][1]} ${y}`);
  const ymd = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
  const shift = (y, m, d, k) => { const n = new Date(Date.UTC(y, m - 1, d) + k * DAY); return { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate() }; };
  const today = () => P.local(S.pl, Date.now());
  const evL = (e) => { const t = Lh(esc(e.en), esc(e.hi)); return e.href ? `<a href="${esc(e.href)}">${t}</a>` : t; };
  const kindCls = (e) => (e.kind === "festival" ? "fest" : e.id === "ekadashi" || e.id === "parana" ? "eka" : e.kind === "sankranti" ? "sank" : "vrat");

  /* ---------- day view ---------- */
  function dayView() {
    const D = P.day(S.pl, S.y, S.m, S.d), ref = { y: S.y, m: S.m, d: S.d }, t = today(), isToday = t.y === S.y && t.m === S.m && t.d === S.d;
    const t0 = D.tithi[0], M = D.muhurta;
    const now = Date.now();
    // one row of the five limbs: every one that runs between this sunrise and the next, with its end time
    const limb = (list, label, name, extra) => `<tr><th scope="row">${label}</th><td>${list.map((x) => {
      const cur = isToday && now >= x.start && now < x.end ? ` <span class="pc-now">${Lh("now", "अभी")}</span>` : "";
      return `<div class="pc-limb"><b>${name ? name(x) : nm(x)}</b> <span class="pc-till">${Lh("till ", "")}${timeL(x.end, ref)}${Lh("", " तक")}</span>${cur}${extra ? extra(x) : ""}</div>`;
    }).join("")}</td></tr>`;
    const tithiName = (x) => `${pakshaL(x.p)} ${nm(x)}`;
    const padas = (x) => {
      const s0 = D.from, s1 = D.to;
      const shown = x.padas.map((e, j) => ({ j: j + 1, e })).filter((p) => p.e > s0 && (p.j === 1 ? x.start : x.padas[p.j - 2]) < s1 && p.e < x.end);
      return shown.length ? `<small class="pc-pada">${shown.map((p) => Lh(`pada ${p.j} till `, `चरण ${p.j} `) + timeL(p.e, ref) + Lh("", " तक")).join(", ")}</small>` : "";
    };
    const row = (label, val, note) => `<tr><th scope="row">${label}</th><td>${val}${note ? `<small class="pc-src">${note}</small>` : ""}</td></tr>`;
    const good = [
      ["brahma", Lh("Brahma muhurta", "ब्रह्म मुहूर्त"), Lh("14th muhurta of the night (Arunadatta on Ashtanga Hridaya)", "रात का १४वाँ मुहूर्त (अष्टाङ्गहृदय पर अरुणदत्त)")],
      ["abhijit", Lh("Abhijit muhurta", "अभिजित् मुहूर्त"), Lh("8th muhurta of the day (Muhurta Chintamani 6.52)", "दिन का ८वाँ मुहूर्त (मुहूर्तचिन्तामणि ६.५२)")],
      ["vijaya", Lh("Vijaya muhurta", "विजय मुहूर्त"), Lh("11th muhurta of the day (Dharmasindhu)", "दिन का ११वाँ मुहूर्त (धर्मसिन्धु)")],
      ["pradosh", Lh("Pradosh kaal", "प्रदोष काल"), Lh("3 muhurtas after sunset (Dharmasindhu)", "सूर्यास्त के बाद ३ मुहूर्त (धर्मसिन्धु)")],
      ["nishita", Lh("Nishita kaal", "निशीथ काल"), Lh("8th muhurta of the night (Dharmasindhu)", "रात का ८वाँ मुहूर्त (धर्मसिन्धु)")]
    ];
    const bad = [
      ["rahu", Lh("Rahu kaal", "राहुकाल"), Lh("popular practice", "लोक-प्रचलित")],
      ["yamaganda", Lh("Yamaganda", "यमगण्ड"), Lh("BPHS 3.66–69", "बृ.पा.हो. ३.६६–६९")],
      ["gulika", Lh("Gulika kaal", "गुलिक काल"), Lh("BPHS 3.66–69", "बृ.पा.हो. ३.६६–६९")],
      ["dur", Lh("Dur muhurta", "दुर्मुहूर्त"), Lh("barred today (Muhurta Chintamani 6.54)", "आज वर्जित (मुहूर्तचिन्तामणि ६.५४)")]
    ];
    const mtime = (k) => {
      if (k === "dur") return M.dur.length ? M.dur.map((r) => rangeL(r, ref)).join("<br>") : Lh("none", "नहीं");
      if (M[k]) return rangeL(M[k], ref);
      return k === "abhijit" && D.wd === 3 ? Lh("not on Wednesday (Muhurta Chintamani 6.54)", "बुधवार को वर्जित (मुहूर्तचिन्तामणि ६.५४)") : Lh("none", "नहीं");
    };
    const mrow = ([k, label, src]) => `<li><span class="pc-mn">${label}<small>${src}</small></span><span class="pc-mt">${mtime(k)}</span></li>`;
    const ev = D.events.slice();
    const yd = shift(S.y, S.m, S.d, -1), ydEv = P.month ? P.events(S.pl, D.from - 2 * DAY, D.from - 1) : [];
    for (const e of ydEv) if (e.id === "ekadashi" && e.parana && e.parana.y === S.y && e.parana.m === S.m && e.parana.d === S.d)
      ev.push({ id: "parana", kind: "vrat", en: `${e.en.replace(/ \(Vaishnava\)$/, "")} parana${e.vaishnava ? " (Vaishnava)" : ""}`, hi: `${e.hi.replace(/ \(वैष्णव\)$/, "")} का पारण${e.vaishnava ? " (वैष्णव)" : ""}`, href: e.href, paranaOf: e, y: yd.y });
    const head = `<div class="pc-leaf">
  <div class="pc-leaf-date"><p class="pc-kicker">${isToday ? Lh("Today", "आज") : Lh("Panchang for", "पंचांग")}</p>
    <h2>${dateL(S.y, S.m, S.d, D.wd)}</h2>
    <p class="pc-hindu">${masaL(D.masa)} ${pakshaL(D.paksha)} ${Lh(esc(t0.en), esc(t0.hi))}<span class="pc-sv">${Lh(", Vikram Samvat ", ", विक्रम संवत् ")}${Lh(D.samvat.vikram, D.samvat.vikram)}</span></p>
    <p class="pc-where pc-where-day">${placeName()} <span class="muted pc-coords">· ${coordsL()} · ${tzL()}</span></p>
    ${D.sunrise && D.sunset ? "" : `<p class="pc-polar small">${Lh("The Sun does not both rise and set here on this day, so the day is counted from midnight and the muhurtas, which divide daylight and night, are not given.", "इस दिन यहाँ सूर्य का उदय और अस्त दोनों नहीं होते, इसलिए दिन मध्यरात्रि से गिना गया है, और दिन-रात को बाँटनेवाले मुहूर्त नहीं दिए गए हैं।")}</p>`}</div>
  <div class="pc-leaf-sun">
    <div><span>${Lh("Sunrise", "सूर्योदय")}</span><b>${timeL(D.sunrise, ref)}</b></div>
    <div><span>${Lh("Sunset", "सूर्यास्त")}</span><b>${timeL(D.sunset, ref)}</b></div>
    <div><span>${Lh("Moonrise", "चन्द्रोदय")}</span><b>${D.moonrise ? timeL(D.moonrise, ref) : Lh("none", "नहीं")}</b></div>
    <div><span>${Lh("Moonset", "चन्द्रास्त")}</span><b>${D.moonset ? timeL(D.moonset, ref) : Lh("none", "नहीं")}</b></div>
  </div>
  ${ev.length ? `<ul class="pc-ev">${ev.map((e) => `<li class="pc-ev-${kindCls(e)}">${evL(e)}${evNote(e, ref)}</li>`).join("")}</ul>` : ""}
</div>`;
    const limbs = `<section class="pc-card"><h3>${Lh("The five limbs", "पंचांग के पाँच अंग")}</h3>
<table class="pc-tab"><tbody>
${limb(D.tithi, Lh("Tithi", "तिथि"), tithiName)}
${limb(D.nakshatra, Lh("Nakshatra", "नक्षत्र"), null, padas)}
${limb(D.yoga, Lh("Yoga", "योग"))}
${limb(D.karana, Lh("Karana", "करण"))}
${row(Lh("Vara", "वार"), nm(D.vara))}
</tbody></table>
<p class="pc-foot small muted">${Lh("Each lasts from the end of the one before it. Times after midnight show the date.", "हर अंग पिछले के समाप्त होने से आरम्भ होता है। मध्यरात्रि के बाद के समय के साथ तारीख़ दी है।")}</p></section>`;
    const cal = `<section class="pc-card pc-calcard"><h3>${Lh("Month, year and season", "मास, वर्ष और ऋतु")}</h3>
<table class="pc-tab"><tbody>
${row(Lh("Month", "मास"), `${masaL(D.purnimanta)} <small class="pc-src">${Lh("purnimanta", "पूर्णिमान्त")}</small><br>${masaL(D.amanta)} <small class="pc-src">${Lh("amanta", "अमान्त")}</small>`)}
${row(Lh("Paksha", "पक्ष"), pakshaL(D.paksha))}
${row(Lh("Vikram Samvat", "विक्रम संवत्"), Lh(D.samvat.vikram, D.samvat.vikram))}
${row(Lh("Shaka Samvat", "शक संवत्"), Lh(D.samvat.shaka, D.samvat.shaka))}
${row(Lh("Ritu", "ऋतु"), D.ritu ? nm(D.ritu) : "–", Lh("by lunar month", "चान्द्र मास से"))}
${row(Lh("Ayana", "अयन"), nm(D.ayana), Lh("by the sidereal Sun", "निरयण सूर्य से"))}
${row(Lh("Sun sign", "सूर्य राशि"), nm(D.sunSign))}
${row(Lh("Moon sign", "चन्द्र राशि"), D.moonSign.map((x, i) => nm(x) + (i < D.moonSign.length - 1 ? ` <span class="pc-till">${Lh("till ", "")}${timeL(x.end, ref)}${Lh("", " तक")}</span>` : "")).join(", "))}
${row(Lh("Day length", "दिनमान"), durL(D.dinamana))}
${row(Lh("Night length", "रात्रिमान"), durL(D.ratrimana))}
</tbody></table></section>`;
    const muh = `<section class="pc-card pc-muh"><h3>${Lh("Muhurtas", "मुहूर्त")}</h3>
<div class="pc-muh-cols"><div><h4 class="pc-good">${Lh("Auspicious", "शुभ")}</h4><ul class="pc-mlist">${good.map(mrow).join("")}</ul></div>
<div><h4 class="pc-bad">${Lh("Inauspicious", "अशुभ")}</h4><ul class="pc-mlist">${bad.map(mrow).join("")}</ul></div></div>
${D.sunrise && D.sunset ? strip(D) : ""}
<p class="pc-foot small muted"><a href="#method">${Lh("How these are worked out, with sources", "ये कैसे निकाले गए हैं, स्रोत सहित")}</a></p></section>`;
    // the day tools (assets/panchang-tools.js): now and next, what to keep in mind, choghadiya, hora, eclipses
    const tools = window.PanchangTools ? window.PanchangTools({ pl: S.pl, D, isToday, timeL, rangeL, placeName }) : null;
    // the page h1 sits in the sky band, which print hides; the sheet keeps one h1 of its own
    out.innerHTML = `<div class="pc-day"><h1 class="pc-print-h">${Lh("Panchang", "पंचांग")}</h1>${head}${tools ? tools.top : ""}<div class="pc-grid">${limbs}${muh}${cal}</div>${tools ? tools.bottom : ""}</div>`;
    if (tools) tools.bind(out);
    root.dispatchEvent(new CustomEvent("pc:day", { detail: (root.pcDay = { D, ev, pl: S.pl, y: S.y, m: S.m, d: S.d }) }));   // for assets/share.js
  }
  // a short note after an observance in the day view: the sankranti moment, the source of an Ekadashi's name
  function evNote(e, ref) {
    if (e.kind === "sankranti" && e.ms) return ` <small>${Lh("Sun enters at ", "सूर्य का प्रवेश ")}${timeL(e.ms, ref)}</small>`;
    if (e.id === "ekadashi" && e.name) {
      const n = e.name, src = n.popular ? Lh(`popular name; ${n.ref} calls it ${n.text.en}`, `लोक-प्रचलित नाम; ${n.ref.replace("Padma Purana, Uttara Khanda", "पद्मपुराण, उत्तरखण्ड")} में ${n.text.hi}`) : Lh(n.ref, n.ref.replace("Padma Purana, Uttara Khanda", "पद्मपुराण, उत्तरखण्ड"));
      const q = e.parana, pr = q ? `<br><span class="pc-parana">${Lh(`Parana (breaking the fast): ${q.d} ${MON[q.m - 1][0].slice(0, 3)}, `, `पारण: ${q.d} ${MON[q.m - 1][1]}, `)}${rangeL([q.start, q.end], q)}</span>` : "";
      return ` <small>${e.vaishnava ? Lh("Vaishnava day · ", "वैष्णव दिन · ") : ""}${src}${pr}</small>`;
    }
    if (e.id === "parana") return ` <small>${rangeL([e.paranaOf.parana.start, e.paranaOf.parana.end], ref)}</small>`;
    if (e.id === "purnima" && e.fast) return ` <small>${Lh("Purnima holds at midday", "मध्याह्न में पूर्णिमा")}</small>`;
    if (e.id === "amavasya" && e.darsha) return ` <small>${Lh("Amavasya holds in the afternoon", "अपराह्न में अमावस्या")}</small>`;
    return "";
  }
  // a bar from sunrise to sunset with the inauspicious periods and Abhijit marked
  function strip(D) {
    const a = D.sunrise, b = D.sunset, M = D.muhurta, pct = (t) => Math.max(0, Math.min(100, ((t - a) / (b - a)) * 100)).toFixed(2);
    const seg = (r, cls, label) => (r ? `<span class="pc-seg ${cls}" style="left:${pct(r[0])}%;width:${(pct(r[1]) - pct(r[0])).toFixed(2)}%" title="${esc(label)}"></span>` : "");
    const T = (en, hi) => (lang() === "hi" ? hi : en);
    const now = Date.now(), mark = now > a && now < b ? `<span class="pc-nowline" style="left:${pct(now)}%"></span>` : "";
    return `<div class="pc-strip" aria-hidden="true"><div class="pc-bar-in">${seg(M.rahu, "r", T("Rahu kaal", "राहुकाल"))}${seg(M.yamaganda, "y", T("Yamaganda", "यमगण्ड"))}${seg(M.gulika, "g", T("Gulika", "गुलिक"))}${seg(M.abhijit, "a", T("Abhijit", "अभिजित्"))}${mark}</div>
<div class="pc-strip-l"><span>${timeL(a)}</span><span class="pc-key"><i class="r"></i>${Lh("Rahu", "राहु")} <i class="y"></i>${Lh("Yamaganda", "यमगण्ड")} <i class="g"></i>${Lh("Gulika", "गुलिक")}${M.abhijit ? ` <i class="a"></i>${Lh("Abhijit", "अभिजित्")}` : ""}</span><span>${timeL(b)}</span></div></div>`;
  }

  /* ---------- month view ---------- */
  function monthView() {
    const days = P.month(S.pl, S.y, S.m), first = days[0].wd, t = today();
    // the reckoning chosen on /calendar/ (localStorage calendarMode): amanta names the dark half by the month that is ending
    const am = store.get("calendarMode", "") === "amanta", mOf = (x) => (am ? x.amanta : x.masa);
    const masas = []; for (const x of days) { const mm = mOf(x), k = mm ? (mm.adhika ? "a" : "") + mm.i : ""; if (k && !masas.some((m) => m.k === k)) masas.push({ k, m: mm }); }
    const vik = P.samvat(Date.UTC(S.y, S.m - 1, 15)).vikram;
    let cells = "", prevMasa = null;
    for (let i = 0; i < first; i++) cells += `<td class="pc-empty" aria-hidden="true"></td>`;
    days.forEach((x, i) => {
      // the full / new moon mark goes on the day the engine gives Purnima or Amavasya (also when that tithi touches no sunrise)
      const tt = x.tithi, k = tt.k, atSr = k === 15;
      const isP = x.events.some((e) => e.id === "purnima" && !e.fast), isA = x.events.some((e) => e.id === "amavasya" && !e.darsha);
      const tl = atSr ? (tt.p === "S" ? Lh("Purnima", "पूर्णिमा") : Lh("Amavasya", "अमावस्या")) : Lh(`${tt.p === "S" ? "Shukla" : "Krishna"} ${k}`, `${tt.p === "S" ? "शुक्ल" : "कृष्ण"} ${k}`);
      const mm = mOf(x), mk = mm ? (mm.adhika ? "a" : "") + mm.i : "", newMasa = i > 0 && mk !== prevMasa; prevMasa = mk;
      const isToday = t.y === S.y && t.m === S.m && t.d === x.d;
      // the cell already says Purnima / Amavasya when that is the tithi at sunrise
      const evs = x.events.filter((e) => !(atSr && ((e.id === "purnima" && !e.fast) || (e.id === "amavasya" && !e.darsha))));
      cells += `<td class="pc-cell${isToday ? " pc-today" : ""}${tt.p === "K" ? " pc-k" : ""}${x.wd === 0 ? " pc-sun" : ""}"><a href="?d=${ymd(S.y, S.m, x.d)}" data-pc-go="${ymd(S.y, S.m, x.d)}">
<span class="pc-dn">${Lh(x.d, x.d)}</span><span class="vh"> ${Lh(MON[S.m - 1][0], MON[S.m - 1][1])}, </span><span class="pc-wdn">${Lh(WDS[x.wd][0], WDS[x.wd][1])}</span>${isP ? `<span class="pc-moon full" title="Purnima"></span>` : isA ? `<span class="pc-moon new" title="Amavasya"></span>` : ""}
<span class="pc-tt">${tl}</span>${x.skip ? `<span class="pc-skip">+ ${nm(x.skip)}</span>` : ""}
${newMasa && mm ? `<span class="pc-mtag">${masaL(mm)}</span>` : ""}
${evs.length ? `<span class="pc-cev">${evs.slice(0, 3).map((e) => `<span class="pc-ev-${kindCls(e)}">${Lh(esc(e.en), esc(e.hi))}</span>`).join("")}${evs.length > 3 ? `<span class="pc-more">${Lh(`+${evs.length - 3} more`, `+${evs.length - 3} और`)}</span>` : ""}</span>` : ""}
</a></td>`;
      if ((first + i) % 7 === 6 && i < days.length - 1) cells += "</tr><tr>";
    });
    const tail = (7 - ((first + days.length) % 7)) % 7; for (let i = 0; i < tail; i++) cells += `<td class="pc-empty" aria-hidden="true"></td>`;
    const all = []; days.forEach((x) => x.events.forEach((e) => all.push({ d: x.d, wd: x.wd, e })));
    const list = all.length ? `<section class="pc-card pc-mlist-sec"><h3>${Lh("Vrats and festivals this month", "इस महीने के व्रत और पर्व")}</h3><ul class="pc-elist">${all.map(({ d, wd, e }) => `<li class="pc-ev-${kindCls(e)}"><span class="pc-ed">${Lh(`${d} ${MON[S.m - 1][0].slice(0, 3)}, ${WDS[wd][0]}`, `${d} ${MON[S.m - 1][1]}, ${WDS[wd][1]}`)}</span>${evL(e)}</li>`).join("")}</ul></section>` : "";
    out.innerHTML = `<div class="pc-month pc-print">
<div class="pc-mhead"><h2>${Lh(`${MON[S.m - 1][0]} ${S.y}`, `${MON[S.m - 1][1]} ${S.y}`)}</h2>
<p class="pc-hindu">${masas.map((x) => masaL(x.m)).join(" – ")} <small class="pc-src">${am ? Lh("amanta", "अमान्त") : Lh("purnimanta", "पूर्णिमान्त")} · <a href="/calendar/">${Lh("change", "बदलें")}</a></small>${Lh(`, Vikram Samvat ${vik}`, `, विक्रम संवत् ${vik}`)}</p>
<p class="pc-where">${placeName()} <span class="muted">· ${tzL()}</span></p>
<p class="noprint pc-mtools"><button type="button" class="btn ghost" data-pc-print>${Lh("Print this month", "यह महीना छापें")}</button></p></div>
<table class="pc-cal"><caption class="pc-cap">${Lh("Tithi at sunrise for each day; Shukla days are light, Krishna days shaded. Click a day for its full panchang.", "हर दिन सूर्योदय के समय की तिथि; शुक्ल पक्ष के दिन हल्के, कृष्ण पक्ष के दिन गहरे। पूरा पंचांग देखने के लिए दिन पर क्लिक करें।")}</caption>
<thead><tr>${WDS.map((w) => `<th scope="col">${Lh(w[0], w[1])}</th>`).join("")}</tr></thead><tbody><tr>${cells}</tr></tbody></table>
<p class="pc-legend"><span><span class="pc-moon full"></span> ${Lh("Purnima", "पूर्णिमा")}</span> <span><span class="pc-moon new"></span> ${Lh("Amavasya", "अमावस्या")}</span> <span class="pc-ev-fest">${Lh("Festival", "पर्व")}</span> <span class="pc-ev-eka">${Lh("Ekadashi", "एकादशी")}</span> <span class="pc-ev-vrat">${Lh("Vrat", "व्रत")}</span> <span class="pc-skip">+ ${Lh("a tithi that touches no sunrise (kshaya)", "क्षय तिथि (जो किसी सूर्योदय को न छुए)")}</span></p>
${list}</div>`;
  }

  /* ---------- controls ---------- */
  const viewBtns = $$("[data-pc-view]"), dateIn = $("[data-pc-date]"), dateBtn = $("[data-pc-datebtn]"), sel = $("[data-pc-places]"), search = $("[data-pc-search]"), qIn = $("[data-pc-q]"), results = $("[data-pc-results]");
  function paintControls() {
    viewBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.pcView === S.view)));
    if (dateIn) dateIn.value = ymd(S.y, S.m, S.d);
    // the date is shown on a button (a native date field would show Latin digits in Hindi mode); it opens the browser's picker
    if (dateBtn) dateBtn.innerHTML = S.view === "month" ? Lh(`${MON[S.m - 1][0]} ${S.y}`, `${MON[S.m - 1][1]} ${S.y}`) : Lh(`${S.d} ${MON[S.m - 1][0].slice(0, 3)} ${S.y}`, `${S.d} ${MON[S.m - 1][1]} ${S.y}`);
    const prev = $("[data-pc-prev]"), next = $("[data-pc-next]");
    if (prev) prev.innerHTML = S.view === "month" ? Lh("Previous month", "पिछला महीना") : Lh("Previous day", "पिछला दिन");
    if (next) next.innerHTML = S.view === "month" ? Lh("Next month", "अगला महीना") : Lh("Next day", "अगला दिन");
    if (sel) {
      const hi = lang() === "hi", opt = (k) => `<option value="${k}">${esc(hi ? P.PLACES[k].hi : P.PLACES[k].en)}</option>`, keys = Object.keys(P.PLACES);
      const india = keys.filter((k) => P.PLACES[k].tz === "Asia/Kolkata"), abroad = keys.filter((k) => P.PLACES[k].tz !== "Asia/Kolkata");
      const sortBy = (a, b) => (hi ? P.PLACES[a].hi : P.PLACES[a].en).localeCompare(hi ? P.PLACES[b].hi : P.PLACES[b].en, hi ? "hi" : "en");
      sel.innerHTML = (S.pl.key === "custom" ? `<option value="custom">${esc(S.pl.en || coords())}</option>` : "")
        + `<optgroup label="${hi ? "भारत" : "India"}">${india.sort(sortBy).map(opt).join("")}</optgroup>`
        + `<optgroup label="${hi ? "अन्य देश" : "Other countries"}">${abroad.sort(sortBy).map(opt).join("")}</optgroup>`
        + `<option value="__search">${esc(hi ? "दूसरा स्थान खोजें…" : "Search for another place…")}</option>`;
      sel.value = S.pl.key;
    }
  }
  function render(push) {
    try { if (S.view === "month") monthView(); else dayView(); }
    catch (e) { if (window.console) console.error(e); out.innerHTML = `<p>${Lh("Could not work out the panchang. Try another date or place.", "इस तारीख़ और स्थान का पंचांग नहीं निकल सका। दूसरी तारीख़ या स्थान चुनें।")}</p>`; }
    paintControls(); writeUrl(push);
  }
  viewBtns.forEach((b) => b.addEventListener("click", () => { S.view = b.dataset.pcView; if (S.view === "month") S.d = Math.min(S.d, 28) || 1; render(true); }));
  $$("[data-pc-step]").forEach((b) => b.addEventListener("click", () => {
    const k = +b.dataset.pcStep;
    if (S.view === "month") { const n = new Date(Date.UTC(S.y, S.m - 1 + k, 1)); S.y = n.getUTCFullYear(); S.m = n.getUTCMonth() + 1; S.d = 1; }
    else { const n = shift(S.y, S.m, S.d, k); S.y = n.y; S.m = n.m; S.d = n.d; }
    if (S.y < 1900 || S.y > 2099) { readUrl(); }
    render(true);
  }));
  const todayBtn = $("[data-pc-today]"); if (todayBtn) todayBtn.addEventListener("click", () => { const t = today(); S.y = t.y; S.m = t.m; S.d = t.d; render(true); });
  // print always gives the day sheet: if the month is open, switch to the day first (the month has its own print button)
  const printBtn = $("[data-pc-printbtn]"); if (printBtn) printBtn.addEventListener("click", () => { if (S.view !== "day") { S.view = "day"; S.d = Math.min(S.d, new Date(Date.UTC(S.y, S.m, 0)).getUTCDate()) || 1; render(true); } window.print(); });
  if (dateBtn && dateIn) dateBtn.addEventListener("click", () => {
    // the browser's picker speaks its own language; in Hindi mode the day / month / year fields from app.js open in its place
    const hiFields = document.documentElement.getAttribute("data-lang") === "hi" && dateIn.hasAttribute("data-dt");
    if (!hiFields) try { if (dateIn.showPicker) { dateIn.showPicker(); return; } } catch (e) { /* fall back to the plain field */ }
    dateBtn.parentElement.classList.add("pc-native"); dateIn.removeAttribute("tabindex"); dateIn.removeAttribute("aria-hidden"); dateIn.focus();
  });
  if (dateIn) dateIn.addEventListener("change", () => { const m = dateIn.value.match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m || +m[1] < 1900 || +m[1] > 2099) return; S.y = +m[1]; S.m = +m[2]; S.d = +m[3]; render(true); });
  out.addEventListener("click", (e) => {
    const a = e.target.closest("[data-pc-go]"); if (a) { e.preventDefault(); const [y, m, d] = a.dataset.pcGo.split("-").map(Number); S.y = y; S.m = m; S.d = d; S.view = "day"; render(true); window.scrollTo({ top: root.offsetTop, behavior: "auto" }); return; }
    if (e.target.closest("[data-pc-print]")) window.print();
  });
  window.addEventListener("popstate", () => { readUrl(); render(false); });
  document.addEventListener("langchange", () => render(false));

  /* ---------- place: list and search (through our /api/geo proxy, as on the kundli page) ---------- */
  if (sel) sel.addEventListener("change", () => {
    if (sel.value === "__search") { search.hidden = false; qIn.focus(); sel.value = S.pl.key; return; }
    if (sel.value === "custom") return;
    S.pl = placeFromKey(sel.value); remember(S.pl); search.hidden = true; render(false);
  });
  let gt, gseq = 0, found = [];
  function paintResults(msg) {
    if (msg) { results.hidden = false; results.innerHTML = `<p class="muted">${msg}</p>`; return; }
    if (!found.length) { results.hidden = true; results.innerHTML = ""; return; }
    results.innerHTML = found.map((p, i) => `<button type="button" data-pick="${i}"><b>${esc(p.name)}</b> <span>${esc([p.admin, p.country].filter(Boolean).join(", "))}</span></button>`).join("");
    results.hidden = false;
  }
  if (qIn) qIn.addEventListener("input", () => {
    clearTimeout(gt);
    const q = qIn.value.trim();
    if (q.length < 2) { found = []; paintResults(); return; }
    gt = setTimeout(async () => {
      const seq = ++gseq;
      try {
        const r = await api("/api/geo?q=" + encodeURIComponent(q) + "&lang=" + (lang() === "hi" ? "hi" : "en"));
        if (seq !== gseq) return;
        found = (r.results || []).filter((p) => p.tz && validTz(p.tz)); paintResults();
        if (!found.length) paintResults(Lh("No place found. Try the nearest town.", "स्थान नहीं मिला। निकट का शहर लिखें।"));
      } catch (e) { paintResults(Lh("Place search is not available offline. Choose a place from the list.", "ऑफ़लाइन स्थान खोज उपलब्ध नहीं। सूची से स्थान चुनें।")); }
    }, 300);
  });
  if (results) results.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pick]"); if (!b) return;
    const p = found[+b.dataset.pick];
    const name = [p.name, p.admin, p.country].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(", ");
    // a town that is already in the list is stored by its key, so the festivals and home pages use it too
    const known = Object.keys(P.PLACES).find((k) => P.PLACES[k].tz === p.tz && Math.abs(P.PLACES[k].lat - p.lat) < 0.05 && Math.abs(P.PLACES[k].lon - p.lon) < 0.05);
    S.pl = known ? placeFromKey(known) : { key: "custom", en: name.slice(0, 80), hi: "", lat: Math.round(+p.lat * 1e4) / 1e4, lon: Math.round(+p.lon * 1e4) / 1e4, tz: p.tz };
    remember(S.pl); found = []; paintResults(); qIn.value = ""; search.hidden = true; render(false);
  });

  readUrl();
  render(false);
})();
