import fs from "node:fs";
import path from "node:path";

export interface ActiveRun {
  runId: string;
  runDir: string;
  qualityLogPath: string;
  lastActivityAt: string;
}

export function findActiveWikifierRun(cwd: string): ActiveRun | null {
  const stateRoot = path.join(cwd, ".wikifier", "state");
  if (!fs.existsSync(stateRoot)) return null;

  const candidates: ActiveRun[] = [];
  const entries = fs.readdirSync(stateRoot, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (!entry.name.startsWith("wiki-")) continue;

    const runDir = path.join(stateRoot, entry.name);
    const manifestPath = path.join(runDir, "manifest.json");
    if (!fs.existsSync(manifestPath)) continue;

    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8")) as {
        currentStage: string;
        lastActivityAt: string;
        qualityLogPath?: string;
      };
      if (manifest.currentStage === "complete") continue;
      candidates.push({
        runId: entry.name,
        runDir,
        qualityLogPath: manifest.qualityLogPath
          ? path.resolve(cwd, manifest.qualityLogPath)
          : path.join(runDir, "quality-log.md"),
        lastActivityAt: manifest.lastActivityAt ?? ""
      });
    } catch {
      continue;
    }
  }

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt));
  return candidates[0] ?? null;
}

export function readCheckpoint(runDir: string, stage: string): unknown | null {
  const target = path.join(runDir, `checkpoint-${stage}.json`);
  if (!fs.existsSync(target)) return null;
  try {
    const envelope = JSON.parse(fs.readFileSync(target, "utf-8")) as { data?: unknown };
    return envelope.data ?? null;
  } catch {
    return null;
  }
}

export function appendQualityLog(qualityLogPath: string, message: string): void {
  fs.mkdirSync(path.dirname(qualityLogPath), { recursive: true });
  const ts = new Date().toISOString();
  const entry = `\n- ${ts} — ${message}\n`;
  fs.appendFileSync(qualityLogPath, entry);
}

export function readHookInput(): Record<string, unknown> {
  try {
    const stdin = fs.readFileSync(0, "utf-8");
    if (!stdin) return {};
    return JSON.parse(stdin) as Record<string, unknown>;
  } catch {
    return {};
  }
}
