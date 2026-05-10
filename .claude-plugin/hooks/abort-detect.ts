import fs from "node:fs";
import path from "node:path";
import { findActiveWikifierRun, readHookInput } from "./lib/discover.js";

function main(): number {
  const cwd = process.cwd();
  const run = findActiveWikifierRun(cwd);
  if (!run) return 0;

  const sentinel = path.join(run.runDir, ".aborted");
  if (!fs.existsSync(sentinel)) return 0;

  const input = readHookInput();
  const toolName = typeof input.tool_name === "string" ? input.tool_name : "unknown";

  const message = `Wikifier abort sentinel detected for run ${run.runId}. Refusing ${toolName} call. Remove .aborted to resume, or run /wikifier:resume to continue from the last checkpoint.`;
  process.stdout.write(`Wikifier abort sentinel detected — see stderr for details.\n`);
  process.stderr.write(`${message}\n`);

  return 2;
}

process.exit(main());
