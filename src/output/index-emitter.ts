import type { WikiSection } from "../types/wiki.js";
import type { DomainCategory } from "../types/domain.js";
import { domainSlug } from "./slug.js";

const CATEGORY_ORDER: DomainCategory[] = ["core", "infrastructure", "support", "external"];

const CATEGORY_LABELS: Record<DomainCategory, string> = {
  core: "Core",
  infrastructure: "Infrastructure",
  support: "Support",
  external: "External"
};

const CATEGORY_DESCRIPTIONS: Record<DomainCategory, string> = {
  core: "Differentiating business logic.",
  infrastructure: "Generic, replaceable subdomains.",
  support: "Necessary but non-distinctive subdomains.",
  external: "Integrations with external systems."
};

export interface IndexEmitterInput {
  projectName: string;
  sections: ReadonlyArray<WikiSection>;
}

export function emitIndex(input: IndexEmitterInput): string {
  const grouped = groupByCategory(input.sections);

  const lines: string[] = [];
  lines.push(`# ${input.projectName} — functional-domain wiki`);
  lines.push("");
  lines.push(buildSummaryParagraph(input.projectName, grouped));

  lines.push("");
  lines.push("## Overview");
  lines.push("");
  lines.push("| Category | Domains | Files reached |");
  lines.push("|----------|---------|---------------|");
  for (const cat of CATEGORY_ORDER) {
    const entries = grouped.get(cat) ?? [];
    const files = entries.reduce((acc, s) => acc + (s.keyFiles?.length ?? 0), 0);
    lines.push(`| ${CATEGORY_LABELS[cat]} | ${entries.length} | ${files} |`);
  }

  lines.push("");
  lines.push("## Domains");

  for (const cat of CATEGORY_ORDER) {
    const entries = grouped.get(cat) ?? [];
    if (entries.length === 0) continue;
    lines.push("");
    lines.push(`### ${CATEGORY_LABELS[cat]}`);
    lines.push("");
    lines.push(`> ${CATEGORY_DESCRIPTIONS[cat]}`);
    lines.push("");
    for (const section of entries) {
      const slug = domainSlug(section.name);
      const link = `./${cat}/${slug}.md`;
      const badge = `\`[${CATEGORY_LABELS[cat]}]\``;
      const dddBadge = collectDddBadge(section);
      const oneLiner = oneLineDescription(section.description);
      lines.push(`- **[${section.name}](${link})** ${badge}${dddBadge} — ${oneLiner}`);
    }
  }

  return `${lines.join("\n")}\n`;
}

function groupByCategory(
  sections: ReadonlyArray<WikiSection>
): Map<DomainCategory, WikiSection[]> {
  const map = new Map<DomainCategory, WikiSection[]>();
  for (const cat of CATEGORY_ORDER) map.set(cat, []);
  for (const section of sections) {
    const bucket = map.get(section.category);
    if (bucket) bucket.push(section);
  }
  for (const list of map.values()) {
    list.sort((a, b) => a.name.localeCompare(b.name));
  }
  return map;
}

function buildSummaryParagraph(
  projectName: string,
  grouped: ReadonlyMap<DomainCategory, ReadonlyArray<WikiSection>>
): string {
  const parts: string[] = [];
  for (const cat of CATEGORY_ORDER) {
    const count = grouped.get(cat)?.length ?? 0;
    if (count > 0) parts.push(`${count} ${CATEGORY_LABELS[cat].toLowerCase()}`);
  }
  if (parts.length === 0) {
    return `${projectName} has no domains yet — run \`/wikifier\` to synthesize a wiki.`;
  }
  return `${projectName} is organised around ${parts.join(", ")} domains. Browse each category below.`;
}

function oneLineDescription(text: string): string {
  const collapsed = text.replace(/\s+/g, " ").trim();
  if (collapsed.length <= 140) return collapsed;
  return `${collapsed.slice(0, 137)}…`;
}

function collectDddBadge(section: WikiSection): string {
  if (section.domainType === "business" && (section.aggregates?.length ?? 0) > 0) {
    return " `[Aggregate Root]`";
  }
  const ddd = section.keyTypes?.find((k) => k.dddClassification);
  if (ddd?.dddClassification) {
    const label = ddd.dddClassification
      .split("_")
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(" ");
    return ` \`[${label}]\``;
  }
  return "";
}
