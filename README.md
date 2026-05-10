# Wikifier

> Wiki-driven AI Architecting for Claude Code.
> Turn any codebase into a living Functional-Domain Wiki.

[![CI](https://github.com/qurore/claude-code-wikifier/actions/workflows/ci.yml/badge.svg)](https://github.com/qurore/claude-code-wikifier/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Status: Pre-release.** v0.1 in active development.

## What you get

Run Wikifier on any TypeScript or JavaScript repo, and it produces a structured **Functional-Domain Wiki** at `.wikifier/wiki/`. The wiki captures business domains, technical domains, aggregates, type relationships, and architecture — exactly the context that AI coding assistants need to give helpful suggestions without hallucinating.

The wiki is just markdown. You can read it directly, commit it to git, browse it on GitHub, or reference it from your `CLAUDE.md` so future Claude Code sessions stay grounded in the real codebase.

## Quick start

```bash
# 1. Install the plugin (in your Claude Code session)
/plugin install qurore/claude-code-wikifier

# 2. Install the required parsers (once per machine)
#    Stuck on this step? Run /wikifier:doctor first.
npm i -D tree-sitter tree-sitter-typescript tree-sitter-javascript

# 3. Run Wikifier in any repo
/wikifier
```

After 5–20 minutes (depending on repo size), open `.wikifier/wiki/README.md` to see your wiki.

## How it works

Wikifier runs a six-stage pipeline:

1. **Partition** — group your files by how tightly they depend on each other (using tree-sitter to extract real imports, plus Louvain community detection).
2. **Discover** — for each group, an Opus 4.7 subagent identifies the business and technical domains it represents.
3. **Reconcile** — merge similar domain names found across groups into a single canonical set.
4. **Repartition** — regroup your files by canonical domain, splitting any group that's too large for the AI to handle.
5. **Generate** — for every domain, an Opus 4.7 subagent produces the full wiki entry (business logic, types, dependencies, aggregates, sequence diagrams).
6. **Assemble** — combine every domain's wiki into the final hierarchical output and write the markdown files.

State persists at every stage boundary, so if your session disconnects, `/wikifier:resume` picks up where it left off.

<details>
<summary>How it works in detail</summary>

- **Tree-sitter** parses your source files and extracts symbols (exports, classes, functions, types) and dependency edges. Native bindings are required (peer dependencies).
- **Louvain community detection** finds tight clusters in the dependency graph. The result is a modularity score; anything below 0.2 triggers an advisory warning.
- **Subagents** are Claude Code's parallel Task invocations, all running Opus 4.7 per the Mandatory Opus rule. Stage 2 and Stage 5 dispatch N parallel subagents (one per partition / one per domain group).
- **Token budgets** are enforced per group: any group exceeding 80,000 tokens triggers Stage 4 to re-bin-pack.
- **DDD output** classifies each key type as entity / value object / domain service / domain event / specification, and identifies aggregates (root + members + invariants + repository interface) for every business domain that owns a table.
- **Output schema** is documented in [`docs/output-format.md`](docs/output-format.md).

</details>

## Output

A domain file looks like this:

```markdown
---
name: Authentication
category: core
dddClassification: aggregate-root
---

# Authentication

User sign-in, session management, and OAuth integration. Owns the user identity
lifecycle from registration through deletion.

## Business logic
...

## Key types
- `User` — entity, tracks identity across sessions
- `Session` — entity, time-bounded access grant
- `OAuthProvider` — value object, immutable configuration

## Aggregates
- **Root:** `User`
  - **Members:** `Session`, `OAuthIdentity`
  - **Invariants:** A user has at most one active session per device.

## Dependencies
- Database access (read-only consumer of profiles table)

## Sequence diagrams
```mermaid
sequenceDiagram
    User->>AuthService: signIn(email, password)
    AuthService->>Database: lookup(email)
    Database-->>AuthService: profile
    AuthService->>SessionStore: create(userId)
    SessionStore-->>AuthService: session
    AuthService-->>User: session token
```
```

See [`examples/sample-output/wikifier-on-itself/`](examples/sample-output/wikifier-on-itself/) for Wikifier's own wiki, dogfooded.

## Reference

- [Architecture](docs/architecture.md) — six-stage pipeline detail
- [Output format](docs/output-format.md) — complete wiki schema
- [Installation](docs/installation.md) — peer dependencies, troubleshooting
- [Glossary](docs/glossary.md) — Louvain, DDD, BD/TD, aggregate, and friends
- [Contributing](CONTRIBUTING.md) — dev setup, test running, PR checklist
- [Changelog](CHANGELOG.md)

## Related commands

| Command | Purpose |
|---------|---------|
| `/wikifier` | Run the full six-stage pipeline |
| `/wikifier:resume` | Resume an interrupted run |
| `/wikifier:doctor` | Verify or install dependencies |
| `/wikifier:partition` | Run just Stage 1 (advanced) |
| `/wikifier:discover` | Run just Stage 2 (advanced) |
| `/wikifier:reconcile` | Run just Stage 3 (advanced) |
| `/wikifier:repartition` | Run just Stage 4 (advanced) |
| `/wikifier:generate` | Run just Stage 5 (advanced) |
| `/wikifier:assemble` | Run just Stage 6 (advanced) |

Filenames use `-` (filesystem-safe); invocations use `:`. The mapping lives in `.claude-plugin/plugin.json`.

**Naming convention:** the master skill is `wikifier.md` (entry point). Per-stage skills follow the `wikifier-<stage>.md` pattern. This asymmetry is intentional — the master is the public surface, the stages are advanced power-user entry points.

## Acknowledgements

Wikifier is derived from the wiki synthesis pipeline of the Stractal project by Ryosuke Shiroshita. OSS-ified to serve the broader Claude Code community.

## License

MIT — see [LICENSE](./LICENSE).
