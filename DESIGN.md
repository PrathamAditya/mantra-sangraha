# DESIGN - Mantra Sangraha

The design is "sacred time": the site looks like Hindu sacred art and the
panchang, not like generic web UI. Rules 2 and 3 of AGENTS.md are the law;
this file records the tokens and the motion so later changes stay in tune.

## Principles
- Calm, religious, quiet. Paper and ink, temple gold, kumkum red.
- Flat bordered surfaces, a modest radius, no shadows (the high shadow is a
  hairline ring), no gradients outside the sky band.
- No emoji, no gimmick animation, no marketing tone. Hindi mode is
  Devanagari only.
- Every page title sits in a sky band showing the visitor's moment (dawn,
  day, dusk, night), with a gold-and-kumkum double rule beneath.
- Ornaments (19 Dec 2026) are small, flat and colour-only, from temple and
  manuscript language: the ॥ ॐ ॥ above a title sits between two hairlines
  (like the lotus in the footer ornament); the double rule under the band
  carries a small diamond threshold mark at its centre (the home band keeps
  its diya there instead, via :has()); and a section title's rule closes
  with a 5px gold bindu. Nothing animates and nothing uses a gradient
  outside the sky.

## Colour
Tokens on `:root` (light: paper) and `[data-theme="dark"]` / the media query
(night indigo, designed, not inverted).
- Surfaces: `--bg`, `--bg2`, `--card`, `--leaf`.
- Ink: `--ink`, `--muted`, `--line`, `--line2`.
- Sacred: `--accent` (kumkum), `--accent-ink`, `--accent-soft`, `--sa`,
  `--kumkum`, `--saffron`, `--gold`, `--rule`, `--glow`.
- The sky has its own set (`--sky-a/b/c`, `--sky-ink`, `--sky-muted`,
  `--sky-rule`, `--sky-glow`) per phase.
- Text on every surface passes WCAG AA; `axe-check.mjs` is the gate.
- Measured too by `node tools/check/contrast-check.mjs` (no dependencies;
  reads the tokens out of style.css and prints the ratio of every pair the
  CSS uses, light, dark and each sky phase). 129 pairs: 97 gated pairs pass
  AA (82 AAA, 15 AA, 0 fail) - body, muted, verse, link, button and kumkum
  text on paper/card/leaf, and every sky text colour on `--sky-a` and
  `--sky-b` in all four phases, light and dark. The horizon strip
  `--sky-c` is printed for the record but not gated: it is the last
  `--sky-glow` px of the band, where no text sits (only the diya and the
  horizon line); `--strict` gates it too. Nothing is classed as
  large/ornament text today (`--sky-orn` is 1rem/1.12rem glyphs, so it is
  held to 4.5:1).
- One colour was nudged for AA: day `--sky-orn` #8a5714 -> #875513 (4.39 ->
  4.54 on `--sky-b`; same hue, it draws ॥ ॐ ॥ and the sun arc).

## Type
- `--serif` EB Garamond for English; `--display` Tiro Devanagari Hindi for
  Sanskrit and verse; `--dev` Noto Serif Devanagari for Hindi prose (and
  first in `--sans`).
- All fonts are self-hosted in `assets/fonts/` (OFL), never a font service.
- `--rscale` grows the reader text (A-/A+); Hindi mode raises rem sizes 6%.

## Rhythm
- Radii: `--r` 10px (cards), `--r-sm` 6px (controls).
- `--sec-gap` 56px is the one section gap: `.sec-title` is
  `margin: var(--sec-gap) 0 18px` (clamp font, hairline after it). The
  per-module margin-top overrides in calendar, sadhana, sanskar, utsav and
  vrat are gone (they had drifted to 36–44px).
- Exceptions kept: `.rm-sec > .sec-title { margin-top: 0 }` because the
  title sits inside a bordered card whose own 18px padding is the gap; the
  contextual zeros in `.home-two` and `.ksavedwrap` (a title that already
  follows a card edge); and the print sheet's compact margins.
- The reader is the measure: verses on a pothi leaf, max 56-64ch prose.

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
- Buttons: one scale, three tiers, as tokens on `:root` (added 18 Dec 2026):
  - compact `--btn-sm-*` (.86rem, 5px 12px) for inline controls: calendar
    place, sadhana edit/view/year buttons.
  - default `--btn-*` (.94rem, 8px 16px) for `.btn` (quiet) and `.btn.ghost`.
  - cta `--btn-cta-*` (.95rem, 9px 18px) for the primary actions:
    `.btn.primary`, `.done-btn`, `.playall`, and the mala controls (which keep
    a 44px touch height).
  Module styles reference the tokens instead of ad-hoc px, so a new module
  stays on the same scale. The numeric day-stepper (`.sd-dayhead .btn`) keeps
  its own larger type on purpose.
- Readable measure: `--measure: 72ch` caps long lead/gloss paragraphs
  (`.pc-gloss` on /panchang/, `.mh-note` on /muhurta/) so they read at a book
  line length instead of the full band width, matching `.gita-intro`/`.cr-intro`.
- Chips `.chip` with `aria-pressed`; cards `.card`; the pothi leaf; the sky
  band; the arched deity niche (`.gimg`).
- Focus is always visible: `:focus-visible` gets a 2px accent outline.
