import { describe, it, expect } from "vitest";
import path from "node:path";
import { safeWikiPath, indexPath } from "./path-resolver.js";

describe("safeWikiPath", () => {
  it("returns a path under the wiki directory", () => {
    const result = safeWikiPath({
      repoRoot: "/tmp/repo",
      category: "core",
      domainSlug: "auth"
    });
    expect(result).toBe(path.resolve("/tmp/repo/.wikifier/wiki/core/auth.md"));
  });

  it("rejects traversal via slug", () => {
    expect(() =>
      safeWikiPath({
        repoRoot: "/tmp/repo",
        category: "core",
        domainSlug: "../../../etc/passwd"
      })
    ).toThrow(/Refusing to write outside/);
  });

  it("uses the provided category subdirectory", () => {
    const result = safeWikiPath({
      repoRoot: "/tmp/repo",
      category: "infrastructure",
      domainSlug: "db"
    });
    expect(result).toContain(path.sep + "infrastructure" + path.sep);
  });
});

describe("indexPath", () => {
  it("returns the README path under the wiki directory", () => {
    expect(indexPath("/tmp/repo")).toBe(path.join("/tmp/repo", ".wikifier", "wiki", "README.md"));
  });
});
