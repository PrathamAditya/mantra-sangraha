# HANDOFF - the 50-wave run

Written by tools/loop/checkpoint.mjs on 2026-12-18.
This file is a snapshot, not a plan: the plan is in roadmap.md, the evidence in
PROGRESS_LOG.md, the research in RESEARCH.md, the rules in AGENTS.md.

## Note from the last session
Varsha's feedback fixed and deployed: sticky table columns, balanced mobile footer, 44px bookmark target, plain account value, sign-out in menu, honest JSON backup label. All checks green.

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
744faa8 Merge branch 'rd/ux'
01e4372 Merge branch 'rd/css'
b207260 UX: plain account value, sign-out in menu, honest backup-file label for export, saved-page sync note
8403880 CSS: sticky first column for wide tables, balanced mobile footer, larger bookmark target
79be517 Checkpoint: dispatch CSS and UX cross-check agents on Varsha's feedback
914c351 Untrack the machine-specific tools/check/node_modules symlink
87c037c Record Varsha's feedback and the three device screenshots as work items
e91ace7 Vision pass: one button scale as tokens, readable measure for long leads; review notes
```
Worktrees:
```
/run/media/amoeba/HDD/Projects/mantra-sangraha 744faa8 [main]
```
Branches: main

Open roadmap lines:
- Tags: [NEXT] [RUNNING] [DONE] [BLOCKED]. Details in RESEARCH.md and
- - [BLOCKED] Lalita Trishati: the sa.wikisource bhashya transcription (rev 288567)
- Status, 18 Dec 2026: every tagged item in this run is now [DONE] or [BLOCKED].
- The only [BLOCKED] item is Lalita Trishati (OCR-damaged transcription); the

Last lines of PROGRESS_LOG.md:
```
  visible when saved. 344 pages 0 bad at 320, 768, 1280, HI dark 390.
- UX/copy (rd/ux, merged): the account page states that everything works
  without an account and an account only adds cross-device sync; Sign out is
  discoverable on /account/ and in the menu footer when signed in (tested:
  visible when signed in, hides after, clears the acct flag); the export
  button is "Save a backup file (JSON)" with a helper that it is machine-
  readable and meant for restoring, not reading; /saved/ links the account
  page. Playwright assertions all pass.
- The Hindi halves of the new strings are Devanagari-only (the JSON acronym
  was removed after the roman-leak check caught it).
- Full matrix after both merges: 344 pages 0 bad (EN 1280, HI dark 390),
  axe 0 (EN and HI dark 390), html-audit clean, contrast exit 0. Deployed.
```
