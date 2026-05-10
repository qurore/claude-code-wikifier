# Installation

Wikifier is a Claude Code plugin distributed via GitHub.

## Prerequisites

- Node.js 20 or later.
- Claude Code (CLI, desktop app, or IDE extension).
- A TypeScript or JavaScript codebase you want to wikify.

## Install Wikifier

```
/plugin install qurore/claude-code-wikifier
```

If your Claude Code version does not yet support `/plugin install` from GitHub, use the fallback:

```bash
git clone https://github.com/qurore/claude-code-wikifier.git
# Then symlink or copy into your Claude Code plugins directory.
# The exact location depends on your Claude Code installation; see your CC docs.
```

## Install peer dependencies

Wikifier needs two tree-sitter grammars to parse your source code. They are peer dependencies because native bindings vary across operating systems and Node versions.

```bash
npm i -D tree-sitter tree-sitter-typescript tree-sitter-javascript
```

You can also let Wikifier run the install for you:

```
/wikifier:doctor
```

Doctor checks what's missing and offers to install. You'll be asked to confirm before any package is installed.

## Verify

```
/wikifier:doctor
```

Should output:

```
Wikifier is ready.
  tree-sitter             v0.21.x  ✓
  tree-sitter-typescript  v0.23.x  ✓
  tree-sitter-javascript  v0.23.x  ✓
```

If any line shows a missing or version-mismatched parser, follow the printed install command.

## Troubleshooting

### tree-sitter native build fails on install

Tree-sitter parsers contain native bindings that compile during `npm install`. If the build fails:

1. Make sure you have a C++ toolchain. On macOS: `xcode-select --install`. On Linux: `apt install build-essential` or equivalent. On Windows: install Visual Studio Build Tools.
2. Ensure Node.js version matches the parser's supported range. Wikifier targets Node 20+.
3. Retry with `npm install --force` after clearing cache: `npm cache clean --force`.

If problems persist, open a GitHub issue with `npm install` output and your platform / Node version.

### "Cannot find module 'tree-sitter-typescript'"

The parsers are dev dependencies in your project. Make sure you ran `npm i -D` (not `npm i -g`) in the repo where you want to run Wikifier.

### Claude Code doesn't see `/wikifier`

Restart your Claude Code session after installing the plugin. If you cloned the repo manually, verify the path matches Claude Code's plugin directory layout (see your Claude Code docs).
