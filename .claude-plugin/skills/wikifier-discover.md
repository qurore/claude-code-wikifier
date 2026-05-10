---
name: wikifier:discover
description: Stage 2 — look at each group of files and identify the business and technical domains it represents.
argument-hint: --run-id=<id>
---

# /wikifier:discover

Stage 2 of the Wikifier synthesis pipeline. Dispatches one parallel Opus 4.7 subagent per partition.

## What to do when invoked

1. **Read `--run-id=<id>`** and load the manifest.
2. **Check abort.** If `.aborted` exists, exit gracefully.
3. **Check resume.** If `checkpoint-discover.json` exists, log and exit 0.
4. **Read prior checkpoint.** Load `checkpoint-partition.json` and parse with `PartitioningResultSchema`.
5. **Read project knowledge.** If `CLAUDE.md` exists in the repo root, read it as additional context for domain naming.
6. **Dispatch subagents in parallel.** Use the Task tool to invoke `domain-discovery` (model: opus) once per partition, in a single message containing all N Task calls. Pass to each:
   - `partitionId`: the partition's id
   - `files`: the list of file paths in this partition
   - `fileContents`: a string-map of file path → content (truncated per-file to first 8000 chars to fit context)
   - `projectKnowledge`: the CLAUDE.md content if available
7. **Validate output.** Each subagent returns JSON; parse against `DomainLabelArraySchema` from `src/types/pipeline.ts`. On Zod failure, retry the subagent once; on second failure, escalate with a `userError`.
8. **Log progress per subagent dispatch / completion:**
   - `[wikifier 2/6 discover] [<i>/<N>] <partitionId> …` on dispatch
   - `[wikifier 2/6 discover] [<i>/<N>] <partitionId> ✓` on success
9. **Write checkpoint.** Concatenate all `DomainLabel[]` results into `domainLabelsByPartition`, write to `checkpoint-discover.json`.
10. **Mark stage complete** and update `currentStage` to `"reconcile"`.

## Subagent guarantees

- Every subagent declares `model: "opus"` in its frontmatter. The Mandatory Opus rule is honored.
- Subagents emit JSON only (no prose around it). The skill body of `domain-discovery` enforces this.
- Validation happens in the orchestrator (this skill), not inside the subagent.
