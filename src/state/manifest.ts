import fs from "node:fs";
import path from "node:path";
import { RunManifestSchema, type RunManifest, type StageName } from "../types/state.js";
import { getRunPaths } from "./paths.js";

export function readManifest(repoRoot: string, runId: string): RunManifest | null {
  const { manifestPath } = getRunPaths(repoRoot, runId);
  if (!fs.existsSync(manifestPath)) return null;
  const raw = fs.readFileSync(manifestPath, "utf-8");
  const parsed = JSON.parse(raw) as unknown;
  return RunManifestSchema.parse(parsed);
}

export function writeManifest(repoRoot: string, manifest: RunManifest): void {
  const { runDir, manifestPath } = getRunPaths(repoRoot, manifest.runId);
  fs.mkdirSync(runDir, { recursive: true });
  RunManifestSchema.parse(manifest);
  const tmpPath = `${manifestPath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpPath, JSON.stringify(manifest, null, 2));
  fs.renameSync(tmpPath, manifestPath);
}

export function mutateManifest(
  repoRoot: string,
  runId: string,
  mutator: (m: RunManifest) => void
): RunManifest {
  const existing = readManifest(repoRoot, runId);
  if (!existing) throw new Error(`Manifest not found for run ${runId}`);
  const draft = structuredClone(existing);
  mutator(draft);
  draft.lastActivityAt = new Date().toISOString();
  writeManifest(repoRoot, draft);
  return draft;
}

export function createManifest(
  repoRoot: string,
  args: { runId: string; projectName: string }
): RunManifest {
  const now = new Date().toISOString();
  const { qualityLogPath } = getRunPaths(repoRoot, args.runId);
  const manifest: RunManifest = {
    runId: args.runId,
    projectName: args.projectName,
    startedAt: now,
    lastActivityAt: now,
    currentStage: "partition",
    completedStages: [],
    qualityLogPath: path.relative(repoRoot, qualityLogPath)
  };
  writeManifest(repoRoot, manifest);
  return manifest;
}

export function markStageComplete(repoRoot: string, runId: string, stage: StageName): RunManifest {
  return mutateManifest(repoRoot, runId, (m) => {
    if (!m.completedStages.includes(stage)) m.completedStages.push(stage);
  });
}
