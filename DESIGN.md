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

## Type
- `--serif` EB Garamond for English; `--display` Tiro Devanagari Hindi for
  Sanskrit and verse; `--dev` Noto Serif Devanagari for Hindi prose (and
  first in `--sans`).
- All fonts are self-hosted in `assets/fonts/` (OFL), never a font service.
- `--rscale` grows the reader text (A-/A+); Hindi mode raises rem sizes 6%.

## Rhythm
- Radii: `--r` 10px (cards), `--r-sm` 6px (controls).
- `.sec-title` is the section rhythm (clamp font, hairline after it);
  module overrides only when a page needs a documented exception.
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
- Buttons: `.btn` (quiet), `.btn.primary` (accent), `.btn.ghost`; the main
  actions (`.done-btn`, `.playall`) follow the primary treatment.
- Chips `.chip` with `aria-pressed`; cards `.card`; the pothi leaf; the sky
  band; the arched deity niche (`.gimg`).
- Focus is always visible: `:focus-visible` gets a 2px accent outline.
