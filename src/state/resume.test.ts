import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createManifest, markStageComplete, mutateManifest } from "./manifest.js";
import { writeCheckpoint } from "./checkpoint.js";
import {
  detectResumePoint,
  listActiveRuns,
  findMostRecentActiveRun
} from "./resume.js";

let tempDir: string;

beforeEach(() => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "wikifier-resume-"));
});

afterEach(() => {
  if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
});

describe("detectResumePoint", () => {
  it("returns null for missing manifest", () => {
    expect(detectResumePoint(tempDir, "ghost")).toBeNull();
  });

  it("returns partition as next stage on fresh run", () => {
    createManifest(tempDir, { runId: "wiki-1", projectName: "X" });
    const point = detectResumePoint(tempDir, "wiki-1");
    expect(point?.nextStage).toBe("partition");
    expect(point?.completedStages).toEqual([]);
  });

  it("advances to discover after partition completes", () => {
    createManifest(tempDir, { runId: "wiki-2", projectName: "X" });
    writeCheckpoint(tempDir, "wiki-2", "partition", { foo: 1 });
    markStageComplete(tempDir, "wiki-2", "partition");
    const point = detectResumePoint(tempDir, "wiki-2");
    expect(point?.nextStage).toBe("discover");
    expect(point?.completedStages).toEqual(["partition"]);
  });

  it("returns complete when manifest currentStage is complete", () => {
    createManifest(tempDir, { runId: "wiki-3", projectName: "X" });
    mutateManifest(tempDir, "wiki-3", (m) => {
      m.currentStage = "complete";
    });
    const point = detectResumePoint(tempDir, "wiki-3");
    expect(point?.nextStage).toBe("complete");
  });
});

describe("listActiveRuns", () => {
  it("returns empty when no state dir", () => {
    expect(listActiveRuns(tempDir)).toEqual([]);
  });

  it("lists runs by id", () => {
    createManifest(tempDir, { runId: "wiki-a", projectName: "X" });
    createManifest(tempDir, { runId: "wiki-b", projectName: "X" });
    expect(listActiveRuns(tempDir).sort()).toEqual(["wiki-a", "wiki-b"]);
  });
});

describe("findMostRecentActiveRun", () => {
  it("returns null when no runs exist", () => {
    expect(findMostRecentActiveRun(tempDir)).toBeNull();
  });

  it("returns the run with the most recent lastActivityAt", () => {
    createManifest(tempDir, { runId: "wiki-old", projectName: "X" });
    // Mutate to set an older timestamp
    const oldPath = path.join(
      tempDir,
      ".wikifier",
      "state",
      "wiki-old",
      "manifest.json"
    );
    const oldManifest = JSON.parse(fs.readFileSync(oldPath, "utf-8")) as { lastActivityAt: string };
    oldManifest.lastActivityAt = "2020-01-01T00:00:00.000Z";
    fs.writeFileSync(oldPath, JSON.stringify(oldManifest, null, 2));

    createManifest(tempDir, { runId: "wiki-new", projectName: "X" });

    expect(findMostRecentActiveRun(tempDir)).toBe("wiki-new");
  });
});
