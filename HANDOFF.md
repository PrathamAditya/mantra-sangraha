# HANDOFF - the 50-wave run

Written by tools/loop/checkpoint.mjs on 2026-12-18.
This file is a snapshot, not a plan: the plan is in roadmap.md, the evidence in
PROGRESS_LOG.md, the research in RESEARCH.md, the rules in AGENTS.md.

## Note from the last session
Wave 7 done: tag proposals and verse-level Gita search records merged and deployed. Nothing in flight. Handover list for the vision model is in roadmap.md.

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
02e2cb9 Merge branch 'rd/verse'
3a1ae95 Handover: vision-model review list in roadmap, docs counts refreshed
132002a Search: verse-level Gita records with citations
cc27274 Wave 7: reader tag proposals merged
000d08b Merge branch 'rd/tags'
bbfaee5 Reader: propose a tag with the correction mail
708617d Checkpoint: wave 7 (tags, verse-level search) dispatched
203598e Wave 6: Muhurta finder MVP merged
```
Worktrees:
```
/run/media/amoeba/HDD/Projects/mantra-sangraha 02e2cb9 [main]
```
Branches: main

Open roadmap lines:
- Tags: [NEXT] [RUNNING] [DONE] [BLOCKED]. Details in RESEARCH.md and
- - [NEXT] B3: micro-contribution from the source list ("suggest a source" mail, like the reader correction mail)
- - [NEXT] P3: kundli - name the rule behind each dosha label next to it.
- - [NEXT] P5: a straight-through read (Paath mode without the one-stanza view).
- - [NEXT] U2: a quiet "read" on the Now shloka that writes one entry to My Sadhana.
- - [NEXT] C2: propose a tag for a shloka, two reviewers accept it.
- - [BLOCKED] Lalita Trishati: the sa.wikisource bhashya transcription (rev 288567)
- - [NEXT] Cycle 13 (C13): performance - trim the service-worker precache to what

Last lines of PROGRESS_LOG.md:
```
## Verse-level Gita search records - 18 Dec 2026

- DONE - gita-verses.json is now {meta, v:[...]}: each of the 700 verses has
  its chapter.verse key, chapter, verse, URL, Sanskrit, roman and (for the 18
  famous) English meaning; the file meta carries the text id, the parva and
  the licence lines. A verse row shows "Gita 2.47 · <chapter name> ·
  Mahabharata, Bhishma Parva" and links to the verse.
- Eval with 23 queries (3 verse-level added): P@5 .252, hit@5 23/23,
  MRR .906; the original 20 unchanged at .250/20/20/.892; negative query
  still empty. Only 3 consumers of the file exist and all were updated.
- Merged: 344 pages 0 bad (EN 1280, HI dark 390), axe EN 0 violations,
  html-audit clean. Deployed.
```
