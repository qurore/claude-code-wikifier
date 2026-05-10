import { findActiveWikifierRun, readCheckpoint, appendQualityLog } from "./lib/discover.js";

interface KeyType {
  dddClassification?: string | null;
}

interface BusinessDomain {
  domainType: "business" | "technical";
  ownedTables?: unknown[];
  aggregates?: unknown[];
  keyTypes?: KeyType[];
}

interface GenerateShape {
  sections?: BusinessDomain[];
}

const TYPE_FLOOR = 0.4;
const AGGREGATE_FLOOR = 0.5;

function main(): number {
  const cwd = process.cwd();
  const run = findActiveWikifierRun(cwd);
  if (!run) return 0;

  const data = readCheckpoint(run.runDir, "generate") as GenerateShape | null;
  if (!data?.sections) return 0;

  let totalTypes = 0;
  let classifiedTypes = 0;
  let bdsWithTables = 0;
  let bdsWithAggregates = 0;

  for (const s of data.sections) {
    if (s.keyTypes) {
      for (const t of s.keyTypes) {
        totalTypes++;
        if (t.dddClassification) classifiedTypes++;
      }
    }
    if (s.domainType === "business" && (s.ownedTables?.length ?? 0) > 0) {
      bdsWithTables++;
      if ((s.aggregates?.length ?? 0) > 0) bdsWithAggregates++;
    }
  }

  const typeRatio = totalTypes === 0 ? 1 : classifiedTypes / totalTypes;
  const aggregateRatio = bdsWithTables === 0 ? 1 : bdsWithAggregates / bdsWithTables;

  if (typeRatio < TYPE_FLOOR) {
    appendQualityLog(
      run.qualityLogPath,
      `ddd-quality warning: ${classifiedTypes} of ${totalTypes} key types have a DDD classification. Reviewing key types for entity / value-object distinction may improve the wiki.`
    );
  }
  if (aggregateRatio < AGGREGATE_FLOOR) {
    appendQualityLog(
      run.qualityLogPath,
      `ddd-quality warning: ${bdsWithAggregates} of ${bdsWithTables} business domains with owned tables have an identified aggregate. Consider whether the table-owning domain has a consistency boundary worth documenting.`
    );
  }

  return 0;
}

process.exit(main());
