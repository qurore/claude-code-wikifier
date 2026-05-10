import fs from "node:fs";
import { getRunPaths } from "./paths.js";

export function markAborted(repoRoot: string, runId: string): void {
  const { runDir, abortSentinelPath } = getRunPaths(repoRoot, runId);
  fs.mkdirSync(runDir, { recursive: true });
  fs.writeFileSync(abortSentinelPath, "");
}

export function isAborted(repoRoot: string, runId: string): boolean {
  const { abortSentinelPath } = getRunPaths(repoRoot, runId);
  return fs.existsSync(abortSentinelPath);
}

export function clearAbort(repoRoot: string, runId: string): void {
  const { abortSentinelPath } = getRunPaths(repoRoot, runId);
  if (fs.existsSync(abortSentinelPath)) fs.rmSync(abortSentinelPath);
}
