import { describe, it, expect } from "vitest";
import { newRunId } from "./runid.js";

describe("newRunId", () => {
  it("generates ids with the wiki- prefix", () => {
    const id = newRunId();
    expect(id.startsWith("wiki-")).toBe(true);
  });

  it("includes today's date", () => {
    const id = newRunId();
    const today = new Date().toISOString().slice(0, 10);
    expect(id).toContain(today);
  });

  it("uses the given slug", () => {
    const id = newRunId("my-cool-project");
    expect(id).toContain("my-cool-project");
  });

  it("sanitises non-alphanumeric characters in slug", () => {
    const id = newRunId("My Project!@#");
    expect(id).toMatch(/wiki-\d{4}-\d{2}-\d{2}-my-project-[a-f0-9]{6}/);
  });

  it("defaults to 'synth' for empty slug", () => {
    const id = newRunId("");
    expect(id).toContain("-synth-");
  });

  it("appends a random suffix", () => {
    const a = newRunId();
    const b = newRunId();
    expect(a).not.toBe(b);
  });
});
