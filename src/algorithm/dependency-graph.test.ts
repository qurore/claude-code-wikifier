import { describe, it, expect } from "vitest";
import { buildDependencyGraph, buildAdjacency } from "./dependency-graph.js";

describe("buildDependencyGraph", () => {
  it("builds a graph with file list", async () => {
    const result = await buildDependencyGraph({
      files: [
        { path: "src/a.ts", content: "export const a = 1;" },
        { path: "src/b.ts", content: "export const b = 2;" }
      ]
    });
    expect(result.files).toEqual(["src/a.ts", "src/b.ts"]);
  });

  it("records an internal dependency edge when one file imports another", async () => {
    const result = await buildDependencyGraph({
      files: [
        { path: "src/a.ts", content: `import { b } from "./b";\nconsole.log(b);` },
        { path: "src/b.ts", content: "export const b = 2;" }
      ]
    });
    const internalDep = result.dependencies.find(
      (d) => d.sourceFile === "src/a.ts" && d.targetFile === "src/b.ts"
    );
    expect(internalDep).toBeDefined();
    expect(internalDep?.isExternal).toBe(false);
  });

  it("records an external dependency edge for package imports", async () => {
    const result = await buildDependencyGraph({
      files: [{ path: "src/a.ts", content: `import React from "react";` }]
    });
    const externalDep = result.dependencies.find((d) => d.importPath === "react");
    expect(externalDep).toBeDefined();
    expect(externalDep?.isExternal).toBe(true);
    expect(externalDep?.targetFile).toBeUndefined();
  });

  it("handles files with no imports", async () => {
    const result = await buildDependencyGraph({
      files: [{ path: "src/a.ts", content: "export const x = 1;" }]
    });
    expect(result.dependencies).toEqual([]);
  });
});

describe("buildAdjacency", () => {
  it("creates an entry for every file in the graph", async () => {
    const graph = await buildDependencyGraph({
      files: [
        { path: "a.ts", content: "" },
        { path: "b.ts", content: "" }
      ]
    });
    const adj = buildAdjacency(graph);
    expect(adj.has("a.ts")).toBe(true);
    expect(adj.has("b.ts")).toBe(true);
  });

  it("creates symmetric edges from internal imports", async () => {
    const graph = await buildDependencyGraph({
      files: [
        { path: "a.ts", content: `import { b } from "./b";` },
        { path: "b.ts", content: "export const b = 1;" }
      ]
    });
    const adj = buildAdjacency(graph);
    expect(adj.get("a.ts")?.neighbors.get("b.ts")).toBeGreaterThan(0);
    expect(adj.get("b.ts")?.neighbors.get("a.ts")).toBeGreaterThan(0);
  });

  it("skips external dependencies", async () => {
    const graph = await buildDependencyGraph({
      files: [{ path: "a.ts", content: `import React from "react";` }]
    });
    const adj = buildAdjacency(graph);
    expect(adj.get("a.ts")?.neighbors.size).toBe(0);
  });

  it("skips self-edges", async () => {
    const graph = await buildDependencyGraph({
      files: [{ path: "a.ts", content: `import { x } from "./a";` }]
    });
    const adj = buildAdjacency(graph);
    expect(adj.get("a.ts")?.neighbors.has("a.ts")).toBe(false);
  });
});
