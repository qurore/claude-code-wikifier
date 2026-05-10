import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { writeWikiToRepo } from "./writer.js";
import type { BusinessDomain, TechnicalDomain } from "../types/wiki.js";

let tempDir: string;

beforeEach(() => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "wikifier-writer-"));
});

afterEach(() => {
  if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
});

describe("writeWikiToRepo", () => {
  it("writes one file per section plus an index", () => {
    const bd: BusinessDomain = {
      name: "Authentication",
      category: "core",
      domainType: "business",
      description: "Auth domain.",
      businessLogic: "Manages users.",
      responsibilities: [],
      dependencies: [],
      keyFiles: []
    };
    const td: TechnicalDomain = {
      name: "Login API",
      category: "core",
      domainType: "technical",
      technicalSubtype: "api",
      description: "POST /login.",
      implementationNotes: "Validates input.",
      responsibilities: [],
      dependencies: [],
      keyFiles: []
    };

    const result = writeWikiToRepo({
      repoRoot: tempDir,
      projectName: "Demo",
      sections: [bd, td]
    });

    expect(result.filesWritten).toHaveLength(2);
    expect(fs.existsSync(result.indexPath)).toBe(true);

    const indexContent = fs.readFileSync(result.indexPath, "utf-8");
    expect(indexContent).toContain("# Demo");
    expect(indexContent).toContain("Authentication");
    expect(indexContent).toContain("Login API");

    const authPath = path.join(tempDir, ".wikifier/wiki/core/authentication.md");
    expect(fs.existsSync(authPath)).toBe(true);
    const authContent = fs.readFileSync(authPath, "utf-8");
    expect(authContent).toContain("category: core");
  });

  it("handles empty sections list", () => {
    const result = writeWikiToRepo({
      repoRoot: tempDir,
      projectName: "Empty",
      sections: []
    });
    expect(result.filesWritten).toEqual([]);
    expect(fs.existsSync(result.indexPath)).toBe(true);
  });

  it("creates category subdirectories as needed", () => {
    const bd: BusinessDomain = {
      name: "External API",
      category: "external",
      domainType: "business",
      description: "x",
      businessLogic: "x",
      responsibilities: [],
      dependencies: [],
      keyFiles: []
    };
    writeWikiToRepo({
      repoRoot: tempDir,
      projectName: "Demo",
      sections: [bd]
    });
    expect(fs.existsSync(path.join(tempDir, ".wikifier/wiki/external"))).toBe(true);
  });
});
