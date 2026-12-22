# PROGRESS LOG

One entry per loop cycle: what was dispatched, what landed, what was checked,
and the exact evidence. Status values: RUNNING, DONE, BLOCKED (with the reason
and the 3 attempts made), SKIPPED.

Stop conditions for the loop: every high/medium roadmap task is DONE, a
credential or network blocks all the rest, or 20 cycles are complete (then
write HANDOFF.md).

## Cycle 1 - 17 Dec 2026

Dispatched in parallel:
- @research-painpoints: real problems people post about Hindu scripture and
  practice sites (Reddit, StackExchange, Quora, comments), with opened links.
- @research-sources: `data/sources_catalog.json` - teachers, mathas,
  sampradayas, archives, verified by fetching each URL.
- @architect-search: `ARCHITECTURE_SEARCH.md` - the three search designs,
  tradeoffs, recommended MVP.

Planned from this cycle: synthesize the three reports into RESEARCH.md and
roadmap.md, re-rank, then dispatch one [NEXT] build task and the reviewer.

Results so far:
- R1 pain points: DONE - 11 verified threads, RESEARCH.md.
- R2 sources catalog: DONE - data/sources_catalog.json, 46 entries, 45 URLs verified.
- R3 search architecture: DONE - ARCHITECTURE_SEARCH.md (209 lines), local lexical index recommended.
- X1 habit/contribution brief: DONE - RESEARCH.md.
- B1 sources page: DONE - @builder in worktree rd/sources; reviewed, one filter fix
  (group headings stayed only while an entry under them showed), merged.
- B2 first step: DONE - tools/search-eval.mjs; baseline precision@5 0.210,
  hit@5 18/20, MRR 0.758; negative query "quantum physics" 0 results.



## Cycle 3 - 17 Dec 2026

Focus (owner): the whole UI, elegant, with flares and a touch of animation.
Approach: design-system phases D1-D4 in roadmap.md, since screenshots cannot
be judged here; every step is checked by the page matrix and axe.

Status: Cycle 3 first batch DONE - motion tokens and hover transitions, one page fade,
the primary button treatment unified, DESIGN.md written. 343 pages checked
(EN 1280, HI dark 390), 0 bad, axe EN 0 violations. Per-module heading rhythms
left for the owner to judge. Cycle 2 (search key) is still in its worktree.

## Cycle 2 - 17 Dec 2026

- Search key module: DONE - assets/search-key.js (Devanagari / IAST / plain
  roman -> SLP1, documented fold key) with tools/search-key-test.mjs.
  Builder in worktree rd/searchkey; reviewed (one duplicate matra bug found
  and fixed), merged. 30 tests pass.
- Search ranking integration: DONE - merged from rd/searchint after review
  (the key script is hoisted before app.js so the order is guaranteed).
  Eval: precision@5 0.210 -> 0.240, hit@5 18/20 -> 20/20, MRR 0.758 ->
  0.858, no query worse, negative query still empty. 343 pages checked:
  0 bad, axe 0 violations.
Status: Cycle 2 DONE.

## Cycle 3, second batch - 17 Dec 2026

- UI design-system agent (rd/ui): DONE - a dependency-free contrast checker
  (tools/check/contrast-check.mjs; 97 gated pairs, 0 failures), one
  --sec-gap rhythm with the per-module overrides removed, one documented
  exception, and DESIGN.md updated. One sky colour darkened for AA.
- Reviewed and merged into main. After the merge: 343 pages 0 bad (EN 1280,
  HI dark 390), axe 0 violations in both, html-audit clean, contrast exit 0.
Status: Cycle 3 DONE for the measurable part; the remaining look decisions
need the owner's eye (see roadmap.md).

## Cycle 4 - 17 Dec 2026

- U1 (habit): DONE - @builder in worktree rd/habit; reviewed and merged.
  A day is marked only from dated records (sadhana days, japa log, mala
  per-day log); the undated paath total never marks a day, and a vrat entry
  does not count. Seven dots, no number, hideable (`weekmark=off`), restored
  from a checkbox on /sadhana/. Playwright test ALL PASS.
- After the merge: 343 pages 0 bad (EN 1280, HI dark 390), axe EN 0
  violations, contrast exit 0.
Status: RUNNING (next: U2 or C1).

## Cycle 5 - 17 Dec 2026

- C1 (contribution): DONE - the reader correction link opens a quiet form
  (what is wrong, what should it be, source or link); the fields fill the
  mailto draft, nothing is sent from the page. Tested in Chrome (the draft
  carries the page URL, text id and the typed fields). 343 pages 0 bad,
  axe 0 violations in EN and HI dark.
Status: DONE; next in the backlog: U2, C2, verse-level search records.

## Cycle 6-15 plan started - 17 Dec 2026

The owner asked for the next ten cycles, researched and started with several
agents. The plan is in roadmap.md ("Next ten cycles"). Dispatched in parallel:
- C6 search stage 2 (synonym groups + full Gita verse citations), rd/search2
- C7 keep a text offline on purpose + a list on /saved/, rd/offline
- C8 Vishnu Sahasranama from public-domain witnesses (may end [BLOCKED] if
  the Sanskrit witnesses are not trustworthy - that is allowed), rd/vs
Status: RUNNING (three agents).

## Cycles 6-8 - 17 Dec 2026

- C6 search stage 2: DONE - synonym groups and merged verse ranking.
  Eval: P@5 .250, hit@5 20/20, MRR .892 (was .240/20/20/.858); no query
  worse, negative query empty. 35 key tests.
- C7 keep offline: DONE - the SW message handler (same-site only), the
  reader toggle, the /saved/ list with removal. Browser test offline:
  all offline checks passed.
- C8 Vishnu Sahasranama: DONE - it was already on the site, so the agent
  added the source check and credit instead of a duplicate; 4 witnesses,
  108 name verses, 1000 names, no name changed, no English meaning.
- After merging all three: 343 pages 0 bad (EN 1280, HI dark 390), axe EN
  0 violations, contrast exit 0. Deployed. Worktrees removed.
Status: RUNNING (next: C9-C15).

## Wave 3 - 17 Dec 2026 (in flight)

- C11 printable panchang: DONE - merged from rd/print (Print button prints the
  day sheet, 1 A4 page in EN and HI, print-only h1, controls hidden). Targeted
  checks after merge: /panchang/ 0 bad EN and HI dark, axe 0, contrast 0.
- Running: C9 notes (rd/notes), C12 sources batch 2 (rd/src2), C13 precache
  trim (rd/sw), C15 Firefox + push tests (rd/xb).
Status: RUNNING.

## C15 - 17 Dec 2026

- Cross-browser: DONE - tools/check/firefox-check.mjs drives headless Firefox
  through geckodriver's WebDriver API (the snap wrapper is detected and the
  real binary used). 8 page types: navigation, title, no horizontal overflow,
  main text - all pass, re-run on main after the merge.
- Push helpers: tools/push-test.mjs - 18 assertions (nextDaily across both
  DST changes and a missing hour, cleanDue URL/limits, validTz,
  cleanEndpoint), 18 passed. Merged; no site change (tools only).

## Wave 3 results - 17 Dec 2026

- C9 private verse notes: DONE - merged from rd/notes after review; 38/38
  browser tests on main (add, reload, /saved/, second text, remove, print
  hidden, no note in the served HTML, Hindi labels). Removal has no
  tombstone (same as bookmarks sync).
- C12 sources batch 2: DONE - 71 sources in 18 tradition groups; 25 added,
  every URL fetched, 4 kept unverified (they did not open). Hindi labels for
  the new traditions added.
- C13 precache trim: DONE - the SW install now fetches 3 files instead of
  10: 827 KB raw / 207 KB gzip -> 368 KB raw / 84 KB gzip (123 KB gzip
  saved per first visit). Offline after visiting still works (reader and
  /japa/ tested).
- After merging all: 343 pages 0 bad (EN 1280, HI dark 390), axe 0 in EN
  and HI dark, html-audit clean. Deployed.
Status: RUNNING (next: C10, C14, and the rest of the 50-wave plan).

## C14 - 17 Dec 2026

- Build split, first step: DONE - the transliteration helpers moved to
  build/translit.mjs (imported by build.mjs) with a byte-identical output:
  a SHA-256 manifest of all 539 files under public/ (build stamp normalised)
  is empty when diffed. On main after merge: build 343 pages, search eval
  unchanged (P@5 .250, 20/20, MRR .892), html-audit clean.

## C10 - 17 Dec 2026

- Daily practice finish: DONE - the Now card gets a sadhana button only
  when the shloka really has a mantra id (no invented items; otherwise the
  puja-vidhi link stays), and the reader gets a persisted "read straight"
  toggle that hides meanings (print keeps the state). 22 Playwright checks
  pass on main after the merge.
Status: wave 4 DONE (C10, C14).

## Muhurta research - 18 Dec 2026

- DONE - MUHURTA.md: vivaha (20 rules) and griha pravesh (18 rules) from the
  Muhurta Chintamani on sa.wikisource (chapters 1, 2, 5, 6, 13), each rule
  tagged by source type and by whether the engine can compute it (11 and 9
  fully today), plus a UI sketch and the honest limits. Nothing from
  Dharmasindhu/Nirnaya Sindhu is cited because no scan was opened.

## Who expansion - 18 Dec 2026

- DONE - 10 characters added (Janaka, Urmila, Kausalya, Kaikeyi, Sumitra,
  Vyasa, Vidura, Gandhari, Shakuni, Drupada) with bilingual entries and
  edges whose sources are shown beside each relation. Sources opened:
  Valmiki Ramayana Bala Kanda (14, 15, 18, 73), Mahabharata Adi Parva
  (115, 119, 129, 137, 141, 149, 154, 169), Gita 3.20 and 18.75.
  Unsourced points are named in the entries (Urmila's parentage, Kaikeyi's
  boon, Shakuni's dice game). Merged; /who/ 0 bad (EN 1280, HI dark 390),
  axe 0 violations, html-audit clean.

## Lalita Trishati - 18 Dec 2026

- [BLOCKED] The Wikisource bhashya transcription (rev 288567, 1910 Vani Vilas
  scan) yields 296 well-formed names of 300 positions, with visible OCR
  damage (truncated names, a page header inside a name). The natural
  structure is 100/120/80 names per Panchadashi syllable, not 100/100/100.
  No file was added (a wrong name is worse than no text). A person with the
  page images can unblock it.

## Muhurta finder MVP - 18 Dec 2026

- DONE - /muhurta/: vivaha or griha pravesh, a date range and the saved
  place; only the MUHURTA.md rules the engine can compute are applied
  (11 vivaha, 9 griha pravesh), each reason tagged text/commentary and
  citing its MC chapter.verse, with the not-checked list (lagna, personal
  kundli, family custom) and the purohit line. Range capped at 120 days.
  Engine in Node: 5 vivaha / 8 griha pravesh days in 91 days, ~0.7 s.
  Merged; /muhurta/ 0 bad (EN 1280, HI dark 390), axe 0 in both, contrast 0.

## Tag proposals - 18 Dec 2026

- DONE - the reader correction form has an optional "suggest a tag" select
  (weekday / occasion / six festivals / free text). The tag goes into the
  mail draft only; nothing is stored or sent. The form and About say the
  owner adds a tag after review. 22 Playwright assertions; merged, /read/ and
  /about/ 0 bad, axe 0.

## Handover to a vision model - 18 Dec 2026

- The owner will hand the visual review to an image-capable model. The list
  of what needs eyes (page types, widths, languages, themes, print, the sky
  phases, the Devanagari digits) is now a section in roadmap.md, together
  with what stays blocked for a person or a credential.
- Docs refreshed to the current counts: 344 pages, 83 mantras, 188 long
  texts, 71 sources.

## Verse-level Gita search records - 18 Dec 2026

- DONE - gita-verses.json is now {meta, v:[...]}: each of the 700 verses has
  its chapter.verse key, chapter, verse, URL, Sanskrit, roman and (for the 18
  famous) English meaning; the file meta carries the text id, the parva and
  the licence lines. A verse row shows "Gita 2.47 · <chapter name> ·
  Mahabharata, Bhishma Parva" and links to the verse.
- Eval with 23 queries (3 verse-level added): P@5 .252, hit@5 23/23,
  MRR .906; the original 20 unchanged at .250/20/20/.892; negative query
  still empty. Only 3 consumers of the file exist and all were updated.
- Merged: 344 pages 0 bad (EN 1280, HI dark 390), axe EN 0 violations,
  html-audit clean. Deployed.

## Roadmap close-out - 18 Dec 2026

- P3 dosha rules: DONE - each dosha label in the matching results carries its
  rule beside it: Nadi (Muhurta Chintamani 6.34, cancellations 6.35), Bhakoot
  (6.31, exceptions 6.32), Gana (6.29-30, exceptions 6.33 and 6.35), Mangal
  dosha (Mars in 1, 2, 4, 7, 8 or 12 from Lagna, Moon or Venus; later
  practice, BPHS 80.47 counts from the Lagna only, 1, 4, 7, 8, 12). The kundli
  "For matching" note carries the same BPHS 80.47 line. Playwright: 4 rule
  lines rendered in EN and HI with no Latin leak; /kundli/match/ 0 bad
  (EN 1280, HI dark 390), axe 0, contrast exit 0, html-audit clean.
- B3 source-suggestion form: DONE - /sources/ has a small form (source name,
  link, tradition/language, note) that fills a mail draft; nothing is sent
  from the page. Playwright: mailto body carries all fields; Hindi mode has
  no Latin left; /sources/ 0 bad (EN 1280, HI dark 390), axe 0.
- Tags closed: P5 and U2 were completed by C10 (read straight; Now sadhana
  button), C2 by the reader tag-suggestion form (owner review in place of
  two reviewers), C13 by the precache trim (827/207 -> 368/84 KB raw/gzip).
- After this the only [BLOCKED] roadmap item is Lalita Trishati; the rest is
  the vision-model review list or the person/credential list in roadmap.md.
- Full matrix after the commit: 344 pages 0 bad (EN/light/1280, HI/dark/390),
  axe 0 violations, html-audit clean, contrast exit 0. Pushed and deployed.

## Vision pass - 18 Dec 2026 (branch rd/vision)

- Reviewed by eye with screenshots (/tmp/opencode/vision-shots/): 18 page
  types at 320/390/768/1280/1440, EN+HI, light+dark, four sky phases, and
  print (reader in dark, panchang day sheet, saved). No overflow, clipping,
  low-contrast or dark-mode light-surface defects; Hindi Devanagari-only;
  Tiro digits correct; print black-on-paper; sky band legible in all phases.
- DONE item 2a: one button scale as :root tokens (--btn-sm .86rem/5x12,
  --btn .94rem/8x16, --btn-cta .95rem/9x18). .btn/.btn.primary/.done-btn/
  .playall and calendar/sadhana/mala overrides use the tokens; mala keeps a
  44px touch height; the day-stepper keeps its own type. DESIGN.md updated.
- DONE readable measure: --measure 72ch on .pc-gloss (/panchang/) and
  .mh-note (/muhurta/); before/after screenshots show ~150-char lines become
  ~72-char book lines.
- CONFIRMED item 2b: single --sec-gap 56px rhythm holds; documented zeros
  (reminders card, .home-two, .ksavedwrap) correct; no drift.
- Left for owner (2c): extra ornament/flare is a taste decision; proposed,
  not forced. No new animation/gradient/shadow.
- Checks: 344 pages 0 bad (EN 1280, HI dark 390); axe 0 (EN and HI dark 390);
  html-audit 0 across links/alt/dupIds/labels/headings/iframe; contrast exit 0.
- Committed on rd/vision only; not pushed/deployed (owner has not asked).

## Varsha's feedback fixes - 18 Dec 2026

- CSS (rd/css, merged): sticky first column on wide tables in .tscroll (solid
  background, hairline divider; header and row header stay at left after a
  300px scroll at 390); mobile footer in two balanced columns with a
  left-aligned stacked base bar and a 20px groups-to-base gap (was 36 with a
  dead block); bookmark control min-height 44px on phones and its label stays
  visible when saved. 344 pages 0 bad at 320, 768, 1280, HI dark 390.
- UX/copy (rd/ux, merged): the account page states that everything works
  without an account and an account only adds cross-device sync; Sign out is
  discoverable on /account/ and in the menu footer when signed in (tested:
  visible when signed in, hides after, clears the acct flag); the export
  button is "Save a backup file (JSON)" with a helper that it is machine-
  readable and meant for restoring, not reading; /saved/ links the account
  page. Playwright assertions all pass.
- The Hindi halves of the new strings are Devanagari-only (the JSON acronym
  was removed after the roman-leak check caught it).
- Full matrix after both merges: 344 pages 0 bad (EN 1280, HI dark 390),
  axe 0 (EN and HI dark 390), html-audit clean, contrast exit 0. Deployed.

## Ornament pass (item 2c) - 19 Dec 2026

- DONE, judged by eye from screenshots (sky phases, light and dark, EN and
  HI at 1280 and 390): the ॥ ॐ ॥ above page titles now sits between two
  hairlines (like the footer's lotus ornament); a small diamond threshold
  mark sits at the centre of the double rule under the sky band
  (:has(:not(.sky-diya)) keeps the home band's diya instead); and section
  title rules close with a 5px gold bindu. All flat, colour-only, no new
  animation; no gradients outside the sky (the bindu is a real dot, not a
  radial gradient).
- Checks: 344 pages 0 bad at 320, 768, 1280 and HI dark 390; axe 0 (EN and
  HI dark 390); html-audit clean; contrast exit 0. DESIGN.md updated.

## Shirorekha redesign, /support/, /who/ rebuilt, six Upanishads - 22 Dec 2026

- Owner: "redesign the whole UI ... be creative ... full freedom", then "fire more agents to research", "add buttons here" (the
  mantra card actions), "work on the contribute section", "integrate new reading materials" and a Ramayana/Mahabharata graph of
  gods, devtas, rishis and people with background, role, story, parents and connections.
- Fourteen agents: seven research reports (summarised in roadmap.md, "Research, 22 Dec 2026"), six people clusters
  (tools/people/data/), one Upanishads build (tools/upanishads/).
- Checks, 580 pages: page-check EN light 390, EN dark 1280, HI light 390 --roman: 0 bad; axe EN 390 and HI dark 390 (345 pages
  before /who/) 0, axe /who/ 230 pages 0; html-audit clean; contrast-check exit 0. The UPI QR decodes to the right ID (zxing-cpp).
- Not committed, not deployed (rule 8: the owner decides). The 19 Dec work that is live but was never committed is kept in
  `git stash list` ("pre-redesign snapshot 2026-12-22") and as a patch in ~/local-backups/2026-12-22/.

## Two epic maps, 492 people, pictures, the timeline, the finish, credits, research round 2 - 22 Dec 2026 (evening)

- Owner: pictures for each god, devta, rishi and asura; separate graphs for the Ramayana and the Mahabharata; a denser graph; a
  timeline of how the epics came down; "a touch like it's been coded by an Apple website designer"; then "add more agents to
  research how this website can be more useful", "add credits at the bottom for people who use it in their work", "Shiva Ji",
  and "add slow rotation animation in the chakra in the bg".
- Fifteen agents: five picture searches (Wikimedia Commons, public domain and CC0 only, each looked at), four people clusters
  (mb-kings with the war day by day, mb-stories, ra-lineage, ra-war), one timeline (70 events, 136 source references), five
  research reports (roadmap.md, "Research round 2").
- Data: 229 people and 563 relations became 492 and 1,230. 90 portraits (tools/people/images.py; Madri left out: the print was made
  from a genre painting; crops under 260px left out).
- Built: /who/ramayana/, /who/mahabharata/ (map, find, zoom, the war at Kurukshetra day by day), /who/timeline/; the finish
  (frosted bars, soft tiles, pills, a one-time rise on scroll); the chakra's rings turning slowly on home; "Cite this page" and the
  credit request in every footer, /about/#cite; sources for the eight daily shlokas; IAST on /learn/; links from deity pages, the
  Gita's speakers and people pages; search words for common questions.
- "Shiva Ji": deity labels already say so everywhere; titles of works ("Shiv Chalisa") keep their own names.
- Checks, 846 pages: page-check EN light 390, HI light 390 --roman, EN dark 1280: 0 bad (16 pages that failed while a rebuild was
  running were checked again: 0 bad); /who/ 496 pages HI dark 390 --roman 0 bad after the pictures; axe 0 on the samples; html-audit
  clean; contrast-check exit 0; home 13.75 KB gz.
- Deployed: Worker version 37919d7e-86fd-4c4b-a8d9-c13443b57b2b (owner asked to see the separate maps live). One picture search
  (Lanka and Kishkindha) was still running at deploy time.
- Later: the Lanka and Kishkindha pictures (17) added, 107 portraits in all; /who/ 496 pages HI light 390 --roman and the map pages EN
  dark 1280: 0 bad; html-audit clean. Redeployed: Worker version fb6b1325-c20a-4e41-84ab-3ea4d1dfe161.
