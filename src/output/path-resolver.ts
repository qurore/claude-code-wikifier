import path from "node:path";
import { getWikiOutputDir } from "../state/paths.js";
import type { DomainCategory } from "../types/domain.js";

export interface SafeWikiPathArgs {
  repoRoot: string;
  category: DomainCategory;
  domainSlug: string;
}

/**
 * Resolve a safe write path for a domain file. Guarantees the result is contained
 * within the wiki output directory; rejects any input that would escape via `..` or
 * absolute paths.
 */
export function safeWikiPath(args: SafeWikiPathArgs): string {
  const wikiDir = getWikiOutputDir(args.repoRoot);
  const requested = path.join(wikiDir, args.category, `${args.domainSlug}.md`);
  const resolved = path.resolve(requested);
  const normalizedRoot = path.resolve(wikiDir);
  if (!resolved.startsWith(normalizedRoot + path.sep) && resolved !== normalizedRoot) {
    throw new Error(`Refusing to write outside wiki directory: ${resolved}`);
  }
  return resolved;
}

export function indexPath(repoRoot: string): string {
  return path.join(getWikiOutputDir(repoRoot), "README.md");
}
