/* Mantra Sangraha, progressive enhancement for the static pages. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  // vrat and festival links go to the guide page where there is one (build.mjs puts window.GUIDES at the top of this file)
  window.guideHref = (h) => (window.GUIDES || {})[h] || h;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  $$("a[data-vrata]").forEach((a) => a.setAttribute("href", window.guideHref(a.getAttribute("href"))));   // "Every month" on /festivals/
  const root = document.documentElement;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    json(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    put(k, v) { store.set(k, JSON.stringify(v)); if (SYNC_KEYS.includes(k)) syncSoon(); }
  };
  const SYNC_KEYS = ["favs", "paath", "goals", "japalog", "japacount", "japadays", "bookmarks", "notes", "sadhana", "family"];   // never "sadhana:local"
  let syncSoon = () => {};
  const lang = () => (root.getAttribute("data-lang") === "hi" ? "hi" : "en");
  const T = (en, hi) => (lang() === "hi" ? hi : en);
  const devNum = (n) => String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[d]);
  const N = (n) => (lang() === "hi" ? devNum(n) : String(n));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nl = (s) => esc(s).replace(/\n/g, "<br>");
  const hiDigits = (s) => String(s).replace(/(<[^>]*>)|(?<![A-Za-z\d])\d+/g, (m, tag) => tag || m.replace(/\d/g, (d) => "०१२३४५६७८९"[d]));
  const Lh = (en, hi) => `<span class="l-en">${en}</span><span class="l-hi" lang="hi">${hiDigits(hi)}</span>`;
  const pageData = (() => { try { return JSON.parse($("#page-data").textContent); } catch (e) { return null; } })();
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  // which texts were read today: the day's paath on Today and the next step under a reading use it ("dayread" = {d, ids})
  const dayRead = () => { const x = store.json("dayread", {}); return x && x.d === today() && Array.isArray(x.ids) ? x.ids : []; };
  const setDayRead = (id) => { const ids = dayRead(); if (!ids.includes(id)) store.put("dayread", { d: today(), ids: [...ids, id] }); };

  /* ---------- toast ---------- */
  let tt;
  function toast(msg) {
    const el = $("#toast"); if (!el) return;
    el.innerHTML = msg; el.classList.add("on");
    clearTimeout(tt); tt = setTimeout(() => el.classList.remove("on"), 2000);
  }
  async function copyText(text) {
    text = String(text).replace(/\u00a0/g, " ");   // verses hold their dandas with no-break spaces
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e2) {}
      ta.remove(); return ok;
    }
  }
  async function share(title, text, url) {
    // a share sheet the reader closed is the end of it; any other failure falls back to copying
    if (navigator.share) { try { await navigator.share({ title, text, url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    if (await copyText((text ? text + "\n" : "") + url)) toast(T("Link copied", "लिंक कॉपी हुआ"));
  }

  /* ---------- "Cite this page" (footer): site, page title, the canonical address and today's date, in the reader's language ---------- */
  document.addEventListener("click", async (e) => {
    const b = e.target.closest && e.target.closest("[data-cite]"); if (!b) return;
    const hi = lang() === "hi", h1 = $("main h1"), canon = $('link[rel="canonical"]');
    const titleEl = h1 && (h1.querySelector(hi ? ".l-hi" : ".l-en") || h1);
    const title = (titleEl ? titleEl.textContent : document.title.split("|")[0]).replace(/\s+/g, " ").trim();
    const url = canon ? canon.href : location.origin + location.pathname, d = new Date();
    const MON_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const MON_HI = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितम्बर", "अक्टूबर", "नवम्बर", "दिसम्बर"];
    const txt = hi ? `मन्त्र संग्रह, “${title}”, ${url} (देखा गया: ${devNum(d.getDate())} ${MON_HI[d.getMonth()]} ${devNum(d.getFullYear())})।`
      : `Mantra Sangraha, “${title}”, ${url} (accessed ${d.getDate()} ${MON_EN[d.getMonth()]} ${d.getFullYear()}).`;
    toast((await copyText(txt)) ? T("Citation copied", "संदर्भ कॉपी हुआ") : txt);
  });

  /* ---------- a correction mail draft: the fields fill the mailto link, nothing is sent from here ---------- */
  $$("[data-fix]").forEach((f) => {
    const a = f.querySelector("[data-fix-send]");
    const upd = () => {
      const w = f.querySelector("[data-fix-wrong]").value.trim(), r = f.querySelector("[data-fix-right]").value.trim(), src = f.querySelector("[data-fix-src]").value.trim();
      const sel = f.querySelector("[data-fix-tag]"), other = f.querySelector("[data-fix-tag-other]"), otherWrap = f.querySelector("[data-fix-tag-wrap]");
      const isOther = !!(sel && sel.value === "other");
      if (otherWrap) otherWrap.hidden = !isOther;
      const tag = sel ? (isOther ? (other ? other.value.trim() : "") : sel.value) : "";
      const body = `Page: ${f.dataset.page}\nText: ${f.dataset.titleEn} / ${f.dataset.titleHi} (${f.dataset.text})\n\nWhat is wrong:\n${w}\n\nWhat should it be:\n${r}\n${src ? "\nSource or link:\n" + src + "\n" : ""}${tag ? "\nSuggested tag: " + tag + "\n" : ""}`;
      a.href = "mailto:prathamadityasalhotra@gmail.com?subject=" + encodeURIComponent("Correction: " + f.dataset.titleEn) + "&body=" + encodeURIComponent(body);
    };
    f.addEventListener("input", upd); f.addEventListener("change", upd); upd();
  });

  /* ---------- a source-suggestion mail draft: same pattern, nothing is sent from here ---------- */
  $$("[data-srcform]").forEach((f) => {
    const a = f.querySelector("[data-src-send]");
    const upd = () => {
      const name = f.querySelector("[data-src-name]").value.trim(), url = f.querySelector("[data-src-url]").value.trim(),
        trad = f.querySelector("[data-src-trad]").value.trim(), note = f.querySelector("[data-src-note]").value.trim();
      const body = `Name: ${name}\nLink: ${url}\nTradition or language: ${trad}\n\nAbout this source:\n${note}`;
      a.href = "mailto:prathamadityasalhotra@gmail.com?subject=" + encodeURIComponent("Mantra Sangraha: a source to add") + "&body=" + encodeURIComponent(body);
    };
    f.addEventListener("input", upd); f.addEventListener("change", upd); upd();
  });

  /* ---------- language, theme, roman ---------- */
  function placeholders() {
    $$("[data-ph-en]").forEach((i) => { i.placeholder = lang() === "hi" ? i.dataset.phHi : i.dataset.phEn; });
    $$("option[data-hi]").forEach((o) => { o.textContent = lang() === "hi" ? o.dataset.hi : o.dataset.en; });
  }
  // aria-labels are invisible but read aloud: translate the repeated ones (the English stays in data-al-en)
  const LABELS = { "Main sections": "मुख्य अनुभाग", "All sections": "सभी अनुभाग", "Breadcrumb": "मार्ग", "Light or dark": "उजला या गहरा", "Language": "भाषा", "Close": "बन्द करें", "Search": "खोजें", "Menu": "मेनू", "Menu / मेनू": "मेनू", "Saved": "सहेजे गए", "Now": "अभी", "Verse of the day": "आज का श्लोक", "Today’s deity": "आज के देवता", "The library": "ग्रन्थालय", "Sections": "अनुभाग", "Place": "स्थान", "View": "दृश्य", "Listen": "सुनें", "Chart style": "चार्ट शैली", "Months": "महीने", "Previous and next": "पिछला और अगला", "Other tirthas": "अन्य तीर्थ", "On this page": "इस पृष्ठ पर", "More samskaras": "और संस्कार", "Other festival guides": "अन्य पर्व-मार्गदर्शिकाएँ", "Play video": "वीडियो चलाएँ", "Reckoning": "गणना पद्धति", "Places plotted by latitude and longitude": "अक्षांश-देशान्तर पर अंकित स्थान", "Show a circuit": "कोई मार्ग दिखाएँ", "Worship": "पूजा", "Malas a day": "रोज़ की मालाएँ", "Times a day": "रोज़ कितनी बार", "Number of days": "दिनों की संख्या", "Total count": "कुल गिनती", "Within how many days": "कितने दिनों में", "The syllables on this page": "इस पृष्ठ के अक्षर", "Filter results by kind": "प्रकार से परिणाम छाँटें", "Table": "तालिका", "Quick links": "मुख्य स्थान", "UPI QR code": "यूपीआई क्यूआर कोड", "Support this site": "इस साइट को सहयोग", "Text size": "अक्षरों का आकार" };
  const MONHI = { January: "जनवरी", February: "फ़रवरी", March: "मार्च", April: "अप्रैल", May: "मई", June: "जून", July: "जुलाई", August: "अगस्त", September: "सितम्बर", October: "अक्टूबर", November: "नवम्बर", December: "दिसम्बर" };
  const labelHi = (en) => {
    if (LABELS[en]) return LABELS[en];
    let m = en.match(/^(\d+) (\S+) ([A-Z][a-z]+) (\d{4}), panchang$/);
    if (m) return `${devNum(+m[1])} ${MONHI[m[3]] || m[3]} ${devNum(+m[4])}, पंचांग`;
    m = en.match(/^(\d+) ([A-Z][a-z]+) (\d{4})$/);
    if (m) return `${devNum(+m[1])} ${MONHI[m[2]] || m[2]} ${devNum(+m[3])}`;
    m = en.match(/^Months of (\d{4})$/);
    if (m) return `${devNum(+m[1])} के महीने`;
    return null;
  };
  function labels() {
    $$("[aria-label]").forEach((el) => {
      if (!el.dataset.alEn) el.dataset.alEn = el.getAttribute("aria-label");
      const en = el.dataset.alEn, hi = labelHi(en);
      if (hi) el.setAttribute("aria-label", lang() === "hi" ? hi : en);
    });
  }
  function setLang(l) {
    root.setAttribute("data-lang", l); root.lang = l; store.set("lang", l);
    $$("[data-setlang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setlang === l)));
    placeholders(); labels(); document.dispatchEvent(new Event("langchange"));
  }
  $$("[data-setlang]").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.setlang)));
  setLang(lang());
  $$("#theme, [data-theme-btn]").forEach((b) => b.addEventListener("click", () => {
    const cur = root.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = cur === "dark" ? "light" : "dark", sys = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    if (next === sys) { root.removeAttribute("data-theme"); try { localStorage.removeItem("theme"); } catch (e) { /* no storage */ } }
    else { root.setAttribute("data-theme", next); store.set("theme", next); }
  }));
  // text size for the whole site (header and menu): normal, large, largest, then normal again; kept in this browser
  const SIZES = ["", "l", "xl"];
  $$("[data-textsize]").forEach((b) => b.addEventListener("click", () => {
    const k = SIZES[(SIZES.indexOf(root.getAttribute("data-text") || "") + 1) % SIZES.length];
    if (k) root.setAttribute("data-text", k); else root.removeAttribute("data-text");
    store.set("textsize", k);
    toast(k === "xl" ? T("Largest text", "सबसे बड़े अक्षर") : k === "l" ? T("Larger text", "बड़े अक्षर") : T("Normal text", "सामान्य अक्षर"));
    dispatchEvent(new Event("resize"));
  }));
  // the menu panel with every section (links are loaded from /assets/menu.json on hover, idle, or first click)
  const menu = $("#menu");
  let menuLoaded = false, menuP = null;
  const loadMenu = () => {
    if (menuLoaded) return Promise.resolve();
    const box = menu && $("[data-menu-groups]", menu);
    if (!box || box.children.length) { menuLoaded = true; return Promise.resolve(); }
    if (!menuP) {
      menuP = fetch("/assets/menu.json").then((r) => r.json()).then((groups) => {
        box.innerHTML = groups.map((g) => `<section><h2>${Lh(esc(g.t.en), esc(g.t.hi))}</h2><div class="menu-links">${g.items.map(([h, o]) => `<a href="${h}"><b>${Lh(esc(o.en), esc(o.hi))}</b></a>`).join("")}</div></section>`).join("");
        $$("a", box).forEach((a) => { if (a.pathname === location.pathname && !a.hash) a.setAttribute("aria-current", "page"); });
        menuLoaded = true;
      }).catch(() => { menuP = null; });
    }
    return menuP;
  };
  if (menu && menu.showModal) {
    $$("[data-menu]").forEach((b) => {
      b.addEventListener("pointerenter", loadMenu, { once: true });
      b.addEventListener("focus", loadMenu, { once: true });
      b.addEventListener("click", () => { loadMenu(); menu.showModal(); document.body.classList.add("menu-open"); });
    });
    if ("requestIdleCallback" in window) requestIdleCallback(() => loadMenu(), { timeout: 2500 });
    menu.addEventListener("close", () => document.body.classList.remove("menu-open"));
    menu.addEventListener("click", (e) => { if (e.target === menu || e.target.closest("[data-menu-close]")) menu.close(); else if (e.target.closest("a[href^='#']")) menu.close(); });
    $$("a", menu).forEach((a) => { if (a.pathname === location.pathname && !a.hash) a.setAttribute("aria-current", "page"); });
  } else $$("[data-menu]").forEach((b) => b.addEventListener("click", () => { location.href = "/prayers/"; }));
  // a long introduction on a phone: the rest of it opens in place
  $$("[data-lede]").forEach((b) => b.addEventListener("click", () => { b.closest("p").classList.add("open"); b.remove(); }));
  // the tabs of a family: the current one is brought into view when the row is wider than the screen
  { const on = $(".fam [aria-current]"); if (on) { const row = on.parentNode; if (on.offsetLeft + on.offsetWidth > row.clientWidth - 24) row.scrollLeft = on.offsetLeft - 48; } }
  // suggestions under every search box but the one on /search/, which has its own results (assets/find.js, loaded on first use)
  let findP = null;
  const src = (f) => new Promise((ok, no) => { const x = document.createElement("script"); x.async = false; /* run in this order: the synonyms are folded with SearchKey */ x.src = `/assets/${f}?${($("script[src*='/assets/app.js']")?.src.split("?")[1] || "")}`; x.onload = ok; x.onerror = no; document.head.appendChild(x); });
  document.addEventListener("focusin", (e) => {
    const i = e.target; if (!i.matches || !i.matches('form.search input[name="q"]') || i.closest("[data-search-form]") || i.dataset.find) return;
    i.dataset.find = "1";
    findP = findP || Promise.all([window.SearchKey ? 0 : src("search-key.js"), window.SearchSynonyms ? 0 : src("search-synonyms.js"), src("find.js")]);
    findP.then(() => window.Find.attach(i)).catch(() => { delete i.dataset.find; findP = null; });
  });
  // scrolled header depth (passive, zero layout thrash)
  let wasScrolled = false;
  const onScroll = () => { const sc = scrollY > 24; if (sc !== wasScrolled) { wasScrolled = sc; root.classList.toggle("scrolled", sc); } };
  onScroll(); addEventListener("scroll", onScroll, { passive: true });
  // Gita: Tilak's Hindi under each verse. In Hindi it is there unless switched off ("ghi" = 0); in English the English meaning
  // is there and the Hindi comes with it only when asked for ("ghi" = 1)
  const ghi = () => {
    const v = store.get("ghi", ""), on = lang() === "hi" ? v !== "0" : v === "1";
    root.classList.toggle("noghi", !on); root.classList.toggle("ghi", on); $$("[data-ghi]").forEach((c) => { c.checked = on; });
  };
  ghi(); document.addEventListener("langchange", ghi);
  $$("[data-ghi]").forEach((c) => c.addEventListener("change", () => { store.set("ghi", c.checked ? "1" : "0"); ghi(); }));
  $$("[data-roman]").forEach((c) => {
    c.checked = !root.classList.contains("noroman");
    c.addEventListener("change", () => {
      root.classList.toggle("noroman", !c.checked); store.set("roman", c.checked ? "1" : "0");
      $$("[data-roman]").forEach((o) => { o.checked = c.checked; });
    });
  });

  /* ---------- favourites & paath counts ---------- */
  const favs = new Set(store.json("favs", []));
  const paath = store.json("paath", {});
  function paintFav(b) {
    const on = favs.has(b.dataset.fav);
    b.setAttribute("aria-pressed", String(on));
    const ico = b.querySelector("svg");   // card buttons carry an icon before the label
    b.innerHTML = (ico ? ico.outerHTML : "") + (on ? Lh("Saved", "सहेजा गया") : Lh("Save", "सहेजें"));
  }
  /* A note about supporting the site, shown under the reading once the visitor has marked ten readings in this browser
     (the count never leaves the browser). "Not now" hides it for six months, "I have contributed" (or a tap on a UPI
     button on /support/) for a year. Never on arrival, never beside the text itself. */
  function supportNote() {
    const total = Object.values(paath).reduce((a, n) => a + (+n || 0), 0);
    if (total < 10 || +store.get("askHide", 0) > Date.now() || $(".ask")) return;
    const end = $(".r-end"); if (!end) return;
    const box = document.createElement("aside"); box.className = "ask"; box.setAttribute("aria-label", T("Support this site", "इस साइट को सहयोग"));
    box.innerHTML = `<p>${Lh(`You have marked ${total} readings here. The site has no ads and no paywall. If it has been useful to you, you can help with its costs or with checking the texts.`, `आपने यहाँ ${devNum(total)} पाठ पूरे किए हैं। इस साइट पर न विज्ञापन है, न कोई शुल्क। यदि यह आपके काम आई है, तो आप इसके खर्च में या पाठों की जाँच में सहयोग दे सकते हैं।`)}</p>
      <div class="ask-acts"><a class="btn primary" href="/support/">${Lh("Ways to help", "सहयोग के तरीके")}</a><button type="button" class="btn ghost" data-ask="later">${Lh("Not now", "अभी नहीं")}</button><button type="button" class="btn ghost" data-ask="done">${Lh("I have contributed", "सहयोग दे दिया है")}</button></div>`;
    end.after(box);
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ask]"); if (!b) return;
      store.set("askHide", String(Date.now() + (b.dataset.ask === "done" ? 365 : 182) * 864e5)); box.remove();
      toast(b.dataset.ask === "done" ? T("Thank you", "धन्यवाद") : T("Hidden for six months", "छह महीने के लिए छिपाया गया"));
    });
  }
  // /support/: a tap on a UPI button says thank you and quietens the reading note for a year
  document.addEventListener("click", (e) => {
    const u = e.target.closest && e.target.closest("[data-upi]"); if (!u) return;
    store.set("askHide", String(Date.now() + 365 * 864e5));
    const t = $("[data-upi-thanks]"); if (t) t.hidden = false;
  });
  $$("[data-fav]").forEach(paintFav);
  // another tab or an account sync may have changed what is saved: read it again before changing it, and repaint
  const reload = () => { favs.clear(); store.json("favs", []).forEach((f) => favs.add(f)); Object.keys(paath).forEach((k) => delete paath[k]); Object.assign(paath, store.json("paath", {})); };
  document.addEventListener("synced", () => { reload(); $$("[data-fav]").forEach(paintFav); paintCounts(); });
  addEventListener("storage", (e) => { if (!e.key || SYNC_KEYS.includes(e.key)) document.dispatchEvent(new Event("synced")); });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-fav]"); if (!b) return;
    e.preventDefault();
    reload();
    const id = b.dataset.fav; b.getAttribute("aria-pressed") === "true" ? favs.delete(id) : favs.add(id);
    store.put("favs", [...favs]); $$(`[data-fav="${id}"]`).forEach(paintFav);
    toast(favs.has(id) ? T("Saved", "सहेजा गया") : T("Removed", "हटाया गया"));
  });
  function paintCounts() {
    $$("[data-count]").forEach((el) => { const n = paath[el.dataset.count]; el.innerHTML = n ? ` · ${Lh(`read ${n}×`, `${devNum(n)} बार पढ़ा`)}` : ""; });
  }
  paintCounts();

  /* ---------- search normalisation (shared) ---------- */
  function norm(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[‌‍]/g, "").replace(/ँ/g, "ं")
      .replace(/[।॥,.;:!?'"“”‘’()\[\]\-–—|\/]/g, " ")
      .replace(/x/g, "ks").replace(/w/g, "v").replace(/([a-z])\1+/g, "$1").replace(/h/g, "")
      .replace(/\s+/g, " ").trim();
  }
  const noA = (s) => s.replace(/a/g, "");

  /* ---------- listing filters ---------- */
  const list = $("[data-list]");
  if (list) {
    const cards = [...list.children];
    cards.forEach((c) => { c._n = norm(c.dataset.s || c.textContent); c._na = noA(c._n); });
    const state = { q: "", god: "all", tag: "all" };
    const input = $("[data-filter]");
    function apply() {
      const toks = norm(state.q).split(" ").filter(Boolean);
      let shown = 0;
      cards.forEach((c) => {
        let ok = (state.god === "all" || c.dataset.god === state.god) && (state.tag === "all" || (c.dataset.tags || "").split(" ").includes(state.tag));
        if (ok) for (const t of toks) if (!c._n.includes(t) && !(t.length > 3 && c._na.includes(noA(t)))) { ok = false; break; }
        c.hidden = !ok; if (ok && !c.hasAttribute("data-group-head")) shown++;
      });
      // a group heading stays while any entry under it is shown (pages/sources.mjs)
      list.querySelectorAll("[data-group-head]").forEach((h) => {
        let n = h.nextElementSibling, any = false;
        while (n && !n.hasAttribute("data-group-head")) { if (!n.hidden) { any = true; break; } n = n.nextElementSibling; }
        h.hidden = !any;
      });
      const cs = $("[data-count-shown]"); if (cs) cs.innerHTML = Lh(`${shown} shown`, `${devNum(shown)} दिखाए गए`);
      const em = $("[data-empty]"); if (em) em.hidden = shown > 0;
    }
    input && input.addEventListener("input", () => { state.q = input.value; apply(); });
    $$("[data-fgod]").forEach((b) => b.addEventListener("click", () => { state.god = b.dataset.fgod; $$("[data-fgod]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); apply(); }));
    $$("[data-ftag]").forEach((b) => b.addEventListener("click", () => { state.tag = b.dataset.ftag; $$("[data-ftag]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); apply(); }));
    apply();
  }
  $$("[data-filters-more]").forEach((b) => b.addEventListener("click", () => { b.closest(".filters").classList.add("open"); b.remove(); }));
  // deep link to a mantra card
  if (location.hash.length > 1) {
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el && el.classList.contains("card")) setTimeout(() => { el.scrollIntoView({ block: "center" }); el.classList.add("flash"); }, 60);
  }

  /* ---------- mantra card actions ---------- */
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const card = b.closest(".mcard"); if (!card) return;
    const id = card.dataset.id;
    if (b.dataset.act === "copy") {
      const txt = [card.querySelector("h3 .l-" + lang()).textContent, "", card.querySelector(".sa").innerText, "", card.querySelector(".meaning > .l-" + lang()).textContent, "", location.origin + "/mantra/" + id + "/"].join("\n");
      toast((await copyText(txt + "\n\nMantra Sangraha")) ? T("Copied", "कॉपी हुआ") : "…");
    } else if (b.dataset.act === "share") {
      share(card.querySelector("h3 .l-" + lang()).textContent, card.querySelector(".sa").innerText, location.origin + "/mantra/" + id + "/");
    }   // "japa" buttons are handled by assets/mala.js (window.Mala)
  });

  /* ---------- offline: keeping a text on purpose ----------
     The service worker caches the page and the files it uses (sw.js, "keep"), and localStorage `offline`
     holds the list shown on /saved/: [{u, en, hi, t}]. Only same-origin files are ever asked for. */
  const OFFLINE = "offline";
  const offlineList = () => store.json(OFFLINE, []);
  const offlineOk = () => !!navigator.serviceWorker && location.protocol.startsWith("http");
  function swAsk(msg) {
    return navigator.serviceWorker.ready.then((reg) => new Promise((resolve, reject) => {
      const sw = reg.active;
      if (!sw) return reject(new Error("no service worker"));
      const ch = new MessageChannel(), timer = setTimeout(() => reject(new Error("timeout")), 15000);
      ch.port1.onmessage = (e) => { clearTimeout(timer); resolve(e.data); };
      sw.postMessage(msg, [ch.port2]);
    }));
  }
  // the page itself, its stylesheet, its scripts and the fonts the stylesheet asks for
  function offlineUrls() {
    const set = new Set([location.pathname]);
    const add = (u) => { try { const x = new URL(u, location.href); if (x.origin === location.origin) set.add(x.pathname); } catch (e) {} };
    $$("script[src]").forEach((s) => add(s.src));
    $$('link[rel="stylesheet"]').forEach((l) => add(l.href));
    try { for (const sh of document.styleSheets) for (const r of sh.cssRules) { const src = r.style && r.style.getPropertyValue("src"); if (src) for (const m of src.matchAll(/url\(["']?([^"')]+)["']?\)/g)) add(m[1]); } } catch (e) { /* cross-origin sheet: skip */ }
    return [...set];
  }

  /* ---------- reader ---------- */
  const rw = $(".read-wrap");
  if (rw) {
    const id = rw.dataset.text;
    let scale = parseFloat(store.get("rscale", "1")) || 1;
    root.style.setProperty("--rscale", scale);
    // recent
    const rec = store.json("recent", []).filter((r) => r.u !== location.pathname);
    rec.unshift({ u: location.pathname, en: rw.dataset.titleEn, hi: rw.dataset.titleHi }); store.put("recent", rec.slice(0, 8));
    // progress
    const bar = $(".rprogress i");
    const onScroll = () => { const h = document.documentElement.scrollHeight - innerHeight; if (bar) bar.style.width = (h > 0 ? Math.min(100, (scrollY / h) * 100) : 100) + "%"; };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    // wake lock
    let lock = null, idle = 0;
    const wake = async () => { try { if ("wakeLock" in navigator && !lock && document.visibilityState === "visible") { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } } catch (e) {} };
    const awake = () => { if (document.visibilityState !== "visible") return; wake(); clearTimeout(idle); idle = setTimeout(() => { if (lock && !auto) { lock.release().catch(() => {}); lock = null; } }, 5 * 60000); };
    awake(); ["scroll", "touchstart", "keydown"].forEach((ev) => addEventListener(ev, awake, { passive: true })); document.addEventListener("visibilitychange", awake);
    // auto-scroll
    const SPEEDS = [0, 18, 32, 50]; let auto = 0, raf = 0, last = 0, carry = 0;
    const autoBtn = $('[data-r="auto"]');
    function setAuto(l) {
      // two labels: the short one is shown on a phone (style.css)
      const two = (full, short) => `<span class="rd-lg">${full}</span><span class="rd-sm">${short}</span>`, x = l ? ` ${l}×` : "";
      auto = l; autoBtn.innerHTML = Lh(two(`Auto-scroll${x}`, `Scroll${x}`), two(`स्वतः स्क्रॉल${devNum(x)}`, `स्क्रॉल${devNum(x)}`)); autoBtn.classList.toggle("on", !!l);
      cancelAnimationFrame(raf);
      if (!l) return;
      last = performance.now(); carry = 0;
      const step = (now) => {
        carry += (SPEEDS[auto] * scale * (now - last)) / 1000; last = now;
        if (carry >= 1) { const px = Math.floor(carry); scrollBy(0, px); carry -= px; }
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) { setAuto(0); return; }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }
    ["touchstart", "wheel"].forEach((ev) => addEventListener(ev, (e) => { if (auto && !(e.target.closest && e.target.closest(".rtools"))) setAuto(0); }, { passive: true }));
    // verse marking + resume
    const verses = $$(".verse", rw);
    const posKey = "pos:" + id;
    verses.forEach((v, i) => v.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      verses.forEach((x) => x.classList.remove("cur")); v.classList.add("cur"); store.set(posKey, String(i));
    }));
    // keyboard: focusing a verse's bookmark makes that verse current (share, Continue), without new tab stops
    verses.forEach((v, i) => { const m = v.querySelector(".vmark"); if (m) m.addEventListener("focus", () => { verses.forEach((x) => x.classList.remove("cur")); v.classList.add("cur"); store.set(posKey, String(i)); }); });
    { const ab = $("details.r-about", rw); if (ab && matchMedia("(max-width: 560px)").matches) ab.removeAttribute("open"); }
    // bookmark: one per text, set from the button under any verse
    const marks = () => store.json("bookmarks", {});
    const paintMarks = () => {
      const m = marks()[id], at = m ? m.n : -1;
      verses.forEach((v, i) => {
        const b = $(".vmark", v); if (!b) return; const on = i === at;
        b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
        const lab = on ? Lh("Bookmarked", "पुस्तक-चिह्न लगा है") : Lh("Bookmark here", "यहाँ चिह्न लगाएँ");
        b.setAttribute("aria-label", T(on ? "Bookmarked, press to remove" : "Bookmark here", on ? "पुस्तक-चिह्न लगा है, हटाने के लिए दबाएँ" : "यहाँ पुस्तक-चिह्न लगाएँ"));
        b.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 3h12v18l-6-4.2L6 21z" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span class="vm-t">${lab}</span>`;
      });
    };
    rw.addEventListener("click", (e) => {
      const b = e.target.closest(".vmark"); if (!b) return;
      const all = marks(), n = +b.dataset.mark;
      if (all[id] && all[id].n === n) { delete all[id]; toast(T("Bookmark removed", "पुस्तक-चिह्न हटाया")); }
      else { all[id] = { n, t: Date.now() }; toast(T("Bookmarked. Come back to it from the top of this page or from Saved.", "पुस्तक-चिह्न लगा। इसे इस पृष्ठ के ऊपर या “सहेजे गए” से खोलें।")); }
      store.put("bookmarks", all); paintMarks(); showResume();
    });
    document.addEventListener("langchange", paintMarks);
    paintMarks();
    // private verse notes: {textId: {verseIndex: {t, x}}}, kept in this browser and synced with the account when signed in
    const allNotes = () => store.json("notes", {});
    const myNotes = () => allNotes()[id] || {};
    const putNote = (i, text) => {
      const all = allNotes(), vs = all[id] || {}, old = vs[i], x = String(text || "").slice(0, 500).trim();
      if ((old ? old.x : "") === x) return false;
      if (x) vs[i] = { t: Date.now(), x }; else delete vs[i];
      if (Object.keys(vs).length) all[id] = vs; else delete all[id];
      store.put("notes", all); return true;
    };
    const noteTimers = new Map();
    const paintNotes = () => {
      const ns = myNotes();
      verses.forEach((v) => {
        const t = $(".vnote-t", v), ta = $(".vnote textarea", v), rm = $(".vnote-rm", v);
        if (!t || !ta) return;
        const n = ns[+t.dataset.note], on = !!(n && n.x);
        t.classList.toggle("on", on);
        t.setAttribute("aria-label", T(on ? "Note on this verse, press to open" : "Add a note to this verse", on ? "इस पद पर टिप्पणी है, खोलने के लिए दबाएँ" : "इस पद पर टिप्पणी जोड़ें"));
        const p = t.querySelector("path"); if (p) p.setAttribute("fill", on ? "currentColor" : "none");
        if (document.activeElement !== ta) ta.value = n ? n.x : "";
        if (rm) rm.disabled = !on;
      });
    };
    const savedFlash = (v) => {
      const st = $(".vnote-state", v); if (!st) return;
      st.innerHTML = Lh("Saved", "सहेजा गया");
      clearTimeout(st._t); st._t = setTimeout(() => { st.innerHTML = ""; }, 1800);
    };
    rw.addEventListener("click", (e) => {
      const t = e.target.closest(".vnote-t");
      if (t) {
        const v = t.closest(".verse"), open = t.getAttribute("aria-expanded") !== "true";
        t.setAttribute("aria-expanded", String(open));
        const box = v && v.querySelector(".vnote");
        if (box) { box.hidden = !open; const ta = box.querySelector("textarea"); if (ta) { if (open) ta.focus(); else ta.blur(); } }
        return;
      }
      const rm = e.target.closest(".vnote-rm");
      if (rm) {
        const v = rm.closest(".verse"), ta = $(".vnote textarea", v);
        clearTimeout(noteTimers.get(v));
        if (putNote(+v.querySelector(".vnote-t").dataset.note, "")) { if (ta) ta.value = ""; paintNotes(); }
      }
    });
    rw.addEventListener("input", (e) => {
      const ta = e.target.closest(".vnote textarea"); if (!ta) return;
      const v = ta.closest(".verse"); clearTimeout(noteTimers.get(v));
      noteTimers.set(v, setTimeout(() => { if (putNote(+v.querySelector(".vnote-t").dataset.note, ta.value)) { paintNotes(); savedFlash(v); } }, 500));
    });
    rw.addEventListener("focusout", (e) => {
      const ta = e.target.closest(".vnote textarea"); if (!ta) return;
      const v = ta.closest(".verse"); clearTimeout(noteTimers.get(v));
      if (putNote(+v.querySelector(".vnote-t").dataset.note, ta.value)) { paintNotes(); savedFlash(v); }
    });
    document.addEventListener("langchange", paintNotes);
    paintNotes();
    const saved = +store.get(posKey, "-1");
    const showResume = () => {
      const old = $(".resume"); if (old) old.remove();
      const m = marks()[id];
      if (m && verses[m.n] && !location.hash) {
        const b = document.createElement("button"); b.type = "button"; b.className = "resume";
        b.innerHTML = Lh(`Go to your bookmark, verse ${m.n + 1}`, `पुस्तक-चिह्न पर जाएँ, पद ${devNum(m.n + 1)}`);
        b.onclick = () => { verses[m.n].classList.add("cur"); verses[m.n].scrollIntoView({ block: "center", behavior: "smooth" }); };
        $("#rtools").after(b);
      } else if (saved > 2 && verses[saved] && !location.hash && verses.length < 20) {   // long texts: assets/reader.js
        const b = document.createElement("button"); b.type = "button"; b.className = "resume";
        b.innerHTML = Lh(`Continue from verse ${saved + 1}`, `पद ${devNum(saved + 1)} से आगे पढ़ें`);
        b.onclick = () => { verses[saved].classList.add("cur"); verses[saved].scrollIntoView({ block: "center", behavior: "smooth" }); b.remove(); };
        $("#rtools").after(b);
      }
    };
    showResume();
    // straight reading: the verses run on without meanings or roman lines; the choice is kept for the next visit
    const straightBtn = $('[data-r="straight"]');
    let straight = store.get("straight") === "1";
    const paintStraight = () => {
      root.classList.toggle("straight", straight);
      if (straightBtn) straightBtn.setAttribute("aria-pressed", String(straight));
    };
    paintStraight();
    // tools
    document.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-r]"); if (!b) return;
      const act = b.dataset.r;
      if (act === "bigger" || act === "smaller") {
        scale = Math.min(1.9, Math.max(0.8, +(scale + (act === "bigger" ? 0.1 : -0.1)).toFixed(2)));
        root.style.setProperty("--rscale", scale); store.set("rscale", scale);
      } else if (act === "auto") setAuto((auto + 1) % SPEEDS.length);
      else if (act === "straight") { straight = !straight; store.set("straight", straight ? "1" : "0"); paintStraight(); }
      else if (act === "copy") {
        const title = rw.dataset["title" + (lang() === "hi" ? "Hi" : "En")];
        const txt = title + "\n\n" + $$(".vx", rw).map((x) => x.innerText).join("\n\n") + "\n\nMantra Sangraha";
        toast((await copyText(txt)) ? T("Copied", "कॉपी हुआ") : "…");
      } else if (act === "share") {
        const cur = $(".verse.cur");
        share(rw.dataset["title" + (lang() === "hi" ? "Hi" : "En")], "", location.origin + location.pathname + (cur ? "#" + cur.id : ""));
      }
      else if (act === "print") window.print();
      else if (act === "done") {
        reload(); paath[id] = (paath[id] || 0) + 1; store.put("paath", paath); paintEnd(); setDayRead(id);
        const goal = +(store.json("goals", {})[id] || 0);
        toast(goal && paath[id] === goal ? T("Goal reached", "संकल्प पूरा हुआ") : T("Marked as read", "पाठ दर्ज हुआ"));
        supportNote();
        if (navigator.vibrate) navigator.vibrate([40, 40, 120]);
      }
    });
    // on a phone the row holds only what is used most; the size and the scroll sit behind More and press the same buttons
    $$("[data-rd-do]").forEach((b) => b.addEventListener("click", () => { $(`#rtools [data-r="${b.dataset.rdDo}"]`).click(); if (b.dataset.rdDo === "auto") { const m = $("[data-rd-more]"); if (m && m.getAttribute("aria-expanded") === "true") m.click(); } }));
    // Listen: the recording opens above the text and plays, so the words can be followed
    const listen = $('[data-r="listen"]'), rec1 = $("section.yt", rw) || $(".glisten", rw);
    if (listen && rec1) listen.addEventListener("click", () => {
      const was = rec1.hidden; $$("section.yt, .glisten", rw).forEach((x) => { x.hidden = !was; });
      listen.setAttribute("aria-expanded", String(was));
      if (was) { const p = $("[data-gaudio-open], [data-yt-play]", rec1); if (p) p.click(); rec1.scrollIntoView({ block: "nearest" }); }
      else { const f = $("iframe", rec1), slot = $("[data-yt-slot]", rec1); if (f && slot) slot.innerHTML = slotHTML; }
    });
    const slotHTML = rec1 && $("[data-yt-slot]", rec1) ? $("[data-yt-slot]", rec1).innerHTML : "";
    // what comes next (the card under the reading, written at build time): the rest of today's paath first, when this text is part of it
    const nx = $("[data-nextup]", rw);
    if (nx) {
      const seq = (JSON.parse(nx.dataset.week || "[]")[new Date().getDay()] || []), t = (x) => Lh(esc(x[1]), esc(x[2]));
      if (seq.some((x) => x[0] === id)) {
        const go = seq.find((x) => x[0] !== id && !dayRead().includes(x[0]));
        nx.innerHTML = go ? `<p>${Lh("Next in today’s paath", "आज के पाठ में आगे")}</p><a class="btn primary" href="/read/${go[0]}/" data-next-read>${t(go)}</a>` : `<p>${Lh("Today’s paath ends here.", "आज का पाठ यहाँ पूरा होता है।")}</p><a class="btn primary" href="/" data-next-read>${Lh("Back to Today", "आज पर लौटें")}</a>`;
      }
      nx.addEventListener("click", (e) => { if (e.target.closest("[data-next-read]")) setDayRead(id); });
    }
    const paintTips = () => $$(".rt-ico[data-r]").forEach((b) => { const s = b.querySelector(".vh .l-" + lang()); if (s) b.title = s.textContent; });
    paintTips(); document.addEventListener("langchange", paintTips);
    // keep offline: the service worker caches this page and its files; a second press removes it
    const keepBtn = $("[data-keep]");
    if (keepBtn) {
      if (!offlineOk()) {
        keepBtn.disabled = true;
        keepBtn.setAttribute("aria-disabled", "true");
        keepBtn.setAttribute("aria-pressed", "false");
        const msg = T("Offline copy not available in this browser", "इस ब्राउज़र में ऑफ़लाइन प्रति सम्भव नहीं");
        keepBtn.setAttribute("aria-label", msg);
        keepBtn.title = msg;
        if (!keepBtn.classList.contains("rt-ico")) keepBtn.innerHTML = Lh("Offline copy not available in this browser", "इस ब्राउज़र में ऑफ़लाइन प्रति सम्भव नहीं");
      } else {
        const paintKeep = () => {
          const on = offlineList().some((x) => x.u === location.pathname);
          keepBtn.setAttribute("aria-pressed", String(on));
          const lbl = on ? T("Kept offline, press to remove", "ऑफ़लाइन रखा है, हटाने के लिए दबाएँ") : T("Keep offline", "ऑफ़लाइन रखें");
          if (keepBtn.classList.contains("rt-ico")) {
            keepBtn.setAttribute("aria-label", lbl);
            keepBtn.title = on ? T("Kept offline", "ऑफ़लाइन रखा") : T("Keep offline", "ऑफ़लाइन रखें");
            const sr = keepBtn.querySelector(".vh");
            if (sr) sr.innerHTML = on ? Lh("Kept offline", "ऑफ़लाइन रखा") : Lh("Keep offline", "ऑफ़लाइन रखें");
          } else {
            // the accessible name must start with the visible words (axe), so only the kept state adds to them
            if (on) keepBtn.setAttribute("aria-label", lbl);
            else keepBtn.removeAttribute("aria-label");
            keepBtn.innerHTML = on ? Lh("Kept offline", "ऑफ़लाइन रखा") : Lh("Keep offline", "ऑफ़लाइन रखें");
          }
        };
        paintKeep();
        document.addEventListener("langchange", paintKeep);
        keepBtn.addEventListener("click", async () => {
          keepBtn.disabled = true;
          const list = offlineList(), at = list.findIndex((x) => x.u === location.pathname);
          try {
            if (at >= 0) {
              await swAsk({ type: "drop", urls: [location.pathname] });
              list.splice(at, 1); store.put(OFFLINE, list);
              toast(T("Removed from the offline list", "ऑफ़लाइन सूची से हटाया"));
            } else {
              const res = await swAsk({ type: "keep", urls: offlineUrls() });
              if (!res || !res.ok) throw new Error("not kept");
              list.unshift({ u: location.pathname, en: rw.dataset.titleEn || document.title, hi: rw.dataset.titleHi || document.title, t: Date.now() });
              store.put(OFFLINE, list);
              toast(T("Kept for reading offline", "ऑफ़लाइन पढ़ने के लिए रखा"));
            }
          } catch (e) {
            toast(T("Could not keep it offline. Check the connection and try again.", "ऑफ़लाइन नहीं रखा जा सका। इंटरनेट जाँचकर फिर आज़माएँ।"));
          }
          keepBtn.disabled = false; paintKeep();
        });
      }
    }
    /* Paath mode: one stanza at a time in large type, full screen; tap, swipe, arrow keys or Space to turn.
       At the end it offers to add one to the paath count; Esc or Close returns to the same verse on the page. */
    const pmBtn = $('[data-r="paath"]');
    let pm = null;
    function paathMode(start) {
      if (!verses.length) return;
      const dlg = document.createElement("dialog"); dlg.className = "paath"; dlg.setAttribute("aria-label", T("Paath mode", "पाठ मोड"));
      dlg.innerHTML = `<div class="pm"><div class="pm-bar" aria-hidden="true"><i></i></div>
        <div class="pm-top"><span class="pm-title">${Lh(esc(rw.dataset.titleEn), esc(rw.dataset.titleHi))}</span><span><button type="button" class="tbtn" data-r="smaller" aria-label="${T("Smaller text", "छोटे अक्षर")}">${Lh("A−", "अ−")}</button><button type="button" class="tbtn" data-r="bigger" aria-label="${T("Larger text", "बड़े अक्षर")}">${Lh("A+", "अ+")}</button><button type="button" class="x" data-pm-close aria-label="${T("Close", "बन्द करें")}">×</button></span></div>
        <div class="pm-stage" tabindex="-1" aria-live="polite"></div>
        <div class="pm-foot"><button type="button" class="btn" data-pm-prev>${Lh("Previous", "पिछला")}</button><span class="pm-n"></span><button type="button" class="btn primary" data-pm-next>${Lh("Next", "अगला")}</button></div></div>`;
      document.body.appendChild(dlg);
      const stage = $(".pm-stage", dlg), n = verses.length;
      pm = { dlg, i: Math.max(0, Math.min(n - 1, start)) };
      const show = () => {
        const i = pm.i;
        queueMicrotask(() => document.dispatchEvent(new CustomEvent("paathstep", { detail: { i, n } })));
        $(".pm-bar i", dlg).style.width = (i >= n ? 100 : ((i + 1) / n) * 100) + "%";
        $("[data-pm-prev]", dlg).disabled = i === 0;
        $("[data-pm-next]", dlg).hidden = i >= n;
        if (i >= n) {
          const c = paath[id] || 0;
          stage.innerHTML = `<div class="pm-end"><div class="orn" aria-hidden="true">${$(".foot .orn") ? $(".foot .orn").innerHTML : ""}</div><h2>${Lh("Paath complete", "पाठ पूर्ण हुआ")}</h2>
            <p data-pm-c>${c ? Lh(`Read ${c} time${c > 1 ? "s" : ""} so far`, `अब तक ${devNum(c)} बार पढ़ा`) : Lh("Not counted yet", "अभी गिना नहीं गया")}</p>
            <div class="pm-acts"><button type="button" class="btn primary" data-pm-count>${Lh("Add one to my paath count", "पाठ-गिनती में एक जोड़ें")}</button><button type="button" class="btn" data-pm-close>${Lh("Close", "बन्द करें")}</button></div></div>`;
          $(".pm-n", dlg).innerHTML = "";
          $("[data-pm-count]", dlg).focus();
          return;
        }
        stage.innerHTML = `<div class="pm-v">${[...verses[i].children].filter((c) => !c.matches(".vmark, .vacts, .vnote, .gv-with")).map((c) => c.outerHTML.replace(/ id="[^"]*"/g, "")).join("")}</div>`;
        stage.scrollTop = 0;
        $(".pm-n", dlg).innerHTML = Lh(`${i + 1} / ${n}`, `${devNum(i + 1)} / ${devNum(n)}`);
      };
      const go = (d) => { const j = Math.max(0, Math.min(n, pm.i + d)); if (j !== pm.i) { pm.i = j; show(); } };
      dlg.addEventListener("click", (e) => {
        if (e.target.closest("[data-pm-close]")) return dlg.close();
        if (e.target.closest("[data-pm-prev]")) return go(-1);
        if (e.target.closest("[data-pm-next]")) return go(1);
        const cnt = e.target.closest("[data-pm-count]");
        if (cnt) {
          reload(); paath[id] = (paath[id] || 0) + 1; store.put("paath", paath); paintEnd(); paintCounts(); setDayRead(id); supportNote();
          cnt.disabled = true; cnt.innerHTML = Lh("Added", "जोड़ दिया"); $("[data-pm-c]", dlg).innerHTML = Lh(`Read ${paath[id]} time${paath[id] > 1 ? "s" : ""}`, `${devNum(paath[id])} बार पढ़ा`);
          if (navigator.vibrate) navigator.vibrate([40, 40, 120]);
          return;
        }
        if (e.target.closest("a, button, .pm-top, .pm-foot") || pm.i >= n) return;
        if (e.target.closest(".pm-stage")) { const r = stage.getBoundingClientRect(); go(e.clientX < r.left + r.width * 0.3 ? -1 : 1); }
      });
      dlg.addEventListener("keydown", (e) => {
        const t = e.target, onBtn = t && (t.tagName === "BUTTON" || t.tagName === "A");
        if ((e.key === " " || e.key === "Enter") && onBtn) return;
        if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key) && !(e.key === " " && e.shiftKey)) { e.preventDefault(); go(1); }
        else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey)) { e.preventDefault(); go(-1); }
        else if (e.key === "Home") { e.preventDefault(); pm.i = 0; show(); }
        else if (e.key === "End") { e.preventDefault(); pm.i = n - 1; show(); }
      });
      let tx = null, ty = 0;
      stage.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
      stage.addEventListener("touchend", (e) => {
        if (tx === null) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { e.preventDefault(); go(dx < 0 ? 1 : -1); }
      });
      dlg.addEventListener("close", () => {
        const back = Math.min(pm.i, n - 1); pm = null; dlg.remove(); document.body.classList.remove("menu-open");
        verses.forEach((x) => x.classList.remove("cur")); verses[back].classList.add("cur"); store.set(posKey, String(back));
        verses[back].scrollIntoView({ block: "center" }); if (pmBtn) pmBtn.focus({ preventScroll: true });
      });
      dlg.showModal(); document.body.classList.add("menu-open"); show(); stage.focus(); wake();
      if (auto) setAuto(0);
    }
    if (pmBtn) pmBtn.addEventListener("click", () => {
      // start from the verse the reader is on: the marked verse, else the first verse in view
      let at = verses.findIndex((v) => v.classList.contains("cur"));
      if (at < 0) at = verses.findIndex((v) => v.getBoundingClientRect().bottom > innerHeight * 0.25);
      paathMode(Math.max(0, at));
    });
    const goalSel = $("[data-r-goal]");
    function paintEnd() {
      const n = paath[id] || 0, goal = +(store.json("goals", {})[id] || 0);
      $("[data-r-count]").innerHTML = n === 0 ? Lh("Not read yet", "अभी नहीं पढ़ा") : Lh(`Read ${n} time${n > 1 ? "s" : ""}`, `${devNum(n)} बार पढ़ा`);
      const ring = $("[data-r-ring]"), C = 2 * Math.PI * 18;
      ring.style.strokeDasharray = C; ring.style.strokeDashoffset = C * (1 - (goal ? Math.min(1, n / goal) : 0));
      ring.closest("svg").style.visibility = goal ? "visible" : "hidden";
      $("[data-r-goaltext]").innerHTML = goal ? (n >= goal ? Lh("Goal reached", "संकल्प पूरा हुआ") : Lh(`${n} of ${goal}`, `${devNum(goal)} में से ${devNum(n)}`)) : "";
      goalSel.value = String(goal);
    }
    goalSel.addEventListener("change", () => { const g = store.json("goals", {}); g[id] = +goalSel.value; store.put("goals", g); paintEnd(); });
    paintEnd();
    document.addEventListener("synced", () => { paintEnd(); paintMarks(); paintNotes(); });
  }

  /* ---------- the sky of the moment (same thresholds as INIT in build.mjs) ---------- */
  // html[data-sky] = dawn | day | dusk | night, from the sunrise and sunset cached in localStorage "sun" (written where the
  // panchang engine runs), shifted to today; with nothing cached, from the clock. Re-checked every minute; a change cross-fades once.
  const MIN = 60000, DAYMS = 864e5;
  const forcedSky = (location.search.match(/[?&]sky=(dawn|day|dusk|night)\b/) || [])[1];
  function sunToday(now = Date.now()) {
    const c = store.json("sun", null);
    // the cache is a snapshot of one day's sunrise and sunset: past two days it is out of season, so fall back to the clock
    if (c && c.sr && c.ss && (!c.t || now - c.t < 2 * DAYMS)) { const j = Math.round((now - (c.sr + c.ss) / 2) / DAYMS); return { sr: c.sr + j * DAYMS, ss: c.ss + j * DAYMS, br: c.br ? c.br.map((x) => x + j * DAYMS) : null, real: true }; }
    const z = new Date(now); return { sr: z.setHours(6, 30, 0, 0), ss: z.setHours(18, 0, 0, 0), br: null, real: false };
  }
  const skyPhase = (n, sr, ss) => (n < sr - 96 * MIN ? "night" : n < sr + 20 * MIN ? "dawn" : n < ss - 30 * MIN ? "day" : n < ss + 45 * MIN ? "dusk" : "night");
  function setSky(k) {
    const old = root.getAttribute("data-sky");
    if (!k || old === k) return;
    const fade = old && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ghosts = fade ? $$(".sky-bg").map((b) => { const g = b.cloneNode(false); g.classList.add("sky-ghost"); g.setAttribute("data-sky", old); b.after(g); return g; }) : [];
    root.setAttribute("data-sky", k);
    if (ghosts.length) { requestAnimationFrame(() => requestAnimationFrame(() => ghosts.forEach((g) => g.classList.add("out")))); setTimeout(() => ghosts.forEach((g) => g.remove()), 1800); }
    document.dispatchEvent(new Event("skychange"));
  }
  function skyNow() { if (forcedSky) return; const s = sunToday(); setSky(skyPhase(Date.now(), s.sr, s.ss)); }
  const sky = {
    phase: skyPhase, sun: sunToday,
    // called with today's sunrise and sunset (ms) at the visitor's place; br = [start, end] of Brahma muhurta if known
    update(sr, ss, br) { if (sr && ss) store.set("sun", JSON.stringify({ sr, ss, br: br || null, t: Date.now() })); skyNow(); document.dispatchEvent(new Event("suntimes")); }
  };
  skyNow(); setInterval(skyNow, MIN);

  /* ---------- home: the kaal-chakra behind the masthead (decorative), inserted after first paint ---------- */
  const chakraBox = $("[data-chakra]");
  if (chakraBox) {
    const v = ($("script[src*='/assets/app.js']")?.src.split("?")[1] || "");
    const put = () => fetch("/assets/chakra.svg" + (v ? "?" + v : "")).then((r) => (r.ok ? r.text() : "")).then((t) => { if (t.startsWith("<svg")) chakraBox.innerHTML = t; }).catch(() => {});
    if ("requestIdleCallback" in window) requestIdleCallback(put, { timeout: 1500 }); else setTimeout(put, 300);
  }

  /* ---------- home: Today (data loaded from /assets/home-data.json to keep / under 14 KB gz) ---------- */
  let homeData = null, homeDataP = null;
  function initHome(pd) {
    if (!pd || !pd.day || !$("#now")) return;
    const H12 = (ms) => { const d = new Date(ms), h = d.getHours(), m = String(d.getMinutes()).padStart(2, "0"); return Lh(`${h % 12 || 12}:${m} ${h < 12 ? "am" : "pm"}`, `${devNum(String(h).padStart(2, "0"))}:${devNum(m)}`); };
    // the part of the day, from sunrise and sunset: Brahma muhurta, the two sandhyas, the three parts of daytime, night
    function dayPart(n, s) {
      const D = s.ss - s.sr, br = s.br || [s.sr - 96 * MIN, s.sr - 48 * MIN];
      if (n >= br[0] && n < br[1]) return ["brahma", "Brahma muhurta", "ब्रह्म मुहूर्त"];
      if (n >= br[1] && n < s.sr + 24 * MIN) return ["dawn", "Dawn (pratah sandhya)", "प्रातः सन्ध्या"];
      if (n >= s.sr + 24 * MIN && n < s.sr + D / 3) return ["morning", "Morning", "पूर्वाह्न"];
      if (n >= s.sr + D / 3 && n < s.sr + (2 * D) / 3) return ["midday", "Midday", "मध्याह्न"];
      if (n >= s.sr + (2 * D) / 3 && n < s.ss - 24 * MIN) return ["afternoon", "Afternoon", "अपराह्न"];
      if (n >= s.ss - 24 * MIN && n < s.ss + 48 * MIN) return ["dusk", "Dusk (sayam sandhya)", "सायं सन्ध्या"];
      return ["night", "Night", "रात्रि"];
    }
    // which of the day's shlokas (puja vidhi, "Shlokas through the day") belongs to this moment
    function slotFor(part) {
      const D = pd.day, by = (id) => D.find((x) => x.id === id), h = new Date().getHours();
      if (part === "brahma" || part === "dawn") return by("wake") || D[0];
      if (part === "dusk") return by("lamp") || D[D.length - 1];
      let cur = D[0]; for (const x of D) if (h >= x.from) cur = x;
      return h < 3 ? D[D.length - 1] : cur;
    }
    function renderNow() {
      const now = Date.now(), s = sunToday(now), part = dayPart(now, s), slot = slotFor(part[0]);
      const keep = slot.link && slot.link.id && (slot.link.type === "mantra" || slot.link.type === "text")
        ? `<button type="button" class="now-keep" data-sadhana-add='${JSON.stringify({ kind: slot.link.type, id: slot.link.id })}'></button>` : "";
      $("#now").innerHTML = `<div class="now-when"><p class="eyebrow">${Lh("Now", "अभी")}</p><h2>${Lh(part[1], part[2])}</h2><p class="when">${H12(now)}${s.real ? "" : ` · ${Lh("approximate", "अनुमानित")}`}</p></div>
        <div class="now-what"><h3>${Lh(esc(slot.en), esc(slot.hi))}</h3><p>${Lh(esc(slot.dEn), esc(slot.dHi))}</p>${slot.sa ? `<p class="sa" lang="sa">${nl(slot.sa)}</p><p class="rom">${nl(slot.rom)}</p>` : ""}
        ${keep}<a class="linkbtn" href="/puja-vidhi/#day">${Lh("Shlokas through the day", "दिन भर के श्लोक")}</a></div>`;
      if (window.Sadhana && Sadhana.paint) Sadhana.paint();
    }
    // the sun on its arc across the masthead, from sunrise (left) to sunset (right)
    function placeSun() {
      const el = $("[data-sky-body]"); if (!el) return;
      const now = Date.now(), s = sunToday(now), t = (now - s.sr) / (s.ss - s.sr);
      if (t < 0 || t > 1) { if (!el.classList.contains("moon")) el.hidden = true; return; }
      el.className = "sky-body sun"; el.hidden = false; el.innerHTML = "";
      el.style.left = (50 - 50 * Math.cos(Math.PI * t)).toFixed(2) + "%"; el.style.top = ((300 - 288 * Math.sin(Math.PI * t)) / 3).toFixed(2) + "%";
    }
    function renderHome() {
      const d = new Date(), start = new Date(d.getFullYear(), 0, 0), doy = Math.floor((d - start) / DAYMS), v = pd.votd[doy % pd.votd.length];
      $("#votd").innerHTML = `<p class="eyebrow">${Lh("Gita, verse of the day", "गीता, आज का श्लोक")} · <a href="/gita/${v.c}/#v${v.n}">${Lh(`${v.c}.${v.n}`, `${devNum(v.c)}.${devNum(v.n)}`)}</a></p>
        <p class="sa" lang="sa">${nl(v.sa)}</p><p class="rom">${nl(v.rom)}</p><p class="vmeaning">${Lh(esc(v.en), esc(v.hi))}</p>`;
      renderNow(); placeSun();
    }
    renderHome();
    document.addEventListener("suntimes", () => { renderNow(); placeSun(); });
    document.addEventListener("skychange", () => { renderNow(); placeSun(); });
    setInterval(() => { renderNow(); placeSun(); }, 5 * MIN);
  }
  if (document.body.classList.contains("home") && $("#now")) {
    const v = ($("script[src*='/assets/app.js']")?.src.split("?")[1] || "");
    homeDataP = fetch("/assets/home-data.json" + (v ? "?" + v : "")).then((r) => r.json()).then((d) => {
      homeData = d;
      if (window.MS) window.MS.homeData = d;
      initHome(d);
      return d;
    }).catch(() => null);
  }

  /* ---------- the day's paath on Today: what of it was read today, and the way to the next part ---------- */
  function paintBegin() {
    const c = $(".begin:not([hidden])"); if (!c) return;
    const seq = c.dataset.seq.split(","), got = dayRead(), next = seq.find((id) => !got.includes(id)), go = $("[data-begin]", c);
    seq.forEach((id) => { const li = $(`[data-seq-i="${id}"]`, c); if (li) li.classList.toggle("is-read", got.includes(id)); });
    if (!next) { c.classList.add("is-done"); go.innerHTML = Lh("Read again", "फिर से पढ़ें"); go.href = "/read/" + seq[0] + "/"; }
    else if (got.some((id) => seq.includes(id))) { go.innerHTML = Lh("Continue", "आगे पढ़ें"); go.href = "/read/" + next + "/"; }
  }
  // on a festival its own texts take the weekday's place (called by panchang-ui.js, which knows the day): f = {id, en, hi, god, r}
  function festPaath(f) {
    const c = $(".begin:not([hidden])"); if (!c || !f || !f.r || c.dataset.fest === f.id) return;
    const min = f.r.reduce((n, x) => n + x[3], 0), pic = $(`.hgods a[href="/gods/${f.god}/"] .gimg`), box = $(".begin-pic", c);
    c.dataset.fest = f.id; c.dataset.seq = f.r.map((x) => x[0]).join(","); c.classList.remove("is-done");
    $("h2", c).innerHTML = Lh(esc(f.en), esc(f.hi));
    $("ul", c).innerHTML = f.r.map((x) => `<li data-seq-i="${esc(x[0])}"><a href="/read/${esc(x[0])}/">${Lh(esc(x[1]), esc(x[2]))}</a></li>`).join("");
    if (pic) { box.innerHTML = pic.outerHTML; box.href = `/gods/${f.god}/`; }
    const go = $("[data-begin]", c); go.href = `/read/${f.r[0][0]}/`; go.innerHTML = Lh(`Begin <small>${min} min</small>`, `आरम्भ करें <small>${devNum(min)} मिनट</small>`);
    paintBegin();
  }
  paintBegin();
  addEventListener("pageshow", (e) => { if (e.persisted) paintBegin(); });

  /* ---------- search page ---------- */
  const KIND = { mantra: ["Mantra", "मन्त्र"], chalisa: ["Chalisa", "चालीसा"], aarti: ["Aarti", "आरती"], stotra: ["Stotra", "स्तोत्र"], stuti: ["Stuti", "स्तुति"], paath: ["Paath", "पाठ"], veda: ["Veda", "वेद"], bhajan: ["Bhajan", "भजन"], gita: ["Gita", "गीता"], god: ["Deity", "देवता"], festival: ["Festival", "पर्व"], tool: ["Tool", "साधन"], page: ["Page", "पृष्ठ"], vrat: ["Vrat", "व्रत"], tirtha: ["Tirtha", "तीर्थ"], character: ["Character", "पात्र"] };
  const kindL = (k) => { const x = KIND[k] || ["Page", "पृष्ठ"]; return Lh(x[0], x[1]); };
  let indexP = null;
  // The /search/ ranking uses SearchKey (assets/search-key.js, loaded on that page only). Rows keep their title keys
  // (computed once) and their text keys (computed the first time the text is there, so never folded twice). /saved/ shares
  // loadIndex() but reads only u/en/hi/kind, so it does not need the key and does not load it.
  const loadIndex = () => indexP || (indexP = fetch("/assets/search.json").then((r) => r.json()));
  // the full text (x) of every entry is a second, heavier file: search runs on titles first and is re-run when it arrives
  let textP = null, textRows = null;
  const loadText = () => textP || (textP = fetch("/assets/search-text.json").then((r) => r.json()).then((xs) => (textRows = xs)).catch(() => null));
  const mergeText = (rows) => {
    if (!textRows || textRows.length !== rows.length) return false;
    rows.forEach((r, i) => { if (r.x == null) { r.x = textRows[i]; r._xk = null; } });
    return true;
  };
  let versesP = null, verseMeta = null;
  // A verse record is {k:"2.47", c:2, n:47, u:"/gita/2/#v47", sa, rom, m?} plus the shared meta
  // {id:"gita", part, sa, hi}. Its key covers the Sanskrit, the roman line, the verse key and the
  // English meaning of a famous verse; the citation is the row's label, the chapter name and the parva.
  const loadVerses = () => versesP || (versesP = fetch("/assets/gita-verses.json").then((r) => r.json()).then((d) => { verseMeta = d.meta; d.v.forEach((v) => { v._k = SearchKey.keys(v.sa + " " + v.rom + " " + v.k + " " + (v.m || "") + " " + (v.f || "")); }); return d.v; }));
  const sform = $("[data-search-form]");
  if (sform) {
    loadIndex(); // start fetching the small metadata index while the visitor reads or types
    const input = sform.querySelector("input"), out = $("[data-results]"), status = $("[data-search-status]"), chipsBox = $("[data-skind]");
    input.value = new URLSearchParams(location.search).get("q") || "";
    sform.addEventListener("submit", (e) => e.preventDefault());
    let timer, seq = 0, kindSel = "all", lastQ = null;
    const gitaMeta = (() => { try { return JSON.parse(out.dataset.gitaMeta || "[]"); } catch (e) { return []; } })();
    if (chipsBox) chipsBox.addEventListener("click", (e) => { const c = e.target.closest("[data-skind]"); if (!c) return; kindSel = c.dataset.skind; run(); });
    // The ranking (word weights, other names of a deity or text, filler words) is SearchSynonyms.score
    // (assets/search-synonyms.js), which tools/search-eval.mjs runs too.
    // a chapter.verse reference ("2.47") searches the verses even though both tokens are short
    const qIsRef = (q) => /^\d{1,2}\.\d{1,3}$/.test(q.trim());
    const run = async () => {
      const q = input.value.trim();
      if (q !== lastQ) { kindSel = "all"; lastQ = q; }
      try { history.replaceState(null, "", q ? "?q=" + encodeURIComponent(q) : location.pathname); } catch (e) {}
      if (!q) { out.innerHTML = ""; status.innerHTML = ""; return; }
      const my = ++seq;
      status.innerHTML = Lh("Searching…", "खोज रहे हैं…");
      const rows = await loadIndex();
      if (my !== seq) return;
      mergeText(rows);
      // one key per query token; a row's score and whether it matches at all come from SearchSynonyms.score. A Gita verse
      // is scored on its own text (the verse is the record's title) and ranked together with the rows, so an exact verse
      // can come first; on a tie a row comes first.
      const query = SearchSynonyms.query(SearchKey.tokens(q)), hits = [];
      for (const r of rows) {
        if (r._tk == null) r._tk = SearchKey.keys(r.en + " " + r.hi);
        const xk = r.x == null ? null : (r._xk || (r._xk = SearchKey.keys(r.x)));
        const sc = SearchSynonyms.score(query, r._tk, xk, r.k);
        if (sc >= 0) hits.push({ s: sc + (r.k === "god" ? 2 : 0), r });
      }
      // single verses of the Gita (loaded once, when a search is first typed)
      if (qIsRef(q) || query.must.some((t) => t.raw.length >= 3)) {
        try {
          for (const v of await loadVerses()) {
            const sc = SearchSynonyms.score(query, v._k);
            if (sc >= 0) hits.push({ s: sc, v });
          }
        } catch (e) {}
      }
      if (my !== seq) return;
      hits.sort((a, b) => b.s - a.s || (a.v ? 1 : 0) - (b.v ? 1 : 0));
      const total = hits.length;
      status.innerHTML = Lh(`${total} ${total === 1 ? "result" : "results"}`, `${devNum(total)} परिणाम`);
      // one chip per kind of result, so a broad query can be narrowed
      const counts = {};
      for (const h of hits) if (h.r) counts[h.r.k] = (counts[h.r.k] || 0) + 1;
      const nVerses = hits.filter((h) => h.v).length;
      if (nVerses) counts.gita = (counts.gita || 0) + nVerses;
      const kinds = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      if (kindSel !== "all" && !counts[kindSel]) kindSel = "all";
      if (chipsBox) {
        chipsBox.innerHTML = `<button type="button" class="chip" data-skind="all" aria-pressed="${kindSel === "all"}">${Lh("All", "सभी")} <span>${total}</span></button>` + kinds.map(([k, n]) => `<button type="button" class="chip" data-skind="${k}" aria-pressed="${kindSel === k}">${kindL(k)} <span>${n}</span></button>`).join("");
        chipsBox.hidden = kinds.length < 2;
      }
      const visible = hits.filter((h) => kindSel === "all" || (kindSel === "gita" ? (h.v || h.r.k === "gita") : (!h.v && h.r.k === kindSel)));
      const list = [];
      let nRow = 0, nVerse = 0;
      for (const h of visible) {
        if (h.v) { if (nVerse >= 30) continue; nVerse++; } else { if (nRow >= 80) continue; nRow++; }
        list.push(h);
      }
      const extraVerses = visible.filter((h) => h.v).length - nVerse;
      const vrow = (v) => {
        const m = gitaMeta[v.c - 1] || ["", ""];
        const sa = v.sa.split(/[।॥]/)[0].trim();
        const cut = sa.length > 90 ? sa.slice(0, 90).replace(/\s+\S*$/, "") + " …" : sa;
        const part = verseMeta && verseMeta.part ? verseMeta.part : { en: "Mahabharata, Bhishma Parva", hi: "महाभारत, भीष्म पर्व" };
        return `<a class="result vres" href="${v.u}"><span class="rk">${Lh(`Gita ${v.k}`, `गीता ${v.k}`)}</span><span class="rv"><b class="sa" lang="sa">${esc(cut)}</b>${v.m && lang() !== "hi" ? `<span class="rmean">${esc(v.m.length > 150 ? v.m.slice(0, 150).replace(/\s+\S*$/, "") + " …" : v.m)}</span>` : ""}<span class="rcite">${Lh(esc(m[0] + " · " + part.en), esc(m[1] + " · " + part.hi))}</span></span></a>`;
      };
      out.innerHTML = list.map((h) => h.v ? vrow(h.v) : `<a class="result" href="${h.r.u}"><span class="rk">${kindL(h.r.k)}</span><b>${Lh(esc(h.r.en), esc(h.r.hi))}</b></a>`).join("")
        + (extraVerses > 0 ? `<p class="empty">${Lh(`${extraVerses} more verses match. Add a word to narrow them down.`, `${devNum(extraVerses)} और श्लोक मिलते हैं। एक और शब्द जोड़कर सीमित करें।`)}</p>` : "")
        || `<p class="empty">${Lh("Nothing found. Try another spelling, or search in Hindi.", "कुछ नहीं मिला। दूसरी वर्तनी आज़माएँ, या हिन्दी में खोजें।")} <a href="mailto:prathamadityasalhotra@gmail.com?subject=Mantra%20Sangraha%3A%20search">${Lh("Tell me what you were looking for", "क्या ढूँढ रहे थे, बताइए")}</a></p>`;
    };
    input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(run, 120); });
    // "/" jumps to the search box; Escape clears it and leaves
    document.addEventListener("keydown", (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
      if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); input.focus(); input.select(); }
      else if (e.key === "Escape" && document.activeElement === input) { input.value = ""; run(); input.blur(); }
    });
    run();
    // the full text (about 570 KB compressed) is fetched only once three letters are typed, not on arrival;
    // when it arrives the same query runs again so the results are refined
    const wantText = () => { if (!textP && input.value.trim().length >= 3) loadText().then(() => { if (input.value.trim()) run(); }); };
    input.addEventListener("input", wantText); wantText();
  }

  /* ---------- saved page ---------- */
  const savedEl = $("[data-saved]");
  if (savedEl) {
    loadIndex().then((rows) => {
      const byU = Object.fromEntries(rows.map((r) => [r.u, r]));
      const find = (id) => byU["/read/" + id + "/"] || byU["/mantra/#" + id] || (id.startsWith("gita-") ? byU["/gita/" + id.slice(5) + "/"] : null);
      const item = (id, extra = "") => { const r = find(id); return r ? `<a class="result" href="${r.u}"><span class="rk">${kindL(r.k)}</span><b>${Lh(esc(r.en), esc(r.hi))}</b>${extra}</a>` : ""; };
      // drawn again when a sync brings in another device's items (the page may draw before the answer arrives)
      // a section stays out of the page while it has nothing in it; with nothing at all, a few places to begin stand in their stead
      const sections = () => {
        $$("[data-sv]:not([data-notes-sec])").forEach((sec) => { const l = $(".results", sec); if (l) sec.hidden = !l.childElementCount; });
        const ps = $("[data-pothi-sec]"); if (ps) ps.hidden = !Object.keys(store.json("bookmarks", {})).length;
        const none = $("[data-sv-none]"); if (none) none.hidden = $$("[data-sv]").some((sec) => !sec.hidden);
        const all = $("[data-sv-all]"); if (all) all.classList.add("on");
      };
      const paint = () => {
        savedEl.innerHTML = [...favs].map((id) => item(id)).join("");
        const ml = Object.entries(store.json("bookmarks", {})).sort((a, b) => (b[1].t || 0) - (a[1].t || 0));
        const me = $("[data-marklist]");
        if (me) {
          me.innerHTML = ml.map(([id, m]) => { const r = find(id); if (!r) return ""; const u = r.u.split("#")[0] + "#v" + (m.n + 1);
            return `<a class="result" href="${u}"><span class="rk">${kindL(r.k)}</span><b>${Lh(esc(r.en), esc(r.hi))}</b><span class="rn">${Lh(`verse ${m.n + 1}`, `पद ${devNum(m.n + 1)}`)}</span></a>`; }).join("");
        }
        // private verse notes: {textId: {verseIndex: {t, x}}}; the section stays out of the page when there are none
        const notesSec = $("[data-notes-sec]"), notesEl = $("[data-notelist]");
        if (notesSec && notesEl) {
          const rows = [];
          for (const [tid, vs] of Object.entries(store.json("notes", {}))) for (const [n, note] of Object.entries(vs || {})) {
            if (!note || !note.x) continue; const r = find(tid); if (!r) continue;
            rows.push({ r, n: +n, note });
          }
          rows.sort((a, b) => (b.note.t || 0) - (a.note.t || 0));
          notesSec.hidden = !rows.length;
          if (rows.length) {
            notesEl.innerHTML = rows.map(({ r, n, note }) => {
              const u = r.u.split("#")[0] + "#v" + (n + 1), first = (note.x.split("\n")[0] || "").trim();
              return `<a class="result note-result" href="${u}"><span class="rk">${kindL(r.k)}</span><span class="note-body"><b>${Lh(esc(r.en), esc(r.hi))}</b><span class="note-first">${esc(first.length > 90 ? first.slice(0, 89) + "…" : first)}</span></span><span class="rn">${Lh(`verse ${n + 1}`, `पद ${devNum(n + 1)}`)}</span></a>`;
            }).join("");
          }
        }
        const pl = Object.entries(paath).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
        $("[data-paathlist]").innerHTML = pl.map(([id, n]) => item(id, `<span class="rn">${N(n)}×</span>`)).join("");
        sections();
      };
      paint();
      document.addEventListener("synced", paint);
      /* kept offline: the list the reader writes, with a remove button that drops the cache entry too */
      const offlineEl = $("[data-offlinelist]");
      if (offlineEl) {
        const paintOffline = () => {
          offlineEl.innerHTML = offlineList().map((x, i) => `<div class="keep-row"><a class="result" href="${esc(x.u)}"><span class="rk">${Lh("Offline", "ऑफ़लाइन")}</span><b>${Lh(esc(x.en), esc(x.hi))}</b></a><button type="button" class="btn ghost" data-odrop="${i}" aria-label="${T("Remove from offline", "ऑफ़लाइन से हटाएँ")}">${Lh("Remove", "हटाएँ")}</button></div>`).join("")
            || (store.json("daily", null) ? `<p class="small muted">${Lh("The daily set is saved on this device. A single text is added with “Keep offline”.", "रोज़ का संग्रह इस डिवाइस पर रखा है। कोई एक पाठ “ऑफ़लाइन रखें” से जोड़ें।")}</p>` : "");
          sections();
        };
        paintOffline();
        offlineEl.addEventListener("click", async (e) => {
          const b = e.target.closest("[data-odrop]"); if (!b) return;
          const list = offlineList(), x = list[+b.dataset.odrop]; if (!x) return;
          b.disabled = true;
          if (offlineOk()) { try { await swAsk({ type: "drop", urls: [x.u] }); } catch (err) { /* the list still goes */ } }
          store.put(OFFLINE, list.filter((y) => y.u !== x.u));
          paintOffline();
          toast(T("Removed", "हटाया"));
        });
      }
      const recentEl = $("[data-recentlist]");
      if (recentEl) {
        const rec = store.json("recent", []);
        recentEl.innerHTML = rec.map((r) => {
          const id = r.u.startsWith("/gita/") ? "gita-" + r.u.split("/")[2] : r.u.startsWith("/read/") ? r.u.split("/")[2] : "";
          const pos = id ? +store.get("pos:" + id, "-1") : -1;
          return `<a class="result" href="${r.u}"><span class="rk">${Lh("Read", "पाठ")}</span><b>${Lh(esc(r.en), esc(r.hi))}</b>${pos >= 0 ? `<span class="rn">${Lh(`verse ${pos + 1}`, `पद ${devNum(pos + 1)}`)}</span>` : ""}</a>`;
        }).join("");
        sections();
      }
      /* My pothi: the bookmarked verses, fetched from their own pages and put on one leaf */
      const pothi = $("[data-pothi]"), mk = $("[data-pothi-make]"), pr = $("[data-pothi-print]");
      if (pothi && mk) {
        pr.addEventListener("click", () => {
          document.body.classList.add("printing-pothi");
          addEventListener("afterprint", () => document.body.classList.remove("printing-pothi"), { once: true });
          print();
        });
        mk.addEventListener("click", async () => {
          mk.disabled = true;
          pothi.innerHTML = `<p class="muted">${Lh("Gathering…", "जमा कर रहे हैं…")}</p>`;
          const byPage = new Map();
          for (const [id, m] of Object.entries(store.json("bookmarks", {})).sort((a, b) => (b[1].t || 0) - (a[1].t || 0))) {
            const u = id.startsWith("gita-") ? "/gita/" + id.slice(5) + "/" : "/read/" + id + "/";
            if (!byPage.has(u)) byPage.set(u, []);
            byPage.get(u).push(m.n);
          }
          const parts = [];
          for (const [u, ns] of byPage) {
            try {
              const doc = new DOMParser().parseFromString(await (await fetch(u)).text(), "text/html");
              const h1 = doc.querySelector("h1"), tEn = h1?.querySelector(".l-en")?.textContent || h1?.textContent || u, tHi = h1?.querySelector(".l-hi")?.textContent || tEn;
              const vs = [...new Set(ns)].sort((a, b) => a - b).map((n) => {
                const v = doc.querySelector("#v" + (n + 1)); if (!v) return "";
                const vk = v.querySelector(".vk")?.outerHTML || "", vx = v.querySelector(".vx")?.outerHTML || "", mHi = v.querySelector(".vhi")?.outerHTML, joined = v.querySelector(".gv-with a"), mEn = (joined ? doc.querySelector(joined.getAttribute("href")) : v)?.querySelector(".vmeaning")?.outerHTML, mean = (lang() === "hi" ? mHi || mEn : mEn || mHi) || "";
                return vx ? `<div class="pothi-v">${vk}${vx}${mean}</div>` : "";
              }).filter(Boolean);
              if (vs.length) parts.push(`<h3 class="pothi-t">${Lh(esc(tEn), esc(tHi))}</h3>` + vs.join(""));
            } catch (e) { /* offline and not cached: that text is skipped */ }
          }
          pothi.innerHTML = parts.join("") || `<p class="empty">${Lh("Nothing to gather yet: bookmark a verse first.", "अभी जमा करने को कुछ नहीं: पहले किसी पद पर चिह्न लगाएँ।")}</p>`;
          pr.disabled = !parts.length;
          mk.disabled = false;
        });
      }
    });
  }

  /* ---------- puja vidhi ---------- */
  const steps = $$("[data-step]");
  if (steps.length) {
    const key = "vidhi:" + today();
    const paint = () => {
      const done = new Set(store.json(key, []));
      steps.forEach((c) => { c.checked = done.has(+c.dataset.step); c.closest(".step").classList.toggle("done", c.checked); });
      $(".v-prog i").style.width = Math.round((done.size / steps.length) * 100) + "%";
      $("[data-steps-done]").innerHTML = Lh(`${done.size} of ${steps.length} steps`, `${devNum(steps.length)} में से ${devNum(done.size)} चरण`);
    };
    steps.forEach((c) => c.addEventListener("change", () => { const done = new Set(store.json(key, [])); c.checked ? done.add(+c.dataset.step) : done.delete(+c.dataset.step); store.put(key, [...done]); paint(); }));
    $("[data-vidhi-reset]").addEventListener("click", () => { store.put(key, []); paint(); });
    paint();
  }
  const slots = $$("[data-slot]");
  if (slots.length) {
    const h = new Date().getHours(); let cur = slots[0];
    slots.forEach((s) => { if (h >= +s.dataset.from) cur = s; });
    if (h < 3) cur = slots[slots.length - 1];
    cur.classList.add("now"); cur.querySelector(".nowtag").hidden = false;
  }

  /* ---------- festivals: what's coming ---------- */
  const fests = $$("[data-months]");
  if (fests.length) {
    const m = new Date().getMonth() + 1, nm = (m % 12) + 1;
    fests.forEach((f) => { const ms = f.dataset.months.split(" ").map(Number); if (ms.includes(m) || ms.includes(nm)) { f.classList.add("is-soon"); f.querySelector(".soon").hidden = false; } });
    $$("[data-month]").forEach((s) => { if (+s.dataset.month === m) s.classList.add("this-month"); });
  }

  /* ---------- YouTube (click-to-load, privacy-enhanced) ---------- */
  const ytFrame = (ids) => {
    const [first, ...rest] = ids;
    return `<iframe src="https://www.youtube-nocookie.com/embed/${first}?autoplay=1&rel=0&playsinline=1${rest.length ? "&playlist=" + rest.join(",") : ""}" title="YouTube video player" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  };
  const ytd = $("#ytdlg");
  const ytLabel = (el) => (lang() === "hi" && el.dataset.ytLabelHi) || el.dataset.ytLabel;
  function openYt(ids, label) {
    if (!ytd) return;
    $("[data-yt-title]", ytd).textContent = label || "";
    $("[data-yt-dslot]", ytd).innerHTML = ytFrame(ids);
    const openA = $("[data-yt-open]", ytd); openA.href = ids.length > 1 ? "https://www.youtube.com/watch_videos?video_ids=" + ids.join(",") : "https://www.youtube.com/watch?v=" + ids[0]; openA.target = "_blank"; openA.rel = "noopener";
    ytd.showModal();
  }
  if (ytd) {
    ytd.addEventListener("close", () => { $("[data-yt-dslot]", ytd).innerHTML = ""; });
    ytd.addEventListener("click", (e) => { if (e.target === ytd || e.target.closest("[data-yt-close]")) ytd.close(); });
  }
  document.addEventListener("click", (e) => {
    const play = e.target.closest("[data-yt-play]");
    if (play) { play.closest("[data-yt-slot]").innerHTML = ytFrame([play.dataset.ytPlay]); return; }
    const one = e.target.closest('[data-act="listen"]');
    if (one) { openYt([one.dataset.yt], ytLabel(one)); return; }
    const list = e.target.closest("[data-yt-list]");
    if (list) openYt(list.dataset.ytList.split(","), ytLabel(list));
  });
  if (pageData && pageData.weekLists) {
    const w = pageData.weekLists[new Date().getDay()];
    if (w && w.vids.length) $("#listen-today").innerHTML = `<div class="today-play" style="--god:${w.color}"><div><p class="kicker">${Lh("Today’s playlist", "आज की प्लेलिस्ट")}</p><h2>${Lh(`${w.en}, ${w.gEn}`, `${w.hi}, ${w.gHi}`)}</h2></div><button type="button" class="playall" data-yt-list="${w.vids.join(",")}" data-yt-label="${esc(w.gEn)}" data-yt-label-hi="${esc(w.gHi)}">${Lh("Play", "चलाएँ")} <small>${Lh(`${w.vids.length} videos`, `${devNum(w.vids.length)} वीडियो`)}</small></button></div>`;
  }

  /* ---------- account: header link and syncing progress ---------- */
  // The server is asked about the account only on devices where someone has signed in (the "acct" flag),
  // so anonymous visitors make no API calls at all.
  async function api(path, opts = {}) {
    const r = await fetch(path, { method: opts.method || "GET", credentials: "same-origin", headers: opts.body ? { "content-type": "application/json" } : {}, body: opts.body ? JSON.stringify(opts.body) : undefined });
    let data = {}; try { data = await r.json(); } catch (e) {}
    if (!r.ok) { const er = new Error(data.error || "http " + r.status); er.code = data.error || "http"; er.status = r.status; throw er; }
    return data;
  }
  const acct = { user: store.json("acct", null), listeners: [] };
  function setUser(u) {
    acct.user = u || null;
    if (u) store.put("acct", u); else { try { localStorage.removeItem("acct"); localStorage.removeItem("sync:at"); localStorage.removeItem("sync:dirty"); localStorage.removeItem("sync:base"); } catch (e) {} }
    paintAcct(); acct.listeners.forEach((f) => f(acct.user));
  }
  function paintAcct() {
    $$("[data-acct]").forEach((a) => {
      const u = acct.user;
      a.innerHTML = u ? esc((u.name || u.email).split(/[ @]/)[0].slice(0, 14)) : Lh("Sign in", "साइन इन");
      a.title = u ? u.email : "";
    });
    // signing out is also in the menu, so it is found where the account link is
    $$("[data-menu-logout]").forEach((b) => { b.hidden = !acct.user; });
  }
  paintAcct();
  $$("[data-menu-logout]").forEach((b) => b.addEventListener("click", async () => {
    try { await api("/api/logout", { method: "POST", body: {} }); } catch (e) { /* the cookie expires anyway */ }
    setUser(null); store.put("kundlis", store.json("kundlis", []).filter((k) => !k.owner)); toast(T("Signed out", "साइन आउट हुआ"));   // as on /account/
  }));
  const syncData = () => Object.fromEntries(SYNC_KEYS.map((k) => [k, store.json(k, k === "favs" ? [] : {})]));
  function mergeState(a, b) {
    const out = { favs: [...new Set([...(a.favs || []), ...(b.favs || [])])], paath: { ...(b.paath || {}) }, goals: { ...(b.goals || {}), ...(a.goals || {}) }, japalog: { ...(b.japalog || {}) }, japacount: { ...(b.japacount || {}) }, bookmarks: { ...(b.bookmarks || {}) }, notes: {},
      sadhana: window.Sadhana ? window.Sadhana.merge(a.sadhana, b.sadhana) : (a.sadhana || b.sadhana || {}), japadays: {}, family: {} };
    // family dates: { id: item }, the newest change of each item wins (a removed item stays as { del: 1 })
    for (const src of [b.family || {}, a.family || {}]) for (const [id, x] of Object.entries(src)) if (x && (!out.family[id] || (x.t || 0) >= (out.family[id].t || 0))) out.family[id] = x;
    // japadays: { date: { mantraId: count } }, merged per date per mantra by the larger count
    for (const src of [a.japadays || {}, b.japadays || {}]) for (const [d, ids] of Object.entries(src)) { out.japadays[d] = out.japadays[d] || {}; for (const [id, v] of Object.entries(ids || {})) out.japadays[d][id] = Math.max(+v || 0, out.japadays[d][id] || 0); }
    for (const [k, v] of Object.entries(a.bookmarks || {})) if (!out.bookmarks[k] || (v.t || 0) >= (out.bookmarks[k].t || 0)) out.bookmarks[k] = v;
    // notes: { text: { verse: { t, x } } }, the newest note for each verse wins (like bookmarks)
    for (const src of [b.notes || {}, a.notes || {}]) for (const [tid, vs] of Object.entries(src)) {
      out.notes[tid] = out.notes[tid] || {};
      for (const [n, note] of Object.entries(vs || {})) if (note && (!out.notes[tid][n] || (note.t || 0) >= (out.notes[tid][n].t || 0))) out.notes[tid][n] = note;
    }
    for (const [k, v] of Object.entries(a.paath || {})) out.paath[k] = Math.max(v, out.paath[k] || 0);
    for (const [k, v] of Object.entries(a.japalog || {})) out.japalog[k] = Math.max(v, out.japalog[k] || 0);
    for (const [k, v] of Object.entries(a.japacount || {})) out.japacount[k] = Math.max(v, out.japacount[k] || 0);
    return out;
  }
  function writeState(d) { for (const k of SYNC_KEYS) if (d[k]) store.set(k, JSON.stringify(d[k])); }
  // Of what can be removed (saved items, bookmarks, notes), "sync:base" keeps the names as last synced, so merging with
  // the account's copy does not bring back something removed on one of the devices.
  const names = (d) => [...(d.favs || []).map((x) => "favs|" + x), ...Object.keys(d.bookmarks || {}).map((x) => "bookmarks|" + x),
    ...Object.entries(d.notes || {}).flatMap(([t, vs]) => Object.keys(vs || {}).map((n) => "notes|" + t + "|" + n))];
  function dropRemoved(m, local, server) {
    const l = new Set(names(local)), r = new Set(names(server));
    for (const name of store.json("sync:base", [])) {
      if (l.has(name) && r.has(name)) continue;
      const [key, x, n] = name.split("|");
      if (key === "favs") m.favs = m.favs.filter((f) => f !== x);
      else if (key === "bookmarks") delete m.bookmarks[x];
      else if (m.notes[x]) delete m.notes[x][n];
    }
    return m;
  }
  // merging the niyam needs sadhana.js, which not every page carries (/account/, where sign-in happens, does not)
  let sdP = null;
  const needSadhana = () => window.Sadhana ? Promise.resolve() : (sdP = sdP || new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = "/assets/sadhana.js?" + ($("script[src*='/assets/app.js']").src.split("?")[1] || "");
    s.onload = () => ok(); s.onerror = () => { sdP = null; s.remove(); fail(new Error("sadhana.js not loaded")); };
    document.head.appendChild(s);
  }));
  let pushT, rev = 0, chain = Promise.resolve();
  const inTurn = (f) => { const p = chain.then(f); chain = p.catch(() => {}); return p; };   // one sync at a time
  const synced = (at, data) => { store.set("sync:at", String(at)); store.set("sync:base", JSON.stringify(names(data))); };
  const repaint = () => document.dispatchEvent(new Event("synced"));
  async function send() {
    const sent = rev, data = syncData();
    const r = await api("/api/state", { method: "PUT", body: { data, base: +store.get("sync:at", "0") } });   // 409 if the account has a newer copy
    synced(r.updated, data);
    if (sent === rev) store.set("sync:dirty", "0");
  }
  // read the account's copy, then merge it with this browser's (first sign-in, or both changed), take it, or send ours
  async function fetchCopy(first) {
    const r = await api("/api/state"), at = +store.get("sync:at", "0"), dirty = store.get("sync:dirty", "0") === "1";
    if (!r.data) return send();
    if (!first && at && r.updated <= at) return dirty ? send() : undefined;
    if (!first && at && !dirty) { writeState(r.data); synced(r.updated, r.data); return repaint(); }
    await needSadhana();
    const local = syncData();
    writeState(dropRemoved(mergeState(local, r.data), local, r.data)); store.set("sync:at", String(r.updated)); repaint();
    return send();
  }
  const push = () => inTurn(async () => {
    if (!acct.user) return;
    try { try { await send(); } catch (e) { if (e.status !== 409) throw e; await fetchCopy(false); } }
    catch (e) { if (e.status === 401) setUser(null); }   // offline: "sync:dirty" stays set and it is sent later
  });
  syncSoon = () => { if (!acct.user) return; rev++; store.set("sync:dirty", "1"); clearTimeout(pushT); pushT = setTimeout(push, 1500); };
  const pull = (first) => inTurn(() => (acct.user ? fetchCopy(first) : undefined));
  async function refreshAccount() {
    if (!acct.user) return;
    if (store.get("sync:dirty", "0") !== "1" && Date.now() - +store.get("acct:check", "0") < 120000) return;   // unsent changes do not wait
    store.set("acct:check", String(Date.now()));
    try { const r = await api("/api/me"); if (!r.user) return setUser(null); setUser(r.user); await pull(false); } catch (e) { /* offline: keep the local state */ }
  }
  refreshAccount();
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copy]"); if (!b) return;
    toast((await copyText(b.dataset.copy)) ? T("Copied", "कॉपी हुआ") : b.dataset.copy);
  });
  /* ---------- date and time fields in Hindi ----------
     The browser draws <input type="date|time"> in its own language (mm/dd/yyyy, AM/PM), so Hindi mode would show roman text.
     In Hindi mode each such input is hidden (CSS) and day / month / year or hour / minute fields stand in for it. The input stays
     the one value every page reads and writes: the fields write into it and fire input + change on it, and setting .value or a
     form reset repaints the fields. English mode keeps the browser's control. data-native opts an input out. */
  const HI_MON = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितम्बर", "अक्टूबर", "नवम्बर", "दिसम्बर"];
  const VAL = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  const pad2 = (n) => String(n).padStart(2, "0");
  const digitsOf = (s) => String(s || "").replace(/[०-९]/g, (d) => "०१२३४५६७८९".indexOf(d)).replace(/\D/g, "");
  const dayPart = (h) => (h < 4 ? "रात" : h < 12 ? "सुबह" : h < 16 ? "दोपहर" : h < 20 ? "शाम" : "रात");
  const optList = (ph, a, b, text) => `<option value="">${ph}</option>` + Array.from({ length: b - a + 1 }, (_, i) => `<option value="${a + i}">${text(a + i)}</option>`).join("");
  const DT_SEL = 'input[type="date"], input[type="time"]';
  let lastPart = null; // the field last used, so focus survives a page re-rendering the input
  function hiField(inp) {
    if (inp.hasAttribute("data-dt") || inp.hasAttribute("data-native")) return;
    inp.setAttribute("data-dt", "");
    const isDate = inp.type === "date", withSec = !isDate && +inp.step > 0 && +inp.step < 60;
    const key = inp.name || ([...inp.attributes].find((a) => a.name.startsWith("data-") && a.name !== "data-dt") || {}).name || "";
    const lab = inp.closest("label"), labHi = lab && lab.querySelector(".l-hi");
    const box = document.createElement("span");
    box.className = "dt-f " + (isDate ? "dt-date" : "dt-time");
    box.setAttribute("role", "group"); box.setAttribute("aria-label", labHi ? labHi.textContent.trim() : isDate ? "तारीख़" : "समय");
    box.innerHTML = isDate
      ? `<select data-dt-p="d" aria-label="दिन">${optList("दिन", 1, 31, devNum)}</select>`
        + `<select data-dt-p="m" aria-label="मास">${optList("मास", 1, 12, (m) => HI_MON[m - 1])}</select>`
        + `<input data-dt-p="y" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="वर्ष" aria-label="वर्ष">`
      : `<select data-dt-p="h" aria-label="घण्टा">${optList("घण्टा", 0, 23, (h) => `${devNum(pad2(h))} (${dayPart(h)} ${devNum(h % 12 || 12)} बजे)`)}</select>`
        + `<select data-dt-p="i" aria-label="मिनट">${optList("मिनट", 0, 59, (m) => devNum(pad2(m)))}</select>`
        + (withSec ? `<select data-dt-p="s" aria-label="सेकंड">${optList("सेकंड", 0, 59, (s) => devNum(pad2(s)))}</select>` : "");
    inp.after(box);
    const P = (k) => box.querySelector(`[data-dt-p="${k}"]`);
    const read = () => {
      if (!isDate) {
        const h = P("h").value, i = P("i").value, s = withSec ? P("s").value || "0" : "";
        return h !== "" && i !== "" ? `${pad2(h)}:${pad2(i)}${withSec ? ":" + pad2(s) : ""}` : "";
      }
      const d = +P("d").value, m = +P("m").value, ys = digitsOf(P("y").value);
      const dim = m ? new Date(Date.UTC(ys.length === 4 ? +ys : 2000, m, 0)).getUTCDate() : 31;
      [...P("d").options].forEach((o) => { if (o.value) o.disabled = +o.value > dim; });
      if (d > dim) P("d").value = "";
      return d && d <= dim && m && ys.length === 4 && +ys >= 1000 ? `${ys}-${pad2(m)}-${pad2(d)}` : "";
    };
    const paint = () => {
      const v = VAL.get.call(inp);
      if (isDate) {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
        P("d").value = m ? String(+m[3]) : ""; P("m").value = m ? String(+m[2]) : ""; P("y").value = m ? devNum(m[1]) : "";
      } else {
        const m = /^(\d{2}):(\d{2})(?::(\d{2}))?/.exec(v);
        P("h").value = m ? String(+m[1]) : ""; P("i").value = m ? String(+m[2]) : ""; if (withSec) P("s").value = m && m[3] ? String(+m[3]) : "";
      }
      if (isDate) read(); // disables days the month does not have
    };
    const write = (e) => {
      e.stopPropagation();
      const y = e.target.getAttribute("data-dt-p") === "y" && e.target;
      if (y) { const n = devNum(digitsOf(y.value).slice(0, 4)); if (y.value !== n) y.value = n; }
      lastPart = { key, p: e.target.getAttribute("data-dt-p"), t: Date.now() };
      const v = read(); if (v === VAL.get.call(inp)) return;
      VAL.set.call(inp, v);
      inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true }));
    };
    box.addEventListener("input", write); box.addEventListener("change", write);
    Object.defineProperty(inp, "value", { configurable: true, get() { return VAL.get.call(this); }, set(v) { VAL.set.call(this, v); paint(); } });
    inp.focus = function (o) { if (lang() === "hi") box.querySelector("select, input").focus(o); else HTMLElement.prototype.focus.call(this, o); };
    if (inp.form) inp.form.addEventListener("reset", () => setTimeout(paint, 0));
    paint();
    if (key && lastPart && lastPart.key === key && Date.now() - lastPart.t < 1500 && lang() === "hi") P(lastPart.p).focus({ preventScroll: true });
  }
  document.querySelectorAll(DT_SEL).forEach(hiField);
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
    if (n.nodeType !== 1) return;
    if (n.matches(DT_SEL)) hiField(n); else if (n.getElementsByTagName("input").length) n.querySelectorAll(DT_SEL).forEach(hiField);
  }))).observe(document.body, { childList: true, subtree: true });

  window.MS = { festPaath, api, store, toast, copyText, share, Lh, T, esc, devNum, lang, acct, setUser, pull, push, onUser: (f) => acct.listeners.push(f), sky, homeData, homeDataP };
  /* ---------- reminders: renew this browser's notification schedule once a month (assets/reminders-sync.js; only if notifications are on) ---------- */
  if (!$("[data-rm]") && Date.now() > +store.get("rm:refresh", "Infinity")) { const s = document.createElement("script"); s.src = "/assets/reminders-sync.js?" + ($("script[src*='/assets/app.js']").src.split("?")[1] || ""); document.head.appendChild(s); }

  /* ---------- dates: the calendar engine is loaded only where a page needs it ---------- */
  if ($("[data-panchang]")) {
    const v = ($("script[src*='/assets/app.js']").src.split("?")[1] || "");
    // all are requested at once; async = false keeps them running in this order
    const load = (list) => { for (const f of list) { const s = document.createElement("script"); s.src = f + "?" + v; s.async = false; document.head.appendChild(s); } };
    window.loadPanchangEngine = () => load(["/assets/vendor/astronomy.min.js", "/assets/kundli.js", "/assets/panchang.js", "/assets/panchang-day.js", "/assets/panchang-ui.js"]);
    // the home page for New Delhi (saved, or nothing saved in India) takes today's values precomputed with the build
    let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* ignore */ }
    const place = store.get("place", "");
    // (saved family dates are worked out with the full engine, so then it is loaded as before)
    if ($('[data-panchang="home"]') && !store.get("family", "") && (place === "delhi" || (!place && /^Asia\/(Kolkata|Calcutta)$/.test(tz)))) load(["/assets/delhi-days.js"]);
    else window.loadPanchangEngine();
  }

  /* ---------- family dates on Today (assets/family.js), only when the reader has saved some ---------- */
  if (document.body.classList.contains("home") && store.get("family", "")) { const s = document.createElement("script"); s.src = "/assets/family.js?" + ($("script[src*='/assets/app.js']").src.split("?")[1] || ""); document.head.appendChild(s); }

  /* ---------- an anchor into a closed <details> opens it ---------- */
  // a link to a closed section, or to something inside one, opens it (an instant jump: a smooth scroll already on its way
  // stops short when a second one is started)
  const openHash = () => { const h = location.hash.slice(1); if (!h) return; const el = document.getElementById(h); if (!el) return; let shut = false; for (let d = el.closest("details"); d; d = d.parentElement.closest("details")) if (!d.open) d.open = shut = true; if (shut) requestAnimationFrame(() => el.scrollIntoView({ behavior: "instant" })); };
  openHash(); addEventListener("hashchange", openHash);

  /* ---------- wide tables: let the keyboard scroll them ---------- */
  const scrollable = () => $$(".tscroll").forEach((el) => { if (el.scrollWidth > el.clientWidth + 1) el.tabIndex = 0; else el.removeAttribute("tabindex"); });
  scrollable(); addEventListener("resize", scrollable, { passive: true });

  /* ---------- offline ---------- */
  const sw = navigator.serviceWorker;
  if (sw && location.protocol.startsWith("http")) sw.register("/sw.js").catch(() => {});
})();
