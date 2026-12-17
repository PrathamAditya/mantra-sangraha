# RESEARCH - Mantra Sangraha

Working notes of the autonomous loop. Every claim here must have a link that
was opened in the session that wrote it. Unverified material is marked
`UNVERIFIED` and never promoted to the roadmap as fact.

North star: the one daily-use Hindu platform - panchang, scripture, practice,
knowledge and contribution in one place, trustworthy and sourced.

Sections:
- [Community pain points](#community-pain-points) - filled by @research-painpoints
- [Sources catalog](#sources-catalog) - data/sources_catalog.json, filled by @research-sources
- [Search architecture](#search-architecture) - ARCHITECTURE_SEARCH.md, filled by @architect-search
- [Daily habit notes](#daily-habit-notes) - filled by @ux-growth
- [Contribution engine](#contribution-engine) - filled by @ux-growth
- [What already exists here](#what-already-exists-here) - so the loop does not rebuild it

## Community pain points

Verified 17 Dec 2026 by @research-painpoints (each thread was read; Reddit and
Stack Exchange were reached through their public APIs because the sites
block direct fetching). Format: problem - who says it - URL - what this site
could do.

### Bad UX and ads
- Scripture pages covered in ads - a poster on r/hinduism: "Every website I have found, they are not good and show dirty ads."
  https://www.reddit.com/r/hinduism/comments/jlhjfb/website_to_read_hanuman_chalisa_without_ads/ -
  this site is already ad-free; say so plainly when people ask where to read.
- Dense, unexplained panchang - a poster on r/Tantrasadhaks: "I open drikpanchang.com and see many words and charts that make no sense to me at all."
  https://www.reddit.com/r/Tantrasadhaks/comments/1ja70pj/can_someone_teach_me_how_to_use_drikpanchang/ -
  keep plain-language labels and add a short glossary of panchang terms.

### Translations and language
- Commentary between verses breaks reading - a Stack Exchange user: "I find it very distracting to read it with the multi-page Purport sections between each verse."
  https://hinduism.stackexchange.com/questions/16176/bhagavad-gita-as-it-is-version-without-interruptions -
  Paath mode already gives one stanza at a time; offer a straight-through read.
- Beginner Gitas are Sanskrit-heavy - a poster on r/hindu: "it had a lot of sanskrit shlokas and little english translations which made it difficult for me to understand."
  https://www.reddit.com/r/hindu/comments/1vrshiu/bhagavad_gita_recommendations/ -
  the Hindi meaning exists for all 700 verses; a plain-English layer from a free source would help.

### Sanskrit and transliteration
- Devanagari does not render on some e-readers - a poster on r/Onyx_Boox says NeoReader "won't support Devanagari fonts" even with Noto installed.
  https://www.reddit.com/r/Onyx_Boox/comments/13owju0/devanagari_fonts_not_supported/ -
  the site self-hosts its Devanagari fonts and can convert to nine scripts; say that on the About page.

### Panchang and calendar reliability
- Fasting dates shift by time zone - a poster on r/hinduism asks whether to trust the Drik app or the local priest when Europe dates were a day earlier than India.
  https://www.reddit.com/r/hinduism/comments/1e5ez9f/online_dainik_panchang_accuracy/ -
  place-based panchang with the sunrise rule explained answers this directly.
- Vakya vs Drik reckoning - a Stack Exchange asker: "There are two groups of astrologers each following one of the two Panchangs."
  https://hinduism.stackexchange.com/questions/957/what-is-the-panchang-to-be-used-when-generating-a-horoscope -
  a short page on which reckoning this site uses (Lahiri, Drik-checked) and why.
- Even the most recommended source is seen as inconsistent - a commenter: "Last two times the Drik Panchang gave us different answers so stopped referring to it."
  https://www.reddit.com/r/hinduism/comments/1onewje/where_do_you_usually_check_your_daily_panchang/ -
  show the tithi start and end times and the rule used, so a differing date can be checked.

### Kundli and astrology trust
- Manglik status changes app to app - a commenter: "These astro apps have been calling me manglik with different placement of mangal."
  https://www.reddit.com/r/hinduism/comments/1j8lhjp/how_accurate_are_the_online_kundli_makers/ -
  name the rule behind each dosha label (the method page already cites them).

### Finding authentic sources
- Shankara bhashya is scattered - a Stack Exchange asker wants "online links to Gita Bhashya from Adi Shankara, with Sanskrit text as well as English translation."
  https://hinduism.stackexchange.com/questions/56904/bhagavad-gita-adi-shankara-bhashya-text - link out to the free editions.
- Readers doubt even trusted publishers - a poster asks "Is Gita Press also Mistranslating?" and compares editions.
  https://www.reddit.com/r/hinduism/comments/1p4hhxj/is_gita_press_also_mistranslating/ -
  the per-text credit block is exactly the answer.

### Teachers and sampradaya
- Conflicting rules discourage practice - a poster: "There's all these rules I was never taught and now I'm afraid of saying or doing anything because apparently I've been doing it all wrong."
  https://www.reddit.com/r/hinduism/comments/1gvo1uq/i_stopped_praying_after_joining_this_sub/ -
  mark what is scripture, what is commentary and what is local custom (the vrat and upaya pages already do).

### Unverified
- A panchang-app thread seen in search but absent from the Reddit archive; direct reddit.com and hinduism.stackexchange.com pages return 403 to webfetch in this session. No verified complaint about poor networks or offline use was found (the apps opened advertise offline-first).

## Sources catalog

The catalog lives in `data/sources_catalog.json`. Fields per entry: name,
tradition, topics, url, type (text/audio/video/commentary/archive/mixed),
licence, verified, checked, note. Only entries whose URL was fetched in the
session are `verified: true`.

First batch, 17 Dec 2026 (@research-sources): 46 entries, every URL fetched;
45 loaded, 1 did not (https://shreejyotirmathah.org/, TLS error, kept as
`verified: false`). By type: mixed 17, text 12, commentary 8, video 6,
archive 2, audio 1. By tradition: Advaita (Smarta) 15, general text
archives 13, Shaiva (Siddhanta) 4, Shakta 4, Vaishnava (Gaudiya/Madhva/Sri
Vaishnava/General) 7, Shaiva (Kashmir) 1, general Sanatana Dharma 2.
Known gaps: Virashaiva/Lingayat sources, Kerala and Tamil Shaiva Siddhanta
aadheenams, more Dvaita mathas beyond Udupi, and audio archives.

Second batch, 17 Dec 2026 (@research-sources): 25 entries added (71 total),
every URL fetched in the session; 21 loaded, 4 did not
(https://tiruvannamalaiadheenam.org/, transport error; https://adamarumatha.com/,
empty page; https://www.nathdwaratemple.org/, empty page; https://www.baps.org/,
403), all four kept as `verified: false`. By type (the 25): mixed 18, text 3,
audio 2, archive 2. By tradition: Virashaiva (Lingayat) 4, Shaiva (Siddhanta) 3,
Vaishnava (Madhva) 5, General (Sanatana Dharma) 2, Vaishnava (Pushtimarg) 2,
Vaishnava (Swaminarayan) 2, and one each Yoga (Krishnamacharya),
Vaishnava (Nimbarka), Vaishnava (Assamese), Vaishnava (Odia),
Vaishnava (Gaudiya), Integral Yoga (Sri Aurobindo) and Advaita (Smarta).
Still missing: official sites for the Madurai, Thiruvavaduthurai, Thiruppanandal
and Perur aadheenams (none found; Perur has only a Facebook page), Ganpatya and
Surya repositories, and any dedicated Sanskrit recitation archive beyond the
Vedic Heritage Portal.

## Search architecture

The technical spec is `ARCHITECTURE_SEARCH.md` (written by @architect-search):
the three candidate designs, their tradeoffs, and the recommended MVP.

First report, 17 Dec 2026: measured baseline 551 index records (~755 KB gzip
for the whole search payload, already offline-friendly). Recommendation:
design 1 - a local curated index, lexical first - because on the free plan
Cloudflare Vectorize stores only about 4,882 vectors at 1024 dimensions, and
Meilisearch / Typesense / Elastic cost $20-$95 a month. Multilingual queries
are handled by a two-key scheme (an exact SLP1 key plus a lenient folded key)
covering Devanagari, IAST, plain roman, Hindi and mixed queries. The first
bounded task is `tools/search-eval.mjs`: 20 queries with expected results and
a recorded baseline (precision@5, hit@5, MRR) before changing normalization
or ranking. Copyright boundaries: index open texts fully, keep metadata-only
cards for in-copyright books, link-only for repositories whose terms forbid
ingestion (GRETIL, Muktabodha).

## Daily habit notes

Brief of 17 Dec 2026 (@ux-growth, evidence below with the contribution part).
Principle: calm, opt-in, no streak pressure.

1. Seven-day practice mark, not a streak: a plain row of seven marks under the
   sadhana widget; nothing lost on a missed day, and it can be hidden.
   Effort S. The sadhana record and japa log already hold the data.
2. One tap from the Now shloka to sadhana: a quiet "read" action on the Now
   card writes one entry to My Sadhana. Effort S. Both parts exist, unlinked.
3. Opt-in aarti bell: one calendar or push reminder at sunrise and sandhya
   aarti, off by default, with quiet days and an off switch. Effort M.
   Reminders and Web Push exist.
4. Vrat-eve card: the evening before a vrat, Today shows a short prep card
   (what is kept, the katha, the items). Effort S. Needs design.
5. Keep this for offline: one button on a text saves it to the service-worker
   cache and Today remembers it. Effort M. Already in the backlog.

Evidence opened: Hallow's streak FAQ (weekly goal, milestone, hide option),
YouVersion's streak announcement (daily open, gentle reminders, account),
Plum Village release notes (opt-in reminders, days practiced this week, hide
tracking), Muslim Pro features, Sri Mandir. Pattern: reminders are opt-in and
hideable; the calm apps show a week, not a number.

## Contribution engine

Funnel: reader -> correction -> sourced proposal -> review -> adopted text.
Brief of 17 Dec 2026 (@ux-growth).

1. Correction with context: the existing "tell me" mail link opens a short
   form (page, verse, what is wrong, optional source). Effort S. The mail link
   exists; a D1 feedback form is in the backlog. Ties to the "even trusted
   publishers mistranslate" pain.
2. Source and sampradaya on every proposal: no change without a source field
   (URL or "no source, my opinion") and a tradition label (Smarta, Vaishnava,
   Shaiva, Shakta, general), so traditions are shown side by side instead of
   one edit winning. Effort M.
3. Proofread queue with page status: each text shows "not checked / checked
   once / checked against a print", and a reader can claim a stanza or
   chapter. Effort L. The existing "wikisource-raw" and "not proof-read"
   notes are the seed.
4. Tag a shloka: readers propose mood, weekday or occasion tags; two
   reviewers accept. Effort M. Tags and the 21 mood lists exist; there is no
   public input yet.
5. Seva record and adopted text: a plain edit log, an optional small seva mark
   on /credits/, and an "adopt this text" line for a proofreader, anonymous by
   default. Effort M. Accounts and the credits page exist.

Evidence: https://en.wikisource.org/wiki/Help:Proofread (page statuses plus a
Proofread of the Month: a working model for a source-backed queue); the other
sources are listed under "Daily habit notes".

## What already exists here

Check before proposing anything as new:
- Full panchang engine (tithi, nakshatra, yoga, karana, muhurtas, festivals,
  82 places), Hindu calendar with 6 reckonings, kumbh/tirtha circuits.
- Complete Gita (700 verses, Sanskrit + Hindi meaning from Tilak), verse of
  the day, famous verses, verses by mood (21 lists), line-level search.
- Kundli and matching engines with BPHS/Muhurta Chintamani citations.
- Reader with Paath mode, japa mala, sadhana tracker, reminders and Web Push,
  accounts, My pothi, script conversion, offline service worker.
- Correction mail links at the end of every text, an About page that reaches
  the owner, and 342 pages checked with 0 axe violations (17 Dec 2026).
