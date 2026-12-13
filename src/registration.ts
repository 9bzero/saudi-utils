import { toWesternDigits } from "./numerals.js";

/**
 * Commercial Registration (CR / السجل التجاري) and VAT registration
 * number *format* checks.
 *
 * IMPORTANT LIMITS — read before relying on these:
 * - There is no public checksum for either number that this library can
 *   verify, so these functions check length and known prefix/suffix
 *   conventions only. A "valid" result means "shaped like one", never
 *   "registered", "active", or "belongs to this business".
 * - Official verification requires the relevant government service
 *   (Ministry of Commerce for CR, ZATCA for VAT). This library makes
 *   no network calls and collects no data.
 */

function digitsOnly(input: string): string | null {
  if (typeof input !== "string") return null;
  const digits = toWesternDigits(input).replace(/[\s-]/g, "");
  return /^\d+$/.test(digits) ? digits : null;
}

/**
 * True if the input is shaped like a Saudi Commercial Registration
 * number: exactly 10 digits, not starting with 0.
 *
 * The leading digits historically reflect the issuing region/branch
 * (for example many Riyadh registrations begin 10, 11 or 12, while
 * other regions begin with different digits), so no specific prefix
 * is required here — rejecting other regions would be wrong.
 * Format check only; see the module note above.
 *
 * @example
 * isValidSaudiCrFormat("1010123456") // true (shape only)
 * isValidSaudiCrFormat("101012345")  // false (9 digits)
 */
export function isValidSaudiCrFormat(input: string): boolean {
  const digits = digitsOnly(input);
  return digits !== null && /^[1-9]\d{9}$/.test(digits);
}

/** Normalise a CR number to its 10 digits, or `null` if misshapen. */
export function normalizeSaudiCr(input: string): string | null {
  const digits = digitsOnly(input);
  return digits !== null && /^[1-9]\d{9}$/.test(digits) ? digits : null;
}

/**
 * True if the input is shaped like a Saudi VAT registration number
 * (Tax Identification Number): exactly 15 digits, starting and
 * ending with 3, per ZATCA's published format.
 * Format check only; see the module note above.
 *
 * @example
 * isValidSaudiVatFormat("310122393500003") // true (shape only)
 * isValidSaudiVatFormat("310122393500004") // false (must end with 3)
 */
export function isValidSaudiVatFormat(input: string): boolean {
  const digits = digitsOnly(input);
  return digits !== null && /^3\d{13}3$/.test(digits);
}

/** Normalise a VAT number to its 15 digits, or `null` if misshapen. */
export function normalizeSaudiVat(input: string): string | null {
  const digits = digitsOnly(input);
  return digits !== null && /^3\d{13}3$/.test(digits) ? digits : null;
}
