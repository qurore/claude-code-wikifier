/**
 * Standardised progress logging. Format:
 *
 *     [wikifier <stage>/<totalStages> <label>] <message>
 *
 * Used by skill bodies and algorithm modules so users see a coherent progress narrative
 * across the entire pipeline.
 */
const TOTAL_STAGES = 6;

const STAGE_LABELS: Record<number, string> = {
  1: "partition",
  2: "discover",
  3: "reconcile",
  4: "repartition",
  5: "generate",
  6: "assemble"
};

export function progressLog(stage: number, message: string): void {
  const label = STAGE_LABELS[stage] ?? "unknown";
  process.stdout.write(`[wikifier ${stage}/${TOTAL_STAGES} ${label}] ${message}\n`);
}

export function subagentLog(
  stage: number,
  index: number,
  total: number,
  label: string,
  status: "start" | "ok" | "error"
): void {
  const icon = status === "start" ? "…" : status === "ok" ? "✓" : "✗";
  const stageLabel = STAGE_LABELS[stage] ?? "unknown";
  process.stdout.write(
    `[wikifier ${stage}/${TOTAL_STAGES} ${stageLabel}] [${index}/${total}] ${label} ${icon}\n`
  );
}

export function summaryLog(message: string): void {
  process.stdout.write(`${message}\n`);
}
