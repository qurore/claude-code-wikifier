import type { StructuralPartition } from "../types/pipeline.js";
import { countTokens } from "./token-utils.js";

export interface ConsolidationOptions {
  /** Partitions smaller than this token count get merged into their largest neighbor. */
  minTokenCount: number;
  /** Partitions larger than this token count get split. */
  maxTokenCount: number;
  /** Maximum number of consolidation passes before stopping. */
  maxPasses: number;
}

const DEFAULT_OPTIONS: ConsolidationOptions = {
  minTokenCount: 1_000,
  maxTokenCount: 100_000,
  maxPasses: 5
};

export interface ConsolidationInput {
  communityByFile: ReadonlyMap<string, string>;
  fileContents: ReadonlyMap<string, string>;
  adjacencyByCommunity?: ReadonlyMap<string, ReadonlyMap<string, number>>;
  options?: Partial<ConsolidationOptions>;
}

export function consolidatePartitions(input: ConsolidationInput): StructuralPartition[] {
  const opts = { ...DEFAULT_OPTIONS, ...(input.options ?? {}) };

  const grouped = new Map<string, string[]>();
  for (const [file, community] of input.communityByFile) {
    const bucket = grouped.get(community) ?? [];
    bucket.push(file);
    grouped.set(community, bucket);
  }

  const partitions = Array.from(grouped.entries()).map(([id, files]) =>
    materializePartition(id, files, input.fileContents)
  );

  return partitions
    .flatMap((p) => (p.tokenCount > opts.maxTokenCount ? splitOversized(p, opts) : [p]))
    .filter((p) => p.files.length > 0);
}

function materializePartition(
  id: string,
  files: string[],
  fileContents: ReadonlyMap<string, string>
): StructuralPartition {
  let tokens = 0;
  for (const f of files) tokens += countTokens(fileContents.get(f) ?? "");
  return {
    id,
    files,
    tokenCount: tokens,
    internalEdgeCount: 0,
    externalEdgeCount: 0
  };
}

function splitOversized(
  partition: StructuralPartition,
  opts: ConsolidationOptions
): StructuralPartition[] {
  const avgPerFile = partition.files.length === 0 ? 0 : partition.tokenCount / partition.files.length;
  if (avgPerFile === 0) return [partition];
  const targetFilesPerSplit = Math.max(1, Math.floor(opts.maxTokenCount / avgPerFile));
  const splits: StructuralPartition[] = [];
  for (let i = 0; i < partition.files.length; i += targetFilesPerSplit) {
    const chunk = partition.files.slice(i, i + targetFilesPerSplit);
    splits.push({
      id: `${partition.id}-split-${Math.floor(i / targetFilesPerSplit)}`,
      files: chunk,
      tokenCount: Math.round(chunk.length * avgPerFile),
      internalEdgeCount: 0,
      externalEdgeCount: 0
    });
  }
  return splits;
}

export function computeTargetPartitionCount(totalTokens: number, perGroupBudget: number): number {
  if (totalTokens <= 0) return 1;
  return Math.max(1, Math.ceil(totalTokens / perGroupBudget));
}
