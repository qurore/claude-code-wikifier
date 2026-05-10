import { findActiveWikifierRun, readCheckpoint, appendQualityLog } from "./lib/discover.js";

interface DomainGroupShape {
  canonicalName: string;
  tokenCount: number;
  splitIndex?: number;
}

const BUDGET = 80_000;

function main(): number {
  const cwd = process.cwd();
  const run = findActiveWikifierRun(cwd);
  if (!run) return 0;

  const data = readCheckpoint(run.runDir, "repartition") as
    | { domainGroups?: DomainGroupShape[] }
    | null;
  if (!data?.domainGroups) return 0;

  const oversized = data.domainGroups.filter((g) => g.tokenCount > BUDGET);
  if (oversized.length === 0) return 0;

  const groupList = oversized
    .map((g) => `${g.canonicalName}${g.splitIndex !== undefined ? `#${g.splitIndex}` : ""}`)
    .join(", ");
  appendQualityLog(
    run.qualityLogPath,
    `token-budget warning: ${oversized.length} group(s) over ${BUDGET} tokens — ${groupList}. Consider re-running with a smaller perGroupTokenBudget.`
  );

  return 0;
}

process.exit(main());
