# HANDOFF - the 50-wave run

Written by tools/loop/checkpoint.mjs on 2026-12-17.
This file is a snapshot, not a plan: the plan is in roadmap.md, the evidence in
PROGRESS_LOG.md, the research in RESEARCH.md, the rules in AGENTS.md.

## Note from the last session
Wave 6 done: Muhurta finder MVP merged and checked. Waves done so far in this session: research, sources page, search stage 1+2, UI tokens, notes, offline, pothi, print panchang, precache, Firefox, build split, straight read, Now-to-sadhana, Who expansion, Muhurta research+finder; Trishati blocked. Next from the backlog: tag proposals, verse-level search, more texts.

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
1744b8d Merge branch 'rd/muhurta2'
0cc977f Muhurta finder: auspicious days for vivaha and griha pravesh
d61eb6c Checkpoint: wave 6 (Muhurta finder MVP) dispatched
314856e Lalita Trishati blocked: the source transcription is OCR-damaged; recorded in roadmap and log
5778cef Wave 5: Who is who expanded by ten sourced characters
2f743f2 Merge branch 'rd/who2'
6a32918 Who: more epic characters with sourced relations
b24cb3f Checkpoint: wave 5 (Muhurta spec merged; Who and Trishati running)
```
Worktrees:
```
/run/media/amoeba/HDD/Projects/mantra-sangraha 1744b8d [main]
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
  No file was added (a wrong name is worse than no text). A person with the
  page images can unblock it.

## Muhurta finder MVP - 18 Dec 2026

- DONE - /muhurta/: vivaha or griha pravesh, a date range and the saved
  place; only the MUHURTA.md rules the engine can compute are applied
  (11 vivaha, 9 griha pravesh), each reason tagged text/commentary and
  citing its MC chapter.verse, with the not-checked list (lagna, personal
  kundli, family custom) and the purohit line. Range capped at 120 days.
  Engine in Node: 5 vivaha / 8 griha pravesh days in 91 days, ~0.7 s.
  Merged; /muhurta/ 0 bad (EN 1280, HI dark 390), axe 0 in both, contrast 0.
```
