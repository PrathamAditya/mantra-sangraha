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

(Waiting for the first verified batch. Format for each: the problem, who says
it, the exact URL, date seen, and what this site could do about it.)

## Sources catalog

The catalog lives in `data/sources_catalog.json`. Fields per entry: name,
tradition, topics, url, type (text/audio/video/commentary/archive), licence or
access note, verified (true/false), checked (date). Only entries whose URL was
fetched in the session are `verified: true`.

## Search architecture

The technical spec is `ARCHITECTURE_SEARCH.md` (written by @architect-search):
the three candidate designs, their tradeoffs, and the recommended MVP.

## Daily habit notes

(To be filled: what brings a visitor back every day, from evidence, not taste.)

## Contribution engine

(To be filled: micro-contributions, trust and moderation, recognition.)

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
