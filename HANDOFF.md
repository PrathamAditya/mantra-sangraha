# HANDOFF - the 50-wave run

Written by tools/loop/checkpoint.mjs on 2026-12-17.
This file is a snapshot, not a plan: the plan is in roadmap.md, the evidence in
PROGRESS_LOG.md, the research in RESEARCH.md, the rules in AGENTS.md.

## Note from the last session
Wave 4 done: C14 build split, C10 daily-practice finish. All ten planned cycles C6-C15 are now complete.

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
c1fb0ba Merge branch 'rd/practice'
10074bf Reader: mark the Now shloka in sadhana; a straight-read toggle
1fd7fff C14: first build.mjs split merged (build/translit.mjs)
45e193b Build: extract transliteration helpers into build/translit.mjs (output unchanged)
166a48f Wave 3 done: verse notes, 71 sources, trimmed precache, Firefox and push tests
55da9f5 Merge branch 'rd/sw'
3799866 Service worker: trim the first-visit precache, measured
b3308a7 Merge branch 'rd/notes'
```
Worktrees:
```
/run/media/amoeba/HDD/Projects/mantra-sangraha c1fb0ba [main]
```
Branches: main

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
  a SHA-256 manifest of all 539 files under public/ (build stamp normalised)
  is empty when diffed. On main after merge: build 343 pages, search eval
  unchanged (P@5 .250, 20/20, MRR .892), html-audit clean.

## C10 - 17 Dec 2026

- Daily practice finish: DONE - the Now card gets a sadhana button only
  when the shloka really has a mantra id (no invented items; otherwise the
  puja-vidhi link stays), and the reader gets a persisted "read straight"
  toggle that hides meanings (print keeps the state). 22 Playwright checks
  pass on main after the merge.
Status: wave 4 DONE (C10, C14).
```
