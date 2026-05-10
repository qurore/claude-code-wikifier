import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { progressLog, subagentLog, summaryLog } from "./progress.js";

let writeSpy: ReturnType<typeof vi.spyOn>;
let captured: string[];

beforeEach(() => {
  captured = [];
  writeSpy = vi.spyOn(process.stdout, "write").mockImplementation((chunk: string | Uint8Array) => {
    captured.push(typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf-8"));
    return true;
  });
});

afterEach(() => {
  writeSpy.mockRestore();
});

describe("progressLog", () => {
  it("emits the wikifier prefix with stage and label", () => {
    progressLog(1, "Starting…");
    expect(captured.join("")).toContain("[wikifier 1/6 partition] Starting…");
  });

  it("falls back to 'unknown' label for invalid stage", () => {
    progressLog(99, "test");
    expect(captured.join("")).toContain("[wikifier 99/6 unknown]");
  });
});

describe("subagentLog", () => {
  it("emits subagent index and ok icon on success", () => {
    subagentLog(2, 3, 5, "auth", "ok");
    expect(captured.join("")).toContain("[wikifier 2/6 discover] [3/5] auth ✓");
  });

  it("emits ellipsis on start", () => {
    subagentLog(2, 1, 5, "auth", "start");
    expect(captured.join("")).toContain("auth …");
  });

  it("emits cross on error", () => {
    subagentLog(2, 1, 5, "auth", "error");
    expect(captured.join("")).toContain("auth ✗");
  });
});

describe("summaryLog", () => {
  it("writes raw message with newline", () => {
    summaryLog("Hello world");
    expect(captured.join("")).toContain("Hello world\n");
  });
});
