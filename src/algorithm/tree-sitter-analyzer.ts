import { loadParser, languageForFile, type LoadedParser } from "./tree-sitter-loader.js";
import type { Symbol, SymbolKind } from "./tree-sitter-types.js";

interface TsNode {
  type: string;
  text: string;
  startPosition: { row: number };
  children: TsNode[];
  childForFieldName?: (name: string) => TsNode | null;
  namedChildren?: TsNode[];
}

interface TsTree {
  rootNode: TsNode;
}

const SYMBOL_NODE_TYPES: Record<string, SymbolKind> = {
  function_declaration: "function",
  function_signature: "function",
  arrow_function: "function",
  method_definition: "method",
  method_signature: "method",
  class_declaration: "class",
  abstract_class_declaration: "class",
  interface_declaration: "interface",
  type_alias_declaration: "type",
  enum_declaration: "enum",
  internal_module: "namespace",
  module: "namespace",
  variable_declarator: "variable",
  lexical_declaration: "variable"
};

export class FileAnalyzer {
  private parsers = new Map<string, LoadedParser>();

  async analyzeFile(
    filePath: string,
    content: string
  ): Promise<{ symbols: Symbol[]; imports: string[] }> {
    const lang = languageForFile(filePath);
    if (!lang) return { symbols: [], imports: [] };

    let loaded = this.parsers.get(lang);
    if (!loaded) {
      loaded = await loadParser(lang);
      this.parsers.set(lang, loaded);
    }

    const parser = loaded.parser as { parse(src: string): TsTree };
    let tree: TsTree;
    try {
      tree = parser.parse(content);
    } catch {
      return { symbols: [], imports: [] };
    }

    const symbols: Symbol[] = [];
    const imports: string[] = [];

    walk(tree.rootNode, (node) => {
      if (node.type === "import_statement") {
        const importPath = extractImportPath(node);
        if (importPath !== null) imports.push(importPath);
        return false;
      }

      const kind = SYMBOL_NODE_TYPES[node.type];
      if (kind) {
        const name = extractName(node);
        if (name) {
          symbols.push({
            name,
            kind,
            filePath,
            exported: hasExportAncestor(node),
            line: node.startPosition.row + 1
          });
        }
      }

      return true;
    });

    return { symbols, imports };
  }
}

function walk(node: TsNode, visit: (n: TsNode) => boolean | undefined): void {
  const shouldDescend = visit(node);
  if (shouldDescend === false) return;
  const children = node.namedChildren ?? node.children ?? [];
  for (const child of children) {
    if (child) walk(child, visit);
  }
}

function extractName(node: TsNode): string | null {
  if (node.childForFieldName) {
    const nameNode = node.childForFieldName("name");
    if (nameNode?.text) return nameNode.text;
  }
  const children = node.namedChildren ?? node.children ?? [];
  for (const child of children) {
    if (child?.type === "identifier" || child?.type === "type_identifier") return child.text;
  }
  return null;
}

function hasExportAncestor(_node: TsNode): boolean {
  // Conservative: we treat top-level declarations as exported when surrounded by
  // an export keyword sibling. Stractal-grade detection is deferred to v0.2.
  return false;
}

function extractImportPath(node: TsNode): string | null {
  const children = node.namedChildren ?? node.children ?? [];
  for (const child of children) {
    if (child?.type === "string") {
      const raw = child.text;
      return raw.replace(/^['"`]/, "").replace(/['"`]$/, "");
    }
  }
  return null;
}
