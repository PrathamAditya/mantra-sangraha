# HANDOFF - the 50-wave run

Written by tools/loop/checkpoint.mjs on 2026-12-17.
This file is a snapshot, not a plan: the plan is in roadmap.md, the evidence in
PROGRESS_LOG.md, the research in RESEARCH.md, the rules in AGENTS.md.

## Note from the last session
Wave 5: Muhurta spec merged (MUHURTA.md). Running: Who expansion (rd/who2), Lalita Trishati (rd/trishati).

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
bef624c Muhurta: research for vivaha and griha pravesh
484df80 C10: Now shloka to sadhana (only with a real id) and a straight-read toggle
c1fb0ba Merge branch 'rd/practice'
10074bf Reader: mark the Now shloka in sadhana; a straight-read toggle
1fd7fff C14: first build.mjs split merged (build/translit.mjs)
45e193b Build: extract transliteration helpers into build/translit.mjs (output unchanged)
166a48f Wave 3 done: verse notes, 71 sources, trimmed precache, Firefox and push tests
55da9f5 Merge branch 'rd/sw'
```
Worktrees:
```
/run/media/amoeba/HDD/Projects/mantra-sangraha bef624c [main]
/run/media/amoeba/HDD/Projects/mantra-trishati bef624c [rd/trishati]
/run/media/amoeba/HDD/Projects/mantra-who2     484df80 [rd/who2]
```
Branches: main, rd/trishati, rd/who2

Open roadmap lines:
- Tags: [NEXT] [RUNNING] [DONE] [BLOCKED]. Details in RESEARCH.md and
- - [NEXT] B3: micro-contribution from the source list ("suggest a source" mail, like the reader correction mail)
- - [NEXT] P3: kundli - name the rule behind each dosha label next to it.
- - [NEXT] P5: a straight-through read (Paath mode without the one-stanza view).
- - [NEXT] U2: a quiet "read" on the Now shloka that writes one entry to My Sadhana.
- - [NEXT] C2: propose a tag for a shloka, two reviewers accept it.
- - [NEXT] Cycle 13 (C13): performance - trim the service-worker precache to what

Last lines of PROGRESS_LOG.md:
```
  puja-vidhi link stays), and the reader gets a persisted "read straight"
  toggle that hides meanings (print keeps the state). 22 Playwright checks
  pass on main after the merge.
Status: wave 4 DONE (C10, C14).

## Muhurta research - 18 Dec 2026

- DONE - MUHURTA.md: vivaha (20 rules) and griha pravesh (18 rules) from the
  Muhurta Chintamani on sa.wikisource (chapters 1, 2, 5, 6, 13), each rule
  tagged by source type and by whether the engine can compute it (11 and 9
  fully today), plus a UI sketch and the honest limits. Nothing from
  Dharmasindhu/Nirnaya Sindhu is cited because no scan was opened.
```
