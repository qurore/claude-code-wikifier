---
name: wikifier:assemble
description: Stage 6 — combine every domain's wiki into the final hierarchical output and write the markdown files.
argument-hint: --run-id=<id>
---

# /wikifier:assemble

Stage 6 of the Wikifier synthesis pipeline. The final stage; writes the user-facing wiki markdown.

## What to do when invoked

1. **Read `--run-id=<id>`** and load the manifest.
2. **Check abort.** If `.aborted` exists, exit gracefully.
3. **Check resume.** If `checkpoint-assemble.json` exists AND the wiki files exist on disk, log and exit 0. Otherwise re-emit (defensive).
4. **Read prior checkpoint.** Load `checkpoint-generate.json` containing `sections: WikiSection[]`.
5. **Resolve cross-domain references.** For every `dependencies` entry in a section, attempt to match it (case-insensitive, alias-aware) against another section's `name`. Annotate matched dependencies with a relative link.
6. **Write to disk.** Call `writeWikiToRepo` from `src/output/writer.ts` with the project name (derived from `package.json` if present, else the repo directory name) and the sections array.
7. **Write final checkpoint.** `checkpoint-assemble.json` containing `{ totalDomains, categoryCount, filesWritten: string[] }`.
8. **Update manifest.** Set `currentStage = "complete"`; append `assemble` to `completedStages`.
9. **Log progress:** `[wikifier 6/6 assemble] Wrote N domain files. Index: .wikifier/wiki/README.md`.

## Notes

- The markdown emitter (`src/output/markdown-emitter.ts`) is responsible for frontmatter + body. It is deterministic given the same `WikiSection` input.
- The index emitter (`src/output/index-emitter.ts`) generates `.wikifier/wiki/README.md` with the project summary, overview table, and category-grouped domain list with DDD badges.
