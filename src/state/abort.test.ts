import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { markAborted, isAborted, clearAbort } from "./abort.js";

let tempDir: string;

beforeEach(() => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "wikifier-abort-"));
});

afterEach(() => {
  if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
});

describe("abort", () => {
  it("isAborted is false before marking", () => {
    expect(isAborted(tempDir, "wiki-1")).toBe(false);
  });

  it("marks and detects abort", () => {
    markAborted(tempDir, "wiki-1");
    expect(isAborted(tempDir, "wiki-1")).toBe(true);
  });

  it("clears the abort marker", () => {
    markAborted(tempDir, "wiki-1");
    clearAbort(tempDir, "wiki-1");
    expect(isAborted(tempDir, "wiki-1")).toBe(false);
  });

  it("clearAbort is no-op when marker absent", () => {
    expect(() => clearAbort(tempDir, "wiki-missing")).not.toThrow();
  });
});
