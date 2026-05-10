import { describe, it, expect } from "vitest";
import { binPackByDomain } from "./bin-pack.js";
import type { CanonicalDomain } from "../types/pipeline.js";

const domain = (overrides: Partial<CanonicalDomain> = {}): CanonicalDomain => ({
  canonicalName: "Test",
  category: "core",
  aliases: [],
  files: [],
  mergedFromCount: 1,
  ...overrides
});

describe("binPackByDomain", () => {
  it("packs a domain that fits the budget into one group", () => {
    const contents = new Map([["a.ts", "x".repeat(100)]]);
    const result = binPackByDomain(
      [domain({ files: ["a.ts"] })],
      contents,
      { perGroupTokenBudget: 1000 }
    );
    expect(result).toHaveLength(1);
    expect(result[0]?.files).toEqual(["a.ts"]);
    expect(result[0]?.splitIndex).toBeUndefined();
  });

  it("splits an oversized domain into multiple groups", () => {
    const contents = new Map<string, string>();
    const files: string[] = [];
    for (let i = 0; i < 10; i++) {
      const f = `f${i}.ts`;
      files.push(f);
      contents.set(f, "x".repeat(4000));
    }
    const result = binPackByDomain(
      [domain({ files })],
      contents,
      { perGroupTokenBudget: 2000 }
    );
    expect(result.length).toBeGreaterThan(1);
    for (const g of result) {
      expect(g.tokenCount).toBeLessThanOrEqual(2000);
      expect(g.splitIndex).toBeDefined();
    }
  });

  it("preserves canonicalName across split groups", () => {
    const contents = new Map<string, string>();
    const files: string[] = [];
    for (let i = 0; i < 5; i++) {
      const f = `f${i}.ts`;
      files.push(f);
      contents.set(f, "x".repeat(4000));
    }
    const result = binPackByDomain(
      [domain({ canonicalName: "Auth", files })],
      contents,
      { perGroupTokenBudget: 2000 }
    );
    for (const g of result) expect(g.canonicalName).toBe("Auth");
  });

  it("handles empty domain list", () => {
    expect(binPackByDomain([], new Map(), { perGroupTokenBudget: 1000 })).toEqual([]);
  });
});
