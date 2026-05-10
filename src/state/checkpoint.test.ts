import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { z } from "zod";
import { writeCheckpoint, readCheckpoint, hasCheckpoint } from "./checkpoint.js";

let tempDir: string;
const TestSchema = z.object({ value: z.number(), label: z.string() });

beforeEach(() => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "wikifier-cp-"));
});

afterEach(() => {
  if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
});

describe("checkpoint", () => {
  it("writes and reads a checkpoint round trip", () => {
    writeCheckpoint(tempDir, "wiki-1", "partition", { value: 42, label: "hello" });
    const result = readCheckpoint(tempDir, "wiki-1", "partition", TestSchema);
    expect(result).toEqual({ value: 42, label: "hello" });
  });

  it("returns null when checkpoint missing", () => {
    expect(readCheckpoint(tempDir, "wiki-2", "partition", TestSchema)).toBeNull();
  });

  it("hasCheckpoint returns true after write", () => {
    expect(hasCheckpoint(tempDir, "wiki-3", "partition")).toBe(false);
    writeCheckpoint(tempDir, "wiki-3", "partition", { value: 1, label: "x" });
    expect(hasCheckpoint(tempDir, "wiki-3", "partition")).toBe(true);
  });

  it("envelopes the data with schemaVersion and writtenAt", () => {
    writeCheckpoint(tempDir, "wiki-4", "discover", { value: 5, label: "y" });
    const raw = fs.readFileSync(
      path.join(tempDir, ".wikifier", "state", "wiki-4", "checkpoint-discover.json"),
      "utf-8"
    );
    const parsed = JSON.parse(raw) as { schemaVersion: string; writtenAt: string };
    expect(parsed.schemaVersion).toBe("1.0");
    expect(typeof parsed.writtenAt).toBe("string");
  });

  it("validates checkpoint data against the provided schema", () => {
    writeCheckpoint(tempDir, "wiki-5", "partition", { value: 10, label: "ok" });
    const bad = z.object({ different: z.string() });
    expect(() => readCheckpoint(tempDir, "wiki-5", "partition", bad as never)).toThrow();
  });
});
