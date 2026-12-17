/* Account page: sign in, create account, recovery code, password change, sign out, delete. Needs app.js (window.MS). */
(function () {
  "use strict";
  const MS = window.MS, box = document.querySelector("[data-account]");
  if (!box || !MS) return;
  const { Lh, esc, api, toast, store } = MS;
  const $ = (s, r = box) => r.querySelector(s);
  const $$ = (s, r = box) => [...r.querySelectorAll(s)];

  const ERR = {
    email: ["Enter a valid email address.", "सही ईमेल पता लिखें।"],
    password: ["The password must be at least 8 characters.", "पासवर्ड कम से कम ८ अक्षर का हो।"],
    exists: ["An account with this email already exists. Sign in instead.", "इस ईमेल से खाता पहले से है। साइन इन करें।"],
    bad: ["The email or password is wrong.", "ईमेल या पासवर्ड गलत है।"],
    badrc: ["The email or recovery code is wrong.", "ईमेल या रिकवरी कोड गलत है।"],
    badpw: ["The password is wrong.", "पासवर्ड गलत है।"],
    mismatch: ["The two new passwords do not match.", "दोनों नए पासवर्ड एक जैसे नहीं हैं।"],
    slow: ["Too many attempts. Wait 15 minutes and try again.", "बहुत अधिक प्रयास। १५ मिनट बाद फिर प्रयास करें।"],
    other: ["Something went wrong. Check your connection and try again.", "कुछ गड़बड़ हुई। इंटरनेट जाँचकर फिर प्रयास करें।"]
  };
  const show = (form, code) => { const e = ERR[code] || ERR.other, el = $("[data-err]", form); el.innerHTML = Lh(e[0], e[1]); el.hidden = false; };
  const clear = (form) => { const el = $("[data-err]", form); if (el) el.hidden = true; };
  function view(name) {
    $$("[data-view]").forEach((v) => { v.hidden = v.dataset.view !== name; });
    if (name === "in") paintIn();
  }
  async function busy(form, fn) {
    const b = $("button[type=submit]", form); b.disabled = true; clear(form);
    try { await fn(); } finally { b.disabled = false; }
  }
  const val = (form, n) => form.elements[n].value;

  async function signedIn(user, recovery) {
    MS.setUser(user);
    try { await MS.pull(true); } catch (e) { /* progress will sync on the next page */ }
    // kundlis saved in this browser before signing in move into the account
    try {
      const local = store.json("kundlis", []);
      for (const k of local.filter((x) => !x.owner)) { await api("/api/kundli/" + k.id, { method: "PUT", body: { data: k.data } }); k.owner = user.email; }
      store.put("kundlis", local);
    } catch (e) { /* the kundli page retries */ }
    if (recovery) { $("[data-rc]").textContent = recovery; view("code"); } else view("in");
  }

  $("#login").addEventListener("submit", (e) => { e.preventDefault(); const f = e.target;
    busy(f, async () => { try { const r = await api("/api/login", { method: "POST", body: { email: val(f, "email"), password: val(f, "password") } }); f.reset(); await signedIn(r.user); } catch (er) { show(f, er.code); } }); });
  $("#signup").addEventListener("submit", (e) => { e.preventDefault(); const f = e.target;
    busy(f, async () => { try { const r = await api("/api/signup", { method: "POST", body: { name: val(f, "name"), email: val(f, "email"), password: val(f, "password") } }); f.reset(); await signedIn(r.user, r.recovery); } catch (er) { show(f, er.code); } }); });
  $("#reset").addEventListener("submit", (e) => { e.preventDefault(); const f = e.target;
    busy(f, async () => { try { const r = await api("/api/reset", { method: "POST", body: { email: val(f, "email"), recovery: val(f, "recovery"), password: val(f, "password") } }); f.reset(); await signedIn(r.user, r.recovery); } catch (er) { show(f, er.code === "bad" ? "badrc" : er.code); } }); });
  $("[data-forgot]").addEventListener("click", () => { $("#reset").hidden = false; $("#reset input").focus(); });
  $("[data-rc-copy]").addEventListener("click", async () => { if (await MS.copyText($("[data-rc]").textContent)) toast(MS.T("Copied", "कॉपी हुआ")); });
  $("[data-rc-done]").addEventListener("click", () => view("in"));

  async function paintIn() {
    const u = MS.acct.user; if (!u) return view("out");
    $("[data-who]").textContent = u.email;
    $("#name").elements.name.value = u.name || "";
    const favs = store.json("favs", []).length, paath = Object.values(store.json("paath", {})).reduce((a, b) => a + b, 0), japa = Object.values(store.json("japalog", {})).reduce((a, b) => a + b, 0);
    $("[data-synced]").innerHTML = Lh(`${favs} saved prayers, ${paath} paath completed, ${japa} japa counted.`, `${MS.devNum(favs)} सहेजे पाठ, ${MS.devNum(paath)} पूर्ण पाठ, ${MS.devNum(japa)} जप।`);
    const kEl = $("[data-kcount]");
    try { const r = await api("/api/kundli"); const n = r.items.length;
      kEl.innerHTML = n ? Lh(`${n} saved ${n === 1 ? "kundli" : "kundlis"}:`, `${MS.devNum(n)} ${n === 1 ? "सहेजी गई कुण्डली" : "सहेजी गई कुण्डलियाँ"}:`) + ` ${r.items.slice(0, 20).map((k) => `<a href="/kundli/#id=${esc(k.id)}">${esc(k.data.name || MS.T("Unnamed", "बिना नाम"))}</a>`).join(", ")}` : Lh(`No saved kundlis yet. <a href="/kundli/">Make one</a>.`, `अभी कोई कुण्डली सहेजी नहीं। <a href="/kundli/">कुण्डली बनाएँ</a>।`);
    } catch (e) { if (e.status === 401) { MS.setUser(null); view("out"); } }
  }
  $("#name").addEventListener("submit", (e) => { e.preventDefault(); const f = e.target;
    busy(f, async () => { try { const r = await api("/api/name", { method: "POST", body: { name: val(f, "name") } }); MS.setUser(r.user); toast(MS.T("Saved", "सहेजा गया")); } catch (er) { show(f, er.code); } }); });
  $("#password").addEventListener("submit", (e) => { e.preventDefault(); const f = e.target;
    if (val(f, "password") !== val(f, "password2")) return show(f, "mismatch");
    busy(f, async () => { try { await api("/api/password", { method: "POST", body: { old: val(f, "old"), password: val(f, "password") } }); f.reset(); toast(MS.T("Password changed. Other devices were signed out.", "पासवर्ड बदला गया। अन्य डिवाइस से साइन आउट हो गया।")); } catch (er) { show(f, er.code === "bad" ? "badpw" : er.code); } }); });
  $("#recovery").addEventListener("submit", (e) => { e.preventDefault(); const f = e.target;
    busy(f, async () => { try { const r = await api("/api/recovery", { method: "POST", body: { password: val(f, "password") } }); f.reset(); $("[data-rc]").textContent = r.recovery; view("code"); } catch (er) { show(f, er.code === "bad" ? "badpw" : er.code); } }); });
  function forgetLocalAccountCopies() { store.put("kundlis", store.json("kundlis", []).filter((k) => !k.owner)); }
  $("[data-logout]").addEventListener("click", async () => {
    try { await api("/api/logout", { method: "POST", body: {} }); } catch (e) { /* the cookie expires anyway */ }
    forgetLocalAccountCopies(); MS.setUser(null); view("out"); toast(MS.T("Signed out", "साइन आउट हुआ"));
  });
  $("#delete").addEventListener("submit", (e) => { e.preventDefault(); const f = e.target;
    if (!confirm(MS.T("Delete your account and every kundli saved in it? This cannot be undone.", "आपका खाता और उसमें सहेजी हर कुण्डली हटाएँ? यह वापस नहीं होगा।"))) return;
    busy(f, async () => { try { await api("/api/delete-account", { method: "POST", body: { password: val(f, "password") } }); forgetLocalAccountCopies(); MS.setUser(null); f.reset(); view("out"); toast(MS.T("Account deleted", "खाता हटाया गया")); } catch (er) { show(f, er.code === "bad" ? "badpw" : er.code); } }); });

  // start: confirm with the server only if this browser thinks it is signed in
  view(MS.acct.user ? "in" : "out");
  if (MS.acct.user) api("/api/me").then((r) => { if (!r.user) { MS.setUser(null); view("out"); } else { MS.setUser(r.user); paintIn(); } }).catch(() => {});
  MS.onUser((u) => { if (!u) view("out"); });
})();
