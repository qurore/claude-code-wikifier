# Wikifier output format

A complete reference for the markdown files Wikifier produces under `.wikifier/wiki/`.

## Contents

- [Directory layout](#directory-layout)
- [Index file](#index-file-readmemd)
- [Domain file frontmatter](#domain-file-frontmatter)
- [Business domain body](#business-domain-body)
- [Technical domain body](#technical-domain-body)
- [DDD classification values](#ddd-classification-values)
- [Stability across runs](#stability-across-runs)
- [Consuming the output](#consuming-the-output)

## Directory layout

```
.wikifier/wiki/
├── README.md              # Index of every domain
├── core/                  # Differentiating business logic
├── infrastructure/        # Generic, replaceable subdomains
├── support/               # Necessary but non-distinctive subdomains
└── external/              # Third-party integrations
```

## Index file (`README.md`)

```markdown
# {ProjectName} — functional-domain wiki

{One-paragraph project summary.}

## Overview

| Category | Domains | Files reached |
|----------|---------|---------------|
| Core | N | M |
| Infrastructure | N | M |
| Support | N | M |
| External | N | M |

## Domains

### Core

> Differentiating business logic.

- **[Authentication](./core/authentication.md)** `[Core]` `[Aggregate Root]` — One-line description.
- ...
```

## Domain file frontmatter

Every domain file begins with YAML frontmatter:

```yaml
---
name: Authentication
category: core
domainType: business        # or "technical"
technicalSubtype: api        # only when domainType: "technical"
wikiSchemaVersion: "1.0"
---
```

## Business domain body

```markdown
# {Name}

{description}

## Business logic

{businessLogic}

## Responsibilities

- {item 1}
- {item 2}

## Dependencies

- {other domain name}

## Key files

- `path/to/file.ts` — `symbolName` (lines 12–47)
- `path/to/another.ts`

## Owned tables

- **`tableName`** — description

## Page routes

- **`/some/route`** — description

## API endpoints

- **`POST /api/resource`** — description

## Key types

- **`User`** (interface) `[entity]` — Identity record.
- **`Money`** (type) `[value_object]` — Immutable amount + currency.

## State management

- **`AuthContext`** (context) — Holds current user.

## Aggregates

- **Root:** `User`
  - **Members:** `Session`, `OAuthIdentity`
  - **Invariants:**
    - A user has at most one active session per device.
  - **Consistency boundary:** User identity lifecycle
  - **Repository:** `UserRepository`

## Sequence diagrams

### Sign-in flow

```mermaid
sequenceDiagram
    User->>AuthService: signIn(email, password)
    AuthService->>Database: lookup(email)
    Database-->>AuthService: profile
    AuthService-->>User: session token
```

## Type relationships

### Auth types

```mermaid
classDiagram
    class User
    class Session
    User --> Session
```

## Configuration

- **`AUTH_SECRET`** (required) — JWT signing key.

## Architecture

```mermaid
flowchart LR
    Authentication --> Database_access
```
```

## Technical domain body

Technical domains are leaves. They share the same field set as business domains except:

- `domainType: technical` (vs `business`)
- `technicalSubtype: api | page | component | database | service | worker | config | test`
- `## Implementation notes` section instead of `## Business logic`
- Optional `## Usage examples` and `## Internal helpers` sections
- No `children` (technical domains cannot nest)

## DDD classification values

The `dddClassification` field on key types and the badge in the index README use these values:

| Value | Meaning |
|-------|---------|
| `entity` | Has identity, tracked through lifecycle |
| `value_object` | Defined by attributes, immutable, no identity |
| `domain_service` | Stateless operation, doesn't belong to one entity |
| `domain_event` | Immutable record with timestamp |
| `specification` | Predicate testing objects, combinable |
| `null` (or absent) | Not classified |

## Stability across runs

- Structural fields (partition assignment, canonical domain set, file → domain mapping) are deterministic.
- Description prose varies with LLM nondeterminism.
- Schema version `1.0` is committed; v0.2+ will continue to honor the same field names where possible.

## Consuming the output

Reference `.wikifier/wiki/` from your `CLAUDE.md` "Project context" section so future Claude Code sessions stay grounded:

```markdown
## Project context

This repo has a Wikifier-generated wiki at `.wikifier/wiki/`. Read the relevant
domain file(s) before suggesting changes.
```

Tools like Cursor, Continue, and other AI assistants can consume the same markdown by including the wiki path in their context configuration.
