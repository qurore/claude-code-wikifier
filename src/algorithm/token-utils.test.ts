import { describe, it, expect } from "vitest";
import { countTokens, sumTokens } from "./token-utils.js";

describe("countTokens", () => {
  it("returns 0 for empty string", () => {
    expect(countTokens("")).toBe(0);
  });

  it("approximates chars/4", () => {
    expect(countTokens("12345678")).toBe(2);
    expect(countTokens("a")).toBe(1);
    expect(countTokens("a".repeat(40))).toBe(10);
  });

  it("rounds up partial tokens", () => {
    expect(countTokens("abc")).toBe(1);
  });
});

describe("sumTokens", () => {
  it("returns 0 for empty array", () => {
    expect(sumTokens([])).toBe(0);
  });

  it("sums token counts across multiple strings", () => {
    expect(sumTokens(["1234", "5678"])).toBe(2);
  });

  it("handles mixed lengths", () => {
    expect(sumTokens(["a".repeat(40), "b".repeat(8), ""])).toBe(12);
  });
});
