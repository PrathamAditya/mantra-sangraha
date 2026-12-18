# HANDOFF - the 50-wave run

Written by tools/loop/checkpoint.mjs on 2026-12-18.
This file is a snapshot, not a plan: the plan is in roadmap.md, the evidence in
PROGRESS_LOG.md, the research in RESEARCH.md, the rules in AGENTS.md.

## Note from the last session
Handover prepared: roadmap has a section for the vision model (visual review list) and the still-blocked items. rd/verse (verse-level Gita search records) is the only work in flight.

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
cc27274 Wave 7: reader tag proposals merged
000d08b Merge branch 'rd/tags'
bbfaee5 Reader: propose a tag with the correction mail
708617d Checkpoint: wave 7 (tags, verse-level search) dispatched
203598e Wave 6: Muhurta finder MVP merged
1744b8d Merge branch 'rd/muhurta2'
0cc977f Muhurta finder: auspicious days for vivaha and griha pravesh
d61eb6c Checkpoint: wave 6 (Muhurta finder MVP) dispatched
```
Worktrees:
```
/run/media/amoeba/HDD/Projects/mantra-sangraha cc27274 [main]
/run/media/amoeba/HDD/Projects/mantra-verse    132002a [rd/verse]
```
Branches: main, rd/verse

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
  mail draft only; nothing is stored or sent. The form and About say the
  owner adds a tag after review. 22 Playwright assertions; merged, /read/ and
  /about/ 0 bad, axe 0.

## Handover to a vision model - 18 Dec 2026

- The owner will hand the visual review to an image-capable model. The list
  of what needs eyes (page types, widths, languages, themes, print, the sky
  phases, the Devanagari digits) is now a section in roadmap.md, together
  with what stays blocked for a person or a credential.
- Docs refreshed to the current counts: 344 pages, 83 mantras, 188 long
  texts, 71 sources.
```
