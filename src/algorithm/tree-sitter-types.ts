export type SymbolKind =
  | "function"
  | "class"
  | "interface"
  | "type"
  | "enum"
  | "variable"
  | "namespace"
  | "method";

export interface Symbol {
  name: string;
  kind: SymbolKind;
  filePath: string;
  exported: boolean;
  line: number;
}

export type DependencyKind = "import" | "call" | "extends" | "implements" | "type-reference";

export interface SemanticDependency {
  sourceFile: string;
  /** The file the import resolves to. Undefined when the import is unresolved or external. */
  targetFile?: string;
  /** The original import path as written in source. */
  importPath: string;
  kind: DependencyKind;
  /**
   * True for package imports (no leading "." or "/") — these target node_modules.
   * False for relative or absolute path imports — these target other project files.
   */
  isExternal: boolean;
}

export interface SemanticDependencyGraph {
  files: string[];
  symbols: Map<string, Symbol>;
  dependencies: SemanticDependency[];
}
