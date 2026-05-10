import { describe, it, expect } from "vitest";
import { emitDomainMarkdown } from "./markdown-emitter.js";
import type { BusinessDomain, TechnicalDomain } from "../types/wiki.js";

const baseBd: BusinessDomain = {
  name: "Authentication",
  category: "core",
  domainType: "business",
  description: "User sign-in and sessions.",
  businessLogic: "Manages user identity lifecycle.",
  responsibilities: ["Validate credentials"],
  dependencies: ["Database access"],
  keyFiles: ["src/auth.ts"]
};

describe("emitDomainMarkdown — BusinessDomain", () => {
  it("emits YAML frontmatter with name and category", () => {
    const md = emitDomainMarkdown(baseBd);
    expect(md.startsWith("---")).toBe(true);
    expect(md).toContain("name: Authentication");
    expect(md).toContain("category: core");
    expect(md).toContain("domainType: business");
    expect(md).toContain("wikiSchemaVersion:");
  });

  it("emits Business logic section", () => {
    const md = emitDomainMarkdown(baseBd);
    expect(md).toContain("## Business logic");
    expect(md).toContain("Manages user identity lifecycle.");
  });

  it("emits Responsibilities as bullet list", () => {
    const md = emitDomainMarkdown(baseBd);
    expect(md).toContain("## Responsibilities");
    expect(md).toContain("- Validate credentials");
  });

  it("emits key files section with backticks", () => {
    const md = emitDomainMarkdown(baseBd);
    expect(md).toContain("## Key files");
    expect(md).toContain("`src/auth.ts`");
  });

  it("emits key files object form with symbol and lines", () => {
    const md = emitDomainMarkdown({
      ...baseBd,
      keyFiles: [{ path: "src/auth.ts", symbol: "loginUser", lines: [10, 50] }]
    });
    expect(md).toContain("`src/auth.ts` — `loginUser` (lines 10–50)");
  });

  it("includes aggregates with members and invariants", () => {
    const md = emitDomainMarkdown({
      ...baseBd,
      aggregates: [
        {
          root: "User",
          members: ["Session", "OAuth"],
          invariants: ["One active session per device."],
          consistencyBoundary: "User lifecycle"
        }
      ]
    });
    expect(md).toContain("## Aggregates");
    expect(md).toContain("**Root:** `User`");
    expect(md).toContain("**Members:** `Session`, `OAuth`");
    expect(md).toContain("One active session per device.");
  });

  it("includes DDD classification badges for key types", () => {
    const md = emitDomainMarkdown({
      ...baseBd,
      keyTypes: [
        {
          name: "User",
          category: "interface",
          description: "Identity record.",
          dddClassification: "entity"
        }
      ]
    });
    expect(md).toContain("`User`");
    expect(md).toContain("`[entity]`");
  });

  it("emits sequence diagrams wrapped in mermaid fences", () => {
    const md = emitDomainMarkdown({
      ...baseBd,
      sequenceDiagrams: [
        { title: "Sign in", mermaid: "User->>Service: hello" }
      ]
    });
    expect(md).toContain("## Sequence diagrams");
    expect(md).toContain("### Sign in");
    expect(md).toContain("```mermaid");
  });

  it("omits absent optional sections", () => {
    const md = emitDomainMarkdown(baseBd);
    expect(md).not.toContain("## Owned tables");
    expect(md).not.toContain("## Aggregates");
    expect(md).not.toContain("## Sequence diagrams");
  });
});

describe("emitDomainMarkdown — TechnicalDomain", () => {
  const td: TechnicalDomain = {
    name: "Login API",
    category: "core",
    domainType: "technical",
    technicalSubtype: "api",
    description: "POST /auth/login.",
    implementationNotes: "Validates input via Zod, calls AuthService.signIn.",
    responsibilities: ["Request validation"],
    dependencies: [],
    keyFiles: ["src/auth/login.ts"]
  };

  it("emits implementationNotes instead of businessLogic", () => {
    const md = emitDomainMarkdown(td);
    expect(md).toContain("## Implementation notes");
    expect(md).toContain("Validates input via Zod");
    expect(md).not.toContain("## Business logic");
  });

  it("includes technicalSubtype in frontmatter", () => {
    const md = emitDomainMarkdown(td);
    expect(md).toContain("technicalSubtype: api");
  });
});
