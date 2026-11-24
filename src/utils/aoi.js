/**
 * AREA OF INTEREST (AoI) UTILITIES
 * =================================
 *
 * S1–S4 (UCE/NLSC): identifier (1–3) is computed from the average of
 * that subject's AoIs in the term. Dynamic n = number of AoIs recorded,
 * blanks (null/undefined/'') excluded. Admin-editable bands map average
 * score → identifier 1|2|3.
 *
 * Pure functions — no Firestore, no Date, no Math.random().
 */

/** AoI letter rank used across the system. */
export const LETTER_RANK = { A: 5, B: 4, C: 3, D: 2, E: 1 };

/** Is a letter grade at D or above (D, C, B, A)? */
export function isDOrAboveLetter(letter) {
  return (LETTER_RANK[letter] || 0) >= LETTER_RANK.D;
}

/** Count AoIs that are at D or above. */
export function countDOrAbove(aois) {
  if (!Array.isArray(aois)) return 0;
  return aois.filter((a) => isDOrAboveLetter(a)).length;
}

/** Dynamic n: number of AoIs excluding blanks (null, undefined, '').
 *  Returns { n, average } where average is the arithmetic mean of
 *  non-blank AoIs, or { n: 0, average: null } if all blank.
 */
export function computeAoIAverage(aois) {
  if (!Array.isArray(aois)) return { n: 0, average: null };

  const nonBlank = aois.filter(
    (a) => a != null && a !== '' && a !== undefined
  );
  const n = nonBlank.length;

  if (n === 0) return { n: 0, average: null };

  // Sum of numeric scores; assume AoI scores are 0–100 numbers.
  const sum = nonBlank.reduce((s, a) => s + Number(a), 0);
  const average = Math.round(sum / n);
  return { n, average };
}

/** Map a dynamic AoI average to identifier 1|2|3 using admin-editable bands.
 *  Bands are [{ letter, minScore, descriptor }] sorted by minScore descending.
 *  Score >= minScore → that identifier.
 *  If no band matches, returns identifier 3 (lowest).
 */
export function computeIdentifier({ average, bands } = {}) {
  if (average == null || average === '') return 3;
  if (!Array.isArray(bands) || bands.length === 0) return 3;

  // Bands sorted by minScore descending; exact cut-off belongs to higher band.
  for (const band of bands) {
    if (average >= Number(band.minScore)) {
      return Number(band.identifier) || 1;
    }
  }
  return 3; // below all bands
}

/**
 * Complete pipeline: given raw AoI scores and optional bands, return
 * { identifier: 1|2|3, n: number, average: number, eligible: boolean }.
 * Eligibility depends on having enough non-blank AoIs (n >= 1) and
 * the identifier mapping.
 */
export function identifyFromAoIs({ aois, bands } = {}) {
  const { n, average } = computeAoIAverage(aois);

  if (n === 0) return { identifier: 3, n: 0, average: null, eligible: false, reason: 'no AoIs' };

  const identifier = computeIdentifier({ average, bands });

  // Eligible = identifier is 1 or 2 (not 3 = not gradable)
  const eligible = identifier !== 3;

  return { identifier, n, average, eligible };
}