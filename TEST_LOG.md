# TEST_LOG: what has been tested, so it is not run again

Read this before running any check. Started 23 Dec 2026 at the owner's request.

## How to use it
1. Find the entry that covers what you are about to test.
2. Run `sh tools/check/state.sh <the files in that entry>`. If it prints the same fingerprint, the files have not
   changed: **do not run the test again**, use the recorded result.
3. If the fingerprint differs, run the test (on the changed pages only where the script has `--filter`), then add a new
   entry at the bottom. Do not edit old entries.
4. Exceptions that always need a fresh run: a check that depends on today's date or on a live server, and any check of
   the deployed site after a deploy.

Entry format:

    ### YYYY-MM-DD: short name
    - Covers: files or folders (fingerprint)
    - Ran: the command, or what was done by hand
    - Result: numbers and what was found
    - Note: what was NOT covered

Earlier rounds (before 23 Dec) are recorded in PROGRESS_LOG.md, AGENTS.md and DESIGN.md.

## Log

### 2026-12-23: full build
- Covers: build.mjs pages src assets (c24dc7d5ac), HEAD 26532b5
- Ran: `node build.mjs`
- Result: passed. 846 pages, 1026 index entries, version v4-20261223T0900, public/ 100 MB.
- Note: build only, no link or HTML audit in this entry.

### 2026-12-23: screenshot look at eight main pages
- Covers: build.mjs assets/app.js assets/style.css assets/css (4fdd9bb099)
- Ran: playwright-core screenshots of the first two screens at 390 and 1366 px (light theme, English) of
  / /prayers/ /panchang/ /kundli/ /puja/ /sadhana/ /read/hanuman-chalisa/ /japa/ (server: python3 http.server on public/)
- Result: all HTTP 200, no page errors. The blank area on home between the panchang and "Your practice today" in a
  full-page screenshot is the rise-on-scroll animation: with `reducedMotion: 'reduce'` the content is there.
- Note: only home was looked at by eye. Hindi, dark mode and behaviour while really scrolling were not checked.

### 2026-12-23: sample kundli renders
- Covers: assets/kundli.js assets/kundli-ui.js assets/kundli-common.js assets/kundli-text.js (46c3c41d3b)
- Ran: filled /kundli/ at 390 px with 15 Aug 1990, 06:30, New Delhi (28.6139, 77.209, Asia/Kolkata) and pressed Make kundli
- Result: chart renders, no page errors. Simha lagna, Moon in Vrishabha, Rohini pada 2, Jupiter-Mercury dasha until
  22 Aug 2027. The result page is 15,725 px tall on a phone (usability problem to fix, not a bug).
- Note: numbers not re-verified against Swiss Ephemeris here (done earlier, see AGENTS.md "How changes are checked").

### 2026-12-23: bughunt: account sync on two devices, before any fix
- Covers: assets/app.js assets/account.js assets/sadhana.js worker/api.js (054f7b06c7)
- Ran: wrangler dev --local on 8791 (local D1); Playwright: sign up on device A, add niyam, sign in on device B
- Result: FAIL (two bugs reproduced). Signing in on device B replaced the account's niyam (1 item) with an empty one. A stale page on device A, on saving an item, removed the item device B had saved.
- Note: fixes and re-run follow in a later entry; in worktree, before merge.

### 2026-12-23: bughunt: page check, 320px Hindi with --roman, all pages (before bughunt fixes)
- Covers: build.mjs pages src assets (c24dc7d5ac, sh tools/check/state.sh in worktree)
- Ran: node tools/check/page-check.mjs --width 320 --lang hi --roman --base http://127.0.0.1:8138
- Result: PASS, hi/light/320px: 846 pages, 0 bad, 313s
- Note: in worktree, before merge; default checks of page-check.mjs only (overflow, errors); dark theme and 390px not run

### 2026-12-23: bughunt: place shown across pages (LA, Tokyo, custom Berlin), before any fix
- Covers: assets/panchang-page.js assets/panchang.js assets/reminders.js (fingerprint as in the full build c24dc7d5ac)
- Ran: playwright with timezoneId; read the place shown on /, /panchang/, /festivals/, /vrat/, /reminders/, /calendar/
- Result: FAIL. America/Los_Angeles with nothing saved: home, festivals, vrat, calendar show San Jose but /panchang/ and /reminders/ show New Delhi. Custom place Berlin: /reminders/ shows New Delhi (others right). Tokyo: all New Delhi (no Japanese city in the list).
- Note: in worktree, before merge
### 2026-12-23: festivals: festival dates after adding Shani Jayanti, Gayatri Jayanti, Skanda Shashthi, Kali Puja to FEST
- Covers: assets/panchang.js tools/panchang_fest_ref.json (7d203d5571)
- Ran: node tools/panchang_fest_check.cjs -q; node tools/panchang_check.cjs; node tools/panchang_drik_check.cjs; node tools/panchang_window_check.cjs. New reference rows fetched from Drik Panchang pages on 23 Dec 2026 (New Delhi 2026, 2027; Kali Puja also Kolkata 2027)
- Result: PASS. fest check 146 dates, 0 different; panchang_check 45 dates, 0 differences; drik (ekadashi) check 0 differences; window check 960 windows, 0 differences
- Note: in worktree, before merge. 2028 dates are not checked against any published panchang

### 2026-12-23: bughunt: account sync on two devices and two tabs, after fix
- Covers: assets/app.js assets/account.js assets/sadhana.js worker/api.js (17e23b44aa)
- Ran: node build.mjs; wrangler dev --local (4.176.0, --local-upstream 127.0.0.1:8791); playwright, two browser contexts and two tabs
- Result: PASS 13/13. Second-device sign-in keeps both devices' niyam (before: account niyam was wiped); removals on one device stay removed; concurrent saves both kept; paath count 3 after three marks on two devices; offline change sent on next load; menu sign-out drops account kundli copies; two tabs no longer overwrite favs/paath. API: PUT /api/state with a stale base gives 409, without base (old cached app.js) still 200.
- Note: in worktree, before merge; local Worker and D1 only, not the live site

### 2026-12-23: bughunt: search ranking eval, 35 queries (12 everyday ones added)
- Covers: assets/app.js assets/search-synonyms.js assets/search-key.js tools/search-eval.mjs (74d00ee31a)
- Ran: node tools/search-eval.mjs (before and after); playwright on /search/ for 18 queries
- Result: before (HEAD ranking, new queries) hit@5 28/35, MRR 0.702; after hit@5 35/35, MRR 0.952, original 20: MRR 0.892 -> 0.942, P@5 unchanged; "quantum physics" 0 results. "hanuman chalisa lyrics", "how to start japa", "vishnu sahasranamam" gave 0 results before.
- Note: in worktree, before merge; "menstruation" still 0 (no page on it)

### 2026-12-23: bughunt: place shown across pages, after fix
- Covers: assets/panchang-page.js assets/reminders.js assets/panchang.js (e96b8aa8b7)
- Ran: node build.mjs; playwright (LA, Tokyo, custom Berlin) on /, /panchang/, /festivals/, /vrat/, /reminders/, /calendar/
- Result: PASS. LA shows San Jose on all six (before: /panchang/ and /reminders/ showed New Delhi); custom Berlin now used by /reminders/ too (before: New Delhi).
- Note: in worktree, before merge; time zones with no listed city (Tokyo) still default to New Delhi everywhere

### 2026-12-23: app: offline bugs reproduced, then fixed
- Covers: assets/sw.js (5a420ecc4d)
- Ran: playwright persistent profile, one visit to / then HTTP cache cleared and offline; "Keep offline" on /read/hanuman-chalisa/, then all caches but mantra-keep deleted (what a deploy does) and offline
- Result: before: both pages loaded without CSS or data (FAIL). After: both styled, home data present (PASS).
- Note: in worktree, before merge.

### 2026-12-23: app: manifest and installability over DevTools Protocol
- Covers: pages/zz-app.mjs assets/sw.js assets/pwa.js assets/app-page.js assets/app-shell.css assets/css/app.css build.mjs (d985be6e92)
- Ran: Page.getAppManifest and Page.getInstallabilityErrors in Chrome 159 (headless, persistent profile), server :8139
- Result: 0 manifest errors, 0 installability errors, appId /, Chrome fires beforeinstallprompt. SW controls the page; unvisited page offline shows /offline/.
- Note: in worktree, before merge. Not checked: the install sheet itself, iPhone, a real Android phone.

### 2026-12-23: app: app behaviour flow (offline set, installed mode, install offer, view transition, push)
- Covers: same files as above (d985be6e92)
- Ran: scratchpad playwright script, 390 px; standalone emulated through navigator.standalone; push through CDP ServiceWorker.deliverPushMessage
- Result: 39 of 40 pass. The one fail ("back online reloads") was the harness (navigator.onLine stayed true while offline emulated); a separate script shows the reload works. Daily set: 32 pages kept (Hindi), all open offline with no script errors, including panchang and japa. axe on the installed header: 32 runs (4 hours, light/dark, EN/HI), 0 violations. 320 px header: no overflow, browser or installed, EN and HI. html-audit: 0 findings; contrast-check: exit 0.
- Note: in worktree, before merge. Real push delivery through FCM/Apple not tested.

### 2026-12-23: app: visit counting against the local Worker (wrangler dev + local D1)
- Covers: worker/index.js assets/pwa.js (d7c4b4a165)
- Ran: wrangler dev --local :8792, D1 in scratchpad; direct load, hover, click, reload, keep-daily-set, bad POSTs to /api/hit
- Result: before the change, prefetched clicks and 304 repeat views were not counted (server log). After: load 1, hover 0, click +1, reload +1, SW precache 0, daily-set saving 0; cross-site 403, GET 404, made-up paths not recorded.
- Note: in worktree, before merge. Production edge behaviour (304 headers) not checked.

### 2026-12-23: kundli-ux: KToday calculations (Moon change times, tara, gochar places, ics)
- Covers: assets/kundli-today.js (f555d023b0)
- Ran: node script in the session scratchpad (loads astronomy, kundli, panchang, kundli-today in node)
- Result: pass. 70 Moon nakshatra/sign change times against Panchang.day (New Delhi, 40 days from 1 Dec 2026): none more than 28 s apart. Tara number and MC 4.13 round rule for all 27x27x4 cases: 0 wrong. Good places per planet as in MC 4.1-4.3. ics lines <= 73 octets
- Note: in worktree, before merge. Vedha pairs checked only by reading against the verses, not against a second source

### 2026-12-23: kundli-ux: page, axe and link checks on kundli pages
- Covers: assets/kundli-{today,day,ui,common,match}.js, assets/css/kundli.css, assets/style.css, build.mjs (36deeb5dca)
- Ran: node build.mjs (846 pages); page-check --filter kundli at 390/1280, en/hi, light/dark (--roman in hi); axe-check --filter kundli (390 en light, 390 hi dark, 1280 hi light); html-audit --filter kundli
- Result: pass. 3 pages, 0 bad, 0 axe violations, 0 audit findings
- Note: in worktree, before merge. These load the pages without a filled result

### 2026-12-23: kundli-ux: filled kundli result, axe and sideways scroll
- Covers: same files (36deeb5dca)
- Ran: own playwright script, share link of 15 Aug 1990 06:30 New Delhi, all four tabs with folds open; 390 en light, 390 hi dark, 1280 en dark, 1280 hi light, 390 en birth time not known
- Result: pass. 0 violations, 0 px overflow (first run found 338 px overflow from the hidden Notes heading in the planets table and tables not reachable by keyboard; both fixed)
- Note: in worktree, before merge. Screenshots of overview, today, dasha, full chart looked at (390 en/hi, 1280 en/hi, not every theme and tab pair)

### 2026-12-23: kundli-ux: tabs, links, saved, calendar files, unknown time, print
- Covers: same files (36deeb5dca)
- Ran: own playwright scripts (form entry, arrow keys, #k / #id / #today / section hashes, save and open, both .ics downloads, time-not-known through the form and share link, match page warning, KLife hook with a stub set by addInitScript, beforeprint/afterprint and page.pdf en and hi)
- Result: pass, no JS errors. Sample .ics: 27 dated entries and 13 chandrashtama entries, unique UIDs, lines <= 75 octets. PDF of the sample kundli is 17 A4 pages (en), 19 (hi)
- Note: in worktree, before merge. Not tried: a real phone, Safari or Firefox, importing the .ics into a calendar app, a signed-in account, the place search (no API on the static preview), the real assets/kundli-life.js

### 2026-12-23: reader: heavy-syllable (guru) rule against texts of known metre
- Covers: assets/recite.js (ac7427b107)
- Ran: node script (session scratchpad) that loads heavy()/sounds() from assets/recite.js and runs them over the built Gita verses, Rudrashtakam and Shiv Tandav pages
- Result: Gita anushtubh even quarters have syllables 5-7 = L G L in 1288 of 1288; Rudrashtakam 32 of 32 quarters fit bhujangaprayata; Shiv Tandav 64 of 64 fit panchachamara; Gita 11-syllable quarters 145 of 212 fit indravajra/upendravajra, the rest are other trishtubh forms; sounds() sample words correct
- Note: rule-based marking, not proofread verse by verse; Hindi/Awadhi verses are never marked; in worktree, before merge

### 2026-12-23: reader: keep place, reopen, Today line, Paath mode, go to verse, text size
- Covers: assets/reader.js, recite.js, app.js, style.css, css/reader.css, build.mjs (a06e29d96d)
- Ran: playwright script at 390x780 touch: Chalisa, Gita 2, a short aarti, Today, Saved; real wheel scrolls
- Result: 27 of 27 pass, no page errors. Found and fixed on the way: a jump to the end forgot the place; nested spans in the reopen note; the More panel closed itself when lists changed the height; turning "Sounds to watch" on moved the verse in view; after closing Paath mode the count stepped back one verse
- Note: no real phone; not tested with account sync (the place is device only); in worktree, before merge

### 2026-12-23: reader: Saptashati chapter and toolbar widths
- Covers: same files as above (a06e29d96d)
- Ran: /read/devi-mahatmya-1/ at 360x780, English light and Hindi dark (go to 40, both aids, Paath mode, Gurmukhi script, reopen); header, tab bar and reader toolbar measured at 14 widths from 320 to 1440 x 3 text sizes x 2 languages
- Result: no errors, no sideways scroll; toolbar is one row from 360 to 560 at every size (two rows at 320 in English at large sizes, and at 320 for the largest); header no longer overflows at 1180/1440 with large text (was 47 to 178 px before the cap)
- Note: tablet widths 600-900 wrap the toolbar to 2-3 rows (all controls visible there); in worktree, before merge

### 2026-12-23: reader: Gita player repeat, say-after and speeds against a local test tone
- Covers: assets/gita-audio.js, style.css, build.mjs (ed16286414)
- Ran: generated a 310 s WAV tone as audio/gita/2.mp3 + 2.json inside the worktree, served with a small Range-capable Node server (python http.server cannot seek audio), Chrome with --mute-audio, 360x780
- Result: 21 of 21 pass: speeds 0.5 to 1.3 with pitch kept, 3x repeat restarts at the Sanskrit, say-after pause = line length / speed + 0.4 s (2.0, 2.55, 1.6 s measured), Pause/Play/Next during the wait (Next left it stuck paused before the fix), choices remembered, player fits 360 px
- Note: no real Gita recording exists in the repo, so verse timing on the real files, lock-screen behaviour and a real phone are NOT tested; the test audio was removed afterwards; in worktree, before merge

### 2026-12-23: kundli-texts: areas-of-life data over random charts
- Covers: assets/kundli-life.js assets/kundli.js assets/kundli-common.js (a5fd66ef06)
- Ran: node script (outside repo) calling KLife.section on 2000 random births (and 12000 and 5000 on earlier drafts of the wording)
- Result: PASS. All 144 BPHS 24 verses and all 117 Brihat Jataka planet-in-house cells reached; verse number matches house lord's house in every chart; tags balanced; no Latin or ASCII digits in Hindi text, no Devanagari in English; 0 problems
- Note: checks wiring and markup, not the correctness of the paraphrase (no Sanskrit scholar has proofread it); in worktree, before merge

### 2026-12-23: kundli-texts: areas-of-life section in the browser
- Covers: assets/kundli-life.js assets/css/kundli-life.css assets/kundli-ui.js assets/kundli-text.js build.mjs (9747b1acca)
- Ran: Playwright script on /kundli/#k= (15 Aug 1990 06:30 New Delhi) at 390 and 1280, EN/HI, light/dark: keyboard open, all houses open, chart-style re-render, axe on #klife, request hosts; screenshots looked at
- Result: PASS 8/8, 0 failures. No overflow closed or open, open houses survive a re-render, axe 0 violations, no third-party requests, no console errors
- Note: one sample chart; print output and real phones not checked; kundli-ux's changes to kundli-ui.js not included; in worktree, before merge

### 2026-12-23: kundli-texts: page checks on kundli pages
- Covers: build.mjs assets/kundli-text.js (d3529894cb)
- Ran: page-check.mjs --filter kundli (390 and 1280, EN/HI, light/dark, --roman for HI), html-audit.mjs --filter kundli, axe-check.mjs --filter kundli (EN, HI at 390), screenshots of /kundli/method/#areas
- Result: PASS: page-check 0 bad in 8 runs, html-audit 0 in every list, axe no violations listed
- Note: only the three /kundli pages; full 846-page run not done; in worktree, before merge

### 2026-12-23: share: build, static audit, page and axe checks on the changed pages
- Covers: build.mjs pages src assets build tools/share (99ba40d60c)
- Ran: node build.mjs; node tools/check/html-audit.mjs; page-check.mjs --base http://127.0.0.1:8137 (/mantra/ 390 en light and 320 hi dark --roman; /sankalp/, /read/hanuman*, /gita/2/, /panchang/, /puja-vidhi/ at 320 hi --roman and 1280 en; home 390 hi --roman); axe-check.mjs on /sankalp/, /mantra/gayatri*, /read/hanuman*, /gita/2/, /panchang/, /puja-vidhi/ (390, en light and hi dark) and home
- Result: PASS. 930 pages built; audit 0 findings; page checks 0 bad (84 mantra pages); axe no violations. (/sankalp/ re-checked after its last edit; its CSS and script changed after the first run.)
- Note: in worktree, before merge; other pages were not loaded in a browser

### 2026-12-23: share: share as image and WhatsApp text
- Covers: assets/share.js assets/css/share.css assets/panchang-ui.js assets/panchang-page.js build.mjs src/mantra-src.js (96299d6e3a)
- Ran: Playwright (headless Chrome, 390 px), en and hi: downloaded the images of a chalisa verse, Gita 2.47, verse of the day, two mantras; read the four WhatsApp texts from the clipboard; looked at the images by eye, including verses with digits 6, 9, 39; one image with Gujarati script chosen; files offered to a mocked share sheet
- Result: PASS. Devanagari shaping correct, 6 and 9 distinct (Eczar digits), texts end with the link, no script errors, no request to another host, no cookie, Paath mode has no image button.
- Note: not tried on a real phone share sheet or pasted into WhatsApp itself. The home panchang text shows times 1 minute earlier than /panchang/ (old home code truncates, the page rounds).

### 2026-12-23: share: /sankalp/ text
- Covers: assets/sankalp.js pages/sankalp.mjs assets/css/sankalp.css assets/panchang.js assets/kundli.js (507b9df302)
- Ran: Playwright with fixed clock 23 Dec 2026 05:00 and 12:00 IST, New Delhi; long and short form; name, gotra, woman, japa; reload; copy; en light and hi dark; Gujarati script
- Result: PASS. Before sunrise gives Tuesday and Chaturdashi, at noon Wednesday and Purnima, Mrigashira (agrees with /panchang/); Parabhava samvatsara; typed values kept after reload; copied text equals shown text.
- Note: printed forms were read on archive.org page images. Sanskrit case endings of the filled words are the agent's own grammar, not reviewed by a priest or Sanskritist. Not checked for a place outside India or an adhika month.

### 2026-12-23: share: link preview cards, og tags and JSON-LD
- Covers: tools/share/cards.mjs assets/share (678480e90a); build.mjs build/jsonld.mjs (b62f3a40d5)
- Ran: node tools/share/cards.mjs; node build.mjs; a Python script over public/: parse every ld+json, resolve every breadcrumb and og:image to a file; looked at 8 cards by eye
- Result: PASS. 392 cards, 17.7 MB, average 46 KB, largest 64 KB; every page has an og:image that exists; 928 BreadcrumbList and 295 CreativeWork parse, no dead link.
- Note: not run through Google's rich results test or a real WhatsApp preview (needs the live site)

### 2026-12-23: share: mantra pages and card actions
- Covers: pages/mantra.mjs assets/app.js build.mjs assets/share.js (8bada3f68e)
- Ran: Playwright on /mantra/: copy and share URL, title link, #anchor still opens, japa opens on a single mantra page
- Result: PASS. Copy and share now give /mantra/<id>/; /mantra/#id unchanged for saved and sadhana links.
- Note: in worktree, before merge

### 2026-12-23: panchang: engine check for choghadiya, hora, Bhadra, Panchak, Varjyam, yogas, tara, eclipses
- Covers: assets/panchang-day.js assets/panchang.js tools/panchang_day_check.cjs (30dbf90b75)
- Ran: node tools/panchang_day_check.cjs
- Result: PASS, 84 of 84 (first run 82 of 84; both misses were wrong expectations in the script, fixed)
- Note: in worktree, before merge. assets/panchang.js not modified

### 2026-12-23: panchang: times against Drik Panchang and another eclipse table
- Covers: assets/panchang-day.js assets/panchang.js (5ca328728e)
- Ran: by hand against Drik Panchang pages (New Delhi 23 Dec 2026, 10 and 15 Jan 2027; London 3 Jan 2027; Rakhi 2023 Bhadra; Panchak Jan 2027; lunar eclipse 3 Mar 2026) and en.tutiempo.net (solar eclipse 2 Aug 2027, Delhi and London)
- Result: PASS within one or two minutes. Differences kept on purpose: Drik counts sutak for children/sick as 1 prahar (Dharmasindhu 1.5); Drik splits day and night into 12+12 horas (here equal hours from sunrise)
- Note: timeanddate.com answers 403 to automated fetches, not used. No published source found for Amrit kaal (left out)

### 2026-12-23: panchang: eclipse note days 2027-2029 against the full eclipse list (Delhi)
- Covers: assets/panchang-day.js assets/panchang.js (5ca328728e)
- Ran: node sweep of 1096 days: P.dayNotes eclipse days compared with days overlapping P.eclipses sutak-to-end
- Result: PASS, identical (2027-08-01, 08-02, 2028-07-06, 12-31, 2029-12-20). dayNotes about 17 ms on an ordinary day in Node
- Note: in worktree, before merge; one place only

### 2026-12-23: panchang: build, page-check, html-audit, contrast on the new panchang tools
- Covers: assets/panchang-day.js assets/panchang-tools.js assets/panchang-page.js assets/panchang-ui.js assets/css/panchang.css pages/panchang.mjs assets/app.js tools/panchang_day_check.cjs (332858d846)
- Ran: node build.mjs; tools/check/page-check.mjs on / and /panchang/ (390 en light, 390 hi dark roman, 1280 hi light roman); html-audit.mjs; contrast-check.mjs
- Result: PASS, 846 pages built, 0 bad pages, 0 audit findings, contrast exit 0. (page-check --roman with --lang en flags ordinary English; use it with hi only)
- Note: in worktree, before merge

### 2026-12-23: panchang: axe on home and /panchang/ with every detail open, today and an eclipse day
- Covers: same files as above (332858d846)
- Ran: playwright + axe-core, waiting for the panchang to load: en light 390, en dark 390, hi light 1280, hi dark 1280; clock fixed to 2027-08-02 for the eclipse day
- Result: PASS, 16 runs, 0 violations (axe-check.mjs waits only 150 ms and misses lazy content; an earlier run found low contrast on the day-bar names, fixed)
- Note: in worktree, before merge

### 2026-12-23: panchang: behaviour sweeps (Next good line, birth star, home note, odd places and dates)
- Covers: assets/panchang-tools.js assets/panchang-page.js assets/panchang.js assets/panchang-day.js (ffc7c415f6); assets/panchang-ui.js assets/app.js assets/panchang-day.js (7c88d8cf3c)
- Ran: playwright with a fixed clock: "Next good" at 333 moments (Delhi, 23 Dec 2026 to 25 Jan 2027 and 31 Jul to 4 Aug 2027); all 27 birth stars in Hindi; home "Keep in mind" line at 9 moments in en and hi; Longyearbyen, Dunedin, 1900 and 2099 dates, #anchors, month view, language switch, print
- Result: PASS. Every Next good window is in a good choghadiya and clear of every avoid period; no NaN/undefined, no Latin in Hindi, no page errors; print 2 pages
- Note: in worktree, before merge. Not tried on a real phone or in Firefox/Safari; not offline

### 2026-12-23: panchang: screenshots of /panchang/ and / (390 and 1280, light and dark, en and hi)
- Covers: same files as the build entry (332858d846)
- Ran: playwright-core screenshots, looked at by eye; also before-change shots
- Result: fixed what was seen: unreadable good/avoid bar, muhurta card overflow on phones (bug that was there before), long cards. /panchang/ at 390 px is 12228 px tall (10281 before)
- Note: in worktree, before merge; the last change to the Next good line was checked by the sweep, not by a new screenshot

### 2026-12-23: app: every built page, 390px, EN light and HI dark --roman
- Covers: assets/sw.js assets/pwa.js assets/app-page.js assets/app-shell.css assets/css/app.css build.mjs pages/zz-app.mjs (app worktree; run before the last /saved/ text and link, progress-line colour edits)
- Ran: node tools/check/page-check.mjs --base :8139 --width 390 --lang en ; same with --lang hi --theme dark --roman
- Result: 848 pages, 0 bad, both runs. Also firefox-check.mjs 8 of 8 pass; page-check 320px --filter /saved/ (hi --roman) and /app/ (en) 0 bad.
- Note: in worktree, before merge.

### 2026-12-23: app: upgrade from the previous service worker
- Covers: assets/sw.js (5a6eeb2f29)
- Ran: built HEAD in scratch, visited it and used "Keep offline", then served the new public/ on the same origin; then HTTP cache cleared and offline
- Result: old version cache deleted, mantra-keep survives, home and kept page open styled with data, unsaved page shows /offline/, no page errors.
- Note: in worktree, before merge. Chrome only.

### 2026-12-23: app: Hindi manifest, and final build re-check
- Covers: pages/zz-app.mjs (b34a8d87bf); full set 14c9fcb4c8
- Ran: CDP getAppManifest on the Hindi manifest with every icon and screenshot fetched and measured; app flow script again on the final CSS/HTML; html-audit; /saved/ empty text with and without the daily set
- Result: Hindi manifest 0 errors, 0 installability errors, no Latin in names, 11 of 11 files at declared sizes. Flow: 39 of 40, same harness fail; standalone script confirms reload on reconnect. html-audit 0. Saved page text correct in EN and HI.
- Note: in worktree, before merge. Only the /saved/ empty-state line in app.js changed after the flow run.

### 2026-12-23: coordinator: smoke test after merging kundli-texts, sharing, panchang tools, app experience
- Covers: build.mjs pages src assets (5a6d5a85e4)
- Ran: node build.mjs; node --check on every script; node tools/panchang_day_check.cjs (before the app merge); playwright at 390 px on / /panchang/ /kundli/ /sankalp/ /app/ /offline/ /mantra/ /read/hanuman-chalisa/ /reminders/ /puja-vidhi/ in English and Hindi
- Result: PASS. 932 pages built; engine check 84/84; 20 page loads, 0 script errors, 0 horizontal overflow.
- Note: smoke only. The full matrix, axe, html-audit and contrast run once everything is merged.
### 2026-12-23: bughunt: home (Today) times against /panchang/, truncated vs rounded
- Covers: assets/panchang-ui.js, assets/panchang-page.js (2b7344c3c0)
- Ran: Playwright, 7 instants x (en Delhi, en London, hi Delhi): every time on the home day strip, leaf and share text must appear on /panchang/; before = HEAD panchang-ui.js
- Result: before 219 of 409 times differed (one minute low); after rounding to the minute 0 of 409. git merge-file against the main folder's panchang-ui.js: no conflict
- Note: in worktree, before merge; muhurta.js, vrat.js, utsav.js format times their own way and still truncate (not changed)

### 2026-12-23: bughunt: precomputed New Delhi home against the engine
- Covers: assets/delhi-days.js, pages/delhi-days.mjs, assets/panchang.js, assets/panchang-ui.js (267fefe953)
- Ran: scratch scripts: all 431 days (day values as displayed, muhurtas, events) and the rendered home page at 11 instants 2026-12-23..2028-01-01, en and hi, both ways
- Result: PASS, 0 mismatched fields, 0 differing event windows, 0 rendered differences, no page errors; home loads delhi-days.js + .json (astronomy only at night)
- Note: in worktree, before merge; other places and past the 431-day window use the engine as before
### 2026-12-23: occasions: page, axe, HTML, contrast and search checks on the life-event, muhurta, sanskar, prayers and puja pages
- Covers: pages/jeevan.mjs assets/css/jeevan.css assets/family.js pages/muhurta.mjs pages/sanskar.mjs assets/muhurta.js assets/muhurta-more.js assets/sanskar.js assets/app.js build.mjs (c21e5d96d2)
- Ran: page-check.mjs --filter /jeevan, /muhurta, /sanskar/shraddha, /sanskar/janma, /prayers, /puja/, /account at en/light/390, hi/dark/390 --roman, en/dark/1280, hi/light/320 --roman; axe-check.mjs on the same (not /account) at en/light/390 and hi/dark/1280; html-audit.mjs; contrast-check.mjs; search-eval.mjs
- Result: every page-check 0 bad; axe no violations; html-audit all 0; contrast passes AA; search-eval hit@5 23/23, MRR 0.906
- Note: in worktree, before merge. jeevan.css and muhurta.js had small later edits (list layout; one text note), rechecked with page-check and browser tests, not the whole set again

### 2026-12-23: occasions: browser behaviour test of family dates, Today block, shraddha save and muhurta ?act=
- Covers: assets/family.js pages/jeevan.mjs assets/sanskar.js assets/muhurta-more.js (561f16d201 for family.js + sanskar.js)
- Ran: Playwright script (session scratchpad occ/test/ui.mjs) against http.server: add, edit, remove, tithi chooser, form errors, .ics downloads, reload, hub list, Today with and without cache, Hindi has no Latin letters, no third-party requests, no sideways scroll, no script errors
- Result: 61 checks, 0 failures. Also axe on the pages with saved items and on the Today block, en/light and hi/dark at 390: 0 violations; share text correct in both languages; removed and malformed stored items are not shown
- Note: in worktree, before merge. Account sync of "family" was NOT tested against a running Worker

### 2026-12-23: occasions: MC 1.31 limit note in the muhurta rules list
- Covers: assets/muhurta.js assets/muhurta-more.js pages/muhurta.mjs (5d899c74ba)
- Ran: browser at 390, en and hi, activities vivaha, griha, mundan, yatra: open the rules list and look for the note; page-check --filter /muhurta
- Result: note shown in all 8 cases; day counts for the next three months at New Delhi 5, 9, 10, 15 (same in both languages); 0 script errors; page-check 0 bad
- Note: the note changes no day. in worktree, before merge

### 2026-12-23: occasions: speed of family date calculation
- Covers: assets/family.js (at its first version; later edits did not change the calculation loops except dropping a duplicate day)
- Ran: node script timing next() and the .ics export for each kind of item
- Result: next date 16 to 192 ms per item; a ten-year export 129 to 535 ms per item (this laptop)
- Note: in worktree, before merge; not timed on a phone

### 2026-12-23: kundli-ux: final re-check with kundli-texts' life script, BPHS 3.11 benefic/malefic, 24.7 wording
- Covers: assets/kundli-today.js kundli-day.js kundli-ui.js kundli-common.js kundli-match.js css/kundli.css style.css build.mjs (df9f5c0fe2)
- Ran: page-check --filter kundli (390 en light, 390 hi dark); html-audit --filter kundli; axe + overflow on a filled result (390/1280, en/hi, light/dark, time unknown); own scripts for tabs, saved, ics, unknown time, print; kundli-life.js and kundli-life.css from the kundli-texts worktree injected read only (390 en light, 390 hi dark); 15 charts each for lagna lord in house 6, 7, 12 compared with the life section's condition
- Result: all pass. 0 violations, 0 overflow, 0 console errors; #klife-7 opens the Overview tab; print opens the 12 houses and restores them; 0 condition mismatches in 45 charts; hi mode no Latin letters in the overview. BPHS 3.11 and 24.6-24.7 read on Sanskrit Wikisource. assets/kundli.js unchanged. The 1280 page-check, axe-check, tabs/saved/ics and print scripts and the life injection ran on the build just before a last wording change in the 6th/12th-house note (fingerprint 1b5f08a7a9)
- Note: in worktree, before merge; no real phone, Safari or Firefox; .ics not imported into a calendar app; signed-in account and place search not tried
### 2026-12-23: occasions: muhurta rules for the ten added activities and barred travel directions
- Covers: assets/muhurta.js assets/muhurta-more.js pages/muhurta.mjs (5d899c74ba)
- Ran: node script (session scratchpad occ/test/muhurta-node.js): all 12 activities over 360 days of 2027 at Delhi, every passing day checked again against the lists of the Muhurta Chintamani verses; directions of 11.9 and 11.10
- Result: 892 checks, 0 failures
- Note: in worktree, before merge; one place and one year only
### 2026-12-23: occasions: family date calculation against SanskarCalc
- Covers: assets/family.js assets/sanskar.js (561f16d201)
- Ran: node script (session scratchpad occ/test/family-node.js): shraddha and janma tithi days for random past moments at Delhi, London and New York, recent deaths around leap months, sunrise rule for monthly vrats, .ics folding and escaping, save/duplicate/remove
- Result: 439 checks, 0 failures (the one earlier failure was the test not yet expecting that a Pitru Paksha day equal to the annual day is listed once)
- Note: in worktree, before merge

### 2026-12-23: reader: every page, normal and largest text size, plus static checks
- Covers: assets/reader.js, recite.js, app.js, script.js, style.css, css/reader.css, css/panchang.css, build.mjs (bc3ae31839)
- Ran: (1) session script over all 846 pages at 360px, normal size English, after the last edit (elements sticking out, sideways scroll, page errors); (2) same at the largest size, English and Hindi; (3) tools/check/page-check.mjs --width 390 --lang hi --theme dark --roman; (4) html-audit.mjs, contrast-check.mjs
- Result: (1) 0 of 846; (2) 0 and 0 of 846 (first run had 51 en and 5 hi: long titles, vrat place box, map search, all fixed); (3) 846 pages, 0 bad; (4) html-audit all zero, contrast 0 FAIL
- Note: (2), (3) and contrast ran before the last small edits (pager stacking, header glyph drawn in CSS, one Hindi aria label); in worktree, before merge

### 2026-12-23: reader: accessibility (axe) on new states and older toolbar buttons
- Covers: same files (bc3ae31839)
- Ran: axe on Today with the continue line, the reopen note, go-to panel, both aids with the legend open (360 and 1280, en/hi, light/dark); script clicking A+/A-, auto-scroll, copy, Save, Text only on the Chalisa at 360 and 1280
- Result: one axe finding left, label-content-name-mismatch on the bookmark button of a marked verse in Hindi (existing button in app.js); toolbar controls 16 of 16 pass
- Note: axe not run over all pages; no screen reader used; in worktree, before merge

### 2026-12-23: coordinator: Hindi Gita meaning, extraction faults found and fixed
- Covers: src/gita-hi.js tools/extract_tilak_hindi.py (4e9bc0279d)
- Ran: scans of all 700 verses (next verse's Sanskrit inside the Hindi, page numbers, speaker lines, verse order); then the fixed script on archive.org tilak-gita-rahasya-hindi_202010 (PDF of 2020-12-9) and compared with the patched file, ignoring spaces
- Result: 28 verses were wrong on the live site: 10.42 showed commentary from chapter 4, 2.13 said मोक्ष for मोह, the rest had Sanskrit, speaker labels or page numbers in the Hindi. After the fix 699/700 match a fresh extraction (10.19: the download has a Latin "l" for "।", the site's file is right).
- Note: not proof-read against the 1917 print; 2.13 corrected from the Sanskrit only. A verse-by-verse check of meaning has never been done.

### 2026-12-23: festivals: panchang date checks, rerun after the 'only' filter in festivals()
- Covers: assets/panchang.js tools/panchang_fest_ref.json (af7117bfb8)
- Ran: node tools/panchang_fest_check.cjs -q; panchang_check.cjs; panchang_window_check.cjs; panchang_drik_check.cjs
- Result: PASS. 146 dates 0 different; 45 dates 0 differences; 960 windows 0 differences; Drik day check 0 date/name differences (max 1.5 min). All 21 year-page ids match the 2027 New Delhi Drik date in the reference files (scratch script).
- Note: supersedes the earlier festivals entry with fingerprint 7d203d5571; in worktree, before merge

### 2026-12-23: festivals: page, axe and HTML checks of all /festivals/ pages (9 new guides, 21 year pages)
- Covers: src/festivals-puja.js assets/utsav.js pages/utsav.mjs assets/css/utsav.css build.mjs (2a89edce03); pages/yearly.mjs assets/yearly.js (72b45f0d7b)
- Ran: page-check.mjs --filter festivals/ (390 hi dark --roman; 1280 en light); axe-check.mjs --filter festivals/ (390 en light; 390 hi dark); html-audit.mjs (whole public/)
- Result: PASS. 43 pages, 0 bad in both page checks; 0 axe violations; html-audit 0 links/alt/dupIds/labels/headings/iframe.
- Note: port 8135; in worktree, before merge

### 2026-12-23: festivals: functional test of samagri list, step mode and year pages (playwright)
- Covers: assets/utsav.js pages/utsav.mjs src/festivals-puja.js (2a89edce03); pages/yearly.mjs assets/yearly.js (72b45f0d7b)
- Ran: scratch playwright script: copy list EN/HI with ticks; step mode in all 21 guides; A+, Esc, resume; wake lock (mocked) asked and released; guide main time vs year-table time for 18 festivals x 5 cities; year page city select and .ics download EN/HI; no third-party requests
- Result: PASS. 326 passed, 0 failed; guide vs year table 90 same, 0 different.
- Note: wake lock and clipboard only in desktop Chrome with a mocked wakeLock; the Web Share sheet and a real phone not tried; in worktree, before merge

### 2026-12-23: coordinator: smoke test after merging kundli usability, family occasions, reading (and the Gita fix)
- Covers: build.mjs pages src assets (57b49dd0dd)
- Ran: node build.mjs; node --check on every script; playwright at 390 px, English and Hindi, on 18 pages (home, panchang, kundli, sankalp, app, offline, mantra, Hanuman Chalisa, reminders, puja vidhi, jeevan x4, muhurta, gita/2, prayers, shraddha); a filled kundli through all four tabs
- Result: PASS. 936 pages; 36 page loads, 0 script errors, 0 horizontal overflow; kundli tabs 0 overflow in both languages.
- Note: smoke only. Full matrix after the last merges.
### 2026-12-23: bughunt: layout shift (CLS) on /, /japa/, /gita/, /mantra/
- Covers: build.mjs (critical CSS), assets/style.css, assets/panchang-ui.js (afcae84961)
- Ran: Playwright with CDP throttling (150 ms, 200 KB/s), service worker off, PerformanceObserver layout-shift, 320/390/1280 en+hi (home also 360, 768)
- Result: before /japa/ 0.26-0.58, / 0.47-0.82, /mantra/ 0.35-0.76, /gita/ 0.10-0.35; after /japa/ 0.001-0.003, / 0.004-0.039, /mantra/ 0.005-0.029, /gita/ 0.005-0.07; home index.html 14324 bytes gzip -9 (budget 14336)
- Note: in worktree, before merge. /read/* at 320 still 0.2 (reader toolbar, another agent's area). Lab numbers on this laptop, not field data
### 2026-12-23: bughunt: japa mala counting, undo, reload, midnight, reset
- Covers: assets/mala.js, pages/japa.mjs (0f8b9654fb)
- Ran: Playwright /japa/ 390px with page.clock: 109 beads, 1-mala sankalp, undo, touch/Space/Enter/Backspace, reload, two beads after midnight, reset
- Result: counts, per-day log and sankalp correct. One bug: "Today" kept yesterday's total after midnight until the next bead; fixed (repaint on date change) and re-run shows 0
- Note: in worktree, before merge; vibration, bell and wake lock not checkable headless; eyes-closed mode not driven
### 2026-12-23: bughunt: precomputed New Delhi home merged with the main folder's changes (scratch copy)
- Covers: assets/delhi-days.js, pages/delhi-days.mjs, assets/app.js, assets/panchang-ui.js (a8f1696d7b)
- Ran: copy of the main folder + bughunt diff (git merge-file), build, home compared lite vs engine at 11 instants incl. eclipse days 2027-08-01/02, en and hi; saved family dates; CLS 320-1280
- Result: PASS, 0 differences, Bhadra/Panchak/eclipse line identical, family block shows (engine used then); CLS 0.004-0.039. One merge conflict, assets/app.js: keep bughunt's block and add "/assets/panchang-day.js" to loadPanchangEngine's list
- Note: merged index.html is 15148 bytes gzip -9 (main alone 14908), over the 14336 budget
### 2026-12-23: bughunt: saved items, bookmarks, notes, paath; My Sadhana
- Covers: assets/app.js, assets/sadhana.js, assets/sadhana-page.js (67f4b3771e)
- Ran: Playwright 390px: save, bookmark, note, mark read on reader, Gita and mantra; open every /saved/ link; remove; sadhana add text/japa/vrat/own, sankalp, tick on home, mala count, midnight, export/erase/import, Hindi
- Result: PASS except one bug: /saved/ did not repaint when a background sync brought items (needed a reload); fixed, re-run shows them. No page errors; only Latin in Hindi was the user's own practice name
- Note: in worktree, before merge; offline keep not re-tested (app agent's entry)

### 2026-12-23: verify-kundli: kundli texts and tables checked against the Sanskrit
- Covers: assets/kundli-life.js assets/kundli-today.js assets/kundli-day.js build.mjs (3f0773ff80)
- Ran: by hand, against sa.wikisource BPHS 3, 11, 24, 26, Brihat Jataka 20, Muhurta Chintamani (title मुहूर्त्तचिन्तामणिः) 4.1-4.13; Aiyar 1905 and Vijnanananda on archive.org for BJ 20.3 and 20.8
- Result: all 144 BPHS 24 entries read: 127 fine, 15 errors (24.92 drops the condition निर्बले; 13, 18, 25, 30, 35 wording; 33, 42, 44, 48, 64, 85, 94, 114, 136 soften "without" to "little"), 2 doubtful condition scope (24.6, 24.12). Fine: 12 house topics, aspects, 3.11, all BJ 20 cells, all vedha pairs, tara rules, gifts. Also: "24.146" should be "24.146-147" (kundli-life.js:400), vedha cite 4.1 should be 4.1-2 (kundli-day.js:48), build.mjs:1489 and 1491 wording
- Note: main folder, read only; fixes NOT applied. Not covered: dasha, Sade Sati, janma tithi citations, matching sections, kundli-text.js
### 2026-12-23: bughunt: calendar files and reminder links (local Worker), muhurta finder, Gita moods
- Covers: assets/reminders-cal.js, pages/reminders.mjs, assets/reminders.js, worker/ics.js (43182a59d8); assets/muhurta.js, /gita/
- Ran: wrangler dev: .ics for delhi/london/newyork, ?ev=, unknown city; /reminders/ links for delhi, london, custom Berlin; 367 event start times vs engine; muhurta date edge cases; 80 mood verse links
- Result: PASS (CRLF, lines <= 75 octets, 404 unknown city, nearest-city note). Fixed: calendar and notification times were truncated, now rounded as /panchang/ (200 of 367 starts differed). Muhurta and mood links OK
- Note: in worktree, before merge; no calendar app or real push tested

### 2026-12-23: verify-rites: death and illness page against its citations
- Covers: pages/jeevan.mjs (d5ce89344a)
- Ran: by hand: RV 10.161.1,4,5 and 7.59.12, Bhagavata 6.8.37, MC 2.15 and 2.40 read on Sanskrit Wikisource and compared
- Result: pass, no wrong citation found. Missing: what to do after an accident or unexplained death (police, do not move the body)
- Note: Gita 2.13/20/22/27 text, Aditya Hridayam 5 and the Ashvalayana summary not re-read; no worktree, read in the main folder

### 2026-12-23: verify-rites: nine puja guides against Dharmasindhu, Nirnaya Sindhu and Puranas
- Covers: src/festivals-puja.js (8c715d041c)
- Ran: by hand on page images and Wikisource; node script: festival dates the engine gives 2025-2045 against the printed day-choice rules (New Delhi)
- Result: errors reported to the caller: govardhan aarti citation, dussehra second verse (a king's prayer, and before the farewell), hartalika Narada 112.32 not 112.33, vasant dhyana English. Engine and rule differ for some Govardhan, Guru Purnima and Bhai Dooj years from 2030
- Note: regional-custom lines and Drik dates not re-checked

### 2026-12-23: verify-rites: sankalpa text and calendar words
- Covers: assets/sankalp.js pages/sankalp.mjs (36861793ef)
- Ran: by hand against Grahayajna Prayoga pp.8-9, Sandhyopasana Prayoga p.2, Dharmasindhu 1, Sewell-Dikshit art. 62, Ashtadhyayi 6.1.127-128 (Laghukaumudi on Wikisource)
- Result: error: वर्षाऋतौ (should be वर्षर्तौ). Minor: typed deity name should join पूजनमहं
- Note: outside-India wording has no source either way

### 2026-12-23: verify-rites: panchang rules, eclipse text, muhurta activities against MC and Dharmasindhu
- Covers: assets/panchang-day.js assets/panchang-tools.js pages/panchang.mjs (127baf1d83), assets/muhurta-more.js (e98d103050)
- Ran: by hand: MC 1.20-31, 1.34, 1.43-45, 1.55-56, 2.15-17, 2.48, 2.50, 4.1-4, 4.11-13, 5, 6.49-55, 11.9-10 on Wikisource; Dharmasindhu 1 pp.26-28 and 3 uttarardha pp.334-335 on page images
- Result: tables pass. Errors: Panchak cremation line leaves out Dharmasindhu's puttala rite (p.334-335); tara "third" should be quarter (MC 4.13); Sarvartha Siddhi omits the MC 1.22 exceptions. Eclipse and muhurta rules pass
- Note: Surya Siddhanta 12.78-79 not read; lagna rules not covered

### 2026-12-23: verify-rites: recitation note citations
- Covers: assets/recite.js (ac7427b107)
- Ran: by hand: Paniniya Shiksha 17, 22, 23, 35, Shrutabodha 2, Ashtadhyayi 8.4.58 on Wikisource
- Result: pass (1.4.11-12 not re-fetched)

### 2026-12-23: coordinator: kundli source-check fixes and the seven-day chandra bala list
- Covers: assets/kundli-life.js assets/kundli-text.js assets/kundli-day.js assets/kundli-today.js (57db2c2b8c)
- Ran: applied verify-kundli's 15 verse corrections and 4 text corrections; node script: 150 random 7-day lists, 2564 instants inside the spans compared with a direct calculation; node --check; build
- Result: PASS. 0 mismatches. The list takes about 170 ms in Node (69 ms before, when it could miss a planet changing sign mid-span).
- Note: engine file unchanged. The doubtful readings (24.6/24.12 scope of the condition, BJ 20.8, "two marriages possible") were left as they were.

### 2026-12-23: coordinator: rites and panchang source-check fixes applied
- Covers: assets/panchang-tools.js assets/sankalp.js assets/muhurta-more.js src/festivals-puja.js pages/jeevan.mjs pages/panchang.mjs (7570b7415a)
- Ran: applied verify-rites' 8 certain errors (Panchak and funerals, tara quarter, Sarvartha Siddhi exceptions, varsha sandhi, Govardhan aarti, Dussehra step order, Narada verse number, Saraswati meaning) and the mundan, sankalp compound and emergency-number items; node --check; build; node tools/panchang_day_check.cjs
- Result: PASS. 966 pages built, engine check 84/84.
- Note: left for later: eclipse list omits discarding stored water (DS p.28); engine festival dates differ from the printed rule in some years after 2029 (Govardhan, Guru Purnima, Bhai Dooj, Delhi).
### 2026-12-23: bughunt: roadmap linking items 4-11 (links only)
- Covers: build.mjs, pages/{utsav,tirtha,japa,vrat}.mjs, assets/{app,panchang,panchang-ui,sadhana,reminders-cal,delhi-days}.js, assets/style.css (fcc54e4d07)
- Ran: internal link and anchor crawl of public/ (845 pages); Playwright on home, /festivals/, /search/, sadhana widget; screenshots at 390 light en, dark hi, desktop hi; merged build in a scratch copy of the main folder (966 pages)
- Result: 0 broken links (worktree and merged); search start list hides once results show; precomputed and engine home give the same links; merged home 15184 B gzip -9 (main alone 14908), worktree 14353
- Note: in worktree, before merge; only assets/app.js conflicts (panchang loader: keep bughunt's block and add /assets/panchang-day.js before panchang-ui.js)
### 2026-12-23: bughunt: page check after all bughunt changes (320 px Hindi, Latin leaks) and script tests
- Covers: build.mjs pages/ assets/ src/ (d73e6e0e1e)
- Ran: node tools/check/page-check.mjs --width 320 --lang hi --roman; tools/sadhana-test.mjs; tools/search-eval.mjs; tools/push-test.mjs
- Result: 846 pages, 0 bad; sadhana 16 passed; search hit@5 35/35, MRR 0.952; push 18 passed
- Note: in worktree, before merge; 390 px, English and dark were screenshotted for changed pages only, no full run
### 2026-12-23: bughunt: layout shift on /search/ start list, final link and merge check
- Covers: build.mjs, assets/style.css, assets/app.js (4bf150f87a)
- Ran: layout-shift probe 390x800 and 320x640 en/hi; page-check --filter search 320 hi; link crawl; git merge-file against the main folder
- Result: /search/ 0.02-0.049; 0 bad; 0 broken links; only assets/app.js conflicts. Deity pages measure 0.04-0.095 from the deity picture (not changed, not fixed)
- Note: in worktree, before merge; preview and wrangler servers stopped

### 2026-12-23: coordinator: smoke, search and panchang checks after the bughunt merge
- Covers: whole build (assets 46e512592b, pages f3878d5991, src a91d46341d, worker 569e957e4e)
- Ran: node build.mjs; node --check on all JS; tools/search-eval.mjs; panchang_day_check.cjs; panchang_fest_check.cjs; 18 pages x en/hi smoke at 390px; kundli 4 tabs en/hi
- Result: PASS. 966 pages; search hit@5 35/35; engine 84/84; 146 festival dates, 0 different; smoke 0 bad; kundli 0 overflow.
- Note: not the full page matrix, contrast, axe or html-audit; those run after the UI and text passes.

### 2026-12-23: ui: layout shift (CLS) on Today, panchang, sadhana, muhurta, festival, life events
- Covers: assets/style.css assets/css/ui.css assets/css/muhurta.css assets/app.js assets/panchang-ui.js assets/muhurta.js assets/sadhana.js assets/sadhana-page.js build.mjs pages/panchang.mjs pages/utsav.mjs (b87b202f94)
- Ran: node build.mjs (966 pages); own Playwright probe, PerformanceObserver layout-shift, CPU 4x, service worker off, 390x844 and 1366x800, EN; Today also on 24 and 25 Dec (clock set) at 390 and 320, EN and HI
- Result: before to after: Today 390 0.865 to 0.002 (other days and sizes 0 to 0.041), Today 1366 0.067 to 0.021, /sadhana/ 390 0.136 to 0.074; others under 0.03. Today home HTML 14909 to 15243 bytes gzip -9 (was already over 14 KB)
- Note: local server, no real network or device; in worktree, before merge

### 2026-12-23: ui: motion, rise-on-scroll, anchors and print
- Covers: the same files (b87b202f94)
- Ran: own Playwright probes in Chrome: japa 108th bead, niyam ticked on Today, day line, closed section, #method and #method-eclipse, kundli tab, each with and without reduced motion; rise-on-scroll probe on 25 pages at 390x844, 390x480, 1366x700, 844x390 with anchor jumps; print media on 5 pages; hover on a home tile
- Result: every new motion runs without reduced motion and is off with it; #method lands 154px from the top in both; rise-on-scroll leaves nothing faded (the only hits are the vrat katha inside a closed section, which reveals when opened); print 0 faded; hover lift works again
- Note: Chrome only (no Firefox or Safari run); in worktree, before merge

### 2026-12-23: ui: axe on the pages changed
- Covers: the same files (b87b202f94)
- Ran: axe-core WCAG 2.1 A/AA and best-practice, 390 px with touch, EN light and HI dark, all main sections opened: /, /panchang/, /muhurta/, /sadhana/, /festivals/diwali/, /festivals/diwali/2027/, /jeevan/, /kundli/ with a result, /japa/, /read/hanuman-chalisa/
- Result: 0 violations
- Note: 10 pages only; in worktree, before merge

### 2026-12-23: ui: html-audit and contrast
- Covers: public/ built from the same files (b87b202f94)
- Ran: node tools/check/html-audit.mjs; node tools/check/contrast-check.mjs
- Result: audit links 0, alt 0, duplicate ids 0, labels 0, headings 0, iframes 0; contrast exit 0
- Note: in worktree, before merge

### 2026-12-23: ui: page check of all pages, Hindi dark at 390, and 320 overflow with largest text
- Covers: assets/style.css assets/css/ui.css assets/css/muhurta.css assets/app.js assets/panchang-ui.js assets/muhurta.js assets/sadhana.js assets/sadhana-page.js build.mjs pages/panchang.mjs pages/utsav.mjs (b87b202f94)
- Ran: node tools/check/page-check.mjs --base http://127.0.0.1:8140 --width 390 --lang hi --theme dark --roman; own probe at 320x700, EN and HI, medium and largest text, all details opened, 15 pages
- Result: 966 pages, 0 bad; 320 probe 60 loads, 0 horizontal overflow
- Note: full EN and desktop-width page check not run on this state; in worktree, before merge

### 2026-12-23: ui: /panchang/ reserved height with and without JavaScript
- Covers: pages/panchang.mjs and the files of the ui entries above (e360c75120). Only pages/panchang.mjs differs from b87b202f94 (the 100vh reservation moved from an inline style attribute to a scripting-only style rule)
- Ran: node build.mjs; own probe on /panchang/ at 390, 320 and 1366, JS on (CPU 4x, layout-shift observer) and JS off
- Result: pass. CLS 0.0009 / 0.0004 / 0.0225; with JS off .pc-out min-height 0 (was one full screen of blank)
- Note: 966-page check not rerun after this one-rule change; in worktree, before merge

### 2026-12-23: text: copy review (both languages), 320 px fit and Latin leaks
- Covers: assets/{app-page,app,calendar,family,kundli-common,kundli-day,kundli-life,kundli-match,kundli-text,kundli-ui,muhurta-more,muhurta,panchang-page,panchang-tools,panchang-ui,reminders,sadhana-page,sadhana,sankalp,sanskar,share,utsav,vrat,yearly}.js, build.mjs, pages/{calendar,jeevan,muhurta,panchang,sadhana,sankalp,sanskar,utsav,vrat,yearly,zz-app}.mjs, src/{festivals-more,festivals-puja,sanskar,vrat}.js (3bfbc07d2e)
- Ran: node build.mjs; node --check on the changed files; page-check --width 320 --lang hi --roman (full); after three last small string edits, rebuild and page-check --filter /puja, /panchang, /festivals (320 hi), /jeevan (320 en); own Playwright probe at 320 px hi and en for clipped controls; screenshots of mantra actions, muhurta result card, verse button; tools/search-eval.mjs; tools/panchang_day_check.cjs
- Result: PASS. 966 pages built; full run 966 pages, 0 bad; filtered re-runs 0 bad; search hit@5 35/35, MRR 0.952; engine 84/84. Probe: no new clipping (every Hindi H1 measures 16 px wider than its box on all pages, and the English kundli "Overview" tab 3 px; neither string changed here).
- Note: in worktree, before merge; strings only; no English 320 px full run, no dark, axe, contrast or html-audit

### 2026-12-23: coordinator: full run before deploy
- Covers: whole build v4-20261223T1120 (assets 76fbbb79c2, pages 59657714a9, src 502ce6025d, worker 569e957e4e, build.mjs 3a8d448d4a)
- Ran: page-check x4 (390 en light; 390 hi dark roman; 1280 en dark; 320 hi light roman); html-audit; contrast-check; varga-check; search-eval; panchang day and festival checks; push, sadhana, script, search-key tests; axe on 8 new sections (en light, hi dark)
- Result: PASS. 966 pages 0 bad in each run; 0 broken links; contrast 0 FAIL; search 35/35; engine 84/84; 146 festival dates 0 different; 88 unit tests passed; axe no violations.
- Note: Chrome only. Not tested on a real phone, Safari or iOS.

### 2026-12-23: coordinator: live checks after deploy
- Covers: https://mantra.amoebax.in, version 5deb9f9f-5e2a-4f0a-af94-c8d059118586 (service worker v4-20261223T1120). Rollback: fb6b1325-c20a-4e41-84ab-3ea4d1dfe161
- Ran: status of 14 paths; corrected Gita 2.13 and 10.42 present; /api/hit refuses GET and cross-site POST; browser smoke 18 pages x en/hi; kundli 4 tabs en/hi; home screenshot with service worker in control
- Result: PASS. Smoke 0 bad, kundli 0 overflow, no page errors.
- Note: owner asked for "make it live": deployed only; not committed or pushed at that time. Not tested on a real phone.

### 2026-12-24: pothi: build after the manuscript layer
- Covers: build.mjs assets tools/ornaments (dd6ce19e6f), HEAD bbffc22 with the working tree changed (not committed)
- Ran: `node tools/ornaments/pothi.mjs`; `node build.mjs`
- Result: passed. 966 pages, 1070 index entries, version v4-20261224T1453. gzip -9: index.html 15,433 bytes (15,243 on 23 Dec), /read/hanuman-chalisa/ 29,291, /gods/ 15,892. `data-sec` on 336 pages (kamala 288, kaal 43, kundli 3, mala 2)
- Note: the home page was already over 14 KB before this change

### 2026-12-24: pothi: contrast and html-audit
- Covers: assets/style.css (67ccdad9c4); public/ of the build above
- Ran: `node tools/check/contrast-check.mjs`; `node tools/check/html-audit.mjs`
- Result: contrast 97 gated pairs, 0 FAIL (tokens changed: --card #fffdf8, --leaf #fdf8ec); audit links 0, alt 0, duplicate ids 0, labels 0, headings 0, iframes 0
- Note: --gilt and --folio are ornament colours, not text colours, and are not in the contrast list

### 2026-12-24: pothi: page check of all pages, Hindi dark at 390
- Covers: build.mjs assets tools/ornaments (as dd6ce19e6f, less one rule added afterwards: `.sky li::marker { color: inherit; }`)
- Ran: `node tools/check/page-check.mjs --base http://127.0.0.1:8140 --width 390 --lang hi --theme dark --roman`
- Result: 966 pages, 0 bad, 543 s
- Note: no 320 px run and no largest-text run on this state; the layer adds no text and changes padding only on the verse leaf and the verse of the day

### 2026-12-24: pothi: axe on ten pages
- Covers: the same build (before the one rule above)
- Ran: `node tools/check/axe-check.mjs` with --filter and --limit 1 on /, /read/hanuman-chalisa/, /gods/shiva/, /gods/, /chalisa/, /kundli/, /panchang/, /japa/, /who/rama/, /prayers/; each in en light 1280 and hi dark 390
- Result: 0 violations in all 20 runs
- Note: ten pages only; closed sections were not opened

### 2026-12-24: pothi: screenshots looked at by eye, and print
- Covers: build.mjs assets tools/ornaments (dd6ce19e6f)
- Ran: own playwright-core screenshots (reduced motion, service worker off, ?sky= forced), 1366 and 390 px, light and dark, en and hi: /, /prayers/, /chalisa/, /read/hanuman-chalisa/, /read/om-jai-jagdish-hare/ (full page), /gita/, /gita/2/, /gods/, /gods/shiva/, /gods/durga/, /puja/, /panchang/, /calendar/, /muhurta/, /kundli/, /japa/, /sadhana/, /who/, /who/rama/, /who/mahabharata/, /tirtha/, /festivals/, /vrat/ekadashi/, /sanskar/, /support/, /about/, /search/?q=shiva, /beej/, /404.html, the menu open, Paath mode open. Print media probe on /, /read/hanuman-chalisa/, /gods/shiva/, /prayers/
- Result: no page errors, nothing overlapping text. Print: every ornament (page end mark, folio rules, halo) is display none and the page ground has no image. Eleven pictures kept in ~/Downloads/mantra-pothi-preview/
- Note: Chrome only. No real phone, Safari or Firefox (masks and `clip-path: inset()` with a negative value are standard, but not seen there). The kundli with a result, the mala dialog, account and reminders pages were not looked at

### 2026-12-24: pothi: page check of all pages, English light at 1280
- Covers: build.mjs assets tools/ornaments (dd6ce19e6f), the final state of this round
- Ran: `node tools/check/page-check.mjs --base http://127.0.0.1:8140 --width 1280 --lang en --theme light`
- Result: 966 pages, 0 bad, 465 s
- Note: English at 390 and dark at 1280 were not run on this state

### 2026-12-24: pothi: the same pages in Firefox
- Covers: the same build (dd6ce19e6f)
- Ran: `firefox --headless --screenshot` (Firefox 156.0.1, 1280 px) on /gods/?sky=dusk and /read/hanuman-chalisa/?sky=day, looked at by eye
- Result: the cusped niches, the gem hem, the band diagram, the folio rules and the flowers draw as in Chrome
- Note: two pages, light theme only. The WebKit and Firefox builds in the Playwright cache do not match tools/check's playwright-core, so no WebKit (Safari) run

### 2026-12-25: pothi: rebuild for the day, deploy, live checks
- Covers: https://mantra.amoebax.in, version 57712c95-e6ed-46b2-bcc8-7c11c754dd71 (service worker v4-20261225T0330), built from build.mjs assets tools/ornaments (dd6ce19e6f, unchanged since the 24 Dec checks). Rollback: 5deb9f9f-5e2a-4f0a-af94-c8d059118586
- Ran: `node build.mjs`; local smoke of 6 pages; `npx wrangler deploy` (wrangler 4.169.1); then on the live site: status of 14 pages, the ten files of /assets/orn/, yantra.svg and sw.js; the ornament names in the live style.css; `data-sec` on /kundli/; screenshots of /, /read/hanuman-chalisa/, /gita/2/, /panchang/, /gods/, /kundli/, /japa/ at 1366 and 390, light and dark, en and hi; the workers.dev address
- Result: PASS. 966 pages built; all 26 addresses 200; /assets/orn/ served as image/svg+xml with a one-day cache; no page errors; the live pages look like the local ones
- Note: the owner said "make this live": deployed only, not committed or pushed. Screenshots ran with the service worker off. Not tested on a real phone or in Safari

### 2026-12-25: sky, meditation, by heart, Hindi Gita: unit tests and build
- Covers: build.mjs assets pages src tools/ornaments (c6ebed6782), working tree on top of bbffc22, not committed
- Ran: node build.mjs; node tools/akash-test.cjs; node tools/heart-test.mjs; script-test, search-key-test, sadhana-test, search-eval; html-audit; contrast-check
- Result: 969 pages, 1073 index entries. akash 2183 passed (120 random moments equal to the kundli engine; the rising point within 0.02 degrees of the true horizon; lagna tables of 6 cities on 3 days); heart 37169 passed (1730 verses, no syllable cut); script 19, search-key 35, sadhana 16 passed; search hit@5 35/35, MRR 0.952; audit all 0; contrast 0 FAIL
- Note: the lagna table was not compared with a published panchang

### 2026-12-25: page checks, accessibility, narrow phones, behaviour
- Covers: the same build (HI dark and EN light ran just before a one-line change that hides an empty cell on /akash/ on phones)
- Ran: page-check --jobs: 390 hi dark --roman; 1280 en light; 390 en dark. axe on 12 page states (the new dialogs open too), en light 1280 and hi dark 390. Own probe at 320 px, normal and largest text, en and hi, 10 pages. Playwright flows for /akash/, the timer (clock moved forward) and learning by heart (reviews after missed days)
- Result: 969 pages, 0 bad in each; axe 24 runs, 0 violations; 320 px 40 loads, 0 bad; every flow passed, no page errors
- Note: two full page checks at once overload the laptop: run one at a time (about 75 s with --jobs 10). Chrome only; the bell was not listened to, no real phone, no Safari

### 2026-12-25: Hindi Gita against nine other scans
- Covers: src/gita-hi.js, tools/gita_hi_fixes.py
- Ran: OCR text of nine archive.org scans of Sapre's translation aligned with all 700 verses; places where the scans agree against our text read by eye beside the Sanskrit; python3 tools/gita_hi_fixes.py (a second run changes nothing)
- Result: 695 verses found; 81 corrections, nasals or spaces put right in about 110 verses
- Note: 5 verses were not found in the scans; differences of spelling and wording between printings were left alone; not a proof-reading by a person

### 2026-12-25: sky, meditation, by heart: deploy and live checks
- Covers: https://mantra.amoebax.in, version f8f80851-66b2-41fe-87d9-2627274254dc (service worker v4-20261225T0650), built from build.mjs assets pages src tools/ornaments (c6ebed6782, the state of the three entries above). Rollback: 57712c95-e6ed-46b2-bcc8-7c11c754dd71
- Ran: `node build.mjs`; a playwright-core smoke of 12 pages (status, page errors, failed requests, sideways scroll; 1366 light and 390 dark), first on the local build, then on the live site; status of 26 live addresses; sha1 of 5 live files against public/; live screenshots of /akash/ and /learn/by-heart/ looked at by eye
- Result: PASS. 969 pages built; 12 of 12 locally and live; 25 addresses 200 and the made-up one 404; the 5 files are the same as the local build; workers.dev 200
- Note: the full page checks were not run again, the code is unchanged since them. English only in the smoke; service worker blocked in it. Still not tested on a real phone or in Safari

### 2026-12-26: the short way to everything: routes before and after
- Covers: build.mjs assets pages src tools/ornaments (2468cbe117), working tree on top of 660fbc2, not committed
- Ran: `node tools/check/taps.mjs` (new: 28 tasks, 390 x 844, from Today) on the build of 25 Dec and on this one
- Result: within two taps by looking alone 5 of 28 -> 23 of 28; taps 1.64 -> 1.39 and screens scrolled 0.61 -> 0.18 on average; places to go on the first screen 6 -> 14; Today 7.9 -> 6.5 screens with the footer
- Note: the payoff of "See Rahu kaal today" now also accepts the times in the band, which are new. The tool counts links and scrolling, not how people really behave: watch the page counts after a deploy

### 2026-12-26: the short way to everything: page checks, accessibility, behaviour
- Covers: the same build (both page checks ran before one indent was changed in build.mjs; the output was compared and is the same)
- Ran: node build.mjs; page-check 390 hi dark --roman and 1280 en light (--jobs 10, one after the other); html-audit; contrast-check; script-test, search-key-test, search-eval, sadhana-test, heart-test, akash-test, push-test; axe on 17 page states (menu, suggestions, More, Listen and the puja guide open) in 3 settings; own probes: 320 px in normal and largest text, en and hi, 18 pages; layout jumps with styles and scripts 250 ms late, old build beside new; Playwright flows for suggestions in both scripts, Begin to the end of the day's paath, the town list, a kept niyam, the puja guide by tap, key and Escape, Listen on and off; Today on seven weekdays, Maha Shivratri and Diwali 2027
- Result: 969 pages, 0 bad in both; audit all 0; contrast 0 FAIL; unit tests all passed, search hit@5 35/35, MRR 0.952; axe 51 runs, 0 violations; 320 px 72 loads, 0 bad; every flow passed, no page errors. Jumps: Today 0.003 to 0.007, Hanuman Chalisa 0.35 -> 0.007 or less, Shiva 0.69 -> 0.005 or less
- Found and fixed on the way: `dayRead` used before it was defined in the reader; search-synonyms.js could run before search-key.js; the town list knew only New Delhi; the deity picture drew 300 px tall before style.css
- Note: /panchang/ still jumps when styles come late (0.19 to 0.50), as before this round. Chrome only; no real phone, Safari or Firefox. Listen was tested to the point where the YouTube frame opens, not by ear. Nobody outside the project has tried the new Today yet

### 2026-12-26: deploy of the short way to everything (version 09eb3f6d) and live checks
- Covers: build.mjs assets pages src tools/ornaments (2468cbe117), build v4-20261226T1029, https://mantra.amoebax.in
- Ran: a playwright-core smoke of 14 pages (en and hi, 390 dark and 1366 light) with suggestions, Begin and the puja guide, on the local build and then live; 26 addresses by curl; 8 files compared with the build by hash; a returning visitor with the service worker on: the build of 25 Dec, then this one, three visits, then offline
- Result: smoke 14 of 14 in both, no page errors; 25 addresses 200 and the unknown one 404; all 8 files the same. A returning visitor gets the new Today on the first visit, favourites and recent readings kept, and it opens offline
- Note: in one early local run the second visit after the update never finished loading (30 s). Not explained, and not seen again in 9 local runs, two of them under the same conditions, nor in one live run (new visitor, not an update). assets/sw.js was not changed in this round. If a reader reports a page that hangs after an update, start there. Service worker blocked in the smoke; no real phone, Safari or Firefox

### 2026-12-26: live version, checks after the "short way" round
- Covers: build 2468cbe117
- Ran: `firefox-check.mjs` on 8 pages; a stress test of the update path (47 updates of the service worker, 282 page loads)
- Result: Firefox 8 of 8. 0 hung and 0 slow loads. One 30 s hang seen earlier with a returning visitor was not reproduced; most
  likely the Python test server, not the site.

### 2026-12-26: English meaning of the Gita
- Covers: src/gita-en.js, tools/extract_gita_english.py
- Ran: every word of the English against the text of four scans (1909 first edition, 1926 fourth, two copies of the 1967 printing);
  the punctuation against the first two; an alignment check of names in the Sanskrit against the English of the same verse; a
  mechanical check for odd characters, unclosed brackets, stray digits and very long verses
- Result: 700 verses (671 texts, 29 joined to an earlier verse). The transcription turned out to follow a later printing: of 163 places
  where 1909 and 1926 agree against it, 160 read as in 1967. Corrected in 134 verses. Now 17,936 of 18,003 words stand in one of the
  two old printings at that place; the others were read by eye and are misread letters in the scans, spelling (Dvandva, kettle-drums)
  or Sâttvika for "Satvic". 298 names stand in the right verse, none is shifted.
- Note: 440 verses carry no name to test. Nobody has read all 700 against the printed book.

### 2026-12-26: the answer first (branch inner-pages)
- Covers: build.mjs pages src assets (01711a02c5)
- Ran: `first-screen.mjs`, `taps.mjs`, `probe.mjs narrow` and `cls`, axe on 57 states of the changed pages, `page-check.mjs` in hi/dark/390
  --roman and en/light/1280, `html-audit.mjs`, `contrast-check.mjs`, all unit tests, `search-eval.mjs` (5 new searches), `firefox-check.mjs`,
  a script pressing through every changed page in both languages (28 steps), other scripts with a missing file
- Result: answers on the first screen 15 of 34 (live) to 30 of 34. Length in screens: Festivals 37.5 to 8.4, Listen 18.7 to 2.3, Who 60
  to 8. Taps unchanged, 23 of 28. Jumps over 0.1 while loading: 30 of 56 loads (live) to 0 of 56. Pages 969, 0 bad in both. axe 0
  after two older faults were fixed (day cells of the month view named without their tithi; a skipped heading level in the
  record). Search 40 of 40. Everything else passed.
- Found and fixed: "Gather my verses" on /saved/ failed on the live site in both languages; `minCSS()` joined `.a :focus`.
- Note: still below the first screen: the first good day on /muhurta/ and the first button on /reminders/. After the full page check
  only panchang-page.js, sadhana-page.js, sadhana.css, share.js and one line each in app.js changed; the pages that use them were
  checked again. Not tested on a real phone.

### 2026-12-26: live after the "answer first" deploy
- Covers: https://mantra.amoebax.in, Worker version 1acdc9b5, build v4-20261226T1128
- Ran: status of 11 addresses; `page-check.mjs --pages` on 15 pages (hi/dark/390); `first-screen.mjs`; the script pressing through every
  changed page; "Gather my verses" in both languages
- Result: all 200; 15 pages, 0 bad; 30 of 34; 29 steps passed; "Gather my verses" works, no errors. The first run of the pressing script
  stopped on its 6 s limit at /festivals/ while two other checks used the connection; alone it passed, the page answers in 1 to 1.5 s.
- Note: not tested on a real phone.
