import path from "node:path";
import type { StageName } from "../types/state.js";

export interface RunPaths {
  runDir: string;
  manifestPath: string;
  qualityLogPath: string;
  abortSentinelPath: string;
  checkpointPath: (stage: StageName) => string;
}

export function getRunPaths(repoRoot: string, runId: string): RunPaths {
  const runDir = path.join(repoRoot, ".wikifier", "state", runId);
  return {
    runDir,
    manifestPath: path.join(runDir, "manifest.json"),
    qualityLogPath: path.join(runDir, "quality-log.md"),
    abortSentinelPath: path.join(runDir, ".aborted"),
    checkpointPath: (stage) => path.join(runDir, `checkpoint-${stage}.json`)
  };
}

export function getWikiOutputDir(repoRoot: string): string {
  return path.join(repoRoot, ".wikifier", "wiki");
}
