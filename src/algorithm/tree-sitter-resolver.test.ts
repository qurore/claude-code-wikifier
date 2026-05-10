import { describe, it, expect } from "vitest";
import { resolveImport, isExternalImport } from "./tree-sitter-resolver.js";

describe("isExternalImport", () => {
  it("flags package imports as external", () => {
    expect(isExternalImport("react")).toBe(true);
    expect(isExternalImport("@scope/lib")).toBe(true);
  });

  it("flags relative imports as internal", () => {
    expect(isExternalImport("./foo")).toBe(false);
    expect(isExternalImport("../bar")).toBe(false);
  });

  it("treats empty as external", () => {
    expect(isExternalImport("")).toBe(true);
  });
});

describe("resolveImport", () => {
  const projectFiles = new Set([
    "src/a.ts",
    "src/b/index.ts",
    "src/c.tsx",
    "src/util/helpers.ts"
  ]);

  it("returns null for external imports", () => {
    expect(resolveImport("src/a.ts", "react", projectFiles)).toBeNull();
  });

  it("resolves relative import without extension", () => {
    expect(resolveImport("src/a.ts", "./util/helpers", projectFiles)).toBe("src/util/helpers.ts");
  });

  it("resolves directory import via index.ts", () => {
    expect(resolveImport("src/a.ts", "./b", projectFiles)).toBe("src/b/index.ts");
  });

  it("resolves tsx file by name", () => {
    expect(resolveImport("src/a.ts", "./c", projectFiles)).toBe("src/c.tsx");
  });

  it("returns null for missing file", () => {
    expect(resolveImport("src/a.ts", "./does-not-exist", projectFiles)).toBeNull();
  });

  it("strips known extensions and re-resolves", () => {
    expect(resolveImport("src/a.ts", "./util/helpers.js", projectFiles)).toBe(
      "src/util/helpers.ts"
    );
  });

  it("returns null for empty import path", () => {
    expect(resolveImport("src/a.ts", "", projectFiles)).toBeNull();
  });
});
