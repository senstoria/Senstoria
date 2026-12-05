// SFP (Société Française des Parfumeurs) olfactive-families classification.
// Source: https://www.sfp-parfumeurs.com/en/article/olfactive-families-introductions-62
// (read 29 Nov 2026). Labels are verbatim from the article; the form stores
// the display names as primary_family / secondary_family values.
// 7 main families + 47 subfamilies.

export interface SfpMainFamily {
  id: string;
  label: string;
  subfamilies: string[];
}

export const SFP_MAIN_FAMILIES: SfpMainFamily[] = [
  {
    id: 'Citrus',
    label: 'Citrus',
    subfamilies: [
      'Citrus',
      'Spicy Citrus',
      'Aromatic Citrus',
      'Floral Chypre Citrus',
      'Woody Citrus',
      'Floral Woody Citrus',
      'Musky Citrus',
    ],
  },
  {
    id: 'Floral',
    label: 'Floral',
    subfamilies: [
      'Soliflore',
      'Floral Musky',
      'Floral Bouquet',
      'Floral Aldehydic',
      'Floral Green',
      'Floral Fruity Woody',
      'Floral Woody',
      'Floral Marine',
      'Floral Fruity',
    ],
  },
  {
    id: 'Fougère',
    label: 'Fougère',
    subfamilies: [
      'Fougère',
      'Floral Amber Fougère',
      'Soft Amber Fougère',
      'Spicy Fougère',
      'Aromatic Fougère',
      'Fruity Fougère',
    ],
  },
  {
    id: 'Chypre',
    label: 'Chypre',
    subfamilies: [
      'Chypre',
      'Fruity Chypre',
      'Floral Aldehydic Chypre',
      'Leather Chypre',
      'Aromatic Chypre',
      'Green Chypre',
      'Floral Chypre',
    ],
  },
  {
    id: 'Woody',
    label: 'Woody',
    subfamilies: [
      'Woody',
      'Woody Citrus Coniferous',
      'Woody Spicy',
      'Woody Amber',
      'Woody Aromatic',
      'Woody Spicy Leather',
      'Woody Marine',
      'Woody Fruity',
      'Woody Musky',
    ],
  },
  {
    id: 'Amber',
    label: 'Amber',
    subfamilies: [
      'Soft Amber',
      'Floral Spicy Amber',
      'Citrus Amber',
      'Floral Woody Amber',
      'Floral Amber',
      'Floral Fruity Amber',
    ],
  },
  {
    id: 'Leather',
    label: 'Leather',
    subfamilies: ['Leather', 'Floral Leather', 'Tobacco Leather'],
  },
];

/** Subfamilies of a main family; [] when the main family is unknown/empty. */
export function getSubfamilies(mainFamily: string): string[] {
  if (!mainFamily) return [];
  // Legacy alias (Batch 1, §5.3): stored/admin values may still carry the
  // pre-rename id 'Amber-Oriental'; resolve it to the Amber entry.
  const normalised =
    mainFamily.toLowerCase() === 'amber-oriental' ? 'Amber' : mainFamily;
  const found = SFP_MAIN_FAMILIES.find(
    f => f.id.toLowerCase() === normalised.toLowerCase(),
  );
  return found ? [...found.subfamilies] : [];
}

/**
 * Map a stored family string to Finder quiz-vocabulary tokens (lowercase):
 * 'woody', 'floral', 'fresh', 'amber', 'aromatic'.
 * A value may map to several tokens ('Floral Woody Citrus' → floral+woody+
 * fresh). Unmapped values ('Leather', 'Chypre') and empty/undefined map to
 * an empty set — the Finder then treats the family dimension as neutral
 * (see scentScoring.ts), never as a mismatch.
 * Batch 1: the 'gourmand' token is gone with the Gourmand family, and the
 * 'ambery' token is renamed 'amber' (one name = Amber; substring 'amber'
 * matches 'Amber' and 'Ambery' stored values alike).
 */
export function normalizeFamilyTokens(
  family: string | undefined | null,
): Set<string> {
  const tokens = new Set<string>();
  if (!family) return tokens;
  const lower = family.toLowerCase();
  if (lower.includes('woody')) tokens.add('woody');
  if (lower.includes('floral')) tokens.add('floral');
  if (lower.includes('fresh')) tokens.add('fresh');
  if (lower.includes('amber')) tokens.add('amber');
  if (lower.includes('aromatic')) tokens.add('aromatic');
  if (lower.includes('foug')) tokens.add('aromatic');
  if (lower.includes('citrus')) tokens.add('fresh');
  return tokens;
}
