import { FileAnalyzer } from "./tree-sitter-analyzer.js";
import { resolveImport, isExternalImport } from "./tree-sitter-resolver.js";
import type { SemanticDependency, SemanticDependencyGraph, Symbol } from "./tree-sitter-types.js";

export interface BuildGraphInput {
  files: ReadonlyArray<{ path: string; content: string }>;
}

export async function buildDependencyGraph(input: BuildGraphInput): Promise<SemanticDependencyGraph> {
  const analyzer = new FileAnalyzer();
  const fileSet = new Set(input.files.map((f) => f.path));
  const symbols = new Map<string, Symbol>();
  const dependencies: SemanticDependency[] = [];

  for (const file of input.files) {
    const { symbols: fileSymbols, imports } = await analyzer.analyzeFile(file.path, file.content);

    for (const sym of fileSymbols) {
      const key = `${sym.filePath}#${sym.name}`;
      symbols.set(key, sym);
    }

    for (const importPath of imports) {
      const external = isExternalImport(importPath);
      const targetFile = external ? undefined : (resolveImport(file.path, importPath, fileSet) ?? undefined);
      dependencies.push({
        sourceFile: file.path,
        targetFile,
        importPath,
        kind: "import",
        isExternal: external
      });
    }
  }

  return {
    files: input.files.map((f) => f.path),
    symbols,
    dependencies
  };
}

export interface AdjacencyEntry {
  neighbors: Map<string, number>;
}

export function buildAdjacency(graph: SemanticDependencyGraph): Map<string, AdjacencyEntry> {
  const adj = new Map<string, AdjacencyEntry>();
  for (const file of graph.files) {
    adj.set(file, { neighbors: new Map() });
  }
  for (const dep of graph.dependencies) {
    if (!dep.targetFile) continue;
    if (dep.isExternal) continue;
    if (dep.sourceFile === dep.targetFile) continue;
    addEdge(adj, dep.sourceFile, dep.targetFile);
    addEdge(adj, dep.targetFile, dep.sourceFile);
  }
  return adj;
}

function addEdge(adj: Map<string, AdjacencyEntry>, a: string, b: string): void {
  const entryA = adj.get(a);
  if (!entryA) return;
  entryA.neighbors.set(b, (entryA.neighbors.get(b) ?? 0) + 1);
}
