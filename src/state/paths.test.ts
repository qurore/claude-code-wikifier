import { describe, it, expect } from "vitest";
import path from "node:path";
import { getRunPaths, getWikiOutputDir } from "./paths.js";

describe("getRunPaths", () => {
  const paths = getRunPaths("/tmp/repo", "wiki-2026-05-10-abc");

  it("computes runDir under .wikifier/state/", () => {
    expect(paths.runDir).toBe(path.join("/tmp/repo", ".wikifier", "state", "wiki-2026-05-10-abc"));
  });

  it("computes manifest path", () => {
    expect(paths.manifestPath).toBe(path.join(paths.runDir, "manifest.json"));
  });

  it("computes abort sentinel path", () => {
    expect(paths.abortSentinelPath).toBe(path.join(paths.runDir, ".aborted"));
  });

  it("computes checkpoint path per stage", () => {
    expect(paths.checkpointPath("partition")).toBe(
      path.join(paths.runDir, "checkpoint-partition.json")
    );
  });
});

describe("getWikiOutputDir", () => {
  it("returns .wikifier/wiki/ under the repo root", () => {
    expect(getWikiOutputDir("/tmp/repo")).toBe(path.join("/tmp/repo", ".wikifier", "wiki"));
  });
});
