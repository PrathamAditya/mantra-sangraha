# DESIGN - Mantra Sangraha

The design is **Shirorekha** (22 Dec 2026) with the **Pothi** layer over it (24 Dec 2026, its own section below). It
replaces the "Devalaya" theme of 19 Dec. Rules 2 and 3 of AGENTS.md are the law; this file records the idea, the tokens
and the components so later changes stay in tune.

## The idea
In Devanagari every letter hangs from one line, the shirorekha. The site is built the same way:

- Page titles hang in Devanagari, in Eczar 800, from a heavy bar that runs the width of the screen. The bar is the
  letters' own headline, continued: it is drawn at exactly the height and thickness where Eczar draws its headline
  (`--bar-top: .0845em; --bar-h: .131em` in a line box of line-height 1, measured 22 Dec 2026), in the text's own colour,
  so the join cannot be seen. In English mode the Devanagari title (`.hang-t`, made by `skyWrap()` in build.mjs from the
  page's `title.hi`) hangs above the English h1; in Hindi mode the h1 itself hangs.
- The band behind every title is a flat field in the **colour of the hour** (`html[data-sky]`, set before first paint):
  dawn rose `#efd5c8`, day turmeric `#f3e0a6`, dusk sindoor `#a93b1c`, night lapis `#18204a` (darker fields in dark mode).
  The field itself is one colour; the mystic layer of the same day added still stars, a grain and a line diagram over it.
  Paath mode takes the same field.
- Home is the weekday, large, hanging from the bar (a festival's name on a festival day), with the date, the lunar date with
  the Moon at its phase and today's vrat beside it, and one row with sunrise, sunset and Rahu kaal. The band is a masthead:
  on a phone it takes a third of the screen, and the rest is what there is to do. In the panchang below lies
  **the line of the day**: midnight to
  midnight at the visitor's place, daylight as the heavy part, Brahma muhurta, Abhijit and Pradosh marked above the line,
  Rahu kaal hatched below it, a ring for now, and a legend with every time (`dayline()` in assets/panchang-ui.js, times
  from `Panchang.day()`).
- Section titles hang from a 3px ink rule; cards hang from a 4px bar in the deity's colour.

## Colour
Tokens on `:root` (light: shankh white paper) and `[data-theme="dark"]` / `prefers-color-scheme: dark` (lapis night).
- Light: `--bg #faf8f3`, `--bg2 #f1ede4`, `--card #fffdf8`, `--leaf #fdf8ec`, `--ink #1c1713` (kajal), `--muted #5e5549`,
  `--line #dcd5c7`; `--accent` and `--kumkum` sindoor `#a9301a`; `--sa` verse in neel (indigo) `#22285a`; `--gold #7a5714`;
  `--glow`/`--marigold #e9a321` (fills only); `--night #131a3a` (footer); `--gilt #b08a3e` (hairlines and ornament only,
  never text; `#c9a455` in dark); `--folio` (the folio's rules and flowers: red lead `--rule` on paper, `--gilt` at night).
- Dark: `--bg #0e1022`, `--card #171b36`, `--ink #f1eadb`, `--accent` marigold `#f0b45a`, `--sa` chandan `#e9d7ae`.
- Verse is set in indigo with sindoor rubrics (verse labels, refrains, rules), as on old manuscripts.
- Every text colour passes WCAG AA on every surface and on all four fields, light and dark:
  `node tools/check/contrast-check.mjs` (97 gated pairs, 0 fail on 22 Dec 2026).

## Type
- `--head` Eczar (Rosetta, OFL) for headings, navigation, labels and the hanging titles; `--hang` is the same Eczar 800
  Devanagari file declared with no unicode-range ("MS Hang"), so the line box takes its metrics from it and the bar meets
  the headline (the Latin file's metrics would shift the baseline).
- `--display` Tiro Devanagari Hindi for Sanskrit and verse (unchanged, so readers keep the verse face they know).
- `--dev` and the Devanagari part of `--sans`: Eczar 400/600 for Hindi prose (replaces Noto Serif Devanagari, 80 KB lighter).
- English body text: the system sans, 1.0625rem (17px). Hindi mode raises rem sizes 6%.
- No capitals or letter-spacing on labels anywhere; labels are sentence case in Eczar 600, sindoor.
- Fonts: assets/fonts/eczar-*.woff2 (from @fontsource/eczar 5.3.1), licences in assets/fonts/LICENSES.txt. Preloaded on
  every page: eczar-deva-800 and eczar-latin-600 (and Tiro except on home).

## Components
- Header: the Devanagari wordmark मन्त्र संग्रह in sindoor; the current section hangs from a 4px sindoor bar on the
  header's top edge; one filled button, Support.
- Phones (<= 760px): a labelled bar of five places at the bottom (Today, Prayers, Japa, Panchang, Menu). Research on
  older readers (22 Dec 2026) found hidden menus fail them; the header's Menu button hides there.
- Tabs of a family (`.fam`): words in the band, the current one underlined in the colour of the hanging title; 44px high, one
  row that scrolls sideways on a phone.
- Activities (`.do`): eight tiles with one line icon and one word. Rows (`.prow`): a title and one small line, on a hairline,
  58px high; for lists of prayers where a card would be too much.
- One filled button on a screen: Begin on Today, Paath mode in the reader, Begin the puja on /puja-vidhi/.
- Card buttons (`.actions`, mantra cards): an even grid of bordered 42px buttons with an icon and a word; Japa is the
  filled main action; "Add to my sadhana" takes its own row.
- Reader: the folio (leaf paper with a grain, ruled with two fine lines on every side that cross at the corners), verse
  labels in sindoor, the scribe's flower between verses, bookmark and note controls after the verse's roman line and
  meaning, the flower between double dandas where the reading ends; Paath mode in the field of the hour.
- /who/: an overview map of everyone (seeded force layout at build time), a filterable list, and a page per person with a
  family diagram drawn at build time (`pages/who.mjs`); a three-column version on phones.
- /support/: UPI amounts (51, 101, 251, 501, any), a QR made at build time (tools/support/make_qr.py, drawn in
  currentColor on a white tile so every scanner reads it), the IDs, seva of time, and a note for readers abroad. After the
  tenth reading marked in a browser, one note under the reading offers ways to help (`supportNote()` in app.js; hidden for
  six months by "Not now", a year by "I have contributed" or a UPI tap; the count never leaves the browser).
- Focus is always visible: `:focus-visible` gets a 2px accent outline.

## The Pothi layer (24 Dec 2026)
The owner asked for an ancient, mystic feel on the whole site, not only in the title band ("add hindu ancient mystic theme
to the whole website"). Nothing of Shirorekha was taken away. What changed is the material between the band and the footer:
every page is read as a leaf of a pothi (a manuscript) kept in a shrine. The band is the canopy, the page is the leaf, the
footer is the lotus base.

- **Paper.** The page has a fine grain (`--paper-tex`, the grain of the bands). In dark mode it is night paper with dim
  still stars (`--paper-stars`, `--stars-dim`): gold and silver ink on blue-black paper, as on the old nila-patra leaves.
- **Gilt.** Every tile's hairline edge is gold (`--tile-shadow` begins with a 1px ring of `--gilt`), as are the lines under
  the header (two), over the phone bar and beside the menu. A filled button carries a fine inner line, like a seal.
- **The scribe's double rule.** Under the heavy ink line of every section heading runs a fine line in red lead (`--rule`);
  the menu's and the footer's group headings have it too.
- **The folio.** The verse leaf (`.reader .verses`) and the verse of the day (`.votd`) are ruled like a manuscript page
  (see Components, Reader). Between verses, and before a deity's name on a card, stands the eight-petalled flower.
- **The end mark.** Where a reading ends (`.r-end`) and where a page ends (`main::after`; not on home or reader pages)
  stands the flower between two double dandas and two tapering rules.
- **The lotus base.** The footer stands on a row of lotus petals (`.foot::before`), the moulding at the foot of a shrine,
  as the band above ends in the scallops of a canopy. The band is hemmed with a row of gems between two fine rules.
- **Niches.** Deity pictures sit in a cusped arch with a gilt edge (`.gimg`, also the epic tiles). On a deity's own page the
  picture stands before an open lotus in the deity's colour.
- **A diagram for each part of the site** behind the title band and in Paath mode (`body[data-sec]`, set by `page()` in
  build.mjs, read as `--emblem`): the open lotus for prayers, the dial of 27 nakshatras and 12 rashis for the panchang,
  calendar, muhurta and reminders, the chart of twelve houses for the kundli, the mala of 108 beads for japa and sadhana;
  the yantra everywhere else. Home keeps its kaal-chakra.
- **The day's paath** on Today carries a lattice of circles, very faint, like a pierced stone screen.
- **Rubrics.** List marks are in sindoor.

The ornaments are drawn by `node tools/ornaments/pothi.mjs` into `assets/orn/` (padma, floret, pushpika, torana, ratna,
jaali, kundli, kaal, mala, kamala) and are used only as CSS masks, so each takes the colour of its place and works in both
themes and all four fields. They are general forms, not copies of a named yantra, and none of them carries a claim (rule 5).
To change one, edit the script and run it; do not edit the SVG files by hand. `assets/orn/` is cached for a day
(`_headers`) and by the service worker within a version.

Rules for later work: a new ornament must mean something in this picture (leaf, canopy, base, niche, diagram); it must be
one colour through a mask, still, and absent in print; text never sits on gilt alone (`--gilt` is not a text colour); the
rules of the folio stay in the padding, never under the verse.

## Motion
Nothing moves by itself except: the field of the hour cross-fades when the phase changes, and the small diya above the
Shanti mantra in the footer has a slow flame (readers asked for it, roadmap 7-8 Dec 2026). On home the chakra behind the
weekday turns (the owner asked, 22 Dec 2026): the ring of the 27 nakshatras once in five minutes, the Asato ma ring the other
way once in eight, while the yantra keeps its gates to the four directions. chakra.svg holds three stacked <svg> layers so
each ring turns as one composited layer (`rotate`, with `translate: 0 -50%` for the placement so the pivot is the centre). The line of the day moves its
"now" ring once a minute, as time passes. Since the finish of 22 Dec (the owner: "a touch like it's been coded by an Apple
website designer"): tiles lift 2px on hover with a deeper shadow, and each tile rises 22px and fades in once as it scrolls
into view (`animation-timeline: view()`, over the first 140px of its entry, so a tall tile is never left half faded; it moves
`translate` and `scale`, so the hover `transform` still works; only where the browser supports scroll timelines). One page transition only: a 0.18 s
cross-fade between pages with the header and the phone bar held still (assets/app-shell.css; the owner asked for an
app-like feel, 23 Dec 2026). Nothing loops. `prefers-reduced-motion: reduce` and print stop all of it.

Added 23 Dec 2026 (assets/css/ui.css). Each answers a tap or happens once, and none moves the layout:
- a closed section (`details`) fades in as it opens (0.25 s); a kundli tab's panel fades in (0.22 s);
- japa: when a mala is complete, one gold line draws once round the ring from the thumb point (1.6 s);
- the day's niyam: the footer's diya sits beside "All of today's niyam is done", and its flame is lit (0.9 s) only at the tick
  that completes the day;
- Today, once per visit: the "now" ring travels along the day line from midnight to the present time (1.2 s).

## The finish (22 Dec 2026)
Soft tiles in place of bordered boxes: `--tile-shadow` (a hairline ring, a near shadow and a long soft one), `--r-lg` 22px,
the reader's verse panel 28px. Controls are pills. The header, the phone bar, the menu and the reader toolbar are frosted
glass (`--glass`, `backdrop-filter: saturate(180%) blur(20px)`) with a half-pixel hairline. English display headings are
tracked in by -0.014em; sections on home are `--sec-gap` apart. The Shirorekha bands, the colour of the hour, the mystic
layer and the type are unchanged.

assets/css/ui.css is linked after every module sheet and holds what brings the newer pages into this look: tiles for the
panchang, kundli, muhurta, festival, life-event and practice boxes, 40px touch targets for links that stand on their own
(coarse pointers), and two-column button rows on phones. A box that is filled in by script and is seen first (the day line on
Today) has its space reserved in style.css, so nothing jumps.

## Length on a phone
Long explanation is folded, not removed: /panchang/ keeps "What tithi, nakshatra, yoga and karana mean" and the method as
closed sections (a link to #method opens it), and /muhurta/ keeps each day's passing rules under "Why this day passes"
(opened for print). Today lists today's vrat and "keep in mind" above the four limbs, and four coming dates on a phone. An
introduction in the band shows its first sentence on a phone, then More.

## Rhythm and scale
The spacing (`--sp-*`), type (`--fs-*`), line-height, weight, radius and button tokens of 19 Dec are kept (see git history
of this file for the full table); `--fw-black: 800` was added for the hanging titles. Radii: 6px controls, 8px cards.

## Performance
- The 14 KB first-round-trip pipeline of 19 Dec is kept: minified HTML/CSS, per-page critical CSS (`BASE_CRIT` = fonts,
  tokens, base and header + the "band" section; `CRIT_HOME` adds the home hero classes), module CSS per page.
- The panchang engine's four scripts load in parallel (`async = false` keeps their order).
- /search/ fetches the full text (about 570 KB) only after three letters are typed.
- The service worker: pages wait at most 3 s for the network, then show the saved copy; fonts, pictures, icons and
  versioned CSS/JS are served from the cache; "Keep offline" pages live in their own cache (`mantra-keep`) that a new
  version does not delete; audio (206 ranges) is never cached; only navigations fall back to the home page.
- `public/_headers` (written by build.mjs): fonts, deity pictures and icons cached by the browser for 30 days.

## Checks
24 Dec 2026 (the Pothi layer): see TEST_LOG.md, entries of that date.
22 Dec 2026, all green:
`node tools/check/page-check.mjs` at 390 and 1280 (EN light) and 390 HI dark with `--roman`: 345 pages, 0 bad; after /who/ and
the Upanishads (580 pages): EN light 390, EN dark 1280 and HI 390 `--roman` all 0 bad, axe on /who/ 0;
`axe-check.mjs` EN 390 and HI dark 390: 0 violations; `html-audit.mjs`: clean; `contrast-check.mjs`: exit 0.
