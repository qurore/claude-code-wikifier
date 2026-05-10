import { describe, it, expect } from "vitest";
import {
  consolidatePartitions,
  computeTargetPartitionCount
} from "./partition-consolidator.js";

describe("consolidatePartitions", () => {
  it("returns one partition per community", () => {
    const communityByFile = new Map([
      ["a.ts", "C1"],
      ["b.ts", "C1"],
      ["c.ts", "C2"]
    ]);
    const contents = new Map([
      ["a.ts", "x".repeat(100)],
      ["b.ts", "y".repeat(100)],
      ["c.ts", "z".repeat(100)]
    ]);
    const result = consolidatePartitions({
      communityByFile,
      fileContents: contents,
      options: { maxTokenCount: 1_000_000 }
    });
    expect(result).toHaveLength(2);
    const c1 = result.find((p) => p.id === "C1");
    const c2 = result.find((p) => p.id === "C2");
    expect(c1?.files).toHaveLength(2);
    expect(c2?.files).toHaveLength(1);
  });

  it("computes token counts from file contents", () => {
    const communityByFile = new Map([["a.ts", "C1"]]);
    const contents = new Map([["a.ts", "x".repeat(40)]]);
    const result = consolidatePartitions({
      communityByFile,
      fileContents: contents
    });
    expect(result[0]?.tokenCount).toBe(10);
  });

  it("splits oversized partitions", () => {
    const communityByFile = new Map<string, string>();
    const contents = new Map<string, string>();
    for (let i = 0; i < 10; i++) {
      const f = `f${i}.ts`;
      communityByFile.set(f, "C1");
      contents.set(f, "x".repeat(4000));
    }
    const result = consolidatePartitions({
      communityByFile,
      fileContents: contents,
      options: { maxTokenCount: 2_000 }
    });
    expect(result.length).toBeGreaterThan(1);
    for (const p of result) {
      expect(p.tokenCount).toBeLessThanOrEqual(2_000);
    }
  });
});

describe("computeTargetPartitionCount", () => {
  it("returns 1 for empty input", () => {
    expect(computeTargetPartitionCount(0, 80_000)).toBe(1);
  });

  it("ceil-divides token count by budget", () => {
    expect(computeTargetPartitionCount(160_000, 80_000)).toBe(2);
    expect(computeTargetPartitionCount(200_000, 80_000)).toBe(3);
  });

  it("returns at least 1", () => {
    expect(computeTargetPartitionCount(1, 80_000)).toBe(1);
  });
});
