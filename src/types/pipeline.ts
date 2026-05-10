import { z } from "zod";
import { DomainCategorySchema } from "./domain.js";

export const StructuralPartitionSchema = z.object({
  id: z.string(),
  files: z.array(z.string()),
  tokenCount: z.number().int().nonnegative(),
  internalEdgeCount: z.number().int().nonnegative(),
  externalEdgeCount: z.number().int().nonnegative()
});
export type StructuralPartition = z.infer<typeof StructuralPartitionSchema>;

export const PartitioningResultSchema = z.object({
  partitions: z.array(StructuralPartitionSchema),
  modularity: z.number().min(-1).max(1),
  orphanFiles: z.array(z.string()),
  method: z.enum(["louvain", "directory-fallback"])
});
export type PartitioningResult = z.infer<typeof PartitioningResultSchema>;

export const DomainLabelSchema = z.object({
  name: z.string(),
  category: DomainCategorySchema,
  files: z.array(z.string()),
  confidence: z.enum(["high", "medium", "low"]),
  description: z.string()
});
export type DomainLabel = z.infer<typeof DomainLabelSchema>;

export const DomainLabelArraySchema = z.object({
  domains: z.array(DomainLabelSchema)
});
export type DomainLabelArray = z.infer<typeof DomainLabelArraySchema>;

export const CanonicalDomainSchema = z.object({
  canonicalName: z.string(),
  category: DomainCategorySchema,
  aliases: z.array(z.string()),
  files: z.array(z.string()),
  mergedFromCount: z.number().int().positive()
});
export type CanonicalDomain = z.infer<typeof CanonicalDomainSchema>;

export const ReconciliationResultSchema = z.object({
  canonicalDomains: z.array(CanonicalDomainSchema),
  inputDomainCount: z.number().int().nonnegative(),
  mergeRate: z.number().min(0).max(1)
});
export type ReconciliationResult = z.infer<typeof ReconciliationResultSchema>;

export const DomainGroupSchema = z.object({
  canonicalName: z.string(),
  category: DomainCategorySchema,
  files: z.array(z.string()),
  tokenCount: z.number().int().nonnegative(),
  splitIndex: z.number().int().nonnegative().optional()
});
export type DomainGroup = z.infer<typeof DomainGroupSchema>;

export const PipelineConfigSchema = z.object({
  perGroupTokenBudget: z.number().int().positive().default(80_000),
  modularityFloor: z.number().min(-1).max(1).default(0.2),
  dddTypeClassificationFloor: z.number().min(0).max(1).default(0.4),
  aggregateIdentificationFloor: z.number().min(0).max(1).default(0.5),
  maxDecompositionDepth: z.number().int().positive().default(5),
  maxSequenceDiagramsPerDomain: z.number().int().positive().default(3),
  defaultSourceGlobs: z.array(z.string()).default(["**/*.ts", "**/*.tsx", "**/*.js", "**/*.jsx"]),
  defaultIgnoreGlobs: z
    .array(z.string())
    .default(["**/node_modules/**", "**/dist/**", "**/build/**", "**/*.test.ts", "**/coverage/**"]),
  reconciliationMergeWarningThreshold: z.number().min(0).max(1).default(0.15)
});
export type PipelineConfig = z.infer<typeof PipelineConfigSchema>;

export const DEFAULT_PIPELINE_CONFIG: PipelineConfig = PipelineConfigSchema.parse({});
