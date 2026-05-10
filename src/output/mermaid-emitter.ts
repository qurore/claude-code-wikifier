import type {
  ArchitectureDiagram,
  SequenceDiagram,
  TypeRelationshipDiagram
} from "../types/wiki.js";

export function emitArchitectureMermaid(diagram: ArchitectureDiagram): string {
  const lines: string[] = ["```mermaid", "flowchart LR"];
  for (const node of diagram.nodes) {
    lines.push(`    ${escapeId(node.id)}["${escapeLabel(node.label)}"]`);
  }
  for (const edge of diagram.edges) {
    const arrow = edgeArrow(edge.type);
    const label = edge.label ? `|${escapeLabel(edge.label)}|` : "";
    lines.push(`    ${escapeId(edge.from)} ${arrow}${label} ${escapeId(edge.to)}`);
  }
  lines.push("```");
  return lines.join("\n");
}

export function emitSequenceMermaid(diagram: SequenceDiagram): string {
  return ["```mermaid", "sequenceDiagram", indentEachLine(diagram.mermaid, "    "), "```"].join("\n");
}

export function emitTypeRelationshipMermaid(diagram: TypeRelationshipDiagram): string {
  return ["```mermaid", "classDiagram", indentEachLine(diagram.mermaid, "    "), "```"].join("\n");
}

function edgeArrow(type: ArchitectureDiagram["edges"][number]["type"]): string {
  switch (type) {
    case "uses":
      return "-->";
    case "imports":
      return "-->";
    case "calls":
      return "-->";
    case "data_flow":
      return "-.->";
    case "extends":
      return "--|>";
    case "implements":
      return "..|>";
    default:
      return "-->";
  }
}

function escapeId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_]/g, "_");
}

function escapeLabel(label: string): string {
  return label.replace(/"/g, "'");
}

function indentEachLine(text: string, prefix: string): string {
  return text
    .split("\n")
    .map((line) => (line.length > 0 ? `${prefix}${line}` : line))
    .join("\n");
}
