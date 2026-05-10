import { describe, it, expect } from "vitest";
import { emitIndex } from "./index-emitter.js";
import type { BusinessDomain } from "../types/wiki.js";

const bd = (name: string, category: BusinessDomain["category"]): BusinessDomain => ({
  name,
  category,
  domainType: "business",
  description: `Description of ${name}.`,
  businessLogic: "Logic",
  responsibilities: [],
  dependencies: [],
  keyFiles: []
});

describe("emitIndex", () => {
  it("emits a project heading", () => {
    const result = emitIndex({ projectName: "My App", sections: [] });
    expect(result).toContain("# My App — functional-domain wiki");
  });

  it("shows category overview table", () => {
    const result = emitIndex({
      projectName: "X",
      sections: [bd("Auth", "core"), bd("DB", "infrastructure")]
    });
    expect(result).toContain("| Category | Domains | Files reached |");
    expect(result).toContain("| Core | 1 |");
    expect(result).toContain("| Infrastructure | 1 |");
  });

  it("groups domains by category with headings", () => {
    const result = emitIndex({
      projectName: "X",
      sections: [bd("Auth", "core"), bd("DB", "infrastructure"), bd("Billing", "support")]
    });
    expect(result).toContain("### Core");
    expect(result).toContain("### Infrastructure");
    expect(result).toContain("### Support");
  });

  it("includes a link to each domain file with badge", () => {
    const result = emitIndex({
      projectName: "X",
      sections: [bd("Auth", "core")]
    });
    expect(result).toContain("**[Auth](./core/auth.md)** `[Core]`");
  });

  it("sorts domains alphabetically within a category", () => {
    const result = emitIndex({
      projectName: "X",
      sections: [bd("Zeta", "core"), bd("Alpha", "core")]
    });
    const alphaIdx = result.indexOf("**[Alpha]");
    const zetaIdx = result.indexOf("**[Zeta]");
    expect(alphaIdx).toBeGreaterThan(0);
    expect(alphaIdx).toBeLessThan(zetaIdx);
  });

  it("handles empty input gracefully", () => {
    const result = emitIndex({ projectName: "Empty", sections: [] });
    expect(result).toContain("Empty has no domains yet");
  });

  it("badges aggregate-root domains", () => {
    const withAggregate: BusinessDomain = {
      ...bd("Auth", "core"),
      aggregates: [
        { root: "User", members: [], invariants: [], consistencyBoundary: "Identity" }
      ]
    };
    const result = emitIndex({ projectName: "X", sections: [withAggregate] });
    expect(result).toContain("`[Aggregate Root]`");
  });
});
