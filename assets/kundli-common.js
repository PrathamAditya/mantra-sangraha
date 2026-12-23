/* Shared by the kundli and matching pages: formatting, chart drawing, the birth-details form with place search,
   share links and the saved-kundli store. Needs app.js (window.MS) and kundli.js. Exposes window.KC. */
(function () {
  "use strict";
  const MS = window.MS, K = window.Kundli;
  if (!MS || !K) return;
  const { Lh, esc, devNum, store, api } = MS;
  const hi = () => MS.lang() === "hi";

  /* ---------- formatting ---------- */
  const Nn = (x) => Lh(esc(String(x)), esc(devNum(String(x))));
  const nm = (a) => Lh(esc(a[0]), esc(a[1]));
  const pName = (p) => Lh(K.PN[p][0], K.PN[p][1]);
  const sName = (s) => Lh(K.SIGNS[s][0], K.SIGNS[s][2]);
  const sFull = (s) => Lh(`${K.SIGNS[s][1]} (${K.SIGNS[s][0]})`, K.SIGNS[s][2]);
  const nak = (n) => nm(K.NAKS[n]);
  const pad = (n) => String(n).padStart(2, "0");
  function dms(deg) {
    let d = Math.floor(deg), mf = (deg - d) * 60, m = Math.floor(mf), s = Math.round((mf - m) * 60);
    if (s === 60) { s = 0; m++; } if (m === 60) { m = 0; d++; }
    return Nn(`${d}°${pad(m)}′${pad(s)}″`);
  }
  const MON = [["Jan", "जनवरी"], ["Feb", "फ़रवरी"], ["Mar", "मार्च"], ["Apr", "अप्रैल"], ["May", "मई"], ["Jun", "जून"], ["Jul", "जुलाई"], ["Aug", "अगस्त"], ["Sep", "सितम्बर"], ["Oct", "अक्टूबर"], ["Nov", "नवम्बर"], ["Dec", "दिसम्बर"]];
  const shift = (ms, off) => new Date(ms + off * 60000);
  const fDate = (ms, off) => { const d = shift(ms, off); return Lh(`${d.getUTCDate()} ${MON[d.getUTCMonth()][0]} ${d.getUTCFullYear()}`, `${devNum(d.getUTCDate())} ${MON[d.getUTCMonth()][1]} ${devNum(d.getUTCFullYear())}`); };
  const fMonth = (ms, off) => { const d = shift(ms, off); return Lh(`${MON[d.getUTCMonth()][0]} ${d.getUTCFullYear()}`, `${MON[d.getUTCMonth()][1]} ${devNum(d.getUTCFullYear())}`); };
  const fTime = (ms, off) => { const d = shift(ms, off); return Nn(`${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`); };
  const fOff = (off) => { const a = Math.abs(off), h = Math.floor(a / 60), m = Math.round(a - h * 60); const s = `${off < 0 ? "−" : "+"}${pad(h)}:${pad(m)}`; return Lh("UTC" + s, "यूटीसी " + devNum(s)); };
  const ordEn = (n) => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");
  const HO = ["पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"];
  const ho = (n) => HO[n - 1];
  const list = (ps) => ps.map(pName).join(", ");
  const ref = (r) => Lh(r, r.replace("BPHS", "बृ.पा.हो.").replace(/\d/g, (d) => devNum(d)));
  // half points show as ½ (e.g. 1½)
  const pts = (x) => { const w = Math.floor(x), h = x - w >= 0.5; return Lh(w || !h ? `${w}${h ? "½" : ""}` : "½", w || !h ? `${devNum(w)}${h ? "½" : ""}` : "½"); };

  const VARNA = [["Brahmin", "ब्राह्मण"], ["Kshatriya", "क्षत्रिय"], ["Vaishya", "वैश्य"], ["Shudra", "शूद्र"]];
  const VASHYA = { quad: ["Chatushpada (quadruped)", "चतुष्पद"], human: ["Manava (human)", "मानव"], water: ["Jalachara (water)", "जलचर"], wild: ["Vanachara (wild)", "वनचर"], insect: ["Keeta (insect)", "कीट"] };
  const GANA = { deva: ["Deva", "देव"], manushya: ["Manushya", "मनुष्य"], rakshasa: ["Rakshasa", "राक्षस"] };
  const NADI = [["Adi", "आदि"], ["Madhya", "मध्य"], ["Antya", "अन्त्य"]];
  const yoniName = (y) => Lh(esc(y[0].toUpperCase() + y.slice(1)), esc(K.YONI_HI[y]));

  /* ---------- charts ---------- */
  const NORTH_TXT = [[150, 72], [75, 30], [30, 75], [75, 150], [30, 225], [75, 270], [150, 228], [225, 270], [270, 225], [225, 150], [270, 75], [225, 30]];
  const NORTH_NUM = [[150, 138], [75, 62], [62, 75], [138, 150], [62, 225], [75, 240], [150, 166], [225, 240], [240, 225], [164, 150], [240, 75], [225, 62]];
  const SOUTH_CELL = [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0]]; // [col,row] by sign
  // an item is a planet {p, sign, retro} or a plain value {txt, sign, cls}
  function labels(items, x, y, narrow, lang) {
    const L = items.map((it) => (it.txt != null ? (lang === "hi" ? devNum(it.txt) : String(it.txt)) : lang === "hi" ? K.PN[it.p][3] + (it.retro ? "(व)" : "") : K.PN[it.p][2] + (it.retro ? "(R)" : "")));
    const two = L.length > (narrow ? 3 : 4), rows = two ? Math.ceil(L.length / 2) : L.length, lh = 13;
    return L.map((t, i) => {
      const col = two ? i % 2 : 0, row = two ? Math.floor(i / 2) : i;
      const cx = two ? x + (col ? 17 : -17) : x, cy = y - ((rows - 1) * lh) / 2 + row * lh + 4;
      const cls = items[i].cls || (items[i].p === "As" ? "as" : "");
      return `<text x="${cx}" y="${cy}" class="${cls}">${esc(t)}</text>`;
    }).join("");
  }
  function chartSVG(style, lagnaSign, items, title) {
    const byHouse = Array.from({ length: 12 }, () => []);
    for (const it of items) byHouse[it.sign].push(it);
    let g = "";
    for (const lang of ["en", "hi"]) {
      let t = "";
      if (style === "north") {
        for (let h = 1; h <= 12; h++) {
          const sign = (lagnaSign + h - 1) % 12, [nx, ny] = NORTH_NUM[h - 1], [tx, ty] = NORTH_TXT[h - 1];
          t += `<text x="${nx}" y="${ny + 4}" class="kn">${lang === "hi" ? devNum(sign + 1) : sign + 1}</text>`;
          t += labels(byHouse[sign], tx, ty, ![1, 4, 7, 10].includes(h), lang);
        }
      } else {
        for (let s = 0; s < 12; s++) {
          const [c, r] = SOUTH_CELL[s], x = c * 75, y = r * 75;
          t += `<text x="${x + 5}" y="${y + 12}" class="kn sl">${esc(lang === "hi" ? K.SIGNS[s][2] : K.SIGNS[s][0].slice(0, 3))}</text>`;
          const its = (s === lagnaSign && title[2] ? [{ p: "As" }] : []).concat(byHouse[s]);
          t += labels(its, x + 37.5, y + 42, false, lang);
          if (s === lagnaSign) t += `<line x1="${x}" y1="${y + 22}" x2="${x + 22}" y2="${y}" class="lg"/>`;
        }
        t += `<text x="150" y="146" class="ttl">${esc(lang === "hi" ? title[1] : title[0])}</text>`;
        if (title[2]) t += `<text x="150" y="164" class="kn">${esc(lang === "hi" ? "डी" + devNum(title[2].slice(1)) : title[2])}</text>`;
      }
      g += `<g class="l-${lang}">${t}</g>`;
    }
    const grid = style === "north"
      ? `<rect x="1" y="1" width="298" height="298"/><path d="M1 1 299 299M299 1 1 299M150 1 299 150 150 299 1 150Z"/>`
      : `<rect x="1" y="1" width="298" height="298"/><path d="M75 1V299M225 1V299M1 75H299M1 225H299M150 1V75M150 225V299M1 150H75M225 150H299"/><rect x="75" y="75" width="150" height="150" class="mid"/>`;
    return `<svg class="kchart ${style}" viewBox="0 0 300 300" role="img" aria-label="${esc(title[0])}">${grid}${g}</svg>`;
  }
  function chartItems(r, D) {
    return K.P.map((p) => ({ p, sign: D === "moon" ? r.planets[p].sign : r.planets[p].vargas[D], retro: r.planets[p].retro && p !== "Ra" && p !== "Ke" }));
  }
  function chartBlock(r, D, style) {
    const lag = D === "moon" ? r.planets.Mo.sign : r.asc.vargas[D];
    const title = D === "moon" ? ["Chandra", "चन्द्र", ""] : [K.VARGA_NAMES[D][0], K.VARGA_NAMES[D][1], "D" + D];
    const cap = D === "moon" ? Lh("Moon chart (Chandra lagna)", "चन्द्र कुण्डली") : Lh(`${K.VARGA_NAMES[D][0]} (D${D})`, `${K.VARGA_NAMES[D][1]} (डी${devNum(D)})`);
    return `<figure class="kfig">${chartSVG(style, lag, chartItems(r, D), title)}<figcaption>${cap}</figcaption></figure>`;
  }
  const getStyle = () => (store.get("kstyle", "north") === "south" ? "south" : "north");
  const setStyle = (s) => store.set("kstyle", s);
  const styleToggle = (style) => `<div class="seg noprint" role="group" aria-label="Chart style"><button type="button" data-kstyle="north" aria-pressed="${style === "north"}">${Lh("North Indian", "उत्तर भारतीय")}</button><button type="button" data-kstyle="south" aria-pressed="${style === "south"}">${Lh("South Indian", "दक्षिण भारतीय")}</button></div>`;

  /* ---------- birth-details form ---------- */
  function parseOff(s) {
    s = String(s || "").trim().replace("−", "-"); if (!s) return null;
    let m = s.match(/^([+-])?(\d{1,2})(?::?(\d{2}))?$/);
    if (m) return (m[1] === "-" ? -1 : 1) * (+m[2] * 60 + +(m[3] || 0));
    m = s.match(/^([+-]?\d{1,2}(?:\.\d+)?)$/);
    return m ? Math.round(parseFloat(m[1]) * 60) : NaN;
  }
  const err = (en, hiTxt) => { const e = new Error(en); e.hi = hiTxt; throw e; };
  function inputOf(d) {
    const [y, m, day] = d.date.split("-").map(Number), [h, mi, s] = d.time.split(":").map(Number);
    const manual = parseOff(d.off);
    let off = manual;
    if (off === null) { try { off = K.localOffset(d.tz, y, m, day, h, mi, s || 0); } catch (e) { off = null; } }
    if (off === null || !isFinite(off)) err("Unknown time zone. Enter the UTC offset under More options.", "समय-क्षेत्र पहचाना नहीं गया। ‘और विकल्प’ में यूटीसी अन्तर भरें।");
    return { y, m, d: day, h, mi, s: s || 0, off, lat: +d.lat, lon: +d.lon, node: d.node, manual: manual !== null };
  }
  // compute a chart from saved birth details; throws with .hi for the Hindi message
  function chartOf(d) { const inp = inputOf(d); return { data: d, inp, r: K.compute(inp) }; }
  const errText = (e) => esc(hi() && e.hi ? e.hi : e.message);

  // "Birth time not known": the chart is worked out for the middle of the hours chosen in the tu field (kundli-today.js)
  const TU_TIME = { day: "12:00", n: "02:00", e: "06:00", m: "10:00", a: "14:00", v: "18:00", r: "22:00" };

  // Binds a form that has fields name, date, time, place, lat, lon, tz, off, node (and optionally tu), plus [data-kgeo] and [data-kplaces].
  function bindForm(f) {
    const F = (n) => f.elements[n];
    const geoLine = f.querySelector("[data-kgeo]"), placesBox = f.querySelector("[data-kplaces]");
    // the time field is put away while "time not known" is chosen
    function paintTu() {
      if (!F("tu")) return;
      const on = !!F("tu").value;
      F("time").closest("label").hidden = on;
    }
    if (F("tu")) F("tu").addEventListener("change", paintTu);
    function read() {
      const tu = F("tu") ? (TU_TIME[F("tu").value] ? F("tu").value : "") : "";
      const d = { name: F("name").value.trim().slice(0, 60), date: F("date").value, time: tu ? TU_TIME[tu] : F("time").value, place: F("place").value.trim().slice(0, 120),
        lat: F("lat").value.trim(), lon: F("lon").value.trim(), tz: F("tz").value.trim(), off: F("off").value.trim(), node: F("node").value === "true" ? "true" : "mean" };
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) err("Enter the date of birth.", "जन्म तिथि भरें।");
      const y = +d.date.slice(0, 4); if (y < 1800 || y > 2100) err("Dates from 1800 to 2100 are supported.", "१८०० से २१०० तक की तिथियाँ ही मान्य हैं।");
      if (!/^\d{2}:\d{2}(:\d{2})?$/.test(d.time)) err("Enter the time of birth.", "जन्म समय भरें।");
      const lat = parseFloat(d.lat), lon = parseFloat(d.lon);
      if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 89.9 || Math.abs(lon) > 180) err("Choose the place of birth from the list, or enter latitude and longitude under More options.", "सूची से जन्म स्थान चुनें, या ‘और विकल्प’ में अक्षांश-देशान्तर भरें।");
      const offManual = parseOff(d.off);
      if (Number.isNaN(offManual) || (offManual !== null && Math.abs(offManual) > 14 * 60)) err("The UTC offset should look like +05:30.", "यूटीसी अन्तर +05:30 जैसा लिखें।");
      if (offManual === null && !d.tz) err("Choose the place from the list, or enter the UTC offset under More options.", "सूची से स्थान चुनें, या ‘और विकल्प’ में यूटीसी अन्तर भरें।");
      d.lat = Math.round(lat * 1e4) / 1e4; d.lon = Math.round(lon * 1e4) / 1e4;
      // a form without the tu field keeps the mark of a filled-in kundli while its time is left as it was
      if (tu) d.tu = tu; else if (!F("tu") && f.dataset.tu && d.time === TU_TIME[f.dataset.tu]) d.tu = f.dataset.tu;
      return d;
    }
    function fill(d) {
      for (const k of ["name", "date", "time", "place", "lat", "lon", "tz", "off"]) F(k).value = d[k] == null ? "" : d[k];
      F("node").value = d.node === "true" ? "true" : "mean";
      if (F("tu")) { F("tu").value = d.tu && TU_TIME[d.tu] ? d.tu : ""; if (F("tu").value) F("time").value = ""; paintTu(); }
      else f.dataset.tu = d.tu && TU_TIME[d.tu] ? d.tu : "";
      paintGeo();
    }
    function paintGeo() {
      const lat = parseFloat(F("lat").value), lon = parseFloat(F("lon").value), tz = F("tz").value;
      if (!isFinite(lat) || !isFinite(lon)) { geoLine.innerHTML = ""; return; }
      const la = `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? "N" : "S"}, ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? "E" : "W"}`;
      const lah = `${devNum(Math.abs(lat).toFixed(2))}° ${lat >= 0 ? "उ" : "द"}, ${devNum(Math.abs(lon).toFixed(2))}° ${lon >= 0 ? "पू" : "प"}`;
      geoLine.innerHTML = Lh(esc(la + (tz ? " · " + tz : "")), esc(lah));
    }
    // place search goes through our server to Open-Meteo's geocoder; nothing is stored
    let gt, gseq = 0, results = [];
    function renderPlaces() {
      if (!results.length) { placesBox.hidden = true; placesBox.innerHTML = ""; return; }
      placesBox.innerHTML = results.map((p, i) => `<button type="button" data-pick="${i}"><b>${esc(p.name)}</b> <span>${esc([p.admin, p.country].filter(Boolean).join(", "))}</span></button>`).join("");
      placesBox.hidden = false;
    }
    F("place").addEventListener("input", () => {
      F("lat").value = ""; F("lon").value = ""; F("tz").value = ""; paintGeo();
      clearTimeout(gt);
      const q = F("place").value.trim();
      if (q.length < 2) { results = []; renderPlaces(); return; }
      gt = setTimeout(async () => {
        const seq = ++gseq;
        try {
          const r = await api("/api/geo?q=" + encodeURIComponent(q) + "&lang=" + (hi() ? "hi" : "en"));
          if (seq !== gseq) return;
          results = r.results || []; renderPlaces();
          if (!results.length) { placesBox.hidden = false; placesBox.innerHTML = `<p class="muted">${Lh("No place found. Try the nearest town, or enter latitude and longitude under More options.", "स्थान नहीं मिला। निकट का शहर लिखें, या ‘और विकल्प’ में अक्षांश-देशान्तर भरें।")}</p>`; }
        } catch (e) { placesBox.hidden = false; placesBox.innerHTML = `<p class="muted">${Lh("Place search is not available offline. Enter latitude, longitude and UTC offset under More options.", "ऑफ़लाइन स्थान खोज उपलब्ध नहीं। ‘और विकल्प’ में अक्षांश, देशान्तर और यूटीसी अन्तर भरें।")}</p>`; }
      }, 300);
    });
    placesBox.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pick]"); if (!b) return;
      const p = results[+b.dataset.pick];
      F("place").value = [p.name, p.admin, p.country].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(", ");
      F("lat").value = p.lat; F("lon").value = p.lon; F("tz").value = p.tz || "";
      results = []; renderPlaces(); paintGeo();
    });
    ["lat", "lon", "tz"].forEach((n) => F(n).addEventListener("input", paintGeo));
    f.addEventListener("reset", () => setTimeout(() => { results = []; f.dataset.tu = ""; renderPlaces(); paintGeo(); paintTu(); }, 0));
    return { read, fill, paintGeo };
  }

  /* ---------- links ---------- */
  const slim = (d) => { const o = {}; for (const k of ["name", "date", "time", "place", "lat", "lon", "tz", "off", "node", "tu"]) if (d[k] !== "" && d[k] != null) o[k] = d[k]; return o; };
  const b64 = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));

  /* ---------- saved kundlis ---------- */
  // Signed out: kept in this browser ("kundlis" in localStorage, owner null).
  // Signed in: kept on the server; a copy is cached here with owner = email and removed on sign-out.
  const user = () => MS.acct.user;
  const all = () => store.json("kundlis", []);
  const newId = () => Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  function visible() { const u = user(); return all().filter((k) => (u ? k.owner === u.email : !k.owner)).sort((a, b) => b.updated - a.updated); }
  function upsert(item) { store.put("kundlis", all().filter((k) => !(k.id === item.id && k.owner === item.owner)).concat(item)); }
  // returns the id, or throws (after showing a message) if the server refused
  async function saveKundli(data, id) {
    id = id || newId(); const u = user(); data = slim(data);
    if (u) {
      try { const r = await api("/api/kundli/" + id, { method: "PUT", body: { data } }); upsert({ id, data, updated: r.updated, owner: u.email }); }
      catch (e) { if (e.status === 401) { MS.setUser(null); MS.toast(MS.T("Please sign in again.", "कृपया फिर से साइन इन करें।")); } else MS.toast(MS.T("Could not save. Check your connection.", "सहेजा नहीं जा सका। इंटरनेट जाँचें।")); throw e; }
    } else upsert({ id, data, updated: Date.now(), owner: null });
    return id;
  }
  async function deleteKundli(k) {
    if (k.owner) await api("/api/kundli/" + k.id, { method: "DELETE" });
    store.put("kundlis", all().filter((x) => !(x.id === k.id && x.owner === k.owner)));
  }
  async function syncSaved() {
    const u = user();
    if (!u) { store.put("kundlis", all().filter((k) => !k.owner)); return; }
    try {
      // move kundlis saved before signing in into the account
      const local = all();
      for (const k of local.filter((x) => !x.owner)) { await api("/api/kundli/" + k.id, { method: "PUT", body: { data: k.data } }); k.owner = u.email; }
      const r = await api("/api/kundli");
      store.put("kundlis", local.filter((k) => k.owner && k.owner !== u.email).concat(r.items.map((x) => ({ id: x.id, data: x.data, updated: x.updated, owner: u.email }))));
    } catch (e) { if (e.status === 401) MS.setUser(null); }
  }
  // the same birth details already saved?
  const sameBirth = (a, b) => a.date === b.date && a.time === b.time && String(a.lat) === String(b.lat) && String(a.lon) === String(b.lon) && (a.name || "") === (b.name || "");
  const findSaved = (d) => visible().find((k) => sameBirth(k.data, d));

  window.KC = { hi, Nn, nm, pName, sName, sFull, nak, dms, fDate, fMonth, fTime, fOff, ordEn, ho, list, ref, pts, VARNA, VASHYA, GANA, NADI, yoniName,
    chartSVG, chartItems, chartBlock, getStyle, setStyle, styleToggle, parseOff, inputOf, chartOf, errText, bindForm, slim, b64, unb64,
    user, visible, saveKundli, deleteKundli, syncSaved, findSaved };
})();
