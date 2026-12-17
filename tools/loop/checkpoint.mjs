// Writes HANDOFF.md: everything a successor session or agent needs to continue the 50-wave run
// without this session's context. Run it at every wave boundary:
//   node tools/loop/checkpoint.mjs "what just finished / what is running"
// It only reads git and the state files, and writes HANDOFF.md (never the other docs).
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const sh = (c) => { try { return execSync(c, { cwd: ROOT }).toString().trim(); } catch (e) { return "(failed: " + c + ")"; } };
const note = process.argv.slice(2).join(" ") || "(no note)";
const roadmap = readFileSync(join(ROOT, "roadmap.md"), "utf8");
const open = roadmap.split("\n").filter((l) => /\[(NEXT|RUNNING|BLOCKED)\]/.test(l)).slice(0, 24).map((l) => l.trim());
const wave = (roadmap.match(/^## (?:Round|Cycle|Wave)[^\n]*/gm) || []).length;
const log = readFileSync(join(ROOT, "PROGRESS_LOG.md"), "utf8").trim().split("\n").slice(-12).join("\n");

writeFileSync(join(ROOT, "HANDOFF.md"), `# HANDOFF - the 50-wave run

Written by tools/loop/checkpoint.mjs on ${new Date().toISOString().slice(0, 10)}.
This file is a snapshot, not a plan: the plan is in roadmap.md, the evidence in
PROGRESS_LOG.md, the research in RESEARCH.md, the rules in AGENTS.md.

## Note from the last session
${note}

## Read first (in this order)
1. AGENTS.md - the owner's rules (Hindi mode Devanagari only, calm design, sources).
2. roadmap.md - the 50-wave run section and the backlog, with [NEXT]/[RUNNING]/[DONE] tags.
3. PROGRESS_LOG.md - what was actually done and verified (do not trust commit messages alone).
4. RESEARCH.md, DESIGN.md - what was researched and decided.

## Then
- Check \`git status\`, \`git log --oneline -10\` and \`git worktree list\` (below): worktrees may hold
  agent branches that were never merged.
- Pick the top [NEXT] item, do it in a worktree if it is a write task (\`git worktree add ../<name> -b rd/<name>\`),
  verify it with the tools in tools/check/, merge one at a time with a full check after each, deploy only
  after the checks pass, and update roadmap.md and PROGRESS_LOG.md in the same commit.
- Before ending the session: run this script again with a note, so the next one starts where you stopped.
- If you have the subagent tool and the run is not finished, fire the next wave's agent(s) BEFORE you
  finish, so work continues if this session dies. The run ends at 50 waves, a hard blocker, or the
  owner's stop.

## Snapshot (${wave} wave headings so far)
Last commits:
\`\`\`
${sh("git log --oneline -8")}
\`\`\`
Worktrees:
\`\`\`
${sh("git worktree list")}
\`\`\`
Branches: ${sh("git branch --format='%(refname:short)'").replace(/\n/g, ", ")}

Open roadmap lines:
${open.map((l) => "- " + l).join("\n") || "- (none)"}

Last lines of PROGRESS_LOG.md:
\`\`\`
${log}
\`\`\`
`);
console.log("HANDOFF.md written (" + wave + " wave headings, " + open.length + " open roadmap lines).");
