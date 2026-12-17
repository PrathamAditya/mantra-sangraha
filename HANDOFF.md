# HANDOFF - the 50-wave run

Written by tools/loop/checkpoint.mjs on 2026-12-17.
This file is a snapshot, not a plan: the plan is in roadmap.md, the evidence in
PROGRESS_LOG.md, the research in RESEARCH.md, the rules in AGENTS.md.

## Note from the last session
Waves 6-8 and C11 merged. In flight: C9 notes, C12 sources batch 2, C13 precache trim, C15 Firefox/push tests.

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
9fd5100 Merge branch 'rd/print'
e77f141 Panchang: a printable one-page day sheet
a59f0e9 Loop: HANDOFF.md checkpoint system (tools/loop/checkpoint.mjs) and the successor rule
49a4a6a Roadmap: the 50-wave run target
5d0e0ee Cycles 6-8 done: search synonyms and verse ranking, keep offline, Vishnu Sahasranama source check
d6fa65d Merge branch 'rd/vs'
bce492c Vishnu Sahasranama from public-domain witnesses
dab8bad Merge branch 'rd/search2'
```
Worktrees:
```
/run/media/amoeba/HDD/Projects/mantra-sangraha 9fd5100 [main]
/run/media/amoeba/HDD/Projects/mantra-notes    49a4a6a [rd/notes]
/run/media/amoeba/HDD/Projects/mantra-print    e77f141 [rd/print]
/run/media/amoeba/HDD/Projects/mantra-src2     49a4a6a [rd/src2]
/run/media/amoeba/HDD/Projects/mantra-sw       9fd5100 [rd/sw]
/run/media/amoeba/HDD/Projects/mantra-xb       9fd5100 [rd/xb]
```
Branches: main, rd/notes, rd/print, rd/src2, rd/sw, rd/xb

Open roadmap lines:
- Tags: [NEXT] [RUNNING] [DONE] [BLOCKED]. Details in RESEARCH.md and
- - [NEXT] B3: micro-contribution from the source list ("suggest a source" mail, like the reader correction mail)
- - [NEXT] P3: kundli - name the rule behind each dosha label next to it.
- - [NEXT] P5: a straight-through read (Paath mode without the one-stanza view).
- - [NEXT] U2: a quiet "read" on the Now shloka that writes one entry to My Sadhana.
- - [NEXT] C2: propose a tag for a shloka, two reviewers accept it.
- - [RUNNING] Cycle 9 (C9): private verse notes - a note under any verse, stored in
- - [NEXT] Cycle 10 (C10): daily practice finish - a "mark as read" on the Now
- - [RUNNING] Cycle 12 (C12): source catalog, second batch - the gaps the research
- - [NEXT] Cycle 13 (C13): performance - trim the service-worker precache to what
- - [NEXT] Cycle 14 (C14): build.mjs, first split - move the page shell and
- - [RUNNING] Cycle 15 (C15): cross-browser - a Firefox run through geckodriver

Last lines of PROGRESS_LOG.md:
```
- After merging all three: 343 pages 0 bad (EN 1280, HI dark 390), axe EN
  0 violations, contrast exit 0. Deployed. Worktrees removed.
Status: RUNNING (next: C9-C15).

## Wave 3 - 17 Dec 2026 (in flight)

- C11 printable panchang: DONE - merged from rd/print (Print button prints the
  day sheet, 1 A4 page in EN and HI, print-only h1, controls hidden). Targeted
  checks after merge: /panchang/ 0 bad EN and HI dark, axe 0, contrast 0.
- Running: C9 notes (rd/notes), C12 sources batch 2 (rd/src2), C13 precache
  trim (rd/sw), C15 Firefox + push tests (rd/xb).
Status: RUNNING.
```
