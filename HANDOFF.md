# HANDOFF - the 50-wave run

Written by tools/loop/checkpoint.mjs on 2026-12-18.
This file is a snapshot, not a plan: the plan is in roadmap.md, the evidence in
PROGRESS_LOG.md, the research in RESEARCH.md, the rules in AGENTS.md.

## Note from the last session
Roadmap close-out done and deployed: 344 pages 0 bad, axe 0, contrast 0. All tagged roadmap items done or blocked (Lalita Trishati); handover list for the vision model is in roadmap.md.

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
bedc179 Roadmap close-out: dosha rules, source-suggestion form, tags
1912dd8 Wave 7 done: verse-level Gita search records with citations
02e2cb9 Merge branch 'rd/verse'
3a1ae95 Handover: vision-model review list in roadmap, docs counts refreshed
132002a Search: verse-level Gita records with citations
cc27274 Wave 7: reader tag proposals merged
000d08b Merge branch 'rd/tags'
bbfaee5 Reader: propose a tag with the correction mail
```
Worktrees:
```
/run/media/amoeba/HDD/Projects/mantra-sangraha bedc179 [main]
```
Branches: main

Open roadmap lines:
- Tags: [NEXT] [RUNNING] [DONE] [BLOCKED]. Details in RESEARCH.md and
- - [BLOCKED] Lalita Trishati: the sa.wikisource bhashya transcription (rev 288567)
- Status, 18 Dec 2026: every tagged item in this run is now [DONE] or [BLOCKED].
- The only [BLOCKED] item is Lalita Trishati (OCR-damaged transcription); the

Last lines of PROGRESS_LOG.md:
```
  (EN 1280, HI dark 390), axe 0, contrast exit 0, html-audit clean.
- B3 source-suggestion form: DONE - /sources/ has a small form (source name,
  link, tradition/language, note) that fills a mail draft; nothing is sent
  from the page. Playwright: mailto body carries all fields; Hindi mode has
  no Latin left; /sources/ 0 bad (EN 1280, HI dark 390), axe 0.
- Tags closed: P5 and U2 were completed by C10 (read straight; Now sadhana
  button), C2 by the reader tag-suggestion form (owner review in place of
  two reviewers), C13 by the precache trim (827/207 -> 368/84 KB raw/gzip).
- After this the only [BLOCKED] roadmap item is Lalita Trishati; the rest is
  the vision-model review list or the person/credential list in roadmap.md.
- Full matrix after the commit: 344 pages 0 bad (EN/light/1280, HI/dark/390),
  axe 0 violations, html-audit clean, contrast exit 0. Pushed and deployed.
```
