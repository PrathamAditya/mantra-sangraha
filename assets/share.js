/* Sharing beyond a link: a verse or mantra drawn as an image (the site's own fonts, with its source and the site
   address printed on it), and today's panchang or the verse of the day copied as WhatsApp text. Needs app.js (window.MS).
   Everything is made in the browser; this script sends nothing anywhere. */
(function () {
  "use strict";
  const MS = window.MS; if (!MS) return;
  const { T, Lh, lang, devNum, toast, copyText } = MS;
  const SITE = "https://mantra.amoebax.in";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ICON_IMG = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 5h16v14H4zM4 16l4.5-4.5 3.5 3.5 3-3 5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
  // the text of an element as it is on screen: only the reader's language, the chosen script, line breaks kept
  const seen = (el) => !!el && el.getClientRects().length > 0;
  const text = (el) => (seen(el) ? el.innerText.replace(/[ \t]*\n[ \t]*/g, "\n").replace(/\n{2,}/g, "\n").trim() : "");
  const inLang = (el) => { const s = el && ($(":scope .l-" + lang(), el) || el); return s ? s.textContent.replace(/\s+/g, " ").trim() : ""; };

  /* ---------- what goes on the picture ---------- */
  // the source line of a verse, from the credits the page prints
  function verseSource(li) {
    const hi = lang() === "hi";
    if (location.pathname.startsWith("/gita/")) {
      const t = hi ? "पाठ: संस्कृत विकिस्रोत" : "Text: Sanskrit Wikisource";
      const en = !hi && seen($(".vmeaning", li)) ? ". English: Swami Swarupananda, 1909" : "";
      return en ? t + en : seen($(".vhi", li)) ? t + (hi ? "। हिन्दी अर्थ: तिलक, गीतारहस्य (अनुवाद माधवराव सप्रे)" : ". Hindi meaning: Tilak, Gita Rahasya (tr. Madhavrao Sapre)") : t;
    }
    const dt = $$(".r-credit dt").find((d) => d.textContent.includes("Text taken from"));
    const first = dt && $("li", dt.nextElementSibling);
    if (!first) return "";
    const copy = first.cloneNode(true); $$(".lic", copy).forEach((x) => x.remove());
    const t = inLang(copy);
    if (/not recorded|दर्ज नहीं/.test(t)) return hi ? "प्रचलित पारम्परिक पाठ, स्रोत दर्ज नहीं" : "Popular traditional version, source not recorded";
    return (hi ? "स्रोत: " : "Source: ") + t.replace(/,? (revision|संशोधन) [0-9०-९]+/, "");
  }
  function fromVerse(li) {
    const hi = lang() === "hi", wrap = li.closest(".read-wrap"), gita = location.pathname.match(/^\/gita\/(\d+)\//);
    const title = gita ? (hi ? "श्रीमद्भगवद्गीता" : "Bhagavad Gita") : (wrap && wrap.dataset[hi ? "titleHi" : "titleEn"]) || inLang($("main h1"));
    const vk = $(".vk", li) && $(".vk", li).cloneNode(true);
    if (vk) $$(".star", vk).forEach((x) => x.remove());   // "well-known verse" is not part of the verse's name
    const label = vk ? inLang(vk) : "", blocks = [];
    const add = (el, kind) => { const t = text(el); if (t) blocks.push({ kind, text: t, el }); };
    add($(".speaker", li), "speaker"); add($(".vx", li), "verse"); add($(".rom", li), "rom");
    $$(".vmeaning:not(.gv-plain), .vhi", li).forEach((m) => {
      const a = m.classList.contains("gv-with") && $("a", m);   // translated together with an earlier verse: the meaning stands there
      add(a ? $(".vmeaning", $(a.getAttribute("href"))) : m, "meaning");
    }); add($(".vref", li), "speaker");
    return { title, label, blocks, source: verseSource(li), name: (wrap ? wrap.dataset.text : gita ? "gita-" + gita[1] : "verse") + "-" + li.id };
  }
  function fromMantra(card) {
    const hi = lang() === "hi", blocks = [];
    const add = (el, kind) => { const t = text(el); if (t) blocks.push({ kind, text: t, el }); };
    add($(".sa", card), "verse"); add($(".rom", card), "rom"); add($(".meaning", card), "meaning");
    return { title: inLang($("h3", card)), label: "", blocks, source: card.getAttribute(hi ? "data-src-hi" : "data-src-en") || "", name: card.dataset.id };
  }
  function fromVotd(box) {
    const hi = lang() === "hi", a = $("a[href^='/gita/']", box), blocks = [];
    const add = (el, kind) => { const t = text(el); if (t) blocks.push({ kind, text: t, el }); };
    add($(".sa", box), "verse"); add($(".rom", box), "rom"); add($(".vmeaning", box), "meaning");
    return { title: hi ? "श्रीमद्भगवद्गीता" : "Bhagavad Gita", label: a ? text(a) : "", blocks,
      source: hi ? "पाठ: संस्कृत विकिस्रोत" : "Text: Sanskrit Wikisource", name: "gita-" + (a ? a.getAttribute("href").replace(/\D+/g, "-").replace(/^-|-$/g, "") : "verse") };
  }

  /* ---------- drawing ---------- */
  // paper and ink of the light theme, whatever the reader is using: the picture is read in someone else's chat
  const INK = { bg: "#faf8f3", ink: "#1c1713", muted: "#5e5549", line: "#dcd5c7", gold: "#7a5714", accent: "#a9301a", sa: "#22285a" };
  const fam = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "serif";
  function styles(k) {
    return {
      title: { size: 50 * k, weight: 600, family: fam("--head"), color: INK.accent, lh: 1.35, gap: 0 },
      label: { size: 30 * k, weight: 400, family: fam("--sans"), color: INK.muted, lh: 1.5, gap: 6 },
      speaker: { size: 36 * k, weight: 400, family: fam("--display"), color: INK.gold, lh: 1.6, gap: 26 },
      verse: { size: 52 * k, weight: 400, family: fam("--display"), color: INK.sa, lh: 1.75, gap: 26 },
      rom: { size: 30 * k, weight: 400, family: fam("--sans"), color: INK.muted, lh: 1.55, gap: 26, italic: true },
      meaning: { size: 34 * k, weight: 400, family: fam("--sans"), color: INK.ink, lh: 1.6, gap: 34 },
      source: { size: 25 * k, weight: 400, family: fam("--sans"), color: INK.muted, lh: 1.55, gap: 0 },
      site: { size: 30 * k, weight: 600, family: fam("--head"), color: INK.accent, lh: 1.5, gap: 8 }
    };
  }
  const fontOf = (s) => `${s.italic ? "italic " : ""}${s.weight} ${Math.round(s.size)}px ${s.family}`;
  // lines that fit the width; a danda or a verse number never starts a line
  function wrap(ctx, str, max) {
    const out = [];
    for (const para of String(str).split("\n")) {
      const words = para.replace(/॥ ([0-9०-९.]+) ॥/g, "॥\u00a0$1\u00a0॥").replace(/ (?=[।॥])/g, "\u00a0").split(/ +/).filter(Boolean);
      let line = "";
      for (const w of words) {
        const t = line ? line + " " + w : w;
        if (line && ctx.measureText(t).width > max) { out.push(line); line = w; } else line = t;
      }
      if (line) out.push(line);
    }
    return out;
  }
  async function draw(card) {
    const hi = lang() === "hi", W = 1080, PAD = 100, MAX = W - 2 * PAD;
    const site = hi ? "मन्त्र संग्रह · mantra.amoebax.in" : "Mantra Sangraha · mantra.amoebax.in";
    const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
    // the reader may have chosen another script for Sanskrit: each block is drawn in the font it has on the page
    const style = (st, b) => { const s = { ...st[b.kind] }; if (b.el) { const cs = getComputedStyle(b.el); s.family = cs.fontFamily || s.family; } return s; };
    let k = 1, rows, foot, height;
    for (;;) {
      const st = styles(k);
      const head = [{ kind: "title", text: card.title }, card.label ? { kind: "label", text: card.label } : null].filter(Boolean);
      const body = [...head, ...card.blocks];
      const tail = [card.source ? { kind: "source", text: card.source } : null, { kind: "site", text: site }].filter(Boolean);
      await Promise.all([...body, ...tail].map((b) => (document.fonts && document.fonts.load ? document.fonts.load(fontOf(style(st, b)), b.text).catch(() => {}) : null)));
      const lay = (list) => list.map((b) => { const s = style(st, b); ctx.font = fontOf(s); const lines = wrap(ctx, b.text, MAX); return { s, lines, h: lines.length * s.size * s.lh, gap: s.gap * k }; });
      rows = lay(body); foot = lay(tail);
      height = rows.reduce((n, r) => n + r.h + r.gap, 0) + foot.reduce((n, r) => n + r.h + r.gap, 0) + 3 * PAD;
      if (height <= 2160 || k < 0.6) break;
      k *= 0.86;
    }
    canvas.width = W; canvas.height = Math.max(1080, Math.ceil(height));
    ctx.fillStyle = INK.bg; ctx.fillRect(0, 0, W, canvas.height);
    ctx.lineWidth = 2; ctx.strokeStyle = INK.line; ctx.strokeRect(40, 40, W - 80, canvas.height - 80);
    ctx.lineWidth = 1; ctx.strokeRect(50, 50, W - 100, canvas.height - 100);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const put = (list, y) => {
      for (const r of list) {
        y += r.gap; ctx.font = fontOf(r.s); ctx.fillStyle = r.s.color;
        for (const line of r.lines) { const step = r.s.size * r.s.lh; ctx.fillText(line, W / 2, y + step / 2); y += step; }
      }
      return y;
    };
    const footH = foot.reduce((n, r) => n + r.h + r.gap, 0), bodyH = rows.reduce((n, r) => n + r.h + r.gap, 0);
    const footY = canvas.height - 82 - footH;
    put(rows, Math.max(82, (footY - bodyH) / 2 + 10));
    ctx.fillStyle = INK.gold; ctx.fillRect(W / 2 - 60, footY - 30, 120, 2);
    put(foot, footY);
    return canvas;
  }
  async function deliver(canvas, name, title) {
    const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
    if (!blob) { toast(T("Could not make the image. Try again.", "चित्र नहीं बन सका। फिर आज़माएँ।")); return; }
    const file = new File([blob], name + ".png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      // a share sheet the reader closed is the end of it; any other failure saves the file instead
      try { await navigator.share({ files: [file], title }); return; } catch (e) { if (e && e.name === "AbortError") return; }
    }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast(T("Image saved", "चित्र सहेजा गया"));
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest && e.target.closest("[data-share-img]"); if (!b || b.disabled) return;
    const li = b.closest("li.verse"), mc = b.closest(".mcard"), vd = b.closest("#votd");
    const card = li ? fromVerse(li) : mc ? fromMantra(mc) : vd ? fromVotd(vd) : null;
    if (!card || !card.blocks.length) return;
    b.disabled = true;
    try { await deliver(await draw(card), card.name, card.title); }
    catch (err) { if (window.console) console.error(err); toast(T("Could not make the image. Try again.", "चित्र नहीं बन सका। फिर आज़माएँ।")); }
    b.disabled = false;
  });

  /* ---------- WhatsApp text: *bold* headings, the link at the end ---------- */
  const copied = async (s) => toast((await copyText(s)) ? T("Copied. Paste it in WhatsApp.", "कॉपी हुआ। व्हाट्सऐप में चिपकाएँ।") : T("Could not copy. Try again.", "कॉपी नहीं हो सका। फिर आज़माएँ।"));
  const waLabel = () => Lh("Copy for WhatsApp", "व्हाट्सऐप के लिए कॉपी");
  function votdText(box) {
    const hi = lang() === "hi", a = $("a[href^='/gita/']", box);
    const head = `*${hi ? "गीता, आज का श्लोक" : "Bhagavad Gita, verse of the day"}${a ? ` (${text(a)})` : ""}*`;
    const rom = text($(".rom", box)), m = text($(".vmeaning", box));
    return [head, text($(".sa", box)), rom ? "\n" + rom : "", m ? `\n${hi ? "अर्थ" : "Meaning"}: ${m}` : "", "", SITE + (a ? a.getAttribute("href") : "/gita/")]
      .filter((x, i) => x || i === 4).join("\n");
  }
  const MON = [["January", "जनवरी"], ["February", "फ़रवरी"], ["March", "मार्च"], ["April", "अप्रैल"], ["May", "मई"], ["June", "जून"], ["July", "जुलाई"], ["August", "अगस्त"], ["September", "सितम्बर"], ["October", "अक्टूबर"], ["November", "नवम्बर"], ["December", "दिसम्बर"]];
  const WD = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]];
  // the day view of /panchang/ (the event detail panchang-page.js sends)
  function panchangText({ D, ev, pl, y, m, d }) {
    const hi = lang() === "hi", P = window.Panchang, i = hi ? 1 : 0;
    const pad = (n) => String(n).padStart(2, "0"), N = (n) => (hi ? devNum(n) : String(n)), nm = (o) => (hi ? o.hi : o.en);
    const tp = (ms) => {
      const x = P.local(pl, Math.round(ms / 60000) * 60000);
      const t = hi ? `${devNum(pad(x.h))}:${devNum(pad(x.mi))}` : `${x.h % 12 || 12}:${pad(x.mi)} ${x.h < 12 ? "am" : "pm"}`;
      if (x.d === d && x.m === m) return t;
      return hi ? `${N(x.d)} ${MON[x.m - 1][1]}, ${t}` : `${t}, ${x.d} ${MON[x.m - 1][0].slice(0, 3)}`;
    };
    const paksha = (p) => (p === "S" ? (hi ? "शुक्ल" : "Shukla") : (hi ? "कृष्ण" : "Krishna"));
    const limb = (label, list, name) => `${label}: ` + list.map((x) => `${name ? name(x) : nm(x)} (${hi ? `${tp(x.end)} तक` : `until ${tp(x.end)}`})`).join(", ");
    const M = D.muhurta || {}, range = (r) => (hi ? `${tp(r[0])} से ${tp(r[1])} तक` : `${tp(r[0])} to ${tp(r[1])}`);
    const masa = D.masa ? `${D.masa.adhika ? (hi ? "अधिक " : "Adhika ") : ""}${nm(D.masa)} ` : "";
    const place = hi ? pl.hi || pl.en : pl.en;
    const out = [
      `*${hi ? "पंचांग" : "Panchang"}${place ? ", " + place : ""}*`,
      `${WD[D.wd][i]}, ${N(d)} ${MON[m - 1][i]} ${N(y)}`,
      `${masa}${paksha(D.paksha)}${hi ? " पक्ष, विक्रम संवत् " : " paksha, Vikram Samvat "}${N(D.samvat.vikram)}`,
      "",
      limb(hi ? "तिथि" : "Tithi", D.tithi, (x) => `${paksha(x.p)} ${nm(x)}`),
      limb(hi ? "नक्षत्र" : "Nakshatra", D.nakshatra),
      limb(hi ? "योग" : "Yoga", D.yoga),
      limb(hi ? "करण" : "Karana", D.karana),
      D.sunrise && D.sunset ? (hi ? `सूर्योदय ${tp(D.sunrise)}, सूर्यास्त ${tp(D.sunset)}` : `Sunrise ${tp(D.sunrise)}, sunset ${tp(D.sunset)}`) : "",
      M.rahu ? `${hi ? "राहुकाल" : "Rahu kaal"}: ${range(M.rahu)}` : "",
      M.abhijit ? `${hi ? "अभिजित् मुहूर्त" : "Abhijit muhurta"}: ${range(M.abhijit)}` : "",
      ev.length ? `\n*${hi ? "व्रत और पर्व" : "Vrats and festivals"}*\n${ev.map(nm).filter(Boolean).join("\n")}` : ""
    ].filter((x, j) => x || j === 3);
    const q = `?d=${y}-${pad(m)}-${pad(d)}${pl.key && pl.key !== "custom" ? "&p=" + pl.key : ""}`;
    return out.join("\n") + `\n\n${SITE}/panchang/${q}`;
  }

  /* ---------- the buttons this script adds ---------- */
  // every verse on a reader page
  $$("li.verse .vacts").forEach((box) => box.insertAdjacentHTML("beforeend",
    `<button type="button" class="vimg" data-share-img>${ICON_IMG}<span>${Lh("Share image", "चित्र भेजें")}</span></button>`));
  // the verse of the day on the home page, which app.js draws after its data arrives
  const votd = $("#votd");
  if (votd) {
    const add = () => {
      if (!$(".sa", votd) || $(".sh-row", votd)) return;
      votd.insertAdjacentHTML("beforeend", `<p class="sh-row"><button type="button" class="btn ghost" data-share-img>${ICON_IMG}${Lh("Share as image", "चित्र के रूप में भेजें")}</button> <button type="button" class="btn ghost" data-wa-votd>${waLabel()}</button></p>`);
    };
    new MutationObserver(add).observe(votd, { childList: true }); add();
    votd.addEventListener("click", (e) => { if (e.target.closest("[data-wa-votd]")) copied(votdText(votd)); });
  }
  // the day view of /panchang/: one button under the date, drawn again with each day
  const pc = $("[data-pc]");
  if (pc) {
    let day = null;
    const add = (d) => {
      day = d;
      // after "now and next" when the day has it: what is running now is what people come for
      const leaf = d && ($(".pc-day .pn-top", pc) || $(".pc-day .pc-leaf", pc));
      if (leaf && !$(".sh-row", pc)) leaf.insertAdjacentHTML("afterend", `<p class="sh-row noprint"><button type="button" class="btn ghost" data-wa-day>${waLabel()}</button><button type="button" class="btn ghost pc-print2" data-pc-print>${Lh("Print", "छापें")}</button></p>`);
    };
    pc.addEventListener("pc:day", (e) => add(e.detail));
    pc.addEventListener("click", (e) => { if (day && e.target.closest("[data-wa-day]")) copied(panchangText(day)); });
    add(pc.pcDay);
  }
})();
