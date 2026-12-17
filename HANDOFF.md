# HANDOFF - the 50-wave run

Written by tools/loop/checkpoint.mjs on 2026-12-17.
This file is a snapshot, not a plan: the plan is in roadmap.md, the evidence in
PROGRESS_LOG.md, the research in RESEARCH.md, the rules in AGENTS.md.

## Note from the last session
Wave 3 fully merged and deployed: C9 notes, C11 print panchang, C12 sources batch 2 (71 entries), C13 precache trim, C15 Firefox/push tests. Next wave: C10, C14, then the backlog.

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
55da9f5 Merge branch 'rd/sw'
3799866 Service worker: trim the first-visit precache, measured
b3308a7 Merge branch 'rd/notes'
aec0a0e Merge branch 'rd/src2'
a8396a6 C15: Firefox smoke test and push helper tests merged
a058400 Reader: private verse notes, synced with the account
787bb5b Sources: second batch of verified traditions
e6f1ee7 Merge branch 'rd/xb'
```
Worktrees:
```
/run/media/amoeba/HDD/Projects/mantra-sangraha 55da9f5 [main]
```
Branches: main

Open roadmap lines:
- Tags: [NEXT] [RUNNING] [DONE] [BLOCKED]. Details in RESEARCH.md and
- - [NEXT] B3: micro-contribution from the source list ("suggest a source" mail, like the reader correction mail)
- - [NEXT] P3: kundli - name the rule behind each dosha label next to it.
- - [NEXT] P5: a straight-through read (Paath mode without the one-stanza view).
- - [NEXT] U2: a quiet "read" on the Now shloka that writes one entry to My Sadhana.
- - [NEXT] C2: propose a tag for a shloka, two reviewers accept it.
- - [NEXT] Cycle 10 (C10): daily practice finish - a "mark as read" on the Now
- - [NEXT] Cycle 13 (C13): performance - trim the service-worker precache to what
- - [NEXT] Cycle 14 (C14): build.mjs, first split - move the page shell and

Last lines of PROGRESS_LOG.md:
```
  hidden, no note in the served HTML, Hindi labels). Removal has no
  tombstone (same as bookmarks sync).
- C12 sources batch 2: DONE - 71 sources in 18 tradition groups; 25 added,
  every URL fetched, 4 kept unverified (they did not open). Hindi labels for
  the new traditions added.
- C13 precache trim: DONE - the SW install now fetches 3 files instead of
  10: 827 KB raw / 207 KB gzip -> 368 KB raw / 84 KB gzip (123 KB gzip
  saved per first visit). Offline after visiting still works (reader and
  /japa/ tested).
- After merging all: 343 pages 0 bad (EN 1280, HI dark 390), axe 0 in EN
  and HI dark, html-audit clean. Deployed.
Status: RUNNING (next: C10, C14, and the rest of the 50-wave plan).
```
