export const BANNED_CLAIM_TERMS_AR = [
  "علاج",
  "يشفي",
  "يعالج",
  "مضاد للالتهاب",
  "مضاد للبكتيريا",
  "مضاد لحب الشباب",
  "شد الجلد",
  "نحت",
  "إذابة الدهون",
  "مضاد للسيلوليت",
  "يمنع التجاعيد",
] as const;

export const BANNED_CLAIM_TERMS_EN = [
  "anti-inflammatory",
  "antibacterial",
  "anti-acne",
  "skin tightening",
  "wrinkle removal",
  "fat burning",
  "slimming",
  "cellulite",
  "cure",
  "treat",
  "heal",
] as const;

export interface ClaimViolation {
  field: string;
  term: string;
  lang: "ar" | "en";
  snippet: string;
}

function extractSnippet(text: string, index: number, length: number): string {
  const start = Math.max(0, index - 40);
  const end = Math.min(text.length, index + length + 40);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < text.length ? "…" : "";
  return `${prefix}${text.slice(start, end).trim()}${suffix}`;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function checkMarketingClaims(
  fields: Record<string, string | null | undefined>
): ClaimViolation[] {
  const violations: ClaimViolation[] = [];

  for (const [field, rawValue] of Object.entries(fields)) {
    if (!rawValue || typeof rawValue !== "string") continue;
    const value = rawValue.trim();
    if (!value) continue;

    // Arabic terms check (substring match because Arabic attaches prefixes like و/ب/ال)
    for (const term of BANNED_CLAIM_TERMS_AR) {
      const idx = value.indexOf(term);
      if (idx !== -1) {
        violations.push({
          field,
          term,
          lang: "ar",
          snippet: extractSnippet(value, idx, term.length),
        });
      }
    }

    // English terms check (word-boundary case-insensitive)
    for (const term of BANNED_CLAIM_TERMS_EN) {
      const pattern = new RegExp(`\\b${escapeRegExp(term)}(s|ed|ing|es)?\\b`, "i");
      const match = pattern.exec(value);
      if (match) {
        violations.push({
          field,
          term,
          lang: "en",
          snippet: extractSnippet(value, match.index, match[0].length),
        });
      }
    }
  }

  return violations;
}

/**
 * Generates a deterministic fingerprint of the found violations so that a
 * second save attempt with the same violations can be verified as an override.
 */
export function violationsSignature(violations: ClaimViolation[]): string {
  return [...violations]
    .map((v) => `${v.field}:${v.term}`)
    .sort()
    .join("|");
}
