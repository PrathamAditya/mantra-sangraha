# What the MIT licence covers, and what it does not

The [MIT licence](LICENSE) covers everything written for this project: the build script, the browser and Worker code, the
panchang, kundli and calendar engines, the styles, the ornaments drawn by `tools/ornaments/`, the tools, and the site's own notes and
descriptions.

It does not cover material that came from elsewhere. That keeps its own licence:

| What | Where | Licence |
|---|---|---|
| Sanskrit, Hindi and Marathi texts taken from Wikisource | most of `src/*.js` | The works are in the public domain; the Wikisource transcriptions are CC BY-SA 4.0. Reuse needs credit and the same licence. |
| Hindi meaning of the Gita (Tilak, tr. Sapre) | `src/gita-hi.js` | Public domain |
| English meaning of the Gita (Swami Swarupananda, 1909; wording of the printings of 1909 and 1926) | `src/gita-en.js` | Public domain |
| Texts whose source was never recorded (31 popular chalisas, aartis, bhajans and stotras) | marked `lic: "unknown"` in `src/` | Not licensed by this project. The wording is traditional, but no free source is known. Check before reusing. |
| Paintings and portraits | `assets/gods/`, `assets/people/` | Public domain or CC0, from Wikimedia Commons; artist and source are listed in `src/god-images.js` and `src/people-images.js` |
| Fonts (Eczar, Tiro Devanagari, EB Garamond, Noto Serif) | `assets/fonts/` | SIL Open Font License 1.1, see `assets/fonts/LICENSES.txt` |
| Astronomy Engine | `assets/vendor/astronomy.min.js` | MIT, Don Cross |
| YouTube recordings | linked from `src/videos.js` | Not included here; each belongs to its channel |

Every text names its author, source and licence in its `credit` field, shown on the text's own page and at
https://mantra.amoebax.in/credits/. If you reuse a text, credit that source as well as this project.
