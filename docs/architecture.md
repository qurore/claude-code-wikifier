# Wikifier architecture

Wikifier is a Claude Code plugin organised as a six-stage pipeline. This document describes each stage, the contracts between stages, and the runtime model.

## Six-stage pipeline

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  1 Partition│───►│  2 Discover │───►│  3 Reconcile│
│  (algorithm)│    │ (parallel   │    │  (algorithm)│
│             │    │   subagents)│    │             │
└─────────────┘    └─────────────┘    └─────────────┘
                                              │
                                              ▼
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  6 Assemble │◄───│  5 Generate │◄───│ 4Repartition│
│ (algorithm) │    │ (parallel   │    │  (algorithm)│
│             │    │   subagents)│    │             │
└─────────────┘    └─────────────┘    └─────────────┘
       │
       ▼
.wikifier/wiki/   (markdown files)
```

### Stage 1 — Partition

**Purpose:** group files by how tightly they depend on each other.

**Inputs:** project source files (default globs `**/*.{ts,tsx,js,jsx}`).

**Algorithm:**

1. Tree-sitter extracts symbols and imports from every file.
2. Imports are resolved to actual file paths.
3. A weighted undirected dependency graph is built (weight = call/import count).
4. Louvain community detection finds tight clusters.
5. The post-processor merges tiny communities and splits oversized ones.

**Output:** `checkpoint-partition.json` with `partitions: StructuralPartition[]`, `modularity: number`, `orphanFiles: string[]`.

**Advisory gate:** `modularity-floor` hook posts a warning when the score falls below 0.2.

### Stage 2 — Discover

**Purpose:** identify business and technical domains for each partition.

**Execution:** one parallel `domain-discovery` subagent (Opus 4.7) per partition, all dispatched in a single Claude Code message.

**Subagent contract:** input `{ partitionId, files, fileContents, projectKnowledge }`, output JSON validated against `DomainLabelArraySchema`.

**Output:** `checkpoint-discover.json` with `domainLabelsByPartition: Record<string, DomainLabel[]>`.

### Stage 3 — Reconcile

**Purpose:** merge similar domain names across partitions into a canonical set.

**Algorithm:** deterministic, no LLM. Domain names are normalised (lowercase, suffix-stripped) and grouped. Anti-merge bias retains ≥90% of input domains; merging requires either exact normalised match or ≥50% file overlap.

**Output:** `checkpoint-reconcile.json` with `canonicalDomains: CanonicalDomain[]`, `mergeRate: number`.

**Advisory gate:** merge rate above 15% triggers a quality-log entry suggesting review.

### Stage 4 — Repartition

**Purpose:** regroup files by canonical domain, splitting any group too large for the per-group token budget.

**Algorithm:** bin-packing. A canonical domain whose total file tokens exceed 80,000 is split into sequential segments, each within budget. Splits carry a `splitIndex` so downstream stages can identify them.

**Output:** `checkpoint-repartition.json` with `domainGroups: DomainGroup[]`.

**Advisory gate:** the `token-budget` hook fires if any group still exceeds the budget after bin-packing (defensive — should not occur).

### Stage 5 — Generate

**Purpose:** produce the full hierarchical wiki entries (BD/TD with DDD artifacts) for every domain group.

**Execution:** one parallel `group-wiki-generator` subagent (Opus 4.7) per domain group.

**Subagent contract:** input `{ canonicalName, category, files, fileContents, projectKnowledge }`, output JSON validated against `WikiSectionSchema` (array of `BusinessDomain | TechnicalDomain`).

**Output:** `checkpoint-generate.json` with `sections: WikiSection[]`.

**Advisory gate:** the `ddd-quality` hook posts a warning if DDD type classification < 40% or aggregate identification < 50% on table-owning BDs.

### Stage 6 — Assemble

**Purpose:** merge per-group output, resolve cross-domain references, write the final markdown to `.wikifier/wiki/`.

**Algorithm:**

1. For every `dependencies` entry, attempt to resolve it against another section's name or aliases.
2. Emit one markdown file per section under `.wikifier/wiki/<category>/<slug>.md`.
3. Emit `.wikifier/wiki/README.md` index with project summary, overview table, category-grouped domain list.

**Output:** `checkpoint-assemble.json` plus the markdown files. Manifest `currentStage` set to `"complete"`.

## Runtime model

### Plugin layout

```
.claude-plugin/
├── plugin.json              # name, version, skill/agent/hook registry
├── skills/
│   ├── wikifier.md           # master orchestrator
│   ├── wikifier-doctor.md
│   ├── wikifier-resume.md
│   └── wikifier-*.md         # per-stage skills (partition, discover, ...)
├── agents/
│   ├── domain-discovery.md   # Opus 4.7 subagent for Stage 2
│   └── group-wiki-generator.md  # Opus 4.7 subagent for Stage 5
└── hooks/
    └── dist/                 # compiled hook scripts
```

### Source layout

```
src/
├── types/        # Zod schemas + types (domain, wiki, pipeline, state, quality)
├── algorithm/    # Pure algorithms (tree-sitter, dependency graph, Louvain, bin-pack)
├── state/        # Run state, manifest, checkpoints, abort, resume
├── output/       # Markdown emitter, index emitter, mermaid emitter, writer
└── log/          # Error formatter, progress logger
```

### State on disk

```
<target-repo>/.wikifier/
├── state/
│   └── <runId>/
│       ├── manifest.json
│       ├── checkpoint-partition.json
│       ├── checkpoint-discover.json
│       ├── ... (one per completed stage)
│       ├── quality-log.md
│       └── .aborted              (optional sentinel)
└── wiki/
    ├── README.md
    ├── core/
    ├── infrastructure/
    ├── support/
    └── external/
```

### Concurrency

Stages 1, 3, 4, 6 are sequential pure-algorithm computations.

Stages 2 and 5 dispatch parallel subagents via the Claude Code Task tool. The orchestrator skill issues all N Task calls in a single message; Claude Code executes them concurrently. Each subagent's output is validated independently; failures retry once before escalating.

### Failure handling

| Failure | Detection | Recovery |
|---------|-----------|----------|
| Subagent JSON invalid | Zod parse | Retry once, then escalate to user |
| Subagent timeout | Claude Code surfaces | Same retry / escalate |
| Tree-sitter peer dep missing | `require()` throws | Surface `userError` with install command |
| Disk full | fs write throws | Stage aborts; manifest unchanged; resume continues from previous stage |
| User abort | `.aborted` sentinel | Next stage boundary exits gracefully with code 0 |

### Determinism

Structural output (partition assignment, canonical domain set, file → group mapping) is deterministic given the same source files. Domain description prose varies with LLM nondeterminism.

For reproducible tests, the integration test mocks all subagent IO and exercises the pure algorithm + IO layers end-to-end.
