import fs from "node:fs";
import path from "node:path";
import type { WikiSection } from "../types/wiki.js";
import { emitDomainMarkdown } from "./markdown-emitter.js";
import { emitIndex } from "./index-emitter.js";
import { safeWikiPath, indexPath } from "./path-resolver.js";
import { domainSlug } from "./slug.js";

export interface WriteWikiArgs {
  repoRoot: string;
  projectName: string;
  sections: ReadonlyArray<WikiSection>;
}

export interface WriteWikiResult {
  filesWritten: string[];
  indexPath: string;
}

export function writeWikiToRepo(args: WriteWikiArgs): WriteWikiResult {
  const filesWritten: string[] = [];
  for (const section of args.sections) {
    const slug = domainSlug(section.name);
    const target = safeWikiPath({
      repoRoot: args.repoRoot,
      category: section.category,
      domainSlug: slug
    });
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, emitDomainMarkdown(section));
    filesWritten.push(target);
  }

  const idxPath = indexPath(args.repoRoot);
  fs.mkdirSync(path.dirname(idxPath), { recursive: true });
  fs.writeFileSync(
    idxPath,
    emitIndex({ projectName: args.projectName, sections: args.sections })
  );

  return { filesWritten, indexPath: idxPath };
}
