import { describe, it, expect } from "vitest";
import { emitDomainMarkdown } from "./markdown-emitter.js";
import type { BusinessDomain, TechnicalDomain } from "../types/wiki.js";

const baseBd: BusinessDomain = {
  name: "Authentication",
  category: "core",
  domainType: "business",
  description: "Auth.",
  businessLogic: "Logic.",
  responsibilities: [],
  dependencies: [],
  keyFiles: []
};

describe("emitDomainMarkdown — extended field coverage", () => {
  it("includes owned tables section", () => {
    const md = emitDomainMarkdown({
      ...baseBd,
      ownedTables: [{ name: "users", description: "User identity records." }]
    });
    expect(md).toContain("## Owned tables");
    expect(md).toContain("`users`");
  });

  it("includes page routes section", () => {
    const md = emitDomainMarkdown({
      ...baseBd,
      pageRoutes: [{ url: "/login", description: "Sign-in page." }]
    });
    expect(md).toContain("## Page routes");
    expect(md).toContain("`/login`");
  });

  it("includes API endpoints section", () => {
    const md = emitDomainMarkdown({
      ...baseBd,
      apiEndpoints: [{ method: "POST", path: "/api/login", description: "Sign in." }]
    });
    expect(md).toContain("## API endpoints");
    expect(md).toContain("`POST /api/login`");
  });

  it("includes state management section", () => {
    const md = emitDomainMarkdown({
      ...baseBd,
      stateManagement: [
        { name: "AuthContext", type: "context", description: "Current user." }
      ]
    });
    expect(md).toContain("## State management");
    expect(md).toContain("`AuthContext`");
  });

  it("includes config dependencies", () => {
    const md = emitDomainMarkdown({
      ...baseBd,
      configDependencies: [
        { name: "AUTH_SECRET", description: "Signing key.", required: true },
        { name: "AUTH_REDIRECT", description: "Optional callback.", required: false }
      ]
    });
    expect(md).toContain("## Configuration");
    expect(md).toContain("(required)");
    expect(md).toContain("(optional)");
  });

  it("includes type relationship diagrams", () => {
    const md = emitDomainMarkdown({
      ...baseBd,
      typeRelationshipDiagrams: [
        { title: "Identity types", mermaid: "class User\nclass Session" }
      ]
    });
    expect(md).toContain("## Type relationships");
    expect(md).toContain("classDiagram");
  });

  it("includes architecture diagram", () => {
    const md = emitDomainMarkdown({
      ...baseBd,
      architectureDiagram: {
        name: "auth-arch",
        nodes: [{ id: "a", label: "AuthService", type: "service" }],
        edges: []
      }
    });
    expect(md).toContain("## Architecture");
    expect(md).toContain("flowchart LR");
  });

  it("includes aggregate repository interface when provided", () => {
    const md = emitDomainMarkdown({
      ...baseBd,
      aggregates: [
        {
          root: "User",
          members: [],
          invariants: [],
          consistencyBoundary: "Identity",
          repositoryInterface: "UserRepository"
        }
      ]
    });
    expect(md).toContain("`UserRepository`");
  });

  it("emits public interfaces for technical domains", () => {
    const td: TechnicalDomain = {
      name: "AuthService",
      category: "core",
      domainType: "technical",
      technicalSubtype: "service",
      description: "Service layer.",
      implementationNotes: "Stateless.",
      responsibilities: [],
      dependencies: [],
      keyFiles: [],
      publicInterfaces: [
        {
          name: "signIn",
          type: "function",
          description: "Sign a user in.",
          signature: "signIn(email: string, password: string): Promise<Session>"
        }
      ]
    };
    const md = emitDomainMarkdown(td);
    expect(md).toContain("## Public interfaces");
    expect(md).toContain("`signIn`");
    expect(md).toContain("signIn(email");
  });

  it("emits usage examples and internal helpers for technical domains", () => {
    const td: TechnicalDomain = {
      name: "AuthService",
      category: "core",
      domainType: "technical",
      technicalSubtype: "service",
      description: "x",
      implementationNotes: "y",
      responsibilities: [],
      dependencies: [],
      keyFiles: [],
      usageExamples: ["await authService.signIn(email, password)"],
      internalHelpers: ["hashPassword", "verifyHash"]
    };
    const md = emitDomainMarkdown(td);
    expect(md).toContain("## Usage examples");
    expect(md).toContain("await authService.signIn");
    expect(md).toContain("## Internal helpers");
    expect(md).toContain("hashPassword");
  });
});
