---
name: wikifier:resume
description: Resume an interrupted Wikifier run from the last completed stage.
argument-hint: [--run-id=<id>]
---

# /wikifier:resume

Resume a Wikifier synthesis that was interrupted.

## What to do when invoked

1. **Find the active run.**
   - If `--run-id=<id>` was passed, load that run's manifest.
   - Otherwise, scan `.wikifier/state/` for runs where `currentStage !== "complete"`, pick the most-recently-active by `lastActivityAt`.
   - If no incomplete run is found, exit 0 with `"No incomplete Wikifier run found."`.
2. **Detect resume point.** Call `detectResumePoint(repoRoot, runId)` from `src/state/resume.ts`. Walk the stage order; the first stage without a checkpoint is the resume target.
3. **If `nextStage === "complete"`**, print `"Run {runId} is already complete. Open .wikifier/wiki/README.md to browse the wiki."` and exit 0.
4. **Continue the pipeline.** Invoke the master `/wikifier --run-id={runId}` skill. The master skill internally skips stages whose checkpoints exist (see each stage skill's "Check resume" step).
5. **On completion**, emit the same celebration summary as `/wikifier`.

## Exits

- Success: exit 0 after the master skill completes.
- No active run: exit 0 with the advisory message.
- Abort sentinel still present from before: exit 0 with `"Run {runId} is currently aborted. Remove .wikifier/state/{runId}/.aborted to resume."`.
