import { userError } from "../log/errors.js";

export interface LoadedParser {
  parser: unknown;
  language: unknown;
  languageName: "typescript" | "tsx" | "javascript" | "jsx";
}

/**
 * Lazy-load tree-sitter and its language grammars. Wikifier declares these as peer
 * dependencies; we surface a clear install command if they are missing.
 */
export async function loadParser(
  languageName: "typescript" | "tsx" | "javascript" | "jsx"
): Promise<LoadedParser> {
  let Parser: unknown;
  try {
    Parser = (await import("tree-sitter")).default;
  } catch {
    throw new Error(
      userError({
        what: "tree-sitter is not installed.",
        why: "Wikifier needs the tree-sitter runtime to read your source files.",
        commands: [
          "npm i -D tree-sitter tree-sitter-typescript tree-sitter-javascript",
          "If the install above fails or you have already run it, try: /wikifier:doctor"
        ],
        docsAnchor: "docs/installation.md#install-peer-dependencies"
      })
    );
  }

  let language: unknown;
  try {
    if (languageName === "typescript") {
      const ts = await import("tree-sitter-typescript");
      language = (ts as { typescript: unknown }).typescript;
    } else if (languageName === "tsx") {
      const ts = await import("tree-sitter-typescript");
      language = (ts as { tsx: unknown }).tsx;
    } else if (languageName === "javascript") {
      language = (await import("tree-sitter-javascript")).default;
    } else {
      const ts = await import("tree-sitter-javascript");
      language = (ts as { default: unknown }).default;
    }
  } catch {
    throw new Error(
      userError({
        what: `tree-sitter-${languageName.startsWith("t") ? "typescript" : "javascript"} is not installed.`,
        why: "Wikifier needs the language grammar to parse this codebase.",
        commands: [
          "npm i -D tree-sitter-typescript tree-sitter-javascript",
          "If the install above fails or you have already run it, try: /wikifier:doctor"
        ],
        docsAnchor: "docs/installation.md#install-peer-dependencies"
      })
    );
  }

  const ParserCtor = Parser as new () => { setLanguage(lang: unknown): void };
  const parser = new ParserCtor();
  parser.setLanguage(language);
  return { parser, language, languageName };
}

export function languageForFile(
  filePath: string
): "typescript" | "tsx" | "javascript" | "jsx" | null {
  if (filePath.endsWith(".tsx")) return "tsx";
  if (filePath.endsWith(".ts")) return "typescript";
  if (filePath.endsWith(".jsx")) return "jsx";
  if (filePath.endsWith(".js") || filePath.endsWith(".mjs") || filePath.endsWith(".cjs")) {
    return "javascript";
  }
  return null;
}
