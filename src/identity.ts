import { toWesternDigits } from "./numerals.js";

/**
 * Saudi national identity / iqama (residence permit) number *format*
 * checks.
 *
 * IMPORTANT LIMITS — read before relying on these:
 * - This checks the publicly known shape only: exactly 10 digits,
 *   starting with `1` for citizens (الهوية الوطنية) or `2` for
 *   residents (الإقامة). No checksum is verified.
 * - A "valid" result means "shaped like one", never "this number was
 *   issued", "is active", or "belongs to this person". Official
 *   verification belongs to the competent Saudi authorities/services
 *   (e.g. Absher / the Ministry of Interior). This library makes no
 *   network calls and collects no data.
 */

/** Who a Saudi identity/iqama number shape belongs to, by first digit. */
export type SaudiIdKind = "citizen" | "resident";

function digitsOnly(input: string): string | null {
  if (typeof input !== "string") return null;
  const digits = toWesternDigits(input).replace(/[\s-]/g, "");
  return /^\d+$/.test(digits) ? digits : null;
}

/**
 * Normalise a Saudi identity/iqama number to its 10 Western digits,
 * accepting Eastern Arabic (٠-٩) and Extended Arabic-Indic (۰-۹)
 * digits plus spaces and hyphens as separators, or `null` if the
 * shape does not match. Format check only; see the module note above.
 *
 * @example
 * normalizeSaudiId("١٠١٢٣٤٥٦٧٨") // "1012345678"
 * normalizeSaudiId("3012345678") // null (must start with 1 or 2)
 */
export function normalizeSaudiId(input: string): string | null {
  const digits = digitsOnly(input);
  return digits !== null && /^[12]\d{9}$/.test(digits) ? digits : null;
}

/**
 * True if the input is shaped like a Saudi national identity or iqama
 * number: exactly 10 digits starting with `1` (citizen) or `2`
 * (resident), after normalising Arabic digits and removing spaces and
 * hyphens. Format check only; see the module note above.
 *
 * @example
 * isValidSaudiId("1012345678") // true (citizen shape)
 * isValidSaudiId("2012345678") // true (resident/iqama shape)
 * isValidSaudiId("3012345678") // false
 */
export function isValidSaudiId(input: string): boolean {
  return normalizeSaudiId(input) !== null;
}

/**
 * Classify a Saudi identity/iqama number shape by its first digit:
 * `"citizen"` for numbers starting with `1`, `"resident"` for numbers
 * starting with `2`, and `null` for anything misshapen. This reads the
 * shape only — it does not prove the number was issued to anyone.
 *
 * @example
 * classifySaudiId("1012345678") // "citizen"
 * classifySaudiId("٢٠١٢٣٤٥٦٧٨") // "resident"
 * classifySaudiId("123")        // null
 */
export function classifySaudiId(input: string): SaudiIdKind | null {
  const digits = normalizeSaudiId(input);
  if (digits === null) return null;
  return digits.startsWith("1") ? "citizen" : "resident";
}
