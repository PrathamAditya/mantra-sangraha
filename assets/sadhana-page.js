/* My Sadhana page (/sadhana/): Today, Niyam, Sankalp, Record and Your data. The store and its logic are in sadhana.js. */
(function () {
  "use strict";
  const root = document.querySelector("[data-sd-page]"), S = window.Sadhana, MS = window.MS;
  if (!root || !S || !MS) return;
  const _ = S._, { ordHi, Lh, Ng, esc, dateL, relDay, kindL, titleL, targetL, daysL, portionL, portionUrl, vowLine, vowTitle, japaLink, group } = _;
  const { T, lang, devNum, toast } = MS;
  const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const PD = (() => { try { return JSON.parse(document.getElementById("page-data").textContent).sadhana || {}; } catch (e) { return {}; } })();
  const PICK = (PD.pick || []).map((r) => ({ ref: r[0], k: r[1], en: r[2], hi: r[3], u: r[4] }));

  /* ---------- numbers typed in either script ---------- */
  const parseNum = (v) => { const s = String(v || "").replace(/[०-९]/g, (d) => "०१२३४५६७८९".indexOf(d)).replace(/[^\d]/g, ""); return s ? parseInt(s, 10) : NaN; };
  const shown = (n, grouped) => { const s = grouped ? group(n) : String(n); return lang() === "hi" ? devNum(s) : s; };
  const fixNums = () => $$("[data-sd-num]").forEach((i) => { const n = parseNum(i.value); if (!isNaN(n)) i.value = shown(n, n >= 1000); });
  const opt = (v, en, hi, sel) => `<option value="${esc(v)}" data-en="${esc(en)}" data-hi="${esc(hi)}"${sel ? " selected" : ""}>${esc(lang() === "hi" ? hi : en)}</option>`;
  const optText = (r) => $$("option[data-en]", r).forEach((o) => { o.textContent = lang() === "hi" ? o.dataset.hi : o.dataset.en; });
  const cx = (extra) => Object.assign(_.ctxNow(vr), extra || {});
  const WHEN_ORDER = ["m", "d", "e", "n", ""];
  const WDI = [["S", "र"], ["M", "सो"], ["T", "मं"], ["W", "बु"], ["T", "गु"], ["F", "शु"], ["S", "श"]];   // as on the japa page

  let vr = null;                 // vrat days: { list, has(id) }
  let began = null;              // this visit began with an empty niyam: the one-tap choices stay under the ticks
  let year = +_.today().slice(0, 4), dayView = _.addDays(_.today(), -1);
  const openItems = new Set();

  /* ---------- keep keyboard focus across a re-render ---------- */
  function focusKey(el) {
    if (!el || !root.contains(el)) return null;
    if (el.id) return "#" + CSS.escape(el.id);
    const a = [...el.attributes].find((x) => x.name.startsWith("data-sd-")); if (!a) return null;
    return `${el.tagName.toLowerCase()}[${a.name}="${CSS.escape(a.value)}"]` + (el.type === "checkbox" || el.type === "radio" ? `[value="${CSS.escape(el.value)}"]` : "") + (el.dataset.sdBy ? `[data-sd-by="${el.dataset.sdBy}"]` : "");
  }
  function keepFocus(f) { const k = focusKey(document.activeElement); f(); if (k) { const el = root.querySelector(k); if (el && el !== document.activeElement) el.focus({ preventScroll: true }); } }

  /* ---------- one row of a checklist (today, or a day in the record) ---------- */
  function row(s, it, d, c, pre) {
    const ok = _.done(s, it, d, c), n = _.count(s, it, d, c), tg = _.target(it), id = `sd-${pre}-${it.id}`;
    const sub = [kindL(it)];
    let ctr = "", open = "";
    if (it.kind === "text") {
      if (tg > 1) sub.push(Lh(`${n} of ${tg}`, `${tg} में से ${n}`)); else if (n > 1) sub.push(Lh(`read ${n} times`, `${n} बार पढ़ा`));
      ctr = `<button type="button" class="sd-ct" data-sd-ct="${it.id}" data-sd-d="${d}" data-sd-by="-1" aria-label="${esc(T("One reading less", "एक पाठ कम"))}">−</button><button type="button" class="sd-ct" data-sd-ct="${it.id}" data-sd-d="${d}" data-sd-by="1" aria-label="${esc(T("One more reading", "एक पाठ और"))}">+</button>`;
      if (it.u) open = `<a class="sd-open" href="${esc(it.u)}">${Lh("Read", "पढ़ें")}</a>`;
    } else if (it.kind === "japa") {
      sub.push(`${Ng(n)} / ${Ng(tg)}`);
      ctr = `<button type="button" class="sd-ct" data-sd-ct="${it.id}" data-sd-d="${d}" data-sd-by="-108" aria-label="${esc(T("One mala less", "एक माला कम"))}">−</button><button type="button" class="sd-ct sd-ctw" data-sd-ct="${it.id}" data-sd-d="${d}" data-sd-by="108" aria-label="${esc(T("One mala more, counted on your own mala", "एक माला और, अपनी माला पर गिनी"))}">+ ${Lh("mala", "माला")}</button>`;
      if (d === _.today()) open = japaLink(it, Lh("Count", "गिनें"));
    } else if (it.kind === "gita") {
      const pos = _.planPos(s, it, d, c), len = _.portions(it.ref).length;
      sub.push(Lh(`reading ${pos + 1} of ${len}`, `${len} में से ${ordHi(pos + 1)} पाठ`), portionL(it.ref, pos));
      open = `<a class="sd-open" href="${portionUrl(it.ref, pos)}">${Lh("Read", "पढ़ें")}</a>`;
    } else if (it.kind === "vrat" && it.u) open = `<a class="sd-open" href="${esc(it.u)}">${Lh("About", "विवरण")}</a>`;
    return `<li class="sd-row${ok ? " is-done" : ""}"><input type="checkbox" id="${id}" data-sd-tick="${it.id}" data-sd-d="${d}"${ok ? " checked" : ""}>
      <label for="${id}"><b>${titleL(it)}</b><small>${sub.join(" · ")}</small></label><span class="sd-acts">${ctr}${open}</span></li>`;
  }

  /* ---------- Today ---------- */
  function renderToday(s, c) {
    const td = c.td, box = $("[data-sd-today]"), items = _.live(s).filter((it) => _.current(it, td));
    $("[data-sd-date]").innerHTML = dateL(td, { long: true, year: true });
    if (!items.length) {
      box.innerHTML = `<p class="sd-first">${Lh("Tap what you do each day. It will be listed here to tick off.", "रोज़ जो करते हैं, उसे चुनें। वह यहाँ टिक करने के लिए दिखेगा।")}</p>${quickHTML(s)}`;
      return;
    }
    const due = items.filter((it) => _.due(s, it, td, c)), rest = items.filter((it) => !due.includes(it) && it.kind !== "vrat" && it.kind !== "gita");
    const done = due.filter((it) => _.done(s, it, td, c)).length;
    const all = due.length > 0 && done === due.length;
    let h = S.doneLine(box, "sd-sum", all, !due.length ? Lh("Nothing in your niyam is due today.", "आज के लिए नियम में कुछ नहीं है।") : all ? Lh("All of today’s niyam is done.", "आज का पूरा नियम हो गया।") : Lh(`${done} of ${due.length} done`, `${due.length} में से ${done} पूरे`));
    for (const w of WHEN_ORDER) {
      const g = due.filter((it) => it.when === w); if (!g.length) continue;
      h += `<div class="sd-group"><h3 class="sd-when">${Lh(_.WHEN[w][0], _.WHEN[w][1])}</h3><ul class="sd-list">${g.map((it) => row(s, it, td, c, "t")).join("")}</ul></div>`;
    }
    if (rest.length) h += `<p class="small muted sd-rest">${Lh("Not due today: ", "आज नहीं: ")}${rest.map((it) => `${titleL(it)} (${daysL(it)})`).join(", ")}</p>`;
    const vows = Object.values(s.vows).filter((v) => !v.del && v.st === "a" && s.items[v.item]);
    // someone who began today goes on choosing in the same place
    if (began) h += quickHTML(s);
    if (vows.length) h += `<div class="sd-tvows">${vows.map((v) => `<p><b>${Lh("Sankalp", "संकल्प")}</b> ${vowTitle(s, v)}: ${vowLine(s, v, c).text}</p>`).join("")}</div>`;
    box.innerHTML = h;
  }

  /* ---------- one-tap choices ----------
     the practices most often kept, added with their usual measure (once a day, one mala); each can be changed under Niyam */
  const QUICK = [["text", "hanuman-chalisa"], ["japa", "gayatri-mantra", "Gayatri mantra, one mala", "गायत्री मन्त्र, एक माला"], ["japa", "shiva-om-namah-shivaya", "Om Namah Shivaya, one mala", "ॐ नमः शिवाय, एक माला"],
    ["text", "vishnu-sahasranama"], ["gita", "plan-18", "Gita, a chapter a day", "गीता, रोज़ एक अध्याय"], ["vrat", "ekadashi", "Ekadashi vrat", "एकादशी व्रत"]];
  function quickSpec([kind, ref]) {
    if (kind === "gita") return { kind, ref, u: "/gita/", sk: "gita", en: _.PLAN[ref][0], hi: _.PLAN[ref][1], wd: [], when: "" };
    if (kind === "vrat") return { kind, ref, u: "/vrat/#" + ref, en: _.VRAT[ref][0] + " vrat", hi: _.VRAT[ref][1] + " व्रत", wd: [], when: "" };
    const r = PICK.find((x) => x.ref === ref && (kind === "japa") === (x.k === "mantra"));
    return r ? { kind, ref, u: r.u, sk: r.k, en: r.en, hi: r.hi, n: 1, wd: [], when: "" } : null;
  }
  function quickHTML(s) {
    const left = QUICK.map((q, i) => ({ q, i, spec: quickSpec(q) })).filter((x) => x.spec && !_.live(s).some((it) => _.current(it) && it.kind === x.spec.kind && it.ref === x.spec.ref));
    return `<div class="sd-quick">${left.map(({ q, i, spec }) => `<button type="button" class="btn ghost" data-sd-quickadd="${i}">${q[2] ? Lh(q[2], q[3]) : Lh(esc(spec.en), esc(spec.hi))}</button>`).join("")}<button type="button" class="btn ghost sd-else" data-sd-openadd>${Lh("Something else", "कुछ और")}</button></div>`;
  }

  /* ---------- vrat days ---------- */
  function placeSel() {
    const P = window.Panchang, k = _.placeKey();
    return `<label class="sd-place"><span>${Lh("Place for the dates", "तिथियों के लिए स्थान")}</span><select data-sd-place>${typeof k === "string" ? "" : `<option value="custom" selected>${esc(k.en || "")}</option>`}${Object.keys(P.PLACES).map((p) => opt(p, P.PLACES[p].en, P.PLACES[p].hi, p === k)).join("")}</select></label>`;
  }
  function renderVrat(s) {
    const box = $("[data-sd-vrat]");
    if (!window.Panchang) { box.innerHTML = ""; return; }
    if (!vr) { box.innerHTML = `<p class="small muted">${Lh("Working out the vrat days for your place…", "आपके स्थान के लिए व्रत के दिन निकाले जा रहे हैं…")}</p>`; return; }
    const td = _.today(), mine = new Set(_.live(s).filter((it) => it.kind === "vrat" && _.current(it)).map((it) => it.ref));
    const now = vr.list.filter((e) => e.date === td), next = vr.list.filter((e) => e.date > td).slice(0, 5);
    const link = (e) => `<a href="${esc(e.href)}">${Lh(esc(e.en), esc(e.hi))}</a>${mine.has(e.id) ? ` <span class="sd-mine">${Lh("in your niyam", "आपके नियम में")}</span>` : ""}`;
    box.innerHTML = (now.length ? `<p class="sd-vtoday"><b>${Lh("Today is", "आज")}</b> ${now.map(link).join(", ")}</p>` : "")
      + (next.length ? `<p class="sd-vnext"><b>${Lh("Coming up", "आगे")}</b> ${next.map((e) => `${link(e)} <span class="sd-vd">${relDay(e.date)}</span>`).join(" · ")}</p>` : "")
      + `<div class="sd-vfoot">${placeSel()}<a class="small" href="/festivals/">${Lh("Festival dates", "पर्वों की तिथियाँ")}</a></div>`;
  }
  function computeVrat() {
    if (!window.Panchang) return;
    setTimeout(() => {
      const list = S.upcoming(16); if (!list) return;
      const set = new Set(list.filter((e) => e.date === _.today()).map((e) => e.id));
      vr = { list, has: (id) => set.has(id) };
      const s = _.norm(_.ls.json("sadhana", null));
      if (_.markVrat(s, set)) _.write(s); else render();
    }, 60);
  }

  /* ---------- Niyam ---------- */
  function renderItems(s) {
    const list = _.live(s).filter((it) => _.current(it)), c = cx();
    $("[data-sd-items]").innerHTML = list.map((it, i) => {
      const info = [kindL(it), daysL(it), it.when ? Lh(_.WHEN[it.when][0], _.WHEN[it.when][1]) : "", targetL(it)];
      if (it.kind === "gita") { const pos = _.planPos(s, it, _.today(), c), len = _.portions(it.ref).length; info.push(Lh(`${pos} of ${len} read`, `${len} में से ${pos} पढ़े`)); }
      const wd = it.kind === "vrat" ? "" : `<fieldset class="sd-wd"><legend>${Lh("Days", "दिन")}</legend><div class="sd-chips">${_.WDS.map(([en, hi], d) => `<label class="sd-chip"><input type="checkbox" data-sd-wd="${it.id}" value="${d}"${!it.wd.length || it.wd.includes(d) ? " checked" : ""}><span>${Lh(en, hi)}</span></label>`).join("")}</div></fieldset>`;
      const when = `<label class="kf"><span>${Lh("Time of day", "दिन का समय")}</span><select data-sd-whenof="${it.id}">${WHEN_ORDER.map((w) => opt(w, _.WHEN[w][0], _.WHEN[w][1], it.when === w)).join("")}</select></label>`;
      const cnt = it.kind === "text" ? `<label class="kf sd-kn"><span>${Lh("Times a day", "दिन में कितनी बार")}</span><input type="text" inputmode="numeric" class="sd-num" data-sd-num data-sd-nof="${it.id}" value="${shown(it.n)}"></label>`
        : it.kind === "japa" ? `<label class="kf sd-kn"><span>${Lh("Malas a day (108 each)", "दिन में कितनी माला (हर माला १०८)")}</span><input type="text" inputmode="numeric" class="sd-num" data-sd-num data-sd-nof="${it.id}" value="${shown(it.n)}"></label>` : "";
      const name = it.kind === "free" || (it.kind === "japa" && !it.ref) ? `<label class="kf"><span>${Lh("Name", "नाम")}</span><input type="text" maxlength="80" data-sd-nameof="${it.id}" value="${esc(it.en)}"></label>` : "";
      const restart = it.kind === "gita" ? `<button type="button" class="btn ghost" data-sd-restart="${it.id}">${Lh("Start the plan again", "क्रम फिर से शुरू करें")}</button>` : "";
      return `<li class="sd-item"><details data-sd-item="${it.id}"${openItems.has(it.id) ? " open" : ""}><summary><span class="sd-it-t"><b>${titleL(it)}</b><small>${info.filter(Boolean).join(" · ")}</small></span><span class="sd-it-e">${Lh("Change", "बदलें")}</span></summary>
        <div class="sd-edit">${name}${wd}<div class="sd-erow">${when}${cnt}</div>
        <div class="sd-ebtns"><button type="button" class="btn ghost" data-sd-move="${it.id}" data-sd-by="-1"${i === 0 ? " disabled" : ""}>${Lh("Move up", "ऊपर करें")}</button><button type="button" class="btn ghost" data-sd-move="${it.id}" data-sd-by="1"${i === list.length - 1 ? " disabled" : ""}>${Lh("Move down", "नीचे करें")}</button>${restart}<button type="button" class="btn ghost sd-danger" data-sd-remove="${it.id}">${Lh("Remove from niyam", "नियम से हटाएँ")}</button></div></div></details></li>`;
    }).join("");
    $("[data-sd-quick]").innerHTML = list.length && !began ? quickHTML(s) : "";
  }

  /* ---------- adding to the niyam ---------- */
  const form = $("[data-sd-add]"), qIn = $("[data-sd-q]"), picks = $("[data-sd-picks]"), chosenEl = $("[data-sd-chosen]");
  let chosen = null;
  const normQ = (x) => String(x).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[‌‍]/g, "").replace(/ँ/g, "ं").replace(/[।॥,.;:!?'"“”‘’()\[\]\-–—|\/]/g, " ").replace(/\s+/g, " ").trim();
  PICK.forEach((r) => { r._n = normQ(r.en + " " + r.hi + " " + r.ref.replace(/-/g, " ")); r._en = normQ(r.en).replace(/^shri /, ""); r._hi = normQ(r.hi).replace(/^श्री /, ""); });
  const SUGGEST = { text: ["hanuman-chalisa", "vishnu-sahasranama", "aditya-hridayam", "shiv-chalisa", "gita-12", "ram-raksha-stotram"], japa: ["gayatri-mantra", "shiva-om-namah-shivaya", "krishna-hare-krishna", "ganesha-om-gam"] };
  const addKind = () => (form.querySelector("[name=sdk]:checked") || {}).value || "text";
  function showKind() {
    const k = addKind();
    $$("[data-sd-f]", form).forEach((el) => { el.hidden = !el.dataset.sdF.split(" ").includes(k); });
    $("[data-sd-qlabel]", form).innerHTML = k === "japa" ? Lh("Find a mantra", "मन्त्र खोजें") : Lh("Find a prayer", "पाठ खोजें");
    if (chosen && (k === "japa") !== (chosen.k === "mantra")) { chosen = null; qIn.value = ""; }
    const own = k === "japa" && $("[data-sd-ownm]", form).checked;
    $("[data-sd-ownname]", form).hidden = !own;
    if (own) { qIn.closest(".sd-f").hidden = true; }
    paintChosen(); showPicks();
  }
  function paintChosen() {
    chosenEl.hidden = !chosen;
    if (chosen) chosenEl.innerHTML = `${Lh("Chosen: ", "चुना गया: ")}<b>${Lh(esc(chosen.en), esc(chosen.hi))}</b> <button type="button" class="linkbtn" data-sd-unpick>${Lh("Change", "बदलें")}</button>`;
    qIn.closest(".kf").hidden = !!chosen;
  }
  function showPicks() {
    const k = addKind();
    if (chosen || (k !== "text" && k !== "japa")) { picks.innerHTML = ""; return; }
    const rows = PICK.filter((r) => (k === "japa" ? r.k === "mantra" : r.k !== "mantra")), toks = normQ(qIn.value).split(" ").filter(Boolean);
    // names that begin with what was typed come first, then shorter names
    const q = toks.join(" "), rank = (r) => (r._en.startsWith(q) || r._hi.startsWith(q) ? 0 : (" " + r._n).includes(" " + toks[0]) ? 1 : 2);
    const res = toks.length ? rows.filter((r) => toks.every((t) => r._n.includes(t))).sort((a, b) => rank(a) - rank(b) || a.en.length - b.en.length).slice(0, 8)
      : SUGGEST[k].map((id) => rows.find((r) => r.ref === id)).filter(Boolean);
    const KL = { mantra: ["Mantra", "मन्त्र"], chalisa: ["Chalisa", "चालीसा"], aarti: ["Aarti", "आरती"], stotra: ["Stotra", "स्तोत्र"], stuti: ["Stuti", "स्तुति"], paath: ["Paath", "पाठ"], veda: ["Veda", "वेद"], bhajan: ["Bhajan", "भजन"], gita: ["Gita", "गीता"] };
    picks.innerHTML = (!toks.length && res.length ? `<li class="sd-picks-h small muted">${Lh("Often chosen", "प्रायः चुने जाने वाले")}</li>` : "")
      + res.map((r) => `<li><button type="button" class="sd-pick" data-sd-pick="${esc(r.ref)}"><span class="rk">${Lh(...(KL[r.k] || ["", ""]))}</span><span>${Lh(esc(r.en), esc(r.hi))}</span></button></li>`).join("")
      + (toks.length && !res.length ? `<li class="small muted">${Lh("Nothing found. Try another spelling, or search in Hindi.", "कुछ नहीं मिला। दूसरी वर्तनी आज़माएँ, या हिन्दी में खोजें।")}</li>` : "");
  }
  function addErr(msg) { const e = $("[data-sd-adderr]", form); e.hidden = !msg; e.innerHTML = msg || ""; }
  form.addEventListener("change", (e) => { if (e.target.name === "sdk" || e.target.matches("[data-sd-ownm]")) { addErr(""); showKind(); } });
  qIn.addEventListener("input", showPicks);
  qIn.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); const b = $(".sd-pick", picks); if (b) b.click(); } });
  form.addEventListener("click", (e) => {
    const p = e.target.closest("[data-sd-pick]");
    if (p) { chosen = PICK.find((r) => r.ref === p.dataset.sdPick && (addKind() === "japa") === (r.k === "mantra")) || null; addErr(""); paintChosen(); showPicks(); const n = form.querySelector(addKind() === "japa" ? "[data-sd-malas]" : "[data-sd-times]"); if (n) n.focus(); return; }
    if (e.target.closest("[data-sd-unpick]")) { chosen = null; qIn.value = ""; paintChosen(); showPicks(); qIn.focus(); }
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const k = addKind(), wd = $$("[name=sdwd]:checked", form).map((x) => +x.value), when = $("[data-sd-when]", form).value;
    if (k !== "vrat" && !wd.length) return addErr(Lh("Choose at least one day.", "कम से कम एक दिन चुनें।"));
    let spec;
    if (k === "text") {
      if (!chosen) return addErr(Lh("Choose a prayer from the list first.", "पहले सूची से कोई पाठ चुनें।"));
      const n = parseNum($("[data-sd-times]", form).value);
      if (!(n >= 1 && n <= 1008)) return addErr(Lh("Times a day should be a number from 1 to 1008.", "दिन में बार की संख्या १ से १००८ तक होनी चाहिए।"));
      spec = { kind: "text", ref: chosen.ref, u: chosen.u, sk: chosen.k, en: chosen.en, hi: chosen.hi, n };
    } else if (k === "japa") {
      const own = $("[data-sd-ownm]", form).checked, name = $("[data-sd-mname]", form).value.trim(), n = parseNum($("[data-sd-malas]", form).value);
      if (own ? !name : !chosen) return addErr(own ? Lh("Write the name of the mantra.", "मन्त्र का नाम लिखें।") : Lh("Choose a mantra from the list first.", "पहले सूची से कोई मन्त्र चुनें।"));
      if (!(n >= 1 && n <= 1000)) return addErr(Lh("Malas a day should be a number from 1 to 1000.", "माला की संख्या १ से १००० तक होनी चाहिए।"));
      spec = own ? { kind: "japa", ref: "", sk: "mantra", en: name, hi: name, n } : { kind: "japa", ref: chosen.ref, u: chosen.u, sk: "mantra", en: chosen.en, hi: chosen.hi, n };
    } else if (k === "gita") {
      const ref = (form.querySelector("[name=sdplan]:checked") || {}).value || "plan-18";
      spec = { kind: "gita", ref, u: "/gita/", sk: "gita", en: _.PLAN[ref][0], hi: _.PLAN[ref][1] };
    } else if (k === "vrat") {
      const ref = $("[data-sd-vratsel]", form).value;
      spec = { kind: "vrat", ref, u: "/vrat/#" + ref, en: _.VRAT[ref][0] + " vrat", hi: _.VRAT[ref][1] + " व्रत" };
    } else {
      const name = $("[data-sd-fname]", form).value.trim();
      if (!name) return addErr(Lh("Write a name for the practice.", "नियम का नाम लिखें।"));
      spec = { kind: "free", ref: "", en: name, hi: name };
    }
    spec.wd = wd.length === 7 ? [] : wd; spec.when = when;
    const s = read(), had = !!_.findItem(s, spec) && spec.kind !== "free" && spec.ref;
    _.addItem(s, spec); _.write(s);
    toast(had ? T("It was already in your niyam; its days and time are updated.", "यह पहले से नियम में था; उसके दिन और समय बदल दिए गए।") : T("Added to your niyam", "नियम में जोड़ा गया"));
    addErr(""); chosen = null; qIn.value = ""; $("[data-sd-fname]", form).value = ""; $("[data-sd-mname]", form).value = "";
    paintChosen(); showPicks();
  });

  /* ---------- Sankalp ---------- */
  const vform = $("[data-sd-vowform]");
  const vKind = () => (vform.querySelector("[name=sdv]:checked") || {}).value || "days";
  function renderVowForm(s) {
    const sel = $("[data-sd-vitem]", vform), cur = sel.value;
    const items = _.live(s).filter((it) => _.current(it) && it.kind !== "vrat");
    sel.innerHTML = items.map((it) => opt(it.id, it.en, it.hi, it.id === cur)).join("");
    $("[data-sd-vnoitem]", vform).hidden = !!items.length;
    vform.classList.toggle("sd-noitems", !items.length);
    paintVowForm(s);
  }
  function paintVowForm(s) {
    s = s || read();
    const it = s.items[$("[data-sd-vitem]", vform).value], countOk = !!it && (it.kind === "text" || it.kind === "japa");
    $("[data-sd-vcountopt]", vform).hidden = !countOk;
    if (!countOk && vKind() === "count") vform.querySelector("[name=sdv][value=days]").checked = true;
    const k = vKind();
    $$("[data-sd-v]", vform).forEach((el) => { el.hidden = el.dataset.sdV !== k; });
    const japa = it && it.kind === "japa";
    const pres = k === "days" ? [11, 21, 40, 108] : japa ? [11000, 21000, 51000, 125000] : [11, 21, 51, 108];
    $(`[data-sd-presets="${k}"]`, vform).innerHTML = `<span class="small muted">${Lh("Often chosen:", "प्रायः चुनी जाने वाली:")}</span> ` + pres.map((n) => `<button type="button" class="sd-preset" data-sd-preset="${n}">${Ng(n)}</button>`).join("");
    $("[data-sd-vcountl]", vform).innerHTML = japa ? Lh("Total japa", "कुल जप") : Lh("Total readings", "कुल पाठ");
    const ci = $("[data-sd-vcount]", vform); if (!ci.dataset.touched) ci.value = shown(japa ? 125000 : 108, japa);
    const per = $("[data-sd-vper]", vform);
    per.innerHTML = !it ? "" : it.kind === "japa" ? Lh(`A day is kept when ${it.n} ${it.n === 1 ? "mala is" : "malas are"} done. Change this in the niyam.`, `जिस दिन ${it.n} माला हो जाए, वह दिन पूरा गिना जाता है। इसे नियम में बदल सकते हैं।`)
      : it.kind === "text" ? Lh(`A day is kept when it is read ${it.n === 1 ? "once" : it.n + " times"}. Change this in the niyam.`, `जिस दिन ${it.n === 1 ? "एक बार" : it.n + " बार"} पाठ हो जाए, वह दिन पूरा गिना जाता है। इसे नियम में बदल सकते हैं।`)
      : Lh("A day is kept when it is ticked.", "जिस दिन टिक हो, वह दिन पूरा गिना जाता है।");
  }
  function vowErr(msg) { const e = $("[data-sd-vowerr]", vform); e.hidden = !msg; e.innerHTML = msg || ""; }
  vform.addEventListener("change", (e) => {
    if (e.target.matches("[data-sd-vitem], [name=sdv]")) { vowErr(""); paintVowForm(); }
    if (e.target.matches("[data-sd-vstart]")) $("[data-sd-vdatew]", vform).hidden = e.target.value !== "x";
  });
  vform.addEventListener("input", (e) => { if (e.target.matches("[data-sd-num]")) e.target.dataset.touched = "1"; });
  vform.addEventListener("click", (e) => {
    const p = e.target.closest("[data-sd-preset]"); if (!p) return;
    const n = +p.dataset.sdPreset, inp = $(vKind() === "days" ? "[data-sd-vdays]" : "[data-sd-vcount]", vform);
    inp.value = shown(n, n >= 1000); inp.focus();
  });
  vform.addEventListener("submit", (e) => {
    e.preventDefault();
    const s = read(), it = s.items[$("[data-sd-vitem]", vform).value];
    if (!it) return vowErr(Lh("First add the practice to your niyam above.", "पहले ऊपर नियम में वह चीज़ जोड़ें।"));
    const k = vKind(), st = $("[data-sd-vstart]", vform).value, td = _.today();
    let start = st === "1" ? _.addDays(td, 1) : td;
    if (st === "x") {
      start = $("[data-sd-vdate]", vform).value;
      if (!/^\d{4}-\d\d-\d\d$/.test(start)) return vowErr(Lh("Choose the date it begins.", "आरम्भ की तारीख़ चुनें।"));
      if (start < _.addDays(td, -30)) return vowErr(Lh("A sankalp can begin at most 30 days back.", "संकल्प अधिक से अधिक ३० दिन पहले से आरम्भ हो सकता है।"));
    }
    const spec = { item: it.id, kind: k, start, note: $("[data-sd-vnote]", vform).value.trim() };
    if (k === "days") {
      spec.target = parseNum($("[data-sd-vdays]", vform).value);
      if (!(spec.target >= 1 && spec.target <= 3650)) return vowErr(Lh("The number of days should be from 1 to 3650.", "दिनों की संख्या १ से ३६५० तक होनी चाहिए।"));
    } else {
      spec.target = parseNum($("[data-sd-vcount]", vform).value); spec.dur = parseNum($("[data-sd-vdur]", vform).value) || 0;
      if (!(spec.target >= 1 && spec.target <= 100000000)) return vowErr(Lh("Write the total count as a number.", "कुल संख्या अंकों में लिखें।"));
      if (spec.dur > 3650) return vowErr(Lh("The number of days should be at most 3650.", "दिनों की संख्या अधिकतम ३६५० हो सकती है।"));
    }
    _.addVow(s, spec); _.write(s);
    vowErr(""); $("[data-sd-vnote]", vform).value = ""; $("[data-sd-vowbox]").open = false;
    toast(T("Sankalp taken", "संकल्प लिया गया"));
    $("#sd-sankalp").scrollIntoView({ block: "start" });
  });
  function vowCard(s, v, c) {
    const L1 = vowLine(s, v, c), x = L1.x, active = v.st === "a";
    let endTxt = "";
    if (active && x.it && x.end && !x.isPaused) {
      endTxt = v.kind === "days" ? Lh("last day ", "अन्तिम दिन: ") + dateL(x.end)
        : v.dur ? Lh("to finish by ", "पूरा करने का दिन: ") + dateL(x.end)
          : Lh(`at ${group(_.target(x.it))} a day, around `, `प्रतिदिन ${group(_.target(x.it))} की गति से, लगभग `) + dateL(x.end);
    }
    const reached = active && x.reached && x.it;
    const acts = active
      ? `${x.isPaused ? `<button type="button" class="btn ghost" data-sd-vact="resume" data-sd-vid="${v.id}">${Lh("Resume", "फिर शुरू करें")}</button>` : `<button type="button" class="btn ghost" data-sd-vact="pause" data-sd-vid="${v.id}">${Lh("Pause", "रोकें")}</button>`}
         <button type="button" class="btn${reached ? " primary" : " ghost"}" data-sd-vact="done" data-sd-vid="${v.id}">${Lh("Mark complete", "पूर्ण करें")}</button>
         <button type="button" class="btn ghost" data-sd-vact="close" data-sd-vid="${v.id}">${Lh("Close without completing", "अधूरा समाप्त करें")}</button>`
      : `<button type="button" class="btn ghost" data-sd-vact="reopen" data-sd-vid="${v.id}">${Lh("Reopen", "फिर खोलें")}</button>`;
    return `<article class="sd-vow${active ? "" : " is-past"}${x.isPaused ? " is-paused" : ""}"><h3>${vowTitle(s, v)}</h3>
      ${active ? `<div class="sd-bar" aria-hidden="true"><i style="width:${L1.pct.toFixed(1)}%"></i></div>` : ""}
      <p class="sd-vline">${L1.text}</p>
      ${reached ? `<p class="sd-reached">${v.kind === "days" ? Lh("All the days of this sankalp have passed.", "इस संकल्प के सारे दिन बीत गए।") : Lh("The count is reached.", "संख्या पूरी हो गई।")}</p>` : ""}
      <p class="meta">${Lh("Began ", "आरम्भ: ")}${dateL(v.start)}${endTxt ? " · " + endTxt : ""}</p>
      ${v.note ? `<p class="sd-note sd-own">${esc(v.note)}</p>` : ""}
      <div class="sd-vacts">${acts}
        <details class="sd-vmore"><summary>${Lh("Note and removal", "टिप्पणी और हटाना")}</summary>
          <label class="kf"><span>${Lh("Note", "टिप्पणी")}</span><input type="text" maxlength="200" data-sd-vnoteof="${v.id}" value="${esc(v.note)}"></label>
          <button type="button" class="btn ghost" data-sd-vact="note" data-sd-vid="${v.id}">${Lh("Save the note", "टिप्पणी सहेजें")}</button>
          <button type="button" class="btn ghost sd-danger" data-sd-vact="remove" data-sd-vid="${v.id}">${Lh("Remove this sankalp", "यह संकल्प हटाएँ")}</button></details></div></article>`;
  }
  function renderVows(s, c) {
    const all = Object.values(s.vows).filter((v) => !v.del).sort((a, b) => (a.start < b.start ? 1 : a.start > b.start ? -1 : b.t - a.t));
    const act = all.filter((v) => v.st === "a"), past = all.filter((v) => v.st !== "a");
    $("[data-sd-vows]").innerHTML = (act.map((v) => vowCard(s, v, c)).join("") || `<p class="sd-empty">${Lh("No sankalp at present.", "अभी कोई संकल्प नहीं है।")}</p>`)
      + (past.length ? `<details class="sd-past"><summary>${Lh(`Earlier sankalps (${past.length})`, `पहले के संकल्प (${past.length})`)}</summary>${past.map((v) => vowCard(s, v, c)).join("")}</details>` : "");
  }
  // reading goals set at the end of a prayer page (localStorage "goals", counted from "paath")
  function renderGoals() {
    const goals = _.ls.json("goals", {}), paath = _.ls.json("paath", {}), box = $("[data-sd-goals]");
    const rows = Object.entries(goals && typeof goals === "object" ? goals : {}).filter(([, g]) => +g > 0).map(([id, g]) => {
      const r = PICK.find((x) => x.ref === id); if (!r) return "";
      const n = +(paath[id] || 0);
      return `<a class="result" href="${esc(r.u)}"><b>${Lh(esc(r.en), esc(r.hi))}</b><span class="rn">${n >= g ? Lh("goal reached", "संकल्प पूरा") : Lh(`${n} of ${g}`, `${g} में से ${n}`)}</span></a>`;
    }).join("");
    box.hidden = !rows;
    box.innerHTML = rows ? `<h3 class="sd-h3">${Lh("Reading goals set on prayer pages", "पाठ पृष्ठों पर रखे गए संकल्प")}</h3><div class="results">${rows}</div>` : "";
  }

  /* ---------- Record ---------- */
  function renderRecord(s, c) {
    const none = !Object.keys(s.items).length && !Object.keys(s.arc).length;
    $("[data-sd-norecord]").hidden = !none; $("[data-sd-recordbody]").hidden = none;
    if (none) return;
    const r = _.runs(s, c), td = c.td, cy = +td.slice(0, 4);
    const firstYear = +Object.keys(r.levels)[0].slice(0, 4);
    if (year > cy) year = cy; if (year < firstYear) year = firstYear;
    const keptYear = Object.entries(r.levels).filter(([d, l]) => l === "3" && d.startsWith(String(year))).length;
    $("[data-sd-runs]").innerHTML = [[r.current, "Days kept in a row", "लगातार पूरे दिन"], [r.longest, "Longest run", "सबसे लम्बा क्रम"], [keptYear, `Days kept in ${year}`, `${year} में पूरे दिन`]]
      .map(([n, en, hi]) => `<div class="sd-stat"><b>${Ng(n)}</b><span>${Lh(en, hi)}</span></div>`).join("");
    $("[data-sd-yearl]").innerHTML = Lh(String(year), String(year));
    $('[data-sd-year="-1"]').disabled = year <= firstYear; $('[data-sd-year="1"]').disabled = year >= cy;
    const lev = (d) => r.levels[d] || (d <= td && d >= Object.keys(r.levels)[0] ? _.dayInfo(s, d, c).level : ".");
    const detailFrom = _.addDays(td, -_.DETAIL + 1);
    let h = "";
    // only the months that can have a record: from the first one kept to this month
    const k0 = Object.keys(r.levels)[0], mFrom = year === firstYear ? +k0.slice(5, 7) : 1, mTo = year === cy ? +td.slice(5, 7) : 12;
    for (let m = mFrom; m <= mTo; m++) {
      const first = `${year}-${String(m).padStart(2, "0")}-01`, n = new Date(Date.UTC(year, m, 0)).getUTCDate(), lead = _.wdOf(first);
      let cells = WDI.map(([en, hi]) => `<span class="sd-wh">${Lh(en, hi)}</span>`).join("") + "<span></span>".repeat(lead);
      for (let d = 1; d <= n; d++) {
        const k = `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        if (k > td) { cells += `<span class="sd-c sd-cf"></span>`; continue; }
        const l = lev(k), cls = `sd-c sd-c${l === "." ? "n" : l}${k === td ? " is-today" : ""}${k === dayView ? " is-sel" : ""}`;
        cells += k >= detailFrom ? `<button type="button" tabindex="-1" class="${cls}" data-sd-day="${k}" title="${lang() === "hi" ? devNum(k) : k}"></button>` : `<span class="${cls}"></span>`;
      }
      h += `<div class="sd-month"><h3>${Lh(_.MONL[m - 1], _.MON[m - 1][1])}</h3><div class="sd-cal">${cells}</div></div>`;
    }
    $("[data-sd-yeargrid]").innerHTML = h;
    renderDay(s, c);
    // each practice, the last 30 days
    const from = _.addDays(td, -29), items = _.live(s).filter((it) => it.on.some((p) => !p[1] || p[1] > from));
    $("[data-sd-hist]").innerHTML = items.map((it) => {
      let dueN = 0, doneN = 0, total = 0, strip = "";
      for (let d = from; d <= td; d = _.addDays(d, 1)) {
        const du = _.due(s, it, d, c), dn = du && _.done(s, it, d, c);
        if (du && d !== td) { dueN++; if (dn) doneN++; } else if (du && dn) { dueN++; doneN++; }
        if (it.kind === "text" || it.kind === "japa") total += _.count(s, it, d, c);
        strip += `<i class="${!du ? "h-n" : dn ? "h-y" : "h-0"}"></i>`;
      }
      const tot = it.kind === "japa" && total ? " · " + Lh(`${group(total)} japa`, `${group(total)} जप`) : it.kind === "text" && total ? " · " + Lh(`${group(total)} ${total === 1 ? "reading" : "readings"}`, `${group(total)} पाठ`) : "";
      return `<div class="sd-hrow"><p><b>${titleL(it)}</b>${_.current(it) ? "" : ` <span class="small muted">${Lh("(removed)", "(हटाया गया)")}</span>`}</p><div class="sd-strip" aria-hidden="true">${strip}</div>
        <p class="meta">${dueN ? Lh(`kept on ${doneN} of ${dueN} days it was due`, `जिन ${dueN} दिनों तय था, उनमें से ${doneN} दिन पूरा`) : Lh("not due in these days", "इन दिनों में तय नहीं था")}${tot}</p></div>`;
    }).join("") || `<p class="sd-empty">${Lh("Nothing yet.", "अभी कुछ नहीं।")}</p>`;
  }
  function renderDay(s, c) {
    const td = c.td, d = dayView, info = _.dayInfo(s, d, c);
    let body;
    if (info.sealed) body = `<p class="small muted">${Lh("For days this old only the shade is kept.", "इतने पुराने दिनों का केवल रंग रखा जाता है।")}</p>`;
    else if (!info.due.length) body = `<p class="small muted">${Lh("Nothing was due on this day.", "इस दिन कुछ तय नहीं था।")}</p>`;
    else body = `<ul class="sd-list">${info.due.map((it) => row(s, it, d, c, "d")).join("")}</ul>`;
    $("[data-sd-daypanel]").innerHTML = `<div class="sd-dayhead"><button type="button" class="btn ghost" data-sd-dnav="-1" aria-label="${esc(T("Previous day", "पिछला दिन"))}">‹</button>
      <b>${dateL(d, { long: true, year: true })}</b><button type="button" class="btn ghost" data-sd-dnav="1" aria-label="${esc(T("Next day", "अगला दिन"))}"${d >= td ? " disabled" : ""}>›</button></div>${body}`;
  }

  /* ---------- Your data ---------- */
  const msg = (h) => { $("[data-sd-datamsg]").innerHTML = h; };
  $("[data-sd-export]").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ kind: "mantra-sangraha-sadhana", v: 1, exported: new Date().toISOString(), sadhana: read() }, null, 1)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `my-sadhana-${_.today()}.json`;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    msg(Lh("The backup file (JSON) was saved to your downloads. It is for restoring on another device, not for reading.", "बैकअप फ़ाइल आपके डाउनलोड में सहेजी गई। यह दूसरे डिवाइस पर वापस लाने के लिए है, पढ़ने के लिए नहीं।"));
  });
  $("[data-sd-import]").addEventListener("change", async (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    try {
      if (f.size > 2e6) throw new Error("size");
      const o = JSON.parse(await f.text()), data = o && o.kind === "mantra-sangraha-sadhana" ? o.sadhana : o;
      if (!data || data.v !== 1 || typeof data.items !== "object") throw new Error("shape");
      const inn = _.norm(data), m = _.restore(read(), inn);
      _.write(m);
      const ni = Object.values(inn.items).filter((x) => !x.del).length, nv = Object.values(inn.vows).filter((x) => !x.del).length;
      msg(Lh(`Restored from the file: ${ni} niyam ${ni === 1 ? "item" : "items"} and ${nv} ${nv === 1 ? "sankalp" : "sankalps"}.`, `फ़ाइल से वापस लाया गया: नियम की ${ni} चीज़ें और ${nv} संकल्प।`));
    } catch (er) { msg(Lh("This file is not a copy of My Sadhana from this site.", "यह फ़ाइल इस साइट की ‘मेरी साधना’ की प्रति नहीं है।")); }
    e.target.value = "";
  });
  $("[data-sd-erase]").addEventListener("click", () => {
    if (!confirm(T("Erase your niyam, sankalps and record from this browser? If you are signed in, they are erased from your account too. Download a copy first if you may want them back.", "क्या इस ब्राउज़र से आपका नियम, संकल्प और लेखा मिटा दें? साइन इन हों तो खाते से भी मिट जाएँगे। बाद में चाहिए हों तो पहले प्रति डाउनलोड कर लें।"))) return;
    _.wipe(); msg(Lh("Your sadhana data was erased.", "आपकी साधना का डेटा मिटा दिया गया।"));
  });
  // a one-page niyam card with tick boxes for the coming week
  $("[data-sd-print]").addEventListener("click", () => {
    const s = read(), td = _.today(), items = _.live(s).filter((it) => _.current(it, td));
    const days = [...Array(7)].map((_x, i) => _.addDays(td, i));
    const head = days.map((d) => `<th scope="col">${Lh(_.WDS[_.wdOf(d)][0], _.WDS[_.wdOf(d)][1])}<br>${Lh(String(+d.slice(8)), String(+d.slice(8)))}</th>`).join("");
    const rows = WHEN_ORDER.flatMap((w) => items.filter((it) => it.when === w)).map((it) => `<tr><th scope="row">${titleL(it)}<small>${[it.when ? Lh(_.WHEN[it.when][0], _.WHEN[it.when][1]) : "", targetL(it), it.kind === "vrat" ? daysL(it) : ""].filter(Boolean).join(" · ")}</small></th>${days.map((d) => `<td>${it.kind === "vrat" || (!it.wd.length || it.wd.includes(_.wdOf(d))) ? "<i></i>" : ""}</td>`).join("")}</tr>`).join("");
    const vows = Object.values(s.vows).filter((v) => !v.del && v.st === "a" && s.items[v.item]).map((v) => `<li>${vowTitle(s, v)}, ${Lh("began ", "आरम्भ ")}${dateL(v.start)}</li>`).join("");
    $("[data-sd-card]").innerHTML = `<h2>${Lh("My niyam", "मेरा नियम")}</h2><p>${Lh("From ", "")}${dateL(days[0], { year: true })}${Lh(" to ", " से ")}${dateL(days[6], { year: true })}${Lh("", " तक")}</p>
      ${rows ? `<table><thead><tr><th scope="col"></th>${head}</tr></thead><tbody>${rows}</tbody></table>` : `<p>${Lh("The niyam is empty.", "नियम ख़ाली है।")}</p>`}
      ${vows ? `<h3>${Lh("Sankalp", "संकल्प")}</h3><ul>${vows}</ul>` : ""}<p class="sd-card-foot">${Lh("Mantra Sangraha · My Sadhana", "मन्त्र संग्रह · मेरी साधना")}</p>`;
    document.body.classList.add("sd-printing");
    const done = () => { document.body.classList.remove("sd-printing"); removeEventListener("afterprint", done); };
    addEventListener("afterprint", done);
    print();
  });

  /* ---------- clicks and changes in the lists ---------- */
  const read = () => _.norm(_.ls.json("sadhana", null));
  const edit = (f) => { const s = read(); f(s); _.write(s); };
  root.addEventListener("change", (e) => {
    const t = e.target;
    if (t.matches("[data-sd-tick]")) return edit((s) => _.tick(s, t.dataset.sdTick, t.dataset.sdD, t.checked));
    if (t.matches("[data-sd-weekmark]")) { if (t.checked) _.ls.del("weekmark"); else _.ls.set("weekmark", "off"); return; }
    if (t.matches("[data-sd-wd]")) {
      const id = t.dataset.sdWd, wd = $$(`[data-sd-wd="${id}"]:checked`).map((x) => +x.value);
      if (!wd.length) { t.checked = true; toast(T("Keep at least one day.", "कम से कम एक दिन रखें।")); return; }
      return edit((s) => _.updateItem(s, id, { wd: wd.length === 7 ? [] : wd }));
    }
    if (t.matches("[data-sd-whenof]")) return edit((s) => _.updateItem(s, t.dataset.sdWhenof, { when: t.value }));
    if (t.matches("[data-sd-nof]")) { const n = parseNum(t.value); if (n >= 1 && n <= 1008) edit((s) => _.updateItem(s, t.dataset.sdNof, { n })); else { toast(T("Write a number from 1 to 1008.", "१ से १००८ तक की संख्या लिखें।")); render(); } return; }
    if (t.matches("[data-sd-nameof]")) { const v = t.value.trim(); if (v) edit((s) => _.updateItem(s, t.dataset.sdNameof, { en: v, hi: v })); return; }
    if (t.matches("[data-sd-place]") && t.value !== "custom") { _.ls.set("place", t.value); vr = null; renderVrat(read()); computeVrat(); }
  });
  root.addEventListener("click", (e) => {
    const b = e.target.closest("button, a"); if (!b || !root.contains(b)) return;
    const d = b.dataset;
    if (d.sdCt) return edit((s) => _.addCount(s, d.sdCt, d.sdD, +d.sdBy));
    if (d.sdMove) return edit((s) => {
      const list = _.live(s).filter((it) => _.current(it)), i = list.findIndex((it) => it.id === d.sdMove), j = i + +d.sdBy;
      if (i < 0 || j < 0 || j >= list.length) return;
      [list[i], list[j]] = [list[j], list[i]]; list.forEach((it, k) => { if (it.o !== k + 1) _.updateItem(s, it.id, { o: k + 1 }); });
    });
    if (d.sdRemove) { if (confirm(T("Remove this from your niyam? Its past days stay in the record.", "इसे नियम से हटाएँ? इसके बीते दिन लेखे में बने रहेंगे।"))) { openItems.delete(d.sdRemove); edit((s) => _.removeItem(s, d.sdRemove)); } return; }
    if (d.sdRestart) { if (confirm(T("Start this reading plan again from the first reading?", "यह पाठ-क्रम फिर से पहले पाठ से शुरू करें?"))) edit((s) => _.updateItem(s, d.sdRestart, { ps: _.today() })); return; }
    if (d.sdVact) {
      const id = d.sdVid, act = d.sdVact;
      if (act === "remove" && !confirm(T("Remove this sankalp? The days you kept stay in the record.", "यह संकल्प हटाएँ? निभाए गए दिन लेखे में बने रहेंगे।"))) return;
      if (act === "close" && !confirm(T("Close this sankalp without completing it?", "क्या यह संकल्प अधूरा ही समाप्त करें?"))) return;
      const note = act === "note" ? ($(`[data-sd-vnoteof="${id}"]`) || {}).value : undefined;
      edit((s) => _.vowAct(s, id, act, note));
      if (act === "done") toast(T("Sankalp marked complete", "संकल्प पूर्ण हुआ"));
      return;
    }
    if (d.sdYear) { year += +d.sdYear; renderRecord(read(), cx()); return; }
    if (d.sdDay) { dayView = d.sdDay; renderRecord(read(), cx()); const p = $("[data-sd-daypanel]"); p.scrollIntoView({ block: "nearest" }); const f = $("[data-sd-dnav]", p); if (f) f.focus({ preventScroll: true }); return; }
    if (d.sdDnav) { const nd = _.addDays(dayView, +d.sdDnav); if (nd <= _.today()) { dayView = nd; if (+nd.slice(0, 4) !== year) year = +nd.slice(0, 4); keepFocus(() => renderRecord(read(), cx())); } return; }
    if (d.sdQuickadd) {
      const spec = quickSpec(QUICK[+d.sdQuickadd]);
      edit((s) => _.addItem(s, spec));
      if (spec.kind === "vrat") toast(T("Added. It appears here on the day it falls.", "जोड़ा गया। जिस दिन व्रत होगा, यहाँ दिखेगा।"));
      const nx = $("[data-sd-today] [data-sd-quickadd]") || $("[data-sd-today] input"); if (nx) nx.focus({ preventScroll: true });
      return;
    }
    if (b.matches("[data-sd-openadd]")) { const a = $("[data-sd-addbox]"); root.classList.remove("sd-new"); a.open = true; a.scrollIntoView({ block: "start" }); const f = $("[data-sd-q]"); if (f && f.offsetParent) f.focus({ preventScroll: true }); }
  });
  root.addEventListener("toggle", (e) => { const t = e.target; if (t.matches && t.matches("[data-sd-item]")) t.open ? openItems.add(t.dataset.sdItem) : openItems.delete(t.dataset.sdItem); }, true);

  /* ---------- render everything ---------- */
  function render(s) {
    s = s && s.items ? s : read();
    const c = cx();
    // nothing kept yet: only the choices are shown; the sankalp, the record and the list of sections come with the first item
    if (began === null) began = !_.live(s).length;
    root.classList.toggle("sd-new", !Object.keys(s.items).length && !Object.keys(s.arc).length && !Object.keys(s.vows).length && !Object.keys(_.ls.json("goals", {}) || {}).length && !$("[data-sd-addbox]").open);
    root.classList.add("sd-on");
    keepFocus(() => {
      renderToday(s, c); renderVrat(s); renderItems(s); renderVowForm(s); renderVows(s, c); renderGoals(); renderRecord(s, c);
    });
  }
  S.onChange(render);
  document.addEventListener("langchange", () => { optText(root); fixNums(); render(); showKind(); });
  // a link from another page straight to the niyam, a sankalp or the record shows those parts even while they are empty
  if (/^#sd-(niyam|sankalp|record)/.test(location.hash) && !_.live(read()).length) $("[data-sd-addbox]").open = true;
  render();
  optText(root); fixNums(); showKind();
  { const d = $("[data-sd-vdate]"); d.value = _.today(); d.min = _.addDays(_.today(), -30); }
  $("[data-sd-weekmark]").checked = _.ls.get("weekmark") !== "off";
  // the add-to-practice links on other pages arrive with #sd-niyam: open the item list there
  computeVrat();
})();
