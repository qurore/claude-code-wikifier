import fs from "node:fs";
import path from "node:path";
import { readManifest } from "./manifest.js";
import { hasCheckpoint } from "./checkpoint.js";
import { STAGE_ORDER, type StageName } from "../types/state.js";

export interface ResumePoint {
  runId: string;
  nextStage: StageName | "complete";
  completedStages: StageName[];
}

export function detectResumePoint(repoRoot: string, runId: string): ResumePoint | null {
  const manifest = readManifest(repoRoot, runId);
  if (!manifest) return null;
  if (manifest.currentStage === "complete") {
    return { runId, nextStage: "complete", completedStages: manifest.completedStages };
  }

  const completed: StageName[] = [];
  for (const stage of STAGE_ORDER) {
    if (manifest.completedStages.includes(stage) && hasCheckpoint(repoRoot, runId, stage)) {
      completed.push(stage);
    } else {
      break;
    }
  }

  const nextIndex = completed.length;
  const nextStage = nextIndex >= STAGE_ORDER.length ? "complete" : (STAGE_ORDER[nextIndex] as StageName);
  return { runId, nextStage, completedStages: completed };
}

export function listActiveRuns(repoRoot: string): string[] {
  const stateRoot = path.join(repoRoot, ".wikifier", "state");
  if (!fs.existsSync(stateRoot)) return [];
  const entries = fs.readdirSync(stateRoot, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory() && e.name.startsWith("wiki-"))
    .map((e) => e.name);
}

export function findMostRecentActiveRun(repoRoot: string): string | null {
  const runs = listActiveRuns(repoRoot);
  if (runs.length === 0) return null;
  const annotated = runs
    .map((id) => {
      const manifest = readManifest(repoRoot, id);
      return manifest ? { id, manifest } : null;
    })
    .filter((entry): entry is { id: string; manifest: NonNullable<ReturnType<typeof readManifest>> } => entry !== null)
    .filter((e) => e.manifest.currentStage !== "complete")
    .sort((a, b) => b.manifest.lastActivityAt.localeCompare(a.manifest.lastActivityAt));
  return annotated[0]?.id ?? null;
}
