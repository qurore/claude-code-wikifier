# Glossary

Plain-English definitions for the technical terms Wikifier uses.

## Aggregate

A consistency boundary in domain-driven design. An aggregate has a **root** entity that owns the lifecycle of its **members**, plus **invariants** (rules that must always hold across the aggregate). External code reaches the aggregate only via the root.

Example: a `User` aggregate root might own `Session` and `OAuthIdentity` members, with the invariant "a user has at most one active session per device".

## Aggregate identification

Wikifier checks whether business domains that own database tables also declare an aggregate. The advisory threshold is 50% — if fewer than half of such domains have an aggregate, the quality log notes that the wiki may benefit from manual aggregate review.

## Business Domain (BD)

A node in the wiki representing **what** part of the system does. Business domains describe business logic, capabilities, and responsibilities. They can nest recursively (a top-level BD may contain sub-BDs).

## Canonical domain

After Stage 3 (Reconcile), each distinct concept in the codebase maps to exactly one **canonical** domain name, even if different partitions described it differently. "Authentication" and "AuthService" are merged into one canonical "Authentication" domain.

## DDD classification

Each key type can be classified as one of:

- `entity` — has identity, tracked through lifecycle (e.g. `User`)
- `value_object` — defined by attributes, no identity, immutable (e.g. `Money`)
- `domain_service` — stateless operation that doesn't belong to a single entity (e.g. `RoutingService`)
- `domain_event` — immutable record with timestamp (e.g. `PaymentReceived`)
- `specification` — predicate testing objects, combinable (e.g. `ContainerSpec`)

The advisory threshold for type-level coverage is 40%. Hitting it doesn't mean your code is good or bad — it just means the wiki captures DDD intent for those types.

## Dependency graph

A graph where nodes are source files and edges represent imports / calls / references. Wikifier builds this graph using tree-sitter parsing.

## Domain group

After Stage 4 (Repartition), files are regrouped by their canonical domain. A **domain group** is a collection of files belonging to one canonical domain, fitting within the per-group token budget (default 80,000).

## Functional-Domain Wiki

Wikifier's output: a hierarchical structure of business and technical domains, grouped by DDD-aligned strategic category (Core / Generic / Supporting / External).

## Louvain community detection

A graph algorithm that finds tight clusters by greedily merging nodes to maximize a quantity called **modularity**. Wikifier uses it on the dependency graph to find structural partitions.

## Modularity score

A number between -1 and 1 that quantifies how well a graph is clustered. Higher is better. Wikifier emits an advisory warning if Stage 1's score falls below 0.2 (which usually means the codebase has few natural clusters or the dependency graph is too sparse).

## Stage

One of the six steps in Wikifier's pipeline: partition, discover, reconcile, repartition, generate, assemble. Each stage produces a checkpoint that downstream stages depend on. Stages run sequentially within a Wikifier invocation.

## Structural partition

After Stage 1 (Partition), files are grouped into **structural partitions** — clusters of tightly coupled files identified by Louvain community detection. Partitions are the unit of work for Stage 2 (Discover), which runs one Opus 4.7 subagent per partition in parallel.

## Subagent

A parallel Task invocation in Claude Code. Wikifier uses subagents at Stage 2 (one per partition) and Stage 5 (one per domain group) to do LLM-heavy work in parallel. All subagents declare `model: opus` per the Mandatory Opus rule.

## Technical Domain (TD)

A node in the wiki representing **how** part of the system is implemented. Technical domains are always leaves (no children) and are attached to the deepest matching business domain parent. Subtypes include `api`, `page`, `component`, `database`, `service`, `worker`, `config`, `test`.

## Token budget

A per-group context size limit. Wikifier defaults to 80,000 tokens per domain group at Stage 5. If a group exceeds the budget, Stage 4 re-bin-packs it; the token-budget hook posts an advisory warning to the quality log.

## Tree-sitter

A parser generator used to extract symbols (exports, classes, functions, types) and dependency edges from source files. Wikifier requires tree-sitter and language-specific grammars (tree-sitter-typescript, tree-sitter-javascript for v0.1) as peer dependencies.
