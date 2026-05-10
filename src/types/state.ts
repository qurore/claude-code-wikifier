import { z } from "zod";

export const StageNameSchema = z.enum([
  "partition",
  "discover",
  "reconcile",
  "repartition",
  "generate",
  "assemble"
]);
export type StageName = z.infer<typeof StageNameSchema>;

export const STAGE_ORDER: readonly StageName[] = [
  "partition",
  "discover",
  "reconcile",
  "repartition",
  "generate",
  "assemble"
] as const;

export const RunManifestSchema = z.object({
  runId: z.string(),
  projectName: z.string(),
  startedAt: z.string(),
  lastActivityAt: z.string(),
  currentStage: z.union([StageNameSchema, z.literal("complete")]),
  completedStages: z.array(StageNameSchema),
  qualityLogPath: z.string(),
  configSnapshot: z.unknown().optional()
});
export type RunManifest = z.infer<typeof RunManifestSchema>;

export const CheckpointMetaSchema = z.object({
  stage: StageNameSchema,
  runId: z.string(),
  writtenAt: z.string(),
  schemaVersion: z.literal("1.0")
});
export type CheckpointMeta = z.infer<typeof CheckpointMetaSchema>;

export function nextStage(stage: StageName): StageName | "complete" {
  const i = STAGE_ORDER.indexOf(stage);
  if (i === -1) throw new Error(`Unknown stage: ${stage}`);
  if (i === STAGE_ORDER.length - 1) return "complete";
  return STAGE_ORDER[i + 1] as StageName;
}

export function isStageCompleted(manifest: RunManifest, stage: StageName): boolean {
  return manifest.completedStages.includes(stage);
}
