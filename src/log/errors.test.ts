import { describe, it, expect } from "vitest";
import { userError } from "./errors.js";

describe("userError", () => {
  it("emits a 'Wikifier hit a snag' header", () => {
    const out = userError({ what: "x", why: "y" });
    expect(out).toContain("Wikifier hit a snag.");
  });

  it("includes What and Why lines", () => {
    const out = userError({ what: "tree-sitter missing", why: "needed for parsing" });
    expect(out).toContain("What:   tree-sitter missing");
    expect(out).toContain("Why:    needed for parsing");
  });

  it("emits a Fix section with each command on its own line", () => {
    const out = userError({
      what: "x",
      why: "y",
      commands: ["npm i foo", "npm i bar"]
    });
    expect(out).toContain("Fix:");
    expect(out).toContain("npm i foo");
    expect(out).toContain("npm i bar");
  });

  it("appends a More section with the docs anchor", () => {
    const out = userError({ what: "x", why: "y", docsAnchor: "docs/installation.md#x" });
    expect(out).toContain("More:");
    expect(out).toContain("docs/installation.md#x");
  });

  it("omits Fix when no commands provided", () => {
    const out = userError({ what: "x", why: "y" });
    expect(out).not.toContain("Fix:");
  });
});
