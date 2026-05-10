---
name: wikifier:reconcile
description: Stage 3 — merge similar domain names found across different groups into a single canonical set.
argument-hint: --run-id=<id>
---

# /wikifier:reconcile

Stage 3 of the Wikifier synthesis pipeline.

## What to do when invoked

1. **Read `--run-id=<id>`** and load the manifest.
2. **Check abort.** If `.aborted` exists, exit gracefully.
3. **Check resume.** If `checkpoint-reconcile.json` exists, log and exit 0.
4. **Read prior checkpoint.** Load `checkpoint-discover.json`. Validate against `DomainLabelArraySchema` (per partition).
5. **Flatten and group.** Collect all `DomainLabel` entries. Group by case-insensitive canonical name (strip articles, plural-s, common suffixes like "Service" / "Manager").
6. **Apply anti-merge bias.** Only merge groups whose normalised names match exactly OR whose file sets overlap by ≥50%. Aim to retain ≥90% of input domain count (a higher merge rate indicates Stage 2 instability and warrants an advisory log entry).
7. **Compute merge rate.** `mergeRate = 1 - (canonical count / input count)`. If `mergeRate > 0.15`, append an advisory note to `quality-log.md`.
8. **Build canonical domains.** For each group, emit a `CanonicalDomain` with:
   - `canonicalName` = the most frequent original name in the group
   - `category` = the category from the most-confident DomainLabel
   - `files` = the union of files across the group
   - `aliases` = other names in the group
   - `mergedFromCount` = group size
9. **Write checkpoint.** `checkpoint-reconcile.json` containing the `ReconciliationResult`.
10. **Mark stage complete** and update `currentStage` to `"repartition"`.
11. **Log progress:** `[wikifier 3/6 reconcile] Done. N canonical domains (merge rate X%).`

## Notes

- Stage 3 is a deterministic algorithm; no LLM is invoked. The anti-merge bias is conservative by design — false splits are recoverable in user review, false merges are not.
