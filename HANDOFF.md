# HANDOFF - the 50-wave run

Written by tools/loop/checkpoint.mjs on 2026-12-17.
This file is a snapshot, not a plan: the plan is in roadmap.md, the evidence in
PROGRESS_LOG.md, the research in RESEARCH.md, the rules in AGENTS.md.

## Note from the last session
Wave 5: Muhurta spec and Who expansion merged. Running: Lalita Trishati (rd/trishati).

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
2f743f2 Merge branch 'rd/who2'
6a32918 Who: more epic characters with sourced relations
b24cb3f Checkpoint: wave 5 (Muhurta spec merged; Who and Trishati running)
bef624c Muhurta: research for vivaha and griha pravesh
484df80 C10: Now shloka to sadhana (only with a real id) and a straight-read toggle
c1fb0ba Merge branch 'rd/practice'
10074bf Reader: mark the Now shloka in sadhana; a straight-read toggle
1fd7fff C14: first build.mjs split merged (build/translit.mjs)
```
Worktrees:
```
/run/media/amoeba/HDD/Projects/mantra-sangraha 2f743f2 [main]
/run/media/amoeba/HDD/Projects/mantra-trishati bef624c [rd/trishati]
```
Branches: main, rd/trishati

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
  Dharmasindhu/Nirnaya Sindhu is cited because no scan was opened.

## Who expansion - 18 Dec 2026

- DONE - 10 characters added (Janaka, Urmila, Kausalya, Kaikeyi, Sumitra,
  Vyasa, Vidura, Gandhari, Shakuni, Drupada) with bilingual entries and
  edges whose sources are shown beside each relation. Sources opened:
  Valmiki Ramayana Bala Kanda (14, 15, 18, 73), Mahabharata Adi Parva
  (115, 119, 129, 137, 141, 149, 154, 169), Gita 3.20 and 18.75.
  Unsourced points are named in the entries (Urmila's parentage, Kaikeyi's
  boon, Shakuni's dice game). Merged; /who/ 0 bad (EN 1280, HI dark 390),
  axe 0 violations, html-audit clean.
```
