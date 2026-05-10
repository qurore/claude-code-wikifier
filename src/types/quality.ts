import { z } from "zod";
import { StageNameSchema } from "./state.js";

export const GateNameSchema = z.enum([
  "modularity-floor",
  "token-budget",
  "ddd-type-classification",
  "aggregate-identification",
  "reconciliation-merge-rate"
]);
export type GateName = z.infer<typeof GateNameSchema>;

export const GateResultSchema = z.object({
  gate: GateNameSchema,
  stage: StageNameSchema,
  passed: z.boolean(),
  observed: z.number().optional(),
  threshold: z.number().optional(),
  message: z.string(),
  actionableHint: z.string().optional()
});
export type GateResult = z.infer<typeof GateResultSchema>;

export const QualityReportSchema = z.object({
  runId: z.string(),
  generatedAt: z.string(),
  results: z.array(GateResultSchema),
  summary: z.object({
    passed: z.number().int().nonnegative(),
    failed: z.number().int().nonnegative()
  })
});
export type QualityReport = z.infer<typeof QualityReportSchema>;
