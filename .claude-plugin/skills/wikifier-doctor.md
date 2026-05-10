---
name: wikifier:doctor
description: Verify or install Wikifier's required peer dependencies (tree-sitter, tree-sitter-typescript, tree-sitter-javascript).
argument-hint: [--install]
---

# /wikifier:doctor

Check whether Wikifier's peer dependencies are installed in the current repo. Optionally install them.

## What to do when invoked

**Argument validation:** the only recognised flag is `--install`. Unknown flags MUST be rejected with a `userError` listing the supported flags.

**How to invoke:** In Claude Code, type `/wikifier:doctor` (verify only) or `/wikifier:doctor --install` (verify and install). If your Claude Code UI does not accept skill arguments, run `npm i -D tree-sitter tree-sitter-typescript tree-sitter-javascript` directly in your project's terminal.

1. For each of `tree-sitter`, `tree-sitter-typescript`, `tree-sitter-javascript`:
   - Try to `require.resolve()` or `import()` the module from the current working directory.
   - Print one line: `  <package>  v<version>  ✓` if present, `  <package>  MISSING  ✗` otherwise.
2. If all three are present, print `Wikifier is ready.` and exit 0.
3. If any are missing AND `--install` was NOT passed:

   ```
   Wikifier needs these packages to run.

   Install with:
       npm i -D tree-sitter tree-sitter-typescript tree-sitter-javascript

   Or re-run this command with --install to install automatically.
   ```

4. If `--install` was passed: explicitly confirm with the user (one prompt) before running `npm i -D` for the missing packages. After install, re-run the verification.

## Behavioural guarantees

- Never installs without explicit user confirmation (the `--install` flag is the consent gate; users running this without `--install` get advisory output only).
- Never modifies any file other than `package.json` and `node_modules/`.
- Exits non-zero if any package is missing AND `--install` was not passed (so callers like `/wikifier` can branch on the exit code).
