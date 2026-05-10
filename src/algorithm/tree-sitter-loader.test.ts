import { describe, it, expect } from "vitest";
import { loadParser, languageForFile } from "./tree-sitter-loader.js";

describe("languageForFile", () => {
  it("recognises TypeScript files", () => {
    expect(languageForFile("a.ts")).toBe("typescript");
  });

  it("recognises TSX files", () => {
    expect(languageForFile("Component.tsx")).toBe("tsx");
  });

  it("recognises JavaScript files", () => {
    expect(languageForFile("a.js")).toBe("javascript");
    expect(languageForFile("a.mjs")).toBe("javascript");
    expect(languageForFile("a.cjs")).toBe("javascript");
  });

  it("recognises JSX files", () => {
    expect(languageForFile("a.jsx")).toBe("jsx");
  });

  it("returns null for unknown extensions", () => {
    expect(languageForFile("a.py")).toBeNull();
    expect(languageForFile("README.md")).toBeNull();
    expect(languageForFile("noext")).toBeNull();
  });
});

describe("loadParser", () => {
  it("loads the TypeScript parser", async () => {
    const loaded = await loadParser("typescript");
    expect(loaded.languageName).toBe("typescript");
    expect(loaded.parser).toBeDefined();
    expect(typeof (loaded.parser as { parse: unknown }).parse).toBe("function");
  });

  it("loads the JavaScript parser", async () => {
    const loaded = await loadParser("javascript");
    expect(loaded.languageName).toBe("javascript");
    expect(loaded.parser).toBeDefined();
  });
});
