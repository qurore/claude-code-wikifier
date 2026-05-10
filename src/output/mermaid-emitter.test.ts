import { describe, it, expect } from "vitest";
import {
  emitArchitectureMermaid,
  emitSequenceMermaid,
  emitTypeRelationshipMermaid
} from "./mermaid-emitter.js";

describe("emitArchitectureMermaid", () => {
  it("emits a flowchart with nodes and edges", () => {
    const result = emitArchitectureMermaid({
      name: "test",
      nodes: [
        { id: "a", label: "A", type: "domain" },
        { id: "b", label: "B", type: "service" }
      ],
      edges: [{ from: "a", to: "b", type: "uses" }]
    });
    expect(result).toContain("flowchart LR");
    expect(result).toContain('a["A"]');
    expect(result).toContain('b["B"]');
    expect(result).toContain("a --> b");
    expect(result.startsWith("```mermaid")).toBe(true);
    expect(result.endsWith("```")).toBe(true);
  });

  it("escapes special characters in IDs", () => {
    const result = emitArchitectureMermaid({
      name: "test",
      nodes: [{ id: "src/foo.ts", label: "Foo", type: "domain" }],
      edges: []
    });
    expect(result).toContain("src_foo_ts");
    expect(result).not.toContain("src/foo.ts[");
  });

  it("uses different arrows per edge type", () => {
    const result = emitArchitectureMermaid({
      name: "test",
      nodes: [
        { id: "a", label: "A", type: "domain" },
        { id: "b", label: "B", type: "service" }
      ],
      edges: [{ from: "a", to: "b", type: "data_flow" }]
    });
    expect(result).toContain("-.->");
  });
});

describe("emitSequenceMermaid", () => {
  it("wraps mermaid body in sequenceDiagram fence", () => {
    const result = emitSequenceMermaid({
      title: "Sign in",
      mermaid: "User->>Service: hello\nService-->>User: ok"
    });
    expect(result).toContain("sequenceDiagram");
    expect(result).toContain("    User->>Service: hello");
    expect(result.startsWith("```mermaid")).toBe(true);
  });
});

describe("emitTypeRelationshipMermaid", () => {
  it("wraps mermaid body in classDiagram fence", () => {
    const result = emitTypeRelationshipMermaid({
      title: "Types",
      mermaid: "class User\nclass Session\nUser --> Session"
    });
    expect(result).toContain("classDiagram");
    expect(result).toContain("    class User");
  });
});
