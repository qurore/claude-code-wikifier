import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import {
  createManifest,
  readManifest,
  writeManifest,
  mutateManifest,
  markStageComplete
} from "./manifest.js";

let tempDir: string;

beforeEach(() => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "wikifier-test-"));
});

afterEach(() => {
  if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
});

describe("manifest", () => {
  it("creates a fresh manifest with sane defaults", () => {
    const manifest = createManifest(tempDir, { runId: "wiki-test-1", projectName: "Demo" });
    expect(manifest.runId).toBe("wiki-test-1");
    expect(manifest.projectName).toBe("Demo");
    expect(manifest.currentStage).toBe("partition");
    expect(manifest.completedStages).toEqual([]);
  });

  it("reads back what was written", () => {
    createManifest(tempDir, { runId: "wiki-test-2", projectName: "Demo" });
    const read = readManifest(tempDir, "wiki-test-2");
    expect(read?.runId).toBe("wiki-test-2");
  });

  it("returns null when manifest is missing", () => {
    expect(readManifest(tempDir, "nope")).toBeNull();
  });

  it("mutates atomically", () => {
    createManifest(tempDir, { runId: "wiki-test-3", projectName: "Demo" });
    const updated = mutateManifest(tempDir, "wiki-test-3", (m) => {
      m.currentStage = "discover";
    });
    expect(updated.currentStage).toBe("discover");
    const reread = readManifest(tempDir, "wiki-test-3");
    expect(reread?.currentStage).toBe("discover");
  });

  it("marks stages complete idempotently", () => {
    createManifest(tempDir, { runId: "wiki-test-4", projectName: "Demo" });
    markStageComplete(tempDir, "wiki-test-4", "partition");
    markStageComplete(tempDir, "wiki-test-4", "partition");
    const reread = readManifest(tempDir, "wiki-test-4");
    expect(reread?.completedStages).toEqual(["partition"]);
  });

  it("writes valid JSON to disk", () => {
    const m = createManifest(tempDir, { runId: "wiki-test-5", projectName: "Demo" });
    const raw = fs.readFileSync(
      path.join(tempDir, ".wikifier", "state", "wiki-test-5", "manifest.json"),
      "utf-8"
    );
    expect(() => JSON.parse(raw)).not.toThrow();
    const parsed = JSON.parse(raw) as { runId: string };
    expect(parsed.runId).toBe(m.runId);
  });

  it("throws when mutating a missing manifest", () => {
    expect(() => mutateManifest(tempDir, "ghost", () => {})).toThrow(/not found/);
  });

  it("validates manifest shape via Zod on write", () => {
    expect(() =>
      writeManifest(tempDir, {
        runId: "x",
        projectName: "y",
        startedAt: "not-a-date",
        lastActivityAt: "",
        currentStage: "bogus" as never,
        completedStages: [],
        qualityLogPath: ""
      })
    ).toThrow();
  });
});
