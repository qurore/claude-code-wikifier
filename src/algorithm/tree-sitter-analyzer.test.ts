import { describe, it, expect } from "vitest";
import { FileAnalyzer } from "./tree-sitter-analyzer.js";

describe("FileAnalyzer", () => {
  it("returns empty result for an unsupported file extension", async () => {
    const analyzer = new FileAnalyzer();
    const result = await analyzer.analyzeFile("foo.py", "print('hello')");
    expect(result.symbols).toEqual([]);
    expect(result.imports).toEqual([]);
  });

  it("extracts a function declaration from a TypeScript file", async () => {
    const analyzer = new FileAnalyzer();
    const source = `function add(a: number, b: number) { return a + b; }`;
    const result = await analyzer.analyzeFile("src/math.ts", source);
    expect(result.symbols.some((s) => s.name === "add" && s.kind === "function")).toBe(true);
  });

  it("extracts an interface declaration", async () => {
    const analyzer = new FileAnalyzer();
    const source = `interface User { id: string; name: string; }`;
    const result = await analyzer.analyzeFile("src/types.ts", source);
    expect(result.symbols.some((s) => s.name === "User" && s.kind === "interface")).toBe(true);
  });

  it("extracts an import path", async () => {
    const analyzer = new FileAnalyzer();
    const source = `import { foo } from "./util";\nconsole.log(foo);`;
    const result = await analyzer.analyzeFile("src/a.ts", source);
    expect(result.imports).toContain("./util");
  });

  it("extracts multiple imports", async () => {
    const analyzer = new FileAnalyzer();
    const source = `import a from "./a";\nimport b from "./b";\nimport c from "react";`;
    const result = await analyzer.analyzeFile("src/index.ts", source);
    expect(result.imports).toContain("./a");
    expect(result.imports).toContain("./b");
    expect(result.imports).toContain("react");
  });

  it("returns empty results on parse failure (empty string)", async () => {
    const analyzer = new FileAnalyzer();
    const result = await analyzer.analyzeFile("src/empty.ts", "");
    expect(result.symbols).toEqual([]);
    expect(result.imports).toEqual([]);
  });
});
