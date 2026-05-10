import { describe, it, expect } from "vitest";
import { runLouvain, computeModularity } from "./louvain.js";
import type { AdjacencyEntry } from "./dependency-graph.js";

function buildAdjacency(edges: Array<[string, string]>): Map<string, AdjacencyEntry> {
  const adj = new Map<string, AdjacencyEntry>();
  for (const [a, b] of edges) {
    if (!adj.has(a)) adj.set(a, { neighbors: new Map() });
    if (!adj.has(b)) adj.set(b, { neighbors: new Map() });
    adj.get(a)!.neighbors.set(b, (adj.get(a)!.neighbors.get(b) ?? 0) + 1);
    adj.get(b)!.neighbors.set(a, (adj.get(b)!.neighbors.get(a) ?? 0) + 1);
  }
  return adj;
}

describe("runLouvain", () => {
  it("returns empty result for empty graph", () => {
    const result = runLouvain(new Map());
    expect(result.communities.size).toBe(0);
    expect(result.modularity).toBe(0);
  });

  it("clusters two distinct triangles", () => {
    const adj = buildAdjacency([
      ["a", "b"],
      ["b", "c"],
      ["a", "c"],
      ["d", "e"],
      ["e", "f"],
      ["d", "f"]
    ]);
    const result = runLouvain(adj);
    const abc = new Set(["a", "b", "c"].map((n) => result.communities.get(n)));
    const def = new Set(["d", "e", "f"].map((n) => result.communities.get(n)));
    expect(abc.size).toBe(1);
    expect(def.size).toBe(1);
    expect([...abc][0]).not.toBe([...def][0]);
  });

  it("returns modularity in [-1, 1]", () => {
    const adj = buildAdjacency([
      ["a", "b"],
      ["b", "c"],
      ["a", "c"]
    ]);
    const result = runLouvain(adj);
    expect(result.modularity).toBeGreaterThanOrEqual(-1);
    expect(result.modularity).toBeLessThanOrEqual(1);
  });

  it("assigns every node to a community", () => {
    const adj = buildAdjacency([
      ["a", "b"],
      ["c", "d"],
      ["e", "f"]
    ]);
    const result = runLouvain(adj);
    for (const node of ["a", "b", "c", "d", "e", "f"]) {
      expect(result.communities.has(node)).toBe(true);
    }
  });
});

describe("computeModularity", () => {
  it("returns 0 for empty graph", () => {
    expect(computeModularity(new Map(), new Map())).toBe(0);
  });

  it("computes a positive value for well-clustered graph", () => {
    const adj = buildAdjacency([
      ["a", "b"],
      ["b", "c"],
      ["a", "c"],
      ["d", "e"],
      ["e", "f"],
      ["d", "f"],
      ["c", "d"]
    ]);
    const community = new Map([
      ["a", "X"],
      ["b", "X"],
      ["c", "X"],
      ["d", "Y"],
      ["e", "Y"],
      ["f", "Y"]
    ]);
    const q = computeModularity(adj, community);
    expect(q).toBeGreaterThan(0);
  });
});
