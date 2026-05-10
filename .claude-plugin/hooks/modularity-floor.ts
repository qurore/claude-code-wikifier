import { findActiveWikifierRun, readCheckpoint, appendQualityLog } from "./lib/discover.js";

interface PartitionShape {
  modularity?: number;
  partitions?: unknown[];
}

const FLOOR = 0.2;

function main(): number {
  const cwd = process.cwd();
  const run = findActiveWikifierRun(cwd);
  if (!run) return 0;

  const data = readCheckpoint(run.runDir, "partition") as PartitionShape | null;
  if (!data || typeof data.modularity !== "number") return 0;

  if (data.modularity < FLOOR) {
    const partitionCount = Array.isArray(data.partitions) ? data.partitions.length : "unknown";
    appendQualityLog(
      run.qualityLogPath,
      `modularity-floor warning: Stage 1 modularity was ${data.modularity.toFixed(3)} (below ${FLOOR}). ${partitionCount} partitions produced. Output may be coarse — consider reviewing the dependency graph.`
    );
  }

  return 0;
}

process.exit(main());
