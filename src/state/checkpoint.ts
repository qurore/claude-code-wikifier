import fs from "node:fs";
import type { z } from "zod";
import type { StageName } from "../types/state.js";
import { getRunPaths } from "./paths.js";

export interface CheckpointEnvelope<T> {
  schemaVersion: "1.0";
  stage: StageName;
  runId: string;
  writtenAt: string;
  data: T;
}

export function writeCheckpoint<T>(
  repoRoot: string,
  runId: string,
  stage: StageName,
  data: T
): void {
  const { runDir, checkpointPath } = getRunPaths(repoRoot, runId);
  fs.mkdirSync(runDir, { recursive: true });
  const target = checkpointPath(stage);
  const envelope: CheckpointEnvelope<T> = {
    schemaVersion: "1.0",
    stage,
    runId,
    writtenAt: new Date().toISOString(),
    data
  };
  const tmp = `${target}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmp, JSON.stringify(envelope, null, 2));
  fs.renameSync(tmp, target);
}

export function readCheckpoint<T>(
  repoRoot: string,
  runId: string,
  stage: StageName,
  schema: z.ZodType<T>
): T | null {
  const { checkpointPath } = getRunPaths(repoRoot, runId);
  const target = checkpointPath(stage);
  if (!fs.existsSync(target)) return null;
  const raw = fs.readFileSync(target, "utf-8");
  const envelope = JSON.parse(raw) as { data: unknown };
  return schema.parse(envelope.data);
}

export function hasCheckpoint(repoRoot: string, runId: string, stage: StageName): boolean {
  const { checkpointPath } = getRunPaths(repoRoot, runId);
  return fs.existsSync(checkpointPath(stage));
}
