/* Year pages (/festivals/<id>/<year>/): marks the visitor's city in the tables, shows its line at the top, and makes a one-day
   calendar file for it. The times are already in the page; nothing is worked out or fetched here. Page data under "year". */
(function (G) {
  "use strict";
  const MS = G.MS, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const DATA = (() => { try { return JSON.parse($("#page-data").textContent).year; } catch (e) { return null; } })();
  const box = $("[data-yr-mine]"), rows = $$("tr[data-yr-place]");
  if (!MS || !DATA || !box || !rows.length) return;
  const { Lh, store, esc } = MS;
  const isHi = () => document.documentElement.getAttribute("data-lang") === "hi";
  const rowOf = (k) => rows.find((r) => r.dataset.yrPlace === k);
  // the words of a cell in the language shown, its parts kept apart by spaces
  const textOf = (el) => {
    if (!el) return "";
    const c = el.cloneNode(true);
    for (const x of c.querySelectorAll(isHi() ? ".l-en" : ".l-hi")) x.parentNode.removeChild(x);
    for (const x of c.querySelectorAll(".yr-part, small, br")) x.before(" ");
    return c.textContent.replace(/\s+/g, " ").trim();
  };

  // the city chosen anywhere on the site, else one in the device's time zone, else New Delhi
  function start() {
    const k = store.get("place", "");
    if (rowOf(k)) return k;
    let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* ignore */ }
    if (tz === "Asia/Calcutta" || tz === "Asia/Kolkata") return "delhi";
    const near = rows.find((r) => r.dataset.yrTz === tz);
    return near ? near.dataset.yrPlace : "delhi";
  }
  let KEY = start();

  const escIcs = (s) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  // lines of a calendar file are folded at 75 octets (RFC 5545 3.1), never inside a character
  function fold(line) {
    const enc = new TextEncoder(); let out = "", cur = "", n = 0;
    for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 74) { out += cur + "\r\n "; cur = ""; n = 1; } cur += ch; n += b; }
    return out + cur;
  }
  function download() {
    const r = rowOf(KEY), d = r.dataset.yrDate;
    const next = new Date(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8) + 1)).toISOString().slice(0, 10).replace(/-/g, "");
    const name = isHi() ? DATA.t.hi : DATA.t.en, label = isHi() ? DATA.label.hi : DATA.label.en, city = textOf(r.cells[0]);
    const c = $('link[rel="canonical"]'), url = c ? c.href : G.location.href;
    const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mantra Sangraha//Festival dates//EN", "BEGIN:VEVENT",
      `UID:${DATA.id}-${d}-${KEY}@mantra.amoebax.in`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next}`,
      `SUMMARY:${escIcs(name)}`, `DESCRIPTION:${escIcs(`${city}${isHi() ? "।" : "."} ${label}: ${textOf(r.cells[2])}\n${url}`)}`, "TRANSP:TRANSPARENT", "END:VEVENT", "END:VCALENDAR", ""].map(fold).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" })); a.download = `${DATA.id}-${DATA.y}.ics`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  function paint() {
    const r = rowOf(KEY);
    rows.forEach((x) => x.classList.toggle("yr-on", x === r));
    const options = rows.map((x) => `<option value="${x.dataset.yrPlace}"${x === r ? " selected" : ""}>${esc(textOf(x.cells[0]))}</option>`).join("");
    box.innerHTML = `<label>${Lh("Your city", "आपका शहर")} <select>${options}</select></label>
<p class="yr-big">${r.cells[1].innerHTML}</p><p>${Lh(esc(DATA.label.en), esc(DATA.label.hi))}: ${r.cells[2].innerHTML}</p>
<p><button type="button" class="btn ghost">${Lh("Add this day to your calendar", "यह दिन कैलेंडर में जोड़ें")}</button></p>`;
    box.hidden = false;
    $("select", box).addEventListener("change", (e) => { KEY = e.target.value; store.set("place", KEY); paint(); $("select", box).focus(); });
    $("button", box).addEventListener("click", download);
  }
  paint();
  document.addEventListener("langchange", paint);
})(window);
