---
name: wikifier:repartition
description: Stage 4 — regroup files by canonical domain, splitting any group too large for the AI to handle.
argument-hint: --run-id=<id>
---

# /wikifier:repartition

Stage 4 of the Wikifier synthesis pipeline.

## What to do when invoked

1. **Read `--run-id=<id>`** and load the manifest.
2. **Check abort.** If `.aborted` exists, exit gracefully.
3. **Check resume.** If `checkpoint-repartition.json` exists, log and exit 0.
4. **Read prior checkpoint.** Load `checkpoint-reconcile.json` and parse to `ReconciliationResult`.
5. **Load file contents** for tokens counting. Use the same source globs as Stage 1.
6. **Bin-pack.** Call `binPackByDomain` from `src/algorithm/bin-pack.ts` with the canonical domains and the configured per-group token budget (default 80,000).
7. **Write checkpoint.** `checkpoint-repartition.json` containing `{ domainGroups: DomainGroup[] }`.
8. **Mark stage complete** and update `currentStage` to `"generate"`.
9. **Log progress:** `[wikifier 4/6 repartition] Done. N domain groups produced (M required splitting).`

## Quality gates

- The `token-budget` PostTool hook fires if any produced group still exceeds 80K tokens (which would mean the splitter did not converge — should not happen but is defended).
