import path from "node:path";

/**
 * Resolve a TypeScript / JavaScript import path to an actual file in the project.
 * Returns null when:
 * - The import is a package (no leading `.` or `/`)
 * - No matching file is found in the project
 *
 * The resolver checks common extensions and `index.*` variants. It does NOT consult
 * tsconfig paths or package.json exports in v0.1 (deferred to v0.2).
 */
export function resolveImport(
  sourceFile: string,
  importPath: string,
  projectFiles: ReadonlySet<string>
): string | null {
  if (!importPath) return null;
  if (!importPath.startsWith(".") && !importPath.startsWith("/")) {
    return null;
  }

  const sourceDir = path.dirname(sourceFile);
  const candidatePath = importPath.startsWith(".")
    ? path.posix.join(sourceDir, importPath)
    : importPath;
  const normalized = path.posix.normalize(candidatePath);

  const extensions = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"];

  if (projectFiles.has(normalized)) return normalized;
  for (const ext of extensions) {
    const withExt = normalized + ext;
    if (projectFiles.has(withExt)) return withExt;
  }
  for (const ext of extensions) {
    const indexFile = path.posix.join(normalized, `index${ext}`);
    if (projectFiles.has(indexFile)) return indexFile;
  }

  for (const knownExt of extensions) {
    if (normalized.endsWith(knownExt)) {
      const stripped = normalized.slice(0, -knownExt.length);
      for (const ext of extensions) {
        if (projectFiles.has(stripped + ext)) return stripped + ext;
      }
    }
  }

  return null;
}

export function isExternalImport(importPath: string): boolean {
  if (!importPath) return true;
  return !importPath.startsWith(".") && !importPath.startsWith("/");
}
