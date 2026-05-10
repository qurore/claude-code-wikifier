# Contributing to Wikifier

Thank you for considering a contribution.

## Development setup

```bash
git clone https://github.com/qurore/claude-code-wikifier.git
cd claude-code-wikifier
npm install
```

Tree-sitter native bindings install automatically as dev dependencies during `npm install`.

## Workflow

1. Create a branch from `main`: `git checkout -b feat/your-feature`
2. Follow Red-Green-Refactor TDD: write a failing test, make it pass, refactor.
3. Run the full check locally: `npm run test:all` (type-check + lint + coverage).
4. Open a PR. CI runs the same checks on Node 20 and 22.

## Commit messages

Conventional Commits format: `<type>: <description>`.

- `feat:` new functionality
- `fix:` bug fix
- `refactor:` code change with no behavior change
- `docs:` documentation only
- `test:` tests only
- `chore:` build / CI / dependencies
- `perf:` performance
- `ci:` CI configuration

## Coverage targets

- Line, branch, function, statement: 80% minimum
- 90% target on line / function / statement
- 85% target on branch

Coverage is enforced via `vitest.config.ts` thresholds. CI fails if coverage drops below 80%.

## Code style

- TypeScript strict mode. Zero `any`. Zero `as unknown as <T>` outside `unknown` narrowing.
- English-only code, comments, identifiers.
- Sentence case for user-facing prose. Lowercase `wikifier` in code identifiers; title-case `Wikifier` in prose.
- Files target 200-400 lines, 800 absolute max.
- Functions target under 50 lines.

## Reporting issues

Open a GitHub issue with: (a) what you expected, (b) what happened, (c) a minimal repro repository or steps.

## License

By contributing, you agree your contributions are licensed under MIT (the project license).
