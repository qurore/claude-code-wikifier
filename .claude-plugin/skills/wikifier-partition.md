---
name: wikifier:partition
description: Stage 1 — group your codebase files by how tightly they depend on each other.
argument-hint: --run-id=<id>
---

# /wikifier:partition

Stage 1 of the Wikifier synthesis pipeline.

## What to do when invoked

1. **Read `--run-id=<id>`** (required). Load the manifest from `.wikifier/state/{runId}/manifest.json`.
2. **Check abort.** If `.aborted` exists, exit with `"Cancelled at Stage 1."` and exit code 0.
3. **Check resume.** If `checkpoint-partition.json` exists, log `[wikifier 1/6 partition] Skipping — already completed.` and exit 0.
4. **Read source files.** Use the configured source globs (default `**/*.{ts,tsx,js,jsx}`) minus the ignore globs (`**/node_modules/**`, `**/dist/**`, `**/build/**`, `**/coverage/**`, `**/*.test.ts`).
5. **Build the dependency graph.** Call `buildDependencyGraph` from `src/algorithm/dependency-graph.ts` over the files.
6. **Run Louvain.** Call `runLouvain` from `src/algorithm/louvain.ts` over the adjacency produced from the dependency graph.
7. **Consolidate.** Call `consolidatePartitions` to merge tiny partitions and split oversized ones.
8. **Write checkpoint.** Call `writeCheckpoint(repoRoot, runId, "partition", { partitions, modularity, orphanFiles, method: "louvain" })`.
9. **Mark stage complete.** Call `markStageComplete(repoRoot, runId, "partition")` and update `currentStage` to `"discover"`.
10. **Log progress:** `[wikifier 1/6 partition] Done. N partitions produced (modularity X.YZ).`

## Quality gates

- The `modularity-floor` PostTool hook fires when the modularity score falls below 0.2 and writes an advisory note to `quality-log.md`.

## Exits

- Success: exit 0 after writing checkpoint and updating manifest.
- Abort sentinel detected: exit 0 with `"Cancelled at Stage 1."`.
- Parse failure on too many files: exit 1 with structured `userError` describing the file count and asking the user to refine source globs.
