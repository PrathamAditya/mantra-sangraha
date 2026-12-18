# HANDOFF - the 50-wave run

Written by tools/loop/checkpoint.mjs on 2026-12-18.
This file is a snapshot, not a plan: the plan is in roadmap.md, the evidence in
PROGRESS_LOG.md, the research in RESEARCH.md, the rules in AGENTS.md.

## Note from the last session
Vision pass merged to main (not deployed). Varsha feedback + 3 device screenshots recorded. Two agents running: rd/css (responsive tables/footer/marking/spacing) and rd/ux (logout, account value, copy/share/offline/export labels, saved state + CSS cross-check).

## Read first (in this order)
1. AGENTS.md - the owner's rules (Hindi mode Devanagari only, calm design, sources).
2. roadmap.md - the 50-wave run section and the backlog, with [NEXT]/[RUNNING]/[DONE] tags.
3. PROGRESS_LOG.md - what was actually done and verified (do not trust commit messages alone).
4. RESEARCH.md, DESIGN.md - what was researched and decided.

## Then
- Check `git status`, `git log --oneline -10` and `git worktree list` (below): worktrees may hold
  agent branches that were never merged.
- Pick the top [NEXT] item, do it in a worktree if it is a write task (`git worktree add ../<name> -b rd/<name>`),
  verify it with the tools in tools/check/, merge one at a time with a full check after each, deploy only
  after the checks pass, and update roadmap.md and PROGRESS_LOG.md in the same commit.
- Before ending the session: run this script again with a note, so the next one starts where you stopped.
- If you have the subagent tool and the run is not finished, fire the next wave's agent(s) BEFORE you
  finish, so work continues if this session dies. The run ends at 50 waves, a hard blocker, or the
  owner's stop.

## Snapshot (16 wave headings so far)
Last commits:
```
914c351 Untrack the machine-specific tools/check/node_modules symlink
87c037c Record Varsha's feedback and the three device screenshots as work items
e91ace7 Vision pass: one button scale as tokens, readable measure for long leads; review notes
e093d75 Roadmap close-out: full check evidence
bedc179 Roadmap close-out: dosha rules, source-suggestion form, tags
1912dd8 Wave 7 done: verse-level Gita search records with citations
02e2cb9 Merge branch 'rd/verse'
3a1ae95 Handover: vision-model review list in roadmap, docs counts refreshed
```
Worktrees:
```
/run/media/amoeba/HDD/Projects/mantra-sangraha 914c351 [main]
/run/media/amoeba/HDD/Projects/mantra-css      914c351 [rd/css]
/run/media/amoeba/HDD/Projects/mantra-ux       914c351 [rd/ux]
```
Branches: main, rd/css, rd/ux

Open roadmap lines:
- Tags: [NEXT] [RUNNING] [DONE] [BLOCKED]. Details in RESEARCH.md and
- - [BLOCKED] Lalita Trishati: the sa.wikisource bhashya transcription (rev 288567)
- Status, 18 Dec 2026: every tagged item in this run is now [DONE] or [BLOCKED].
- The only [BLOCKED] item is Lalita Trishati (OCR-damaged transcription); the

Last lines of PROGRESS_LOG.md:
```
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
```
