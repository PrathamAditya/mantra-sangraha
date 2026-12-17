// Firefox smoke test without Playwright: drive geckodriver's WebDriver HTTP API with fetch (no dependencies).
// For each page assert: navigation succeeds, document.title is set, no horizontal scroll, main content has text.
// Usage: node firefox-check.mjs [--base http://127.0.0.1:8136] [--gecko /snap/bin/geckodriver] [--firefox /usr/bin/firefox] [--port 4444]
// Start the server first: python3 -m http.server 8136 -d public
import { spawn } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";

const arg = (name, def) => {
  const i = process.argv.indexOf("--" + name);
  if (i < 0) return def;
  const v = process.argv[i + 1];
  return v === undefined || v.startsWith("--") ? true : v;
};
const BASE = arg("base", "http://127.0.0.1:8136");
const GECKO = arg("gecko", "/snap/bin/geckodriver");
// /usr/bin/firefox is often just a wrapper script (e.g. for the snap), which geckodriver refuses:
// when the given path is a script, use the real binary inside the installed snap.
const isScript = (p) => { try { return readFileSync(p, "utf8").startsWith("#!"); } catch (e) { return false; } };
const SNAP_FIREFOX = "/snap/firefox/current/usr/lib/firefox/firefox";
let FIREFOX = arg("firefox", "/usr/bin/firefox");
if (isScript(FIREFOX) && existsSync(SNAP_FIREFOX)) FIREFOX = SNAP_FIREFOX;
const PORT = Number(arg("port", 4444));
const WD = `http://127.0.0.1:${PORT}`;

const PAGES = ["/", "/read/hanuman-chalisa/", "/gita/2/", "/calendar/2026/01/", "/kundli/", "/search/", "/saved/", "/panchang/"];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function wd(method, path, body) {
  const r = await fetch(WD + path, {
    method,
    headers: body ? { "content-type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error(`${method} ${path} -> ${r.status} ${JSON.stringify(j && j.value ? j.value : j)}`);
  return j ? j.value : null;
}

// start geckodriver and wait for it to answer /status
const gecko = spawn(GECKO, ["--port", String(PORT)], { stdio: ["ignore", "ignore", "pipe"] });
let geckoErr = "";
gecko.stderr.on("data", (d) => (geckoErr += d));
let ready = false;
for (let i = 0; i < 100 && !ready; i++) {
  try {
    const s = await (await fetch(WD + "/status")).json();
    ready = !!(s.value && s.value.ready);
  } catch (e) { /* not up yet */ }
  if (!ready) await sleep(100);
}
if (!ready) {
  gecko.kill();
  console.error(`geckodriver did not start on port ${PORT}.\nstderr:\n${geckoErr}`);
  process.exit(1);
}
if (geckoErr.trim()) console.error("geckodriver stderr:\n" + geckoErr.trim());

let session = null;
let failed = 0;
const rows = [];
try {
  session = await wd("POST", "/session", {
    capabilities: { alwaysMatch: { browserName: "firefox", "moz:firefoxOptions": { binary: FIREFOX, args: ["-headless"] } } },
  });
  const sid = session.sessionId;

  for (const p of PAGES) {
    const row = { page: p, nav: "fail", title: "", overflow: "", text: "", ok: false };
    try {
      await wd("POST", `/session/${sid}/url`, { url: BASE + p });
      row.nav = "ok";
      const r = await wd("POST", `/session/${sid}/execute/sync`, {
        script: `
          const d = document.documentElement;
          const main = document.querySelector("main") || document.body;
          return {
            title: document.title || "",
            scrollWidth: d.scrollWidth,
            clientWidth: d.clientWidth,
            textLen: ((main && main.innerText) || "").replace(/\\s+/g, " ").trim().length,
          };`,
        args: [],
      });
      row.title = r.title;
      row.overflow = r.scrollWidth > r.clientWidth + 1 ? `${r.scrollWidth}>${r.clientWidth}` : "none";
      row.text = r.textLen > 0 ? `${r.textLen} chars` : "EMPTY";
      row.ok = !!r.title.trim() && r.scrollWidth <= r.clientWidth + 1 && r.textLen > 0;
    } catch (e) {
      row.nav = "fail: " + String(e.message).split("\n")[0];
    }
    if (!row.ok) failed++;
    rows.push(row);
  }
} catch (e) {
  console.error("could not drive Firefox:", e.message);
  failed = PAGES.length;
} finally {
  if (session) await wd("DELETE", `/session/${session.sessionId}`).catch(() => {});
  gecko.kill();
}

// table
const w = (s, n) => String(s).padEnd(n).slice(0, n);
console.log(`${w("PAGE", 28)} ${w("RESULT", 8)} ${w("NAV", 6)} ${w("TITLE", 6)} ${w("OVERFLOW", 10)} TEXT`);
for (const r of rows) {
  console.log(`${w(r.page, 28)} ${w(r.ok ? "pass" : "FAIL", 8)} ${w(r.nav, 6)} ${w(r.title ? "set" : "none", 6)} ${w(r.overflow || "-", 10)} ${r.text || "-"}`);
}
console.log(failed ? `\n${failed} of ${PAGES.length} pages failed` : `\nall ${PAGES.length} pages passed`);
process.exit(failed ? 1 : 0);
