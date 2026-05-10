/**
 * Approximate token counting using the chars/4 heuristic. This is intentionally cheap
 * and avoids requiring a tokenizer dependency. Accuracy varies by content type but is
 * sufficient for budget-enforcement decisions (we only need to know "definitely under"
 * vs "potentially over" a threshold).
 *
 * For more accurate counting in performance-critical paths, consumers can swap this
 * for a real tokenizer; the function signature is stable.
 */
export function countTokens(text: string): number {
  if (!text) return 0;
  return Math.ceil(text.length / 4);
}

export function sumTokens(texts: readonly string[]): number {
  let total = 0;
  for (const t of texts) total += countTokens(t);
  return total;
}
