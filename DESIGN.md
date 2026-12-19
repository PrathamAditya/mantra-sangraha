# DESIGN - Mantra Sangraha

The design is "sacred time", refined in the **Devalaya** theme (19 Dec 2026):
sandstone, vermilion lacquer, antique brass, handmade wasli paper by day, and
deep garbhagriha indigo in dark mode. Rules 2 and 3 of AGENTS.md are the law;
this file records the tokens, motifs and motion so later changes stay in tune.

## Principles
- Calm, religious, quiet. Wasli paper and ink, antique brass, kumkum red.
- Flat bordered surfaces, a modest radius, minimal hairline elevation (`--shadow`
  light, `none` dark), no loud shadows, and gradients reserved for the living
  sky band and horizon bloom.
- No emoji, no gimmick animation, no marketing tone. Hindi mode is
  Devanagari only.
- Every page title sits in a **sky band** showing the visitor's moment (dawn,
  day, dusk, night), edged with a delicate lotus-arch `--crest` filigree and a
  gold-and-kumkum double rule beneath.
- Ornaments are small, flat and inspired by temple and manuscript language:
  the `॥ ॐ ॥` above inner titles sits between two hairlines; the band's double
  rule carries a diamond threshold mark (replaced on Home by the sculpted brass
  diya sitting on the horizon); a section title's rule closes with a 5px gold
  bindu; the Home masthead carries a faint geometric yantra-mandala watermark
  clipped cleanly inside `.sky-bg`, concentric degree ticks along the sun/moon
  arc, and a full-bleed sandstone `.library-band` meeting the obsidian night
  footer seamlessly.

## Colour (Devalaya palette)
Tokens on `:root` (light: handmade wasli paper) and `[data-theme="dark"]` /
`prefers-color-scheme: dark` (garbhagriha night indigo, designed, not inverted).
- Light surfaces: `--bg: #f4eee1`, `--bg2: #e9e0cd`, `--card: #fcf9f2`,
  `--leaf: #faf4e6`, plus subtle SVG paper grain `--paper-tex`.
- Light ink & borders: `--ink: #1f1712`, `--muted: #5c4d3f`, `--line: #d6c8ad`,
  `--line2: #e6dac4`.
- Light sacred accents: `--accent: #8f2214`, `--sa: #6b1a0e`, `--kumkum: #962415`,
  `--saffron: #b85b14`, `--gold: #785515`, `--rule: #aa3b25`, `--glow: #d89b3f`,
  `--night: #0e1320`, `--night-gold: #deb768`.
- Dark surfaces & ink: `--bg: #0b0e17`, `--bg2: #111624`, `--card: #141a2a`,
  `--leaf: #101522`, `--ink: #f0e8da`, `--muted: #aca396`, `--line: #283044`,
  `--line2: #1c2233`, `--paper-tex: none`.
- Dark sacred accents: `--accent: #f0a862`, `--accent-ink: #170e06`,
  `--sa: #f4cc98`, `--gold: #d9b05a`, `--kumkum: #ec9161`, `--night: #070a12`.
- Painterly 5-stop skies per phase (`day`, `dawn`, `dusk`, `night`, light & dark):
  `--sky-a` (zenith), `--sky-mid` (body), `--sky-b` (above horizon), `--sky-hz`
  (twilight haze), `--sky-c` (horizon glow), plus radial horizon bloom and
  `--crest` repeating filigree (`assets/style.css`).
- Text on every surface passes WCAG AA; `axe-check.mjs` is the gate.
- Measured by `node tools/check/contrast-check.mjs` (129 pairs): **97 gated
  pairs pass AA (91 AAA, 6 AA, 0 fail)** — body, muted, verse, link, button and
  kumkum text on paper/card/leaf, and every sky text colour on `--sky-a` and
  `--sky-b` in all four phases, light and dark. The horizon strip `--sky-c` is
  printed for the record but not gated (only the diya and horizon rule sit
  there); `--strict` gates it too.

## Type
- `--serif` EB Garamond for English; `--display` Tiro Devanagari Hindi for
  Sanskrit and verse; `--dev` Noto Serif Devanagari for Hindi prose (and
  first in `--sans`); `--mono` for recovery codes and email addresses.
- Regional script `@font-face` rules (`MS Beng`..`MS Mlym`, `MS IAST`) live in
  `assets/css/script.css` and load only when selected.
- All fonts are self-hosted in `assets/fonts/` (OFL), never a font service.
- `--rscale` grows the reader text (A-/A+); Hindi mode raises rem sizes 6%.

## Rhythm
- Radii: `--r-0` 0, `--r-xs` 3px, `--r-sm` 6px (controls), `--r` 10px (cards),
  `--r-lg` 16px, `--r-pill` 999px, `--r-full` 50%, plus arch tokens
  `--r-arch` / `--r-arch-in` for deity niches.
- `--sec-gap: var(--sp-14)` (56px) is the one section gap: `.sec-title` is
  `margin: var(--sec-gap) 0 var(--sp-5)` (clamp font, hairline after it). The
  per-module margin-top overrides in calendar, sadhana, sanskar, utsav and
  vrat are gone (they had drifted to 36–44px).
- Exceptions kept: `.rm-sec > .sec-title { margin-top: 0 }` because the
  title sits inside a bordered card whose own 20px padding is the gap; the
  contextual zeros in `.home-two` and `.ksavedwrap` (a title that already
  follows a card edge); and the print sheet's compact margins.
- The reader is the measure: verses on a pothi leaf, max 56-64ch prose.

## Design System Scale (normalized 19 Dec 2026)
All 15 stylesheets (`assets/style.css` and `assets/css/*.css`) share one
token set defined on `:root` in `assets/style.css`. No raw hex/rgb colours,
px font sizes, non-token rem font sizes, or non-token font weights sit in
component rules.

- **Spacing (4px base, plus 2px and 6px half-steps):**
  `--sp-0` 0 · `--sp-px` 1px · `--sp-05` 2px · `--sp-1` 4px · `--sp-15` 6px ·
  `--sp-2` 8px · `--sp-3` 12px · `--sp-4` 16px · `--sp-5` 20px · `--sp-6` 24px ·
  `--sp-8` 32px · `--sp-10` 40px · `--sp-12` 48px · `--sp-14` 56px ·
  `--sp-16` 64px · `--sp-24` 96px.
  Negative offsets reuse `calc(-1 * var(--sp-*))`.
- **Type scale (rem):**
  `--fs-3xs` 0.625rem · `--fs-2xs` 0.7rem · `--fs-xs` 0.75rem ·
  `--fs-sm` 0.85rem · `--fs-md` 0.9375rem · `--fs-base` 1rem ·
  `--fs-lg` 1.125rem · `--fs-xl` 1.25rem · `--fs-2xl` 1.375rem ·
  `--fs-3xl` 1.5rem · `--fs-4xl` 1.75rem · `--fs-5xl` 2.25rem ·
  `--fs-6xl` 3rem · `--fs-display-sm` 3.4rem · `--fs-display` 4rem ·
  `--fs-hero` 5.25rem.
- **SVG user-space label sizes** (excluded from Hindi root rem scaling):
  `--svg-fs-xs` 10px · `--svg-fs-sm` 12px · `--svg-fs-md` 15px ·
  `--svg-fs-lg` 17px · `--svg-fs-xl` 22px.
- **Print A4 micro sizes** (`@media print`):
  `--fs-pr-2xs` 0.5rem · `--fs-pr-xs` 0.5625rem · `--fs-pr-sm` 0.625rem ·
  `--fs-pr-md` 0.7rem.
- **Line-heights:** `--lh-none` 1 · `--lh-tight` 1.15 · `--lh-snug` 1.3 ·
  `--lh-normal` 1.45 · `--lh-body` 1.6 · `--lh-verse` 1.85.
- **Font weights:** `--fw-normal` 400 · `--fw-medium` 500 · `--fw-semi` 600 ·
  `--fw-bold` 700.
- **Semantic non-surface colours:** `--danger` (`#b42318` light / `#f97066` dark),
  `--on-dark-tint`, `--on-gold`, `--media-bg`, `--media-ink`, `--shade`,
  `--backdrop`, `--night-line`.
- **Eyes-closed japa palette (`dialog.ml-eyes`):** `--eyes-bg`, `--eyes-ink`,
  `--eyes-ink-dim`, `--eyes-msg`, `--eyes-hint`, `--eyes-ctl`, `--eyes-line`.
- **Print tokens (`@media print`):** `--print-bg`, `--print-ink`,
  `--print-muted`, `--print-mid`, `--print-subtle`, `--print-rule-mid`,
  `--print-rule`, `--print-rule2`, `--print-red`.
- **Rings & shadows:** `--shadow`, `--shadow-hi`, `--ring-focus`, `--ring-mark`,
  `--ring-mark-alt`, `--ring-gold`, `--ring-accent`, `--ring-accent-in`,
  `--ring-kumkum-in`, `--ring-ink`, `--halo-sun`, `--halo-sun-sm`, `--sky-edge`,
  `--seal-ring`.
- **Intentional outliers left as-is:** bead material swatches (`--ml-b0/b1/b2`,
  `--ml-thread`, `--ml-tassel`) in `assets/css/mala.css`; `em` typographic
  list/glyph indents (`1em`, `1.2em`, `1.6em`, `.35em`, `.5em`, `.08em`);
  exact half-size optical offsets (`-2.5px`, `-9px`, `-10px`, `-12px`, `-13px`,
  `-23px`); sticky-header `scroll-margin-top` anchor offsets (`84px`–`150px`);
  and inline chart/bar geometry (`width`/`left` percentages) in JS.

## Motion (added 17 Dec 2026, Cycle 3)
- Tokens: `--ease: cubic-bezier(.2,.6,.2,1)`, `--dur: .22s`.
- What moves: hover and state changes glide (colour, background, border,
  opacity, outline) on links, buttons, inputs, chips, cards; the page body
  fades in once (`.45s`) after load; the sky band cross-fades on a phase
  change; the diya flame flickers; the sun glides along its arc.
- What never moves: no looping decoration, no parallax, no bouncing, no
  count-ups, no animation on scroll. Hovers change colour only.
- `prefers-reduced-motion: reduce` switches all of it off (one global
  `!important` rule), and print disables the page fade.
- Any new animation must be one-time, explainable, and covered by that
  reduced-motion rule.

## Components
- Buttons: one scale, three tiers, as tokens on `:root` (added 18 Dec 2026;
  wired to the canonical spacing/type tokens 19 Dec 2026):
  - compact `--btn-sm-*` (`--fs-sm`, `--sp-1` `--sp-3`) for inline controls: calendar
    place, sadhana edit/view/year buttons.
  - default `--btn-*` (`--fs-md`, `--sp-2` `--sp-4`) for `.btn` (quiet) and `.btn.ghost`.
  - cta `--btn-cta-*` (`--fs-md`, `--sp-2` `--sp-5`) for the primary actions:
    `.btn.primary`, `.done-btn`, `.playall`, and the mala controls (which keep
    a 44px touch height).
  Module styles reference the tokens instead of ad-hoc px, so a new module
  stays on the same scale. The numeric day-stepper (`.sd-dayhead .btn`) keeps
  its own larger type on purpose.
- Readable measure: `--measure: 72ch` caps long lead/gloss paragraphs
  (`.pc-gloss` on /panchang/, `.mh-note` on /muhurta/) so they read at a book
  line length instead of the full band width, matching `.gita-intro`/`.cr-intro`.
- Chips `.chip` with `aria-pressed`; cards `.card` with a deity-tinted top
  hairline; the pothi leaf (`.reader .verses`); the compact inner sky band;
  the translucent sticky header `.top` with active underline bar; the single-row
  sticky reader toolbar (`.rtools` / `.rtools-wrap`, `.rt-ico` icon buttons
  with localized tooltips and `.vh` labels, collapsed `.r-about` above,
  `#credits` with `scroll-margin-top` below `.r-end`); the arched double-matted
  deity niche (`.gimg`), `.gtile-n` count row on `/gods/`; the 3×2 Worship grid
  plus full-width `.door-gods` banner on `/puja/`; framed `.gplans` with
  distinct `.gplan-btn` daily pace labels (`data-sd-label="own"`) on `/gita/`;
  tear-off `.cdate` slips and `.library-band` on Home; and the concentric
  double-ring halo on `.ml-tap` (`/japa/`).
- Focus is always visible: `:focus-visible` gets a 2px accent outline.
