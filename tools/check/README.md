# Local checks for the built site

Optional developer tools. Nothing here is part of the site or the build;
`build.mjs` never reads this folder.

They load every page of `public/` in headless Chrome and assert what
AGENTS.md asks for: HTTP 200, no JavaScript errors, no horizontal scroll,
WCAG checks with axe, and (without a browser) no broken internal links or
images without alt text.

## Setup

    cd tools/check
    npm install                     # playwright-core, axe-core, html-validate
    cd ../..
    node build.mjs                  # writes public/
    python3 -m http.server 8123 -d public &

Needs Node 18+ and Google Chrome (or Chromium). The browser is not
downloaded; the scripts use the one on the machine.

## Run

    node tools/check/page-check.mjs --width 390 --lang hi --theme dark --roman
    node tools/check/axe-check.mjs
    node tools/check/html-audit.mjs

All scripts take `--filter <substring>` and `--limit <n>` to work on a few
pages, `--base <url>` if the preview is not on port 8123, and
`page-check.mjs` / `axe-check.mjs` take `--width`, `--lang en|hi` and
`--theme light|dark`. `--roman` also reports Latin text left visible in
Hindi mode (except the language switch itself).

Set `CHROME=/path/to/chrome` if Chrome is not at `/usr/bin/google-chrome`.

## What each one does

- `page-check.mjs`: loads every page and reports pages with a non-200
  status, JavaScript errors, or horizontal overflow wider than 1 px.
- `taps.mjs`: how far things are. 28 tasks people come for, on a phone, from Today: taps and screens of scrolling to
  each, and how many can be done within two taps by looking alone. Run it after changing navigation or the home page.
- `probe.mjs narrow` and `probe.mjs cls`: 320 px phones with the largest text, and how much a page jumps while it loads.
- `first-screen.mjs`: how far down a page the thing people open it for begins, on a phone in both languages, and how long the
  page is. `--base <url>`, `--json <file>`. 30 of 34 on 26 Dec 2026; keep it there or better.
- `axe-check.mjs`: runs axe-core (WCAG 2.1 A/AA + best practice) and
  groups the violations by rule.
- `html-audit.mjs`: static checks over the built HTML: internal links that
  point nowhere, `<img>` without alt, duplicate ids, inputs with no label,
  skipped heading levels, and iframes in the static page.
- `contrast-check.mjs`: reads the colour tokens out of `assets/style.css`
  (light, dark and every sky phase) and prints the WCAG ratio of each pair
  the CSS uses; exits 1 below AA. No browser or install needed.
- `varga-check.mjs`: the varga (divisional chart) rules in the kundli engine,
  in Node without a browser: D27 (Bhamsha) start signs per element, every
  varga giving a sign 0-11 for every degree, and the D9 start signs. Run it
  after any change to assets/kundli.js.

## Notes

- The counts are only as good as the build: rebuild before running.
- `html-validate` is installed by the same `npm install`; a manual run is
  `npx html-validate "public/**/*.html"` from the repo root. It reports
  trailing whitespace and JS-filled buttons too, which are expected.
- Screenshots are not checked; look at the pages yourself for anything
  that is only visible.
