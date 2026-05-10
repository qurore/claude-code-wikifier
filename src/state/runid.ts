import { randomBytes } from "node:crypto";

export function newRunId(seedSlug?: string): string {
  const date = new Date().toISOString().slice(0, 10);
  const slug = seedSlug ? sanitizeSlug(seedSlug) : "synth";
  const random = randomBytes(3).toString("hex");
  return `wiki-${date}-${slug}-${random}`;
}

function sanitizeSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32) || "synth";
}
