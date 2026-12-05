// Fetches the reference answers for tools/sanskar_drik_check.cjs from Drik Panchang's Shraddha Tithi Calculator
// (https://www.drikpanchang.com/utilities/tithi/hindu-shraddha-tithi-calculator.html), one case at a time through its own form in
// headless Chrome, 20 seconds apart, and merges them into tools/sanskar_drik_ref.json. Cases: tools/sanskar_drik_cases.json.
//   node tools/sanskar_drik_fetch.cjs            every case not yet in the reference file
//   node tools/sanskar_drik_fetch.cjs S4 B2      only these cases (fetched again)
// Drik shows a reCAPTCHA page after a number of automated requests; the script then stops and says so (it does not try to get
// past it). Wait some hours, or run it from another network, and run it again: cases already fetched are kept.
// Needs playwright-core and Google Chrome (paths as on the owner's machine; see BRIEF / AGENTS.md "How changes are checked").
const fs = require("fs"), path = require("path");
const { chromium } = require(process.env.PLAYWRIGHT || "/home/amoeba/Downloads/amoebax-outreach/tools/node_modules/playwright-core");
const CASES = JSON.parse(fs.readFileSync(path.join(__dirname, "sanskar_drik_cases.json"), "utf8"));
const REF_FILE = path.join(__dirname, "sanskar_drik_ref.json");
const ref = fs.existsSync(REF_FILE) ? JSON.parse(fs.readFileSync(REF_FILE, "utf8")) : { cases: [] };
const have = new Set(ref.cases.map((c) => c.id));
const only = process.argv.slice(2);
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pd = (s) => { const m = String(s).match(/([A-Z][a-z]+) (\d{1,2}), (\d{4})/); return m ? `${m[3]}-${String(MON.indexOf(m[1]) + 1).padStart(2, "0")}-${m[2].padStart(2, "0")}` : null; };
function parse(c, payload, text, fetched) {
  const L = text.split("\n").map((x) => x.trim()).filter(Boolean), i = L.findIndex((x) => /^Death Time/.test(x));
  return { id: c.id, kind: c.kind, city: c.city[0], date: c.date, time: c.time, note: c.note || "", fetched,
    drik: { lat: +payload.kundali_latitude, lon: +payload.kundali_longitude, tz: payload.kundali_olson_timezone, place: `${payload.kundali_city}, ${payload.kundali_state}, ${payload.kundali_country}`,
      tithi: L[i + 1], paksha: (L.find((x) => /Paksha$/.test(x)) || "").replace(/ Paksha$/, ""),
      amanta: (L.find((x) => / - Amanta$/.test(x)) || "").replace(/ - Amanta$/, ""), purnimanta: (L.find((x) => / - Purnimanta$/.test(x)) || "").replace(/ - Purnimanta$/, ""),
      pitru: pd(L.find((x) => /Mahalaya Shraddha on/.test(x)) || ""), annual: pd(L.find((x) => /Annual Shraddha Day on/.test(x)) || ""), text: L.join(" | ") } };
}
const save = () => { ref.cases.sort((a, b) => CASES.findIndex((c) => c.id === a.id) - CASES.findIndex((c) => c.id === b.id)); fs.writeFileSync(REF_FILE, JSON.stringify(ref, null, 1) + "\n"); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome" });
  for (const c of CASES) {
    if (only.length ? !only.includes(c.id) : have.has(c.id)) continue;
    const p = await b.newPage({ userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36" });
    let payload = null, answered = false;
    p.on("request", (r) => { if (/dp-shraddha-tithi\.php/.test(r.url())) payload = r.postData(); });
    p.on("response", (r) => { if (/dp-shraddha-tithi\.php/.test(r.url())) answered = true; });
    try {
      await p.goto("https://www.drikpanchang.com/utilities/tithi/hindu-shraddha-tithi-calculator.html", { waitUntil: "domcontentloaded", timeout: 60000 });
      await p.waitForTimeout(3000);
      if (/Recaptcha|not a robot/i.test(await p.evaluate(() => document.body.innerText.slice(0, 400)))) { console.log("Drik is asking for a reCAPTCHA; stopping. Try again later."); await p.close(); break; }
      const [y, m, d] = c.date.split("-"), [hh, mi, ss] = c.time.split(":").map(Number), h12 = hh % 12 === 0 ? 12 : hh % 12;
      await p.fill("#dp-name", "Test");
      await p.selectOption("#dp-month", m); await p.selectOption("#dp-day", d); await p.selectOption("#dp-year", y);
      await p.selectOption("#dp-hour", String(h12).padStart(2, "0")); await p.selectOption("#dp-minute", String(mi).padStart(2, "0")); await p.selectOption("#dp-second", String(ss).padStart(2, "0"));
      await p.selectOption("#dp-am-pm", hh < 12 ? "0" : "1");
      await p.fill("#dp-city-search", ""); await p.type("#dp-city-search", c.city[0], { delay: 120 }); await p.waitForTimeout(3500);
      let ok = false;
      for (const it of await p.$$(".ui-menu-item")) { const t = (await it.textContent()).trim(); if (t.startsWith(c.city[1]) && t.includes(c.city[2]) && /^[A-Z]/.test(t.slice(c.city[1].length))) { await it.click(); ok = true; break; } }
      if (!ok) throw new Error("city not found in Drik's list");
      await p.waitForTimeout(1500); await p.click("#dp-submit-button"); await p.waitForTimeout(1500); await p.click("#dp-button-confirm"); await p.waitForTimeout(1500);
      if (await p.$("#dp-save-without-login")) { await p.click("#dp-save-without-login"); await p.waitForTimeout(800); const b2 = await p.$("#dp-button-confirm"); if (b2) await b2.click(); }
      for (let k = 0; k < 24 && !answered; k++) await p.waitForTimeout(500);
      await p.waitForTimeout(1200);
      const text = await p.evaluate(() => document.getElementById("dp-result-content").innerText);
      if (!payload || !/Death Time/.test(text)) throw new Error("no answer");
      ref.cases = ref.cases.filter((x) => x.id !== c.id).concat(parse(c, JSON.parse(payload).dp_payload, text, new Date().toISOString()));
      save(); console.log(c.id, text.replace(/\s+/g, " ").slice(0, 200));
    } catch (e) { console.log(c.id, "ERROR", e.message); }
    await p.close();
    await new Promise((r) => setTimeout(r, 20000));
  }
  await b.close();
})();
