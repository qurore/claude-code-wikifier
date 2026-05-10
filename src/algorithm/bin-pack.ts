import type { CanonicalDomain, DomainGroup } from "../types/pipeline.js";
import { countTokens } from "./token-utils.js";

export interface BinPackOptions {
  perGroupTokenBudget: number;
}

/**
 * Stage 4 — pack canonical domains into groups that fit the per-group token budget.
 * If a single canonical domain exceeds the budget, it is split into N groups with the
 * splitIndex field denoting the segment index.
 */
export function binPackByDomain(
  canonical: ReadonlyArray<CanonicalDomain>,
  fileContents: ReadonlyMap<string, string>,
  options: BinPackOptions
): DomainGroup[] {
  const groups: DomainGroup[] = [];
  for (const domain of canonical) {
    const tokens = domain.files.map((f) => countTokens(fileContents.get(f) ?? ""));
    const totalTokens = tokens.reduce((a, b) => a + b, 0);

    if (totalTokens <= options.perGroupTokenBudget) {
      groups.push({
        canonicalName: domain.canonicalName,
        category: domain.category,
        files: [...domain.files],
        tokenCount: totalTokens
      });
      continue;
    }

    const splits: { files: string[]; tokens: number }[] = [];
    let currentFiles: string[] = [];
    let currentTokens = 0;
    for (let i = 0; i < domain.files.length; i++) {
      const file = domain.files[i];
      const tCount = tokens[i] ?? 0;
      if (!file) continue;
      if (currentTokens + tCount > options.perGroupTokenBudget && currentFiles.length > 0) {
        splits.push({ files: currentFiles, tokens: currentTokens });
        currentFiles = [];
        currentTokens = 0;
      }
      currentFiles.push(file);
      currentTokens += tCount;
    }
    if (currentFiles.length > 0) splits.push({ files: currentFiles, tokens: currentTokens });

    splits.forEach((split, idx) => {
      groups.push({
        canonicalName: domain.canonicalName,
        category: domain.category,
        files: split.files,
        tokenCount: split.tokens,
        splitIndex: idx
      });
    });
  }
  return groups;
}
