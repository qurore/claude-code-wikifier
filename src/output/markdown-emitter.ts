import YAML from "yaml";
import type { BusinessDomain, TechnicalDomain, WikiSection } from "../types/wiki.js";
import {
  emitArchitectureMermaid,
  emitSequenceMermaid,
  emitTypeRelationshipMermaid
} from "./mermaid-emitter.js";

export function emitDomainMarkdown(section: WikiSection): string {
  const frontmatter = buildFrontmatter(section);
  const body =
    section.domainType === "business" ? buildBusinessBody(section) : buildTechnicalBody(section);
  return `---\n${frontmatter}---\n\n${body}\n`;
}

function buildFrontmatter(section: WikiSection): string {
  const data: Record<string, unknown> = {
    name: section.name,
    category: section.category,
    domainType: section.domainType,
    wikiSchemaVersion: "1.0"
  };
  if (section.domainType === "technical") {
    data.technicalSubtype = section.technicalSubtype;
  }
  return YAML.stringify(data);
}

function buildBusinessBody(d: BusinessDomain): string {
  const sections: string[] = [];
  sections.push(`# ${d.name}`);
  sections.push("");
  sections.push(d.description);

  sections.push("");
  sections.push("## Business logic");
  sections.push("");
  sections.push(d.businessLogic);

  appendList(sections, "Responsibilities", d.responsibilities);
  appendList(sections, "Dependencies", d.dependencies);
  appendKeyFiles(sections, d.keyFiles);
  appendOwnedTables(sections, d.ownedTables);
  appendPageRoutes(sections, d.pageRoutes);
  appendApiEndpoints(sections, d.apiEndpoints);
  appendKeyTypes(sections, d.keyTypes);
  appendStateManagement(sections, d.stateManagement);
  appendAggregates(sections, d.aggregates);
  appendSequenceDiagrams(sections, d.sequenceDiagrams);
  appendTypeRelationshipDiagrams(sections, d.typeRelationshipDiagrams);
  appendConfigDependencies(sections, d.configDependencies);
  appendArchitectureDiagram(sections, d.architectureDiagram);

  return sections.join("\n");
}

function buildTechnicalBody(d: TechnicalDomain): string {
  const sections: string[] = [];
  sections.push(`# ${d.name}`);
  sections.push("");
  sections.push(d.description);

  sections.push("");
  sections.push("## Implementation notes");
  sections.push("");
  sections.push(d.implementationNotes);

  appendList(sections, "Responsibilities", d.responsibilities);
  appendList(sections, "Dependencies", d.dependencies);
  appendKeyFiles(sections, d.keyFiles);
  appendPublicInterfaces(sections, d.publicInterfaces);
  appendList(sections, "Usage examples", d.usageExamples);
  appendList(sections, "Internal helpers", d.internalHelpers);
  appendKeyTypes(sections, d.keyTypes);
  appendArchitectureDiagram(sections, d.architectureDiagram);

  return sections.join("\n");
}

function appendList(out: string[], title: string, items: readonly string[] | undefined): void {
  if (!items || items.length === 0) return;
  out.push("");
  out.push(`## ${title}`);
  out.push("");
  for (const item of items) out.push(`- ${item}`);
}

function appendKeyFiles(out: string[], items: WikiSection["keyFiles"]): void {
  if (!items || items.length === 0) return;
  out.push("");
  out.push("## Key files");
  out.push("");
  for (const item of items) {
    if (typeof item === "string") {
      out.push(`- \`${item}\``);
    } else {
      const lines = item.lines ? ` (lines ${item.lines[0]}–${item.lines[1]})` : "";
      const symbol = item.symbol ? ` — \`${item.symbol}\`` : "";
      out.push(`- \`${item.path}\`${symbol}${lines}`);
    }
  }
}

function appendKeyTypes(out: string[], items: WikiSection["keyTypes"]): void {
  if (!items || items.length === 0) return;
  out.push("");
  out.push("## Key types");
  out.push("");
  for (const t of items) {
    const ddd = t.dddClassification ? ` \`[${t.dddClassification}]\`` : "";
    out.push(`- **\`${t.name}\`** (${t.category})${ddd} — ${t.description}`);
  }
}

function appendOwnedTables(out: string[], items: WikiSection["ownedTables"]): void {
  if (!items || items.length === 0) return;
  out.push("");
  out.push("## Owned tables");
  out.push("");
  for (const t of items) out.push(`- **\`${t.name}\`** — ${t.description}`);
}

function appendPageRoutes(out: string[], items: WikiSection["pageRoutes"]): void {
  if (!items || items.length === 0) return;
  out.push("");
  out.push("## Page routes");
  out.push("");
  for (const r of items) out.push(`- **\`${r.url}\`** — ${r.description}`);
}

function appendApiEndpoints(out: string[], items: WikiSection["apiEndpoints"]): void {
  if (!items || items.length === 0) return;
  out.push("");
  out.push("## API endpoints");
  out.push("");
  for (const a of items) out.push(`- **\`${a.method} ${a.path}\`** — ${a.description}`);
}

function appendStateManagement(out: string[], items: WikiSection["stateManagement"]): void {
  if (!items || items.length === 0) return;
  out.push("");
  out.push("## State management");
  out.push("");
  for (const s of items) out.push(`- **\`${s.name}\`** (${s.type}) — ${s.description}`);
}

function appendPublicInterfaces(out: string[], items: WikiSection["publicInterfaces"]): void {
  if (!items || items.length === 0) return;
  out.push("");
  out.push("## Public interfaces");
  out.push("");
  for (const p of items) {
    const sig = p.signature ? `\n  \`\`\`\n  ${p.signature}\n  \`\`\`` : "";
    out.push(`- **\`${p.name}\`** (${p.type}) — ${p.description}${sig}`);
  }
}

function appendAggregates(out: string[], items: WikiSection["aggregates"]): void {
  if (!items || items.length === 0) return;
  out.push("");
  out.push("## Aggregates");
  out.push("");
  for (const a of items) {
    out.push(`- **Root:** \`${a.root}\``);
    out.push(`  - **Members:** ${a.members.map((m) => `\`${m}\``).join(", ")}`);
    if (a.invariants.length > 0) {
      out.push("  - **Invariants:**");
      for (const inv of a.invariants) out.push(`    - ${inv}`);
    }
    out.push(`  - **Consistency boundary:** ${a.consistencyBoundary}`);
    if (a.repositoryInterface) out.push(`  - **Repository:** \`${a.repositoryInterface}\``);
  }
}

function appendSequenceDiagrams(out: string[], items: WikiSection["sequenceDiagrams"]): void {
  if (!items || items.length === 0) return;
  out.push("");
  out.push("## Sequence diagrams");
  for (const d of items) {
    out.push("");
    out.push(`### ${d.title}`);
    if (d.description) {
      out.push("");
      out.push(d.description);
    }
    out.push("");
    out.push(emitSequenceMermaid(d));
  }
}

function appendTypeRelationshipDiagrams(
  out: string[],
  items: WikiSection["typeRelationshipDiagrams"]
): void {
  if (!items || items.length === 0) return;
  out.push("");
  out.push("## Type relationships");
  for (const d of items) {
    out.push("");
    out.push(`### ${d.title}`);
    out.push("");
    out.push(emitTypeRelationshipMermaid(d));
  }
}

function appendConfigDependencies(out: string[], items: WikiSection["configDependencies"]): void {
  if (!items || items.length === 0) return;
  out.push("");
  out.push("## Configuration");
  out.push("");
  for (const c of items) {
    const required = c.required ? " (required)" : " (optional)";
    out.push(`- **\`${c.name}\`**${required} — ${c.description}`);
  }
}

function appendArchitectureDiagram(out: string[], diagram: WikiSection["architectureDiagram"]): void {
  if (!diagram) return;
  out.push("");
  out.push("## Architecture");
  out.push("");
  out.push(emitArchitectureMermaid(diagram));
}
