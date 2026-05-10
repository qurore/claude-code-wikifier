import { describe, it, expect } from "vitest";
import { emitArchitectureMermaid } from "./mermaid-emitter.js";
import type { ArchitectureDiagram } from "../types/wiki.js";

const base: ArchitectureDiagram = {
  name: "test",
  nodes: [
    { id: "a", label: "A", type: "domain" },
    { id: "b", label: "B", type: "service" }
  ],
  edges: []
};

describe("emitArchitectureMermaid — edge type coverage", () => {
  it("renders 'uses' as -->", () => {
    const result = emitArchitectureMermaid({
      ...base,
      edges: [{ from: "a", to: "b", type: "uses" }]
    });
    expect(result).toContain("a --> b");
  });

  it("renders 'imports' as -->", () => {
    const result = emitArchitectureMermaid({
      ...base,
      edges: [{ from: "a", to: "b", type: "imports" }]
    });
    expect(result).toContain("a --> b");
  });

  it("renders 'calls' as -->", () => {
    const result = emitArchitectureMermaid({
      ...base,
      edges: [{ from: "a", to: "b", type: "calls" }]
    });
    expect(result).toContain("a --> b");
  });

  it("renders 'extends' as --|>", () => {
    const result = emitArchitectureMermaid({
      ...base,
      edges: [{ from: "a", to: "b", type: "extends" }]
    });
    expect(result).toContain("--|>");
  });

  it("renders 'implements' as ..|>", () => {
    const result = emitArchitectureMermaid({
      ...base,
      edges: [{ from: "a", to: "b", type: "implements" }]
    });
    expect(result).toContain("..|>");
  });

  it("renders an edge label when provided", () => {
    const result = emitArchitectureMermaid({
      ...base,
      edges: [{ from: "a", to: "b", type: "uses", label: "calls signIn" }]
    });
    expect(result).toContain("|calls signIn|");
  });

  it("escapes quotes in labels", () => {
    const result = emitArchitectureMermaid({
      name: "test",
      nodes: [{ id: "x", label: 'Has "quotes"', type: "domain" }],
      edges: []
    });
    expect(result).toContain("Has 'quotes'");
  });
});
