# HANDOFF - the 50-wave run

Written by tools/loop/checkpoint.mjs on 2026-12-17.
This file is a snapshot, not a plan: the plan is in roadmap.md, the evidence in
PROGRESS_LOG.md, the research in RESEARCH.md, the rules in AGENTS.md.

## Note from the last session
Waves 6-8 merged and deployed. Wave 2 in flight: C9 notes (rd/notes), C11 print panchang (rd/print), C12 sources batch 2 (rd/src2). Successor rule is in roadmap.md; this snapshot is refreshed at every wave boundary.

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
49a4a6a Roadmap: the 50-wave run target
5d0e0ee Cycles 6-8 done: search synonyms and verse ranking, keep offline, Vishnu Sahasranama source check
d6fa65d Merge branch 'rd/vs'
bce492c Vishnu Sahasranama from public-domain witnesses
dab8bad Merge branch 'rd/search2'
9694969 Search: synonym groups and full Gita verse citations
75020c6 Merge branch 'rd/offline'
11407c6 Reader: keep a text offline, and a list on /saved/
```
Worktrees:
```
/run/media/amoeba/HDD/Projects/mantra-sangraha 49a4a6a [main]
/run/media/amoeba/HDD/Projects/mantra-notes    49a4a6a [rd/notes]
/run/media/amoeba/HDD/Projects/mantra-print    49a4a6a [rd/print]
/run/media/amoeba/HDD/Projects/mantra-src2     49a4a6a [rd/src2]
```
Branches: main, rd/notes, rd/print, rd/src2

Open roadmap lines:
- Tags: [NEXT] [RUNNING] [DONE] [BLOCKED]. Details in RESEARCH.md and
- - [NEXT] B3: micro-contribution from the source list ("suggest a source" mail, like the reader correction mail)
- - [NEXT] P3: kundli - name the rule behind each dosha label next to it.
- - [NEXT] P5: a straight-through read (Paath mode without the one-stanza view).
- - [NEXT] U2: a quiet "read" on the Now shloka that writes one entry to My Sadhana.
- - [NEXT] C2: propose a tag for a shloka, two reviewers accept it.
- - [RUNNING] Cycle 9 (C9): private verse notes - a note under any verse, stored in
- - [NEXT] Cycle 10 (C10): daily practice finish - a "mark as read" on the Now
- - [RUNNING] Cycle 11 (C11): a printable one-page panchang sheet for any date and
- - [RUNNING] Cycle 12 (C12): source catalog, second batch - the gaps the research
- - [NEXT] Cycle 13 (C13): performance - trim the service-worker precache to what
- - [NEXT] Cycle 14 (C14): build.mjs, first split - move the page shell and
- - [NEXT] Cycle 15 (C15): cross-browser - a Firefox run through geckodriver

Last lines of PROGRESS_LOG.md:
```
- C6 search stage 2: DONE - synonym groups and merged verse ranking.
  Eval: P@5 .250, hit@5 20/20, MRR .892 (was .240/20/20/.858); no query
  worse, negative query empty. 35 key tests.
- C7 keep offline: DONE - the SW message handler (same-site only), the
  reader toggle, the /saved/ list with removal. Browser test offline:
  all offline checks passed.
- C8 Vishnu Sahasranama: DONE - it was already on the site, so the agent
  added the source check and credit instead of a duplicate; 4 witnesses,
  108 name verses, 1000 names, no name changed, no English meaning.
- After merging all three: 343 pages 0 bad (EN 1280, HI dark 390), axe EN
  0 violations, contrast exit 0. Deployed. Worktrees removed.
Status: RUNNING (next: C9-C15).
```
