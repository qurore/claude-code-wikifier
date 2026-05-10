# Changelog

All notable changes to Wikifier are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Initial public release.
- Six-stage synthesis pipeline: partition, discover, reconcile, repartition, generate, assemble.
- Master `/wikifier` skill plus per-stage skills (`/wikifier:partition` through `/wikifier:assemble`).
- `/wikifier:resume` for interrupted runs.
- `/wikifier:doctor` for dependency checks.
- Two Opus 4.7 subagents: `domain-discovery` and `group-wiki-generator`.
- Four advisory hooks: token budget (80K per group), modularity floor (0.2), DDD quality (40% type classification / 50% aggregate identification), abort detection.
- Tree-sitter integration for TypeScript and JavaScript repos.
- Louvain community detection for structural partitioning.
- DDD-aligned output: business domains, technical domains, aggregates, sequence diagrams, type relationship diagrams.
- Markdown output to `.wikifier/wiki/` (one file per domain, grouped by category).
- Run state persisted to `.wikifier/state/{runId}/` with checkpoint-based resume.

## [0.1.0] — TBD

Initial release.
