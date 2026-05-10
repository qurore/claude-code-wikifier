/**
 * Standardised user-facing error formatter. Every Wikifier error surface uses this so
 * users get a consistent, actionable message regardless of which module raised the error.
 */
export interface UserErrorArgs {
  what: string;
  why: string;
  commands?: string[];
  docsAnchor?: string;
}

export function userError(args: UserErrorArgs): string {
  const lines: string[] = ["Wikifier hit a snag.", ""];
  lines.push(`What:   ${args.what}`);
  lines.push(`Why:    ${args.why}`);

  if (args.commands && args.commands.length > 0) {
    lines.push("Fix:");
    for (const cmd of args.commands) lines.push(`        ${cmd}`);
  }

  if (args.docsAnchor) {
    lines.push("");
    lines.push(`More:   See ${args.docsAnchor}`);
  }

  return lines.join("\n");
}
