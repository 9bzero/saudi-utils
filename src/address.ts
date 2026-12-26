import { toWesternDigits } from "./numerals.js";

/**
 * Saudi National Address short address (العنوان المختصر) format checks.
 *
 * A short address is eight characters: four letters (region, branch,
 * division and unique codes) followed by the four-digit building
 * number, e.g. `RRRD2929`. This checks that shape only — it cannot
 * tell whether the code was issued, which building it resolves to, or
 * whether it is still registered. Official lookup belongs to Saudi
 * Post (SPL). No network calls are made.
 */

export interface SaudiShortAddressParts {
  /** Normalised eight-character form, e.g. "RRRD2929". */
  code: string;
  /** The four letters (region/branch/division/unique codes). */
  letters: string;
  /** The four-digit building number. */
  buildingNumber: string;
}

/**
 * Normalise a short address to its compact form, accepting lower case,
 * Arabic digits, and a single space or hyphen between letters and
 * digits (`"rrrd 2929"` → `"RRRD2929"`), or `null` if misshapen.
 * Format check only; see the module note above.
 */
export function normalizeSaudiShortAddress(input: string): string | null {
  if (typeof input !== "string") return null;
  const compact = toWesternDigits(input).trim().toUpperCase().replace(/[\s-]/g, "");
  return /^[A-Z]{4}\d{4}$/.test(compact) ? compact : null;
}

/** True if the input is shaped like a Saudi short address. Shape only. */
export function isValidSaudiShortAddress(input: string): boolean {
  return normalizeSaudiShortAddress(input) !== null;
}

/** Split a short address into letters + building number, or `null`. */
export function parseSaudiShortAddress(
  input: string,
): SaudiShortAddressParts | null {
  const code = normalizeSaudiShortAddress(input);
  if (code === null) return null;
  return { code, letters: code.slice(0, 4), buildingNumber: code.slice(4) };
}
