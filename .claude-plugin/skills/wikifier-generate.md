---
name: wikifier:generate
description: Stage 5 — produce the full wiki entries for every domain (business logic, types, dependencies, aggregates, diagrams).
argument-hint: --run-id=<id>
---

# /wikifier:generate

Stage 5 of the Wikifier synthesis pipeline. Dispatches one parallel Opus 4.7 subagent per domain group.

## What to do when invoked

1. **Read `--run-id=<id>`** and load the manifest.
2. **Check abort.** If `.aborted` exists, exit gracefully.
3. **Check resume.** If `checkpoint-generate.json` exists, log and exit 0.
4. **Read prior checkpoint.** Load `checkpoint-repartition.json` containing `domainGroups`.
5. **Load file contents** for all files referenced by every domain group.
6. **Read project knowledge.** If `CLAUDE.md` exists, read it. If a previous Wikifier run produced `.wikifier/wiki/`, optionally read its index for cross-domain context.
7. **Dispatch subagents in parallel.** Use the Task tool to invoke `group-wiki-generator` (model: opus) once per domain group, in a single message containing all N Task calls. Pass:
   - `canonicalName`, `category`, `files`, `fileContents`, `projectKnowledge`
8. **Validate output.** Parse each subagent's JSON against `WikiSectionSchema` (array). On Zod failure, retry once; second failure escalates with `userError`.
9. **Log progress per subagent dispatch / completion** using the `subagentLog` helper.
10. **Write checkpoint.** Concatenate all returned `WikiSection[]` arrays into `sections`; write to `checkpoint-generate.json`.
11. **Mark stage complete** and update `currentStage` to `"assemble"`.

## Quality gates

- The `ddd-quality` PostTool hook computes DDD type classification ratio and aggregate identification ratio across `checkpoint-generate.json` and writes advisory notes to `quality-log.md` if below thresholds (40% / 50%).
