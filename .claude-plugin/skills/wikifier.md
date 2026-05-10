---
name: wikifier
description: Synthesize a functional-domain wiki for the current repository. Runs the full six-stage Wikifier pipeline (partition, discover, reconcile, repartition, generate, assemble).
argument-hint: [--run-id=<id>] [--help]
---

# /wikifier

Generate a living, DDD-aligned Functional-Domain Wiki for the current repository. Output lands at `.wikifier/wiki/`.

## What to do when invoked

1. **Parse arguments.** Recognised flags: `--help`, `--run-id=<id>`. Unknown flags MUST be rejected by emitting a `userError` listing the supported flags and exit non-zero. If `--help`, emit the help text below and exit 0.
2. **Preflight.** Verify Wikifier's peer dependencies (tree-sitter, tree-sitter-typescript, tree-sitter-javascript) are installed in the target repo. If any is missing, emit the structured error from `src/log/errors.ts` with the exact install command and exit. Suggest `/wikifier:doctor` for auto-install.
3. **Resolve run id.** If `--run-id=<id>` was passed, use it (continuation). Otherwise, generate a new run id via `newRunId(<project-name-slug>)` and create a fresh manifest under `.wikifier/state/{runId}/`.
4. **Print the start banner:** `[wikifier 1/6 partition] Starting synthesis for <projectName>…`
5. **Execute the six stages in order, each as a sub-skill invocation:**
   - `/wikifier:partition` (Stage 1)
   - `/wikifier:discover` (Stage 2)
   - `/wikifier:reconcile` (Stage 3)
   - `/wikifier:repartition` (Stage 4)
   - `/wikifier:generate` (Stage 5)
   - `/wikifier:assemble` (Stage 6)

   Between every stage, check the abort sentinel at `.wikifier/state/{runId}/.aborted`. If present, exit gracefully with `"Cancelled at stage <name>."` and exit code 0.
6. **On completion**, emit the celebration summary verbatim:

   ```
   ✓ Wiki synthesized: {totalDomains} domains across {categoryCount} categories.
       ({coreCount} core, {infrastructureCount} infrastructure, {supportCount} support, {externalCount} external)

   Find your wiki at .wikifier/wiki/README.md

   What to do next:
     • Browse the index, then drill into individual domain files
     • Reference this wiki from your CLAUDE.md "Project context" section so future
       Claude Code sessions stay grounded
     • Re-run /wikifier whenever your codebase shifts to keep the wiki current

   Logs: .wikifier/state/{runId}/quality-log.md
   ```

   No percentages, no anxiety-inducing metrics. Counts only.

## Behavioural guarantees

- Idempotent: re-running with a completed manifest exits with `"This run is already complete. Start a new run by invoking /wikifier without --run-id."` and does no work.
- Resume-safe: if a checkpoint exists for a stage, that stage is skipped and the next stage reads the existing checkpoint.
- Abort-safe: writing `.wikifier/state/{runId}/.aborted` causes the next stage boundary to halt; partial state is preserved for later resume.

## Stages (plain-English)

1. **Partition** — group your files by how tightly they depend on each other.
2. **Discover** — identify the business and technical domains in each group.
3. **Reconcile** — merge similar domain names found across groups into one canonical set.
4. **Repartition** — regroup files by canonical domain, splitting any group too large for the AI.
5. **Generate** — produce the full wiki entries for every domain (business logic, types, dependencies, diagrams).
6. **Assemble** — combine every domain's wiki into the final hierarchical output and write the markdown files.

## Related commands

- `/wikifier:resume` — resume an interrupted run
- `/wikifier:doctor` — verify or install dependencies
- `/wikifier:partition`, `/wikifier:discover`, `/wikifier:reconcile`, `/wikifier:repartition`, `/wikifier:generate`, `/wikifier:assemble` — run individual stages (advanced)

## Help text (emit when `--help` is passed)

```
/wikifier — synthesize a functional-domain wiki for the current repository.

Usage:
  /wikifier                        run a new synthesis
  /wikifier --run-id=<id>          resume or re-target an existing run
  /wikifier --help                 show this help

Output:
  .wikifier/wiki/README.md         index of all domains
  .wikifier/wiki/<category>/*.md   one markdown file per domain
  .wikifier/state/{runId}/         run state and checkpoints

Related commands: /wikifier:resume, /wikifier:doctor, plus per-stage skills.
```
